const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const config=JSON.parse(fs.readFileSync('data/contacto.json','utf8'));
const products=JSON.parse(fs.readFileSync('data/proyectos.json','utf8'));
const code=fs.readFileSync('js/contacto.js','utf8');
async function verify(channel,options={}){
 let listener,opened,fetches=0;
 const status={textContent:''},followup={hidden:true},link={};
 const fields={nombre:'Ana Pérez',correo:'ana@example.com',empresa:'Compañía & Asociados',telefono:'300 123 4567',servicio:'Desarrollo web',producto:'inventori',mensaje:'Quiero conocer Inventory y sus condiciones para mi empresa.'};
 const form={reportValidity:()=>options.valid!==false,addEventListener:(name,fn)=>listener=fn};
 const nodes={'contact-form':form,'form-status':status,'contact-followup':followup,'contact-followup-link':link};
 const localConfig={...config,email:'contacto@example.com',whatsappURL:'https://wa.me/573127947484'};
 const location={};
 const context=vm.createContext({window:{portalContact:localConfig,portalProjects:products,location,open:(...args)=>opened=args},portalRoot:new URL('https://portal.local/'),FormData:class{get(key){return fields[key];}},URL,encodeURIComponent,fetch:async()=>{fetches++;return{ok:!options.fail,json:async()=>({accepted:!options.fail,confirmationSent:!options.confirmationFail})};},document:{getElementById:id=>nodes[id]}});
 context.window.addEventListener=()=>{};context.window.zentrixAPI=async(route,options)=>{const response=await context.fetch(route,options);const result=await response.json();if(!response.ok)throw Error(result.error||'Fallo simulado');return result;};
 vm.runInContext(code,context);
 const submitter={value:channel,disabled:false};
 await listener({preventDefault(){},currentTarget:form,submitter});
 if(options.valid===false){assert.equal(opened,undefined);assert.equal(fetches,0);return;}
 if(channel==='whatsapp'){
  const url=new URL(opened[0]);assert.equal(url.hostname,'wa.me');assert.equal(url.pathname,'/573127947484');assert.ok(url.searchParams.get('text').includes('Ana Pérez'));assert.ok(url.searchParams.get('text').includes('Inventory'));assert.ok(status.textContent.includes('Aún no confirmamos'));assert.equal(followup.hidden,false);
 }else if(channel==='correo'){
  assert.ok(location.href.startsWith('mailto:contacto@example.com?subject='));assert.ok(decodeURIComponent(location.href).includes('Compañía & Asociados'));assert.ok(status.textContent.includes('Completa el envío'));assert.equal(followup.hidden,false);
 }else{
  assert.equal(fetches,1);assert.equal(submitter.disabled,false);
  if(options.fail)assert.ok(status.textContent.includes('No pudimos confirmar'));
  else if(options.confirmationFail)assert.ok(status.textContent.includes('No fue posible enviar la confirmación'));
  else assert.ok(status.textContent.includes('Recibimos tu consulta'));
 }
}
(async()=>{await verify('whatsapp');await verify('correo');await verify('whatsapp',{valid:false});await verify('automatico');await verify('automatico',{fail:true});await verify('automatico',{confirmationFail:true});console.log('OK: mensaje de WhatsApp, correo preparado, validación y estados de envío/confirmación. Pruebas simuladas; no se enviaron mensajes.');})().catch(error=>{console.error(error);process.exitCode=1;});
