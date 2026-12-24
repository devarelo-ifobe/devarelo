(() => {
 const key='Devarelo.apps.session';
 window.DevareloAPI=async(route,{method='GET',body}={})=>{
  const url=window.Devarelo_APPS_SCRIPT_URL;
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url||''))throw Error('Falta conectar Google Sheets: configura la URL de Apps Script en js/apps-script-config.js.');
  let data=body||{};
  if(body instanceof FormData){
   data=Object.fromEntries(body);
   const file=body.get('cv');
   if(file instanceof File&&file.size){
    data.cv={name:file.name,base64:await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=()=>reject(Error('No se pudo leer el PDF.'));reader.readAsDataURL(file);})};
   }
  }
  let response;
  try{response=await fetch(url,{method:'POST',redirect:'follow',credentials:'omit',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({route,method,body:data,token:sessionStorage.getItem(key)||''})});}
  catch{throw Error('No se pudo conectar con Apps Script. Comprueba la conexión y que el despliegue permita el acceso a cualquier usuario.');}
  let result;try{result=await response.json();}catch{throw Error('Apps Script no devolvió JSON. Revisa la URL /exec y los permisos del despliegue.');}
  if(!response.ok||!result.ok){if(result.status===401)sessionStorage.removeItem(key);const error=Error(result.error||'No se pudo completar la operación.');error.status=result.status;error.fields=result.fields;throw error;}
  if(result.data?.token)sessionStorage.setItem(key,result.data.token);
  if(route==='/auth/logout')sessionStorage.removeItem(key);
  return result.data;
 };
})();
