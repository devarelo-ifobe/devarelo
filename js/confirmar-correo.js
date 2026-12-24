(() => {
 const button=document.getElementById('confirm-email'),status=document.getElementById('confirmation-status');
 const token=new URLSearchParams(location.search).get('token');
 if(!token){button.disabled=true;status.textContent='Abre el enlace que recibiste por correo para confirmar tu dirección.';return;}
 button.addEventListener('click',async()=>{
  button.disabled=true;status.textContent='Confirmando tu dirección…';
  try{await window.DevareloAPI('/postulaciones/confirmar',{method:'POST',body:{token}});status.textContent='Correo confirmado. Tu postulación está disponible para revisión por el equipo de Devarelo.';button.textContent='Correo confirmado';history.replaceState(null,'',location.pathname);}catch(error){status.textContent=error.message;button.disabled=false;}
 });
})();
