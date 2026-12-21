(() => {
 const button=document.getElementById('toggle-password'),input=document.getElementById('access-password');
 if(!button||!input)return;
 button.addEventListener('click',()=>{
  const visible=input.type==='password';input.type=visible?'text':'password';
  button.setAttribute('aria-pressed',String(visible));button.setAttribute('aria-label',visible?'Ocultar contraseña':'Mostrar contraseña');
  button.querySelector('i').className=visible?'bi bi-eye-slash':'bi bi-eye';
 });
})();
