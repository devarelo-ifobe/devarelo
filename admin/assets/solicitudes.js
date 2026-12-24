(() => {
 const root=new URL('../../',document.currentScript.src);
 const labels={recibida:'Recibida',en_revision:'En revisión',asignada:'Profesional asignado',en_proceso:'En proceso',pendiente_cliente:'Pendiente del cliente',resuelta:'Resuelta',cerrada:'Cerrada',cancelada:'Cancelada'};
 const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const format=value=>value?new Intl.DateTimeFormat('es-CO',{dateStyle:'medium',timeStyle:'short',timeZone:'America/Bogota'}).format(new Date(value)):'—';
 const badge=state=>`<span class="admin-badge ${['resuelta','cerrada'].includes(state)?'green':['en_revision','pendiente_cliente'].includes(state)?'amber':state==='cancelada'?'red':'blue'}">${e(labels[state]||state)}</span>`;
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 window.initDevareloRequests=async({api,notice})=>{
  const $=id=>document.getElementById(id);
  let rows=[],currentId='',loading=false;
  function render(){
   const query=normalize($('requests-search').value),state=$('requests-state').value,type=$('requests-type').value;
   const filtered=rows.filter(row=>(!state||row.status===state)&&(!type||row.servicio===type)&&normalize([row.reference,row.nombre,row.correo,row.empresa,row.assignee_name].join(' ')).includes(query));
   $('collection-count').textContent=filtered.length+' solicitudes';
   $('requests-table').innerHTML=filtered.length?filtered.map(row=>`<tr><td><strong>${e(row.reference)}</strong></td><td><strong>${e(row.nombre)}</strong><small>${e(row.correo)}</small><small>${e(row.empresa||'')}</small></td><td>${e(row.servicio)}</td><td>${badge(row.status)}</td><td>${e(row.assignee_name||'Por asignar')}</td><td>${format(row.created_at)}</td><td><button type="button" class="row-action" data-request-id="${e(row.id)}">Gestionar</button></td></tr>`).join(''):'<tr><td colspan="7" class="empty-row">No hay solicitudes que coincidan con los filtros.</td></tr>';
  }
  async function load(){rows=await api('/admin/solicitudes');render();}
  async function loadStorage(){
   const link=$('requests-storage-link');
   try{
    const storage=await api('/admin/solicitudes/almacenamiento');
    const url=new URL(storage.tableURL||storage.spreadsheetURL);
    if(url.protocol!=='https:'||url.hostname!=='docs.google.com'||!url.pathname.startsWith('/spreadsheets/d/'))throw Error('La hoja conectada no devolvió una dirección válida.');
    link.href=url.href;link.hidden=false;
    $('requests-storage-status').textContent='Google Sheets · Pestaña '+storage.table+' · '+storage.requests+' solicitudes guardadas. Los registros permanecen en esa hoja al actualizar la web.';
   }catch(error){link.hidden=true;$('requests-storage-status').textContent=error.status===404?'Actualiza la implementación de Apps Script para consultar la hoja conectada.':'No pudimos comprobar la hoja conectada: '+error.message;}
  }
  async function open(id){
   if(loading)return;loading=true;currentId=id;
   $('request-detail').textContent='Cargando expediente…';
   bootstrap.Offcanvas.getOrCreateInstance($('request-drawer')).show();
   try{
    const row=await api('/admin/solicitudes/'+encodeURIComponent(id));
    $('request-detail-title').textContent=row.reference;
    $('request-detail').innerHTML=window.renderDevareloRequest(row,root);
    $('request-reload').addEventListener('click',()=>open(currentId));
    const form=$('request-management-form');let pending=null,saving=false;
    $('request-recover-mail')?.addEventListener('click',async event=>{
     if(saving)return;
     const change=(row.history||[]).slice().reverse().find(item=>item.notify===true);
     if(!change){$('request-mail-recovery-status').textContent='No hay un cambio con avisos para recuperar. Guarda una respuesta o un cambio de estado desde Gestionar.';return;}
     saving=true;const button=event.currentTarget;button.disabled=true;
     $('request-mail-recovery-status').textContent='Recuperando los avisos del cambio guardado...';
     try{
      const result=await api('/admin/solicitudes/'+encodeURIComponent(id)+'/recuperar-correos',{method:'POST',body:{eventId:change.id}});
      const jobs=result.notifications||[];
      const summary=jobs.map(job=>({solicitud_seguimiento:'Cliente',solicitud_profesional:'Profesional',solicitud_equipo:'Devarelo'}[job.kind]||'Destinatario')+' ('+job.recipient+'): '+({enviado:'Google aceptó el envío',fallido:'fallido',pendiente:'pendiente'}[job.status]||job.status)+(job.error?' - '+job.error:'')).join('. ');
      $('requests-status').textContent=summary;
      notice(summary,jobs.some(job=>job.status!=='enviado'));
      await open(id);
      if(bootstrap.Tab)bootstrap.Tab.getOrCreateInstance($('request-tab-mail-button')).show();
     }catch(error){$('request-mail-recovery-status').textContent=error.status===404?'Actualiza Code.gs y publica una nueva versión de la implementación de Apps Script para recuperar los avisos.':error.message;}
     finally{button.disabled=false;saving=false;}
    });
    form.addEventListener('input',()=>{if(!saving)pending=null;});
    form.addEventListener('change',()=>{if(!saving)pending=null;});
    form.addEventListener('submit',async event=>{
     event.preventDefault();if(saving||!form.reportValidity())return;
     pending ||= {...Object.fromEntries(new FormData(form)),version:row.version,mutationId:window.crypto.randomUUID()};
     saving=true;const controls=[...form.elements].filter(control=>!control.disabled);controls.forEach(control=>control.disabled=true);$('request-reload').disabled=true;
     $('request-save-status').textContent='Guardando cambios y procesando notificaciones…';
     let saved=false;
     try{
      const result=await api('/admin/solicitudes/'+encodeURIComponent(id),{method:'PUT',body:pending});
      saved=true;
      pending=null;row.version=result.version;
      const deliveries=result.notifications||[];
      const descriptions=deliveries.map(job=>({solicitud_seguimiento:'Cliente',solicitud_profesional:'Profesional',solicitud_equipo:'Devarelo'}[job.kind]||'Destinatario')+' ('+job.recipient+'): '+({enviado:'Google aceptó el envío; la entrega en bandeja no está confirmada',pendiente:'pendiente de envío',fallido:'envío fallido'}[job.status]||job.status)+(job.error?' — '+job.error:''));
      const resultText=!result.notified?'Nota interna guardada. No se generaron correos.':descriptions.length?'Cambios guardados. '+descriptions.join('. '):'Cambios guardados. Revisa la pestaña Correos para confirmar los envíos.';
      $('request-save-status').textContent=resultText;
      $('requests-status').textContent=resultText;
      notice(resultText,deliveries.some(job=>job.status!=='enviado'));
      await load();saving=false;await open(id);
      if(deliveries.some(job=>job.status!=='enviado')&&bootstrap.Tab)bootstrap.Tab.getOrCreateInstance($('request-tab-mail-button')).show();
     }catch(error){$('request-save-status').textContent=saved?'Los cambios quedaron guardados, pero no pudimos actualizar la vista. Usa “Actualizar expediente” antes de hacer otro cambio.':error.message+(error.status===409?' Usa “Actualizar expediente” para revisar la última versión.':' Si hubo un problema de conexión, puedes reintentar sin duplicar el cambio.');}
     finally{controls.forEach(control=>control.disabled=false);if(saved){const submit=form.querySelector?.('button[type="submit"]');if(submit)submit.disabled=true;}const reload=$('request-reload');if(reload)reload.disabled=false;saving=false;}
    });
   }catch(error){$('request-detail').textContent=error.message;notice(error.message,true);}
   finally{loading=false;}
  }
  $('requests-search').addEventListener('input',render);$('requests-state').addEventListener('change',render);$('requests-type').addEventListener('change',render);
  $('requests-table').addEventListener('click',event=>{const action=event.target.closest('[data-request-id]');if(action)open(action.dataset.requestId);});
  $('requests-refresh').addEventListener('click',async event=>{event.currentTarget.disabled=true;try{await Promise.all([load(),loadStorage()]);$('requests-status').textContent='Listado actualizado.';}catch(error){$('requests-status').textContent=error.message;}finally{event.currentTarget.disabled=false;}});
  await Promise.all([load(),loadStorage()]);const id=new URLSearchParams(window.location.search).get('id');if(id)await open(id);
 };
})();
