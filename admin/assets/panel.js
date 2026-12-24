(() => {
 const portalBase=new URL('../../',document.currentScript.src).pathname;
 const page=document.body.dataset.adminPage;
 const $=id=>document.getElementById(id);
 $('auth-form')?.addEventListener('submit',event=>event.preventDefault());
 const localLinks=html=>html.replaceAll('${portalBase}',portalBase);
 const e=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const icon=name=>`<i class="bi bi-${name}" aria-hidden="true"></i>`;
 const labels={nueva:'Nueva',en_revision:'En revisión',preseleccionada:'Preseleccionada',seleccionada:'Seleccionada',no_seleccionada:'No seleccionada',retirada:'Retirada',borrador:'Borrador',abierta:'Publicada',cerrada:'Cerrada',pendiente:'Pendiente',enviando:'Enviando',enviado:'Enviado',fallido:'Fallido'};
 const areas={distribucion:'Distribuidores',desarrollo:'Desarrollo',calidad:'Validación y calidad',otros:'Otros perfiles'};
 const person=(row,href='')=>{const initials=String(row.name||'P').trim().split(/\s+/).slice(0,2).map(part=>Array.from(part)[0]).join('').toUpperCase();return `<div class="workspace-person"><span class="workspace-person-avatar" aria-hidden="true">${e(initials)}</span><div>${href?`<a class="text-decoration-none" href="${e(href)}"><strong>${e(row.name)}</strong></a>`:`<strong>${e(row.name)}</strong>`}<small>${e(row.email)}</small></div></div>`;};
 const badge=value=>`<span class="admin-badge ${['seleccionada','abierta','enviado'].includes(value)?'green':['nueva','preseleccionada'].includes(value)?'blue':['fallido','no_seleccionada'].includes(value)?'red':['pendiente','en_revision'].includes(value)?'amber':''}">${e(labels[value]||value)}</span>`;
 const date=value=>value?new Intl.DateTimeFormat('es-CO',{day:'2-digit',month:'short',year:'numeric',timeZone:'America/Bogota'}).format(new Date(value)):'—';
 const empty=(columns,message,kind='inbox')=>`<tr><td colspan="${columns}" class="empty-row">${icon(kind)}${e(message)}</td></tr>`;
 let csrf='',noticeTimer;
 function notice(text,error=false){const node=$('admin-notice');if(!node)return;clearTimeout(noticeTimer);node.textContent=text;node.classList.toggle('error',error);node.hidden=false;noticeTimer=setTimeout(()=>node.hidden=true,6500);}
 async function api(route,{method='GET',body}={}){
  let result;try{result=await window.DevareloAPI(route,{method,body});}catch(error){if(error.status===401&&!['login','activar'].includes(page))window.location.href=portalBase+'admin/login.html';throw error;}
  return result;
 }
 const updateCollectionCount=count=>{const node=$('collection-count');if(node)node.textContent=count+' '+(count===1?'registro':'registros');};
 const formObject=form=>Object.fromEntries(new FormData(form));
 const alertBox=(text,success=false)=>localLinks(`<div class="admin-alert${success?' success':''}">${icon(success?'check2-circle':'info-circle')}<span>${text}</span></div>`);
 async function authenticate(){
  if(page==='activar'){window.location.replace(portalBase+'admin/login.html');return false;}
  const state=await api('/auth/session');csrf=state.csrf;
  if(['login','activar'].includes(page)){
   if(state.authenticated){window.location.replace(portalBase+'admin/resumen.html');return false;}
   const form=$('auth-form');
   if(page==='activar'&&(!state.setupRequired||!new URLSearchParams(location.search).get('token'))){$('auth-status').textContent=state.setupRequired?'Abre el enlace privado de activación que se creó en tu equipo.':'La cuenta ya está creada. Inicia sesión.';form.querySelector('button[type=submit]').disabled=true;return false;}
   if(page==='login'&&state.setupRequired)$('auth-status').textContent='Primero activa el panel desde el archivo privado de primer acceso.';
   form.addEventListener('submit',async event=>{
    event.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('button[type=submit]');button.disabled=true;$('auth-status').textContent='Comprobando acceso…';
    try{const body=formObject(form);if(page==='activar')body.activationToken=new URLSearchParams(location.search).get('token');await api(page==='activar'?'/auth/setup':'/auth/login',{method:'POST',body});window.location.replace(portalBase+'admin/resumen.html');}catch(error){$('auth-status').textContent=error.message;button.disabled=false;}
   });return false;
  }
  if(!state.authenticated){window.location.replace(portalBase+'admin/login.html');return false;}
  $('admin-username').textContent=state.user.username;
  $('logout').addEventListener('click',async()=>{try{await api('/auth/logout',{method:'POST',body:{}});window.location.replace(portalBase+'admin/login.html');}catch(error){notice(error.message,true);}});
  $('admin-global-search').addEventListener('submit',event=>{event.preventDefault();window.location.href=portalBase+'admin/postulaciones.html?q='+encodeURIComponent(new FormData(event.currentTarget).get('q')||'');});
  return true;
 }
 async function overview(){
  const [data,applications]=await Promise.all([api('/admin/resumen'),api('/admin/postulaciones')]);
  const today=$('admin-today');if(today)today.textContent=new Intl.DateTimeFormat('es-CO',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'America/Bogota'}).format(new Date());
  const pipeline=$('pipeline-summary');if(pipeline)pipeline.innerHTML=['nueva','en_revision','preseleccionada','seleccionada','no_seleccionada','retirada'].map(state=>{const count=applications.filter(row=>row.status===state).length;const percent=applications.length?Math.round(count/applications.length*100):0;return `<div class="workspace-stage"><div class="workspace-stage-heading"><span>${e(labels[state])}</span><strong>${count}</strong></div><div class="workspace-stage-track" role="progressbar" aria-label="${e(labels[state])}" aria-valuemin="0" aria-valuemax="${Math.max(1,applications.length)}" aria-valuenow="${count}"><span style="width:${percent}%"></span></div></div>`;}).join('');
  $('dashboard-metrics').innerHTML=[['clipboard-check','Solicitudes de clientes',data.counts.solicitudes||0,`${data.counts.solicitudes_pendientes||0} en seguimiento`],['briefcase','Ofertas publicadas',data.counts.ofertas,'Visibles en el portal'],['people','Postulaciones',data.counts.postulaciones,`${data.counts.nuevas} por revisar`],['person-check','Seleccionadas',data.counts.seleccionadas,'Decisiones de tu equipo'],['collection','Banco de talento',data.counts.banco,'Perfiles autorizados']].map(([i,label,count,sub])=>`<article class="admin-metric"><div class="admin-metric-top"><span>${label}</span>${icon(i)}</div><strong>${count}</strong><small>${sub}</small></article>`).join('');
  if(data.counts.nuevas){$('sidebar-new-count').textContent=data.counts.nuevas;$('sidebar-new-count').hidden=false;}
  if(!data.smtpConfigured)$('mail-setup-notice').innerHTML=alertBox('Conecta el envío de correo para notificar a los candidatos. Las confirmaciones permanecen pendientes. <a href="${portalBase}admin/configuracion.html">Configurar correo '+icon('arrow-right')+'</a>');
  $('recent-applications').innerHTML=data.recent.length?data.recent.map(row=>`<tr><td>${person(row,portalBase+'admin/postulaciones.html?id='+encodeURIComponent(row.id))}</td><td>${e(areas[row.area])}</td><td>${badge(row.status)}</td><td>${date(row.created_at)}</td></tr>`).join(''):empty(4,'Las nuevas postulaciones aparecerán aquí.','people');
 }
 let offers=[];
 function renderOffers(){
  const search=$('offers-search').value.toLowerCase(),state=$('offers-state').value;
  const filtered=offers.filter(offer=>(!state||offer.estado===state)&&`${offer.titulo} ${areas[offer.area]}`.toLowerCase().includes(search));
  updateCollectionCount(filtered.length);
  $('offers-table').innerHTML=filtered.length?filtered.map(offer=>`<tr><td><strong>${e(offer.titulo)}</strong><small>${e(offer.id)}</small></td><td>${e(areas[offer.area])}</td><td>${badge(offer.estado)}</td><td>${offer.postulaciones}</td><td>${date(offer.updated_at)}</td><td><button class="row-action" data-offer-edit="${e(offer.id)}">${icon('pencil-square')}Editar</button>${offer.estado!=='borrador'?` <a class="row-action" href="${portalBase}html/trabaja-con-nosotros/trabaja-con-nosotros.html?oferta=${encodeURIComponent(offer.id)}#oportunidades" target="_blank" rel="noopener" aria-label="Ver oferta publicada">${icon('box-arrow-up-right')}</a>`:''}</td></tr>`).join(''):empty(6,offers.length?'No hay ofertas que coincidan.':'Aún no has creado ofertas. Empieza con “Crear oferta”.','briefcase');
 }
 function openOffer(id){
  const form=$('offer-form');for(const input of form.elements){if(input.name){input.setCustomValidity('');input.classList.remove('is-invalid');input.removeAttribute('aria-invalid');}}form.reset();form.dataset.editing=id||'';$('offer-form-status').textContent='';
  const found=offers.find(offer=>offer.id===id);
  $('offer-modal-title').textContent=found?'Editar oportunidad':'Nueva oportunidad';
  for(const input of form.elements){if(!input.name)continue;input.disabled=false;if(found&&Object.hasOwn(found,input.name))input.value=Array.isArray(found[input.name])?found[input.name].join('\n'):found[input.name];}
  form.elements.id.readOnly=Boolean(found);
  bootstrap.Modal.getOrCreateInstance($('offer-modal')).show();
 }
 async function offerPage(){
  const offerForm=$('offer-form');
  const clearField=input=>{input.setCustomValidity('');input.classList.remove('is-invalid');input.removeAttribute('aria-invalid');};
  offerForm.addEventListener('input',event=>{if(event.target.name)clearField(event.target);});
  offerForm.addEventListener('change',event=>{if(event.target.name)clearField(event.target);});
  async function load(){offers=await api('/admin/ofertas');renderOffers();}
  await load();$('new-offer').addEventListener('click',()=>openOffer());$('offers-search').addEventListener('input',renderOffers);$('offers-state').addEventListener('change',renderOffers);
  $('offers-table').addEventListener('click',event=>{const action=event.target.closest('[data-offer-edit]');if(action)openOffer(action.dataset.offerEdit);});
  $('offer-form').addEventListener('submit',async event=>{
   event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const button=form.querySelector('button[type=submit]');button.disabled=true;
   const body=formObject(form);for(const field of ['funciones','requisitos','condiciones'])body[field]=(body[field]||'').split('\n').map(text=>text.trim()).filter(Boolean);
   try{await api('/admin/ofertas'+(form.dataset.editing?'/'+encodeURIComponent(form.dataset.editing):''),{method:form.dataset.editing?'PUT':'POST',body});bootstrap.Modal.getInstance($('offer-modal')).hide();await load();notice(body.estado==='abierta'?'Oferta guardada y publicada en el portal.':'Cambios guardados.');}catch(error){$('offer-form-status').textContent=error.message;for(const [name,message] of Object.entries(error.fields||{})){const input=form.elements.namedItem(name);if(input){input.setCustomValidity(message);input.classList.add('is-invalid');input.setAttribute('aria-invalid','true');}}const first=form.querySelector('.is-invalid');if(first){first.focus();first.reportValidity();}$('offer-form-status').style.whiteSpace='pre-line';}finally{button.disabled=false;}
  });
  if(new URLSearchParams(location.search).get('nueva'))openOffer();
 }
 async function applications(){
  const query=new URLSearchParams(location.search);$('applications-search').value=query.get('q')||'';
  async function load(){
   const params=new URLSearchParams({q:$('applications-search').value,estado:$('applications-state').value,area:$('applications-area').value});
   const rows=await api('/admin/postulaciones?'+params);
   updateCollectionCount(rows.length);
   $('applications-table').innerHTML=rows.length?rows.map(row=>`<tr><td>${person(row)}</td><td>${e(areas[row.area])}</td><td><span class="admin-badge ${row.email_verified?'green':'amber'}">${icon(row.email_verified?'check2-circle':'clock')}${row.email_verified?'Verificado':'Sin verificar'}</span></td><td>${badge(row.status)}</td><td>${date(row.created_at)}</td><td><button class="row-action" data-application="${e(row.id)}">Revisar ${icon('arrow-right')}</button></td></tr>`).join(''):empty(6,'No hay postulaciones con estos filtros.','people');
  }
  let timer;$('applications-search').addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(()=>load().catch(error=>notice(error.message,true)),250);});for(const id of ['applications-state','applications-area'])$(id).addEventListener('change',()=>load().catch(error=>notice(error.message,true)));
  $('applications-table').addEventListener('click',event=>{const action=event.target.closest('[data-application]');if(action)showApplication(action.dataset.application).catch(error=>notice(error.message,true));});
  async function showApplication(id){
   const [row,currentOffers]=await Promise.all([api('/admin/postulaciones/'+encodeURIComponent(id)),api('/admin/ofertas').catch(()=>[])]);
   row.offerTitle=row.offerTitle||currentOffers.find(offer=>offer.id===row.offer_id)?.titulo;
   $('application-detail').innerHTML=window.renderDevareloApplicant(row);
   $('download-cv').addEventListener('click',async event=>{event.preventDefault();try{const file=await api('/admin/postulaciones/'+id+'/cv');const bytes=Uint8Array.from(atob(file.base64),c=>c.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch(error){notice(error.message,true);}});
   bootstrap.Offcanvas.getOrCreateInstance($('application-drawer')).show();
   $('resend-confirmation')?.addEventListener('click',async event=>{event.currentTarget.disabled=true;try{await api('/admin/postulaciones/'+id+'/confirmacion',{method:'POST',body:{}});notice('Confirmación añadida a la cola de correo.');}catch(error){notice(error.message,true);}finally{event.currentTarget.disabled=false;}});
   $('review-form').addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget,button=form.querySelector('button[type=submit]');button.disabled=true;try{await api('/admin/postulaciones/'+id,{method:'PUT',body:{status:form.elements.status.value,notes:form.elements.notes.value,notify:form.elements.notify.checked,includeBank:!form.elements.includeBank.disabled&&form.elements.includeBank.checked}});notice('Revisión guardada. Las notificaciones solicitadas quedan en el centro de correos.');await load();await showApplication(id);}catch(error){$('review-status').textContent=error.message;}finally{button.disabled=false;}});
  }
  await load();if(query.get('id'))await showApplication(query.get('id'));
 }
 async function bankPage(){
  let rows=[];
  function render(){const search=$('bank-search').value.toLowerCase(),filtered=rows.filter(row=>`${row.name} ${row.email} ${row.company}`.toLowerCase().includes(search));updateCollectionCount(filtered.length);$('bank-table').innerHTML=filtered.length?filtered.map(row=>`<tr><td><strong>${e(row.name)}</strong><small>Perfil autorizado</small></td><td>${e(row.email)}<small>${e(row.phone)}</small></td><td>${e(row.company||'—')}</td><td>${row.applications}</td><td>${date(row.updated_at)}</td><td><a class="row-action" href="${portalBase}admin/postulaciones.html?q=${encodeURIComponent(row.email)}">Ver perfil</a> <button class="row-action" data-bank-remove="${e(row.id)}" aria-label="Retirar del banco">${icon('archive')}</button></td></tr>`).join(''):empty(6,'El banco mostrará los perfiles que incorpores después de revisarlos.','collection');}
  async function load(){rows=await api('/admin/banco');render();}await load();$('bank-search').addEventListener('input',render);
  $('bank-table').addEventListener('click',async event=>{const button=event.target.closest('[data-bank-remove]');if(!button||!window.confirm('¿Retirar este perfil del banco? Sus postulaciones se conservarán.'))return;try{await api('/admin/banco/'+button.dataset.bankRemove,{method:'PUT',body:{}});await load();notice('Perfil retirado del banco.');}catch(error){notice(error.message,true);}});
 }
 async function mailPage(){
  async function load(){const data=await api('/admin/correos');$('process-mail').disabled=!data.configured;$('mail-status-banner').innerHTML=data.configured?alertBox('El canal de envío está configurado. Consulta el estado de cada mensaje en el historial.',true):alertBox('El envío aún no está conectado. Los mensajes se conservan en cola. <a href="${portalBase}admin/configuracion.html">Configurar correo</a>');$('mail-table').innerHTML=data.jobs.length?data.jobs.map(job=>`<tr><td><strong>${e(job.recipient)}</strong></td><td>${e(job.subject)}<small>${e(job.error||({acuse:'Recepción y validación de correo',seleccion:'Notificación de selección',aviso_interno:'Aviso al equipo',solicitud_interna:'Nueva solicitud de servicio',solicitud_acuse:'Recibido de solicitud',solicitud_seguimiento:'Seguimiento al cliente',solicitud_profesional:'Notificaci?n al profesional',solicitud_equipo:'Seguimiento para Devarelo'}[job.kind]||job.kind))}</small></td><td>${badge(job.status)}</td><td>${job.attempts}</td><td>${date(job.sent_at||job.created_at)}</td><td>${job.status==='fallido'?`<button class="row-action" data-mail-retry="${e(job.id)}">${icon('arrow-repeat')}Reintentar</button>`:'—'}</td></tr>`).join(''):empty(6,'Las confirmaciones y notificaciones aparecerán aquí.','envelope');}
  await load();$('process-mail').addEventListener('click',async event=>{event.currentTarget.disabled=true;try{const result=await api('/admin/correos/procesar',{method:'POST',body:{}});notice(result.configured?`Se procesaron ${result.processed} mensajes. Consulta sus estados.`:'Configura el envío antes de procesar mensajes.');await load();}catch(error){notice(error.message,true);}finally{await load();}});
  $('mail-table').addEventListener('click',async event=>{const button=event.target.closest('[data-mail-retry]');if(!button)return;button.disabled=true;try{await api('/admin/correos/'+button.dataset.mailRetry+'/reintentar',{method:'POST',body:{}});await load();notice('Mensaje pendiente de un nuevo intento.');}catch(error){notice(error.message,true);button.disabled=false;}});
 }
 async function settings(){
  const config=await api('/admin/configuracion');
  $('mail-channel-status').textContent=config.configured?'Canal disponible. Puedes consultar su cuota antes de procesar los mensajes.':'El canal requiere atenci?n. Comprueba su disponibilidad para conocer el estado.';
  $('verify-smtp').addEventListener('click',async event=>{const button=event.currentTarget;button.disabled=true;$('settings-status').textContent='Consultando disponibilidad?';try{const result=await api('/admin/configuracion/verificar',{method:'POST',body:{}});$('settings-status').textContent=result.message;}catch(error){$('settings-status').textContent=error.message;}finally{button.disabled=false;}});
  $('password-form').addEventListener('submit',async event=>{event.preventDefault();const form=event.currentTarget;if(!form.reportValidity())return;const button=form.querySelector('button[type=submit]');button.disabled=true;try{await api('/auth/password',{method:'POST',body:formObject(form)});form.reset();window.location.replace(portalBase+'admin/login.html');}catch(error){$('password-status').textContent=error.message;}finally{button.disabled=false;}});
 }

 (async()=>{if(!await authenticate())return;const handlers={solicitudes:()=>window.initDevareloRequests({api,notice}),resumen:overview,ofertas:offerPage,postulaciones:applications,'banco-talento':bankPage,correos:mailPage,configuracion:settings};await handlers[page]?.();})().catch(error=>{if($('auth-status'))$('auth-status').textContent=error.message;else notice(error.message,true);});
})();
