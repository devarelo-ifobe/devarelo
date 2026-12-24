(() => {
 const form=document.getElementById('career-form');if(!form)return;
 const area=document.getElementById('career-area'),status=document.getElementById('career-status'),cv=document.getElementById('career-cv');
 const requested=new URLSearchParams(window.location.search).get('oferta');
 let selectedOffer=(window.portalOffers||[]).find(offer=>offer.id===requested);
 let submitting=false,offerUnavailable=false;
 const context=document.getElementById('career-offer-context');
 const fields=form.querySelector('.row');if(fields?.nodeType===1)form.insertBefore(context,fields);
 window.addEventListener('Devarelo:offer',event=>{
  if(submitting)return;selectedOffer=event.detail;offerUnavailable=false;area.value=selectedOffer.area;area.disabled=true;
  context.textContent='Te estás postulando únicamente a: '+selectedOffer.titulo;context.hidden=false;
  const heading=form.querySelector('h3');if(heading)heading.textContent='Postúlate a esta vacante';
 });
 window.addEventListener('Devarelo:offer-unavailable',()=>{offerUnavailable=true;selectedOffer=undefined;context.textContent='Esta vacante ya no está disponible. Selecciona otra convocatoria.';context.hidden=false;});
 window.addEventListener('Devarelo:offers-error',()=>{if(requested)offerUnavailable=true;});
 if(selectedOffer){area.value=selectedOffer.area;area.disabled=true;context.textContent=`Te estás postulando únicamente a: ${selectedOffer.titulo}`;context.hidden=false;}
 function selectArea(value){area.value=selectedOffer?selectedOffer.area:value;}
 document.querySelectorAll('[data-career-area]').forEach(link=>link.addEventListener('click',()=>selectArea(link.dataset.careerArea)));
 area.addEventListener('change',()=>selectArea(area.value));
 const filter=document.getElementById('offer-area');
 if(filter)filter.addEventListener('change',()=>{let count=0;document.querySelectorAll('[data-offer-area]').forEach(card=>{card.hidden=filter.value!=='todos'&&filter.value!==card.dataset.offerArea;if(!card.hidden)count++;});document.getElementById('offer-count').textContent=`${count} ${count===1?'oportunidad disponible':'oportunidades disponibles'}`;document.getElementById('offers-empty').hidden=count!==0;});
 cv.addEventListener('change',()=>{const file=cv.files[0];document.getElementById('career-file-status').textContent=file?`${file.name} · ${(file.size/1024).toFixed(0)} KB`:'';});
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(submitting)return;
  if(offerUnavailable||(requested&&!selectedOffer)){status.textContent='Selecciona una vacante disponible antes de enviar tu postulación.';return;}
  if(!form.reportValidity())return;
  const file=cv.files[0];if(!file||!file.name.toLowerCase().endsWith('.pdf')||file.size>5*1024*1024){status.textContent='Adjunta una hoja de vida en PDF de máximo 5 MB.';return;}
  const button=form.querySelector('button[type=submit]');submitting=true;button.disabled=true;status.textContent='Registrando tu postulación y hoja de vida…';
  try{
   const data=new FormData(form);if(selectedOffer){data.set('oferta',selectedOffer.id);data.set('area',selectedOffer.area);}
   const result=await window.DevareloAPI('/postulaciones',{method:'POST',body:data});if(!result.accepted)throw Error(result.error||'No pudimos registrar tu postulación.');
   status.textContent=`Postulación recibida${selectedOffer?' para '+selectedOffer.titulo:''}. Referencia: ${result.reference}. ${result.confirmationStatus==='enviado'?'Enviamos un correo confirmando la recepción de tus datos.':'El correo de recibido está pendiente de envío; tu postulación ya quedó registrada.'}`;
   status.classList.add('career-submit-success');form.reset();document.getElementById('career-file-status').textContent='';if(selectedOffer)area.value=selectedOffer.area;
  }catch(error){status.textContent=error instanceof TypeError?'No pudimos conectar con el portal. Intenta nuevamente o contáctanos por WhatsApp.':error.message;status.classList.remove('career-submit-success');}
  finally{submitting=false;button.disabled=false;}
 });
})();
