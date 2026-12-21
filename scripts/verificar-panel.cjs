const fs=require('fs'),path=require('path'),os=require('os'),assert=require('node:assert/strict');
const {createApplication}=require('../backend/aplicacion.cjs');
const directory=fs.mkdtempSync(path.join(os.tmpdir(),'zentrix-panel-test-'));
const projectRoot=path.resolve(__dirname,'..');
const iconCSS=fs.readFileSync(path.join(projectRoot,'assets/vendor/bootstrap-icons/bootstrap-icons.min.css'),'utf8');
for(const name of fs.readdirSync(path.join(projectRoot,'admin')).filter(file=>file.endsWith('.html'))){
 const html=fs.readFileSync(path.join(projectRoot,'admin',name),'utf8');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,'Título de '+name);
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)){const target=match[1].split('?')[0];assert.ok(fs.existsSync(path.join(projectRoot,target==='/'?'index.html':target.slice(1))),'Recurso del panel: '+target);}
 for(const match of html.matchAll(/\bbi-([a-z0-9-]+)/g))assert.ok(iconCSS.includes('.bi-'+match[1]+'::before'),'Icono del panel: '+match[1]);
}
let instance,server,base,failMail=false;const sent=[],published=[];
const transport={async sendMail(message){if(failMail)throw Object.assign(Error('Fallo simulado'),{code:'EAUTH'});sent.push(message);return{accepted:[message.to],rejected:[]};},async verify(){return true;}};
const cookies=new Map();let csrf='';
async function start(){instance=createApplication({privateDirectory:directory,mailTransport:transport,disableWorker:true,seedOffers:[],publishOffers:offers=>published.push(offers)});server=instance.app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));base='http://127.0.0.1:'+server.address().port;}
async function request(route,{method='GET',body,form,noCSRF=false,anonymous=false,headers={}}={}){
 const combined={...headers};if(!anonymous&&cookies.size)combined.Cookie=[...cookies].map(([key,value])=>`${key}=${value}`).join('; ');if(!noCSRF&&csrf)combined['x-csrf-token']=csrf;if(body)combined['Content-Type']='application/json';
 const response=await fetch(base+route,{method,headers:combined,body:form|| (body?JSON.stringify(body):undefined),redirect:'manual'});
 if(!anonymous)for(const cookie of response.headers.getSetCookie()){const pair=cookie.split(';')[0],index=pair.indexOf('=');cookies.set(pair.slice(0,index),pair.slice(index+1));}
 const content=response.headers.get('content-type')||'';const data=content.includes('application/json')?await response.json():await response.text();if(data?.csrf&&!anonymous)csrf=data.csrf;
 return{status:response.status,data,headers:response.headers};
}
function application({email='perfil@example.com',name='Perfil de prueba',offer='oferta-integracion',bank=true,badPDF=false}={}){
 const form=new FormData();for(const [key,value] of Object.entries({nombre:name,correo:email,area:'desarrollo',mensaje:'Me interesa participar y compartir mi experiencia en software.',empresa:'Equipo de prueba',portafolio:'https://example.com/perfil',telefono:'3001234567',consentimiento:'true',banco:bank?'true':'false',oferta:offer,sitio:''}))form.set(key,value);
 form.set('cv',new Blob([badPDF?'esto no es un PDF':'%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF'],{type:'application/pdf'}),'perfil.pdf');return form;
}
function tokenFor(id){const body=instance.store.db.prepare("SELECT body FROM mail_jobs WHERE application_id=? AND kind='acuse' ORDER BY created_at DESC LIMIT 1").get(id).body;return body.match(/token=([A-Za-z0-9_-]{43})/)[1];}
async function stop(){if(server)await new Promise(resolve=>server.close(resolve));server=null;instance?.close();instance=null;}
(async()=>{
 await start();
 assert.equal((await request('/admin/assets/panel.css',{anonymous:true})).status,200);
 assert.equal((await request('/api/admin/ofertas',{anonymous:true})).status,401);assert.equal((await request('/admin/postulaciones.html',{anonymous:true})).status,302);
 for(const route of ['/.private/zentrix.sqlite','/.private/activation-token','/backend/aplicacion.cjs','/data/contacto.json'])assert.equal((await request(route,{anonymous:true})).status,404);
 const state=await request('/api/auth/session');assert.equal(state.data.setupRequired,true);const activationToken=fs.readFileSync(instance.store.tokenFile,'utf8');
 let response=await request('/api/auth/setup',{method:'POST',body:{username:'prueba.admin',password:'PruebaSegura2026!Panel',confirmation:'PruebaSegura2026!Panel',activationToken}});assert.equal(response.status,201);assert.ok(!fs.existsSync(instance.store.tokenFile));
 assert.equal((await request('/api/auth/setup',{method:'POST',body:{activationToken}})).status,403);
 assert.equal((await request('/api/admin/ofertas',{method:'POST',noCSRF:true,body:{}})).status,403);
 assert.equal((await request('/api/admin/ofertas',{method:'POST',headers:{Origin:'https://otro-sitio.example'},body:{}})).status,403);
 const offer={id:'oferta-integracion',titulo:'Oferta de prueba',area:'desarrollo',estado:'abierta',resumen:'Se utiliza solo en la prueba aislada.',descripcion:'No se publica en el portal real.',modalidad:'Remoto',vinculacion:'Por proyecto',ubicacion:'',funciones:['Revisar funcionalidades'],requisitos:['Experiencia relevante'],condiciones:[]};
 response=await request('/api/admin/ofertas',{method:'POST',body:offer});assert.equal(response.status,201);assert.equal(published.at(-1)[0].titulo,offer.titulo);assert.equal((await request('/api/ofertas',{anonymous:true})).data.length,1);
 assert.equal((await request('/api/admin/ofertas',{method:'POST',body:{...offer,id:'../fuera'}})).status,400);
 response=await request('/api/postulaciones',{method:'POST',form:application({badPDF:true}),anonymous:true});assert.equal(response.status,400);
 response=await request('/api/postulaciones',{method:'POST',form:application(),anonymous:true});assert.equal(response.status,201);const id=response.data.reference;assert.equal(response.data.confirmationStatus,'pendiente');
 const row=instance.store.db.prepare('SELECT * FROM applications WHERE id=?').get(id);assert.ok(fs.existsSync(path.join(directory,'hojas-de-vida',row.cv_file)));
 assert.equal((await request('/api/admin/postulaciones/'+id+'/cv',{anonymous:true})).status,401);response=await request('/api/admin/postulaciones/'+id+'/cv');assert.equal(response.status,200);assert.ok(response.headers.get('content-disposition').startsWith('attachment'));
 assert.equal((await request('/api/admin/postulaciones/'+id,{method:'PUT',body:{status:'seleccionada',notes:'Revisión manual de prueba',includeBank:true,notify:true}})).status,409);
 const token=tokenFor(id);assert.equal((await request('/api/postulaciones/confirmar',{method:'POST',body:{token},anonymous:true})).status,200);assert.equal((await request('/api/postulaciones/confirmar',{method:'POST',body:{token:'incorrecto'},anonymous:true})).status,400);
 response=await request('/api/admin/postulaciones/'+id,{method:'PUT',body:{status:'seleccionada',notes:'Decisión humana de prueba',includeBank:true,notify:true}});assert.equal(response.status,200);
 await request('/api/admin/postulaciones/'+id,{method:'PUT',body:{status:'seleccionada',notes:'Decisión humana de prueba',includeBank:true,notify:true}});assert.equal(instance.store.db.prepare("SELECT count(*) AS n FROM mail_jobs WHERE kind='seleccion'").get().n,1);
 assert.equal((await request('/api/admin/banco')).data.length,1);await instance.mailer.processQueue();assert.ok(sent.some(mail=>mail.subject.includes('Avance')));assert.equal(instance.store.db.prepare("SELECT count(*) AS n FROM mail_jobs WHERE status='pendiente'").get().n,0);
 response=await request('/api/postulaciones',{method:'POST',form:application({email:'sin-banco@example.com',bank:false}),anonymous:true});const other=response.data.reference;assert.equal(response.status,201);await request('/api/postulaciones/confirmar',{method:'POST',body:{token:tokenFor(other)},anonymous:true});assert.equal((await request('/api/admin/postulaciones/'+other,{method:'PUT',body:{status:'en_revision',includeBank:true}})).status,409);
 failMail=true;await instance.mailer.processQueue();const failed=instance.store.db.prepare("SELECT id FROM mail_jobs WHERE status='fallido' LIMIT 1").get();assert.ok(failed);failMail=false;assert.equal((await request('/api/admin/correos/'+failed.id+'/reintentar',{method:'POST',body:{}})).status,200);await instance.mailer.processQueue();
 response=await request('/api/admin/configuracion',{method:'PUT',body:{publicURL:base,host:'smtp.example.com',port:587,secure:false,user:'cuenta@example.com',from:'cuenta@example.com',hrEmail:'equipo@example.com',password:'clave-solo-prueba',authMode:'oauth2',accessToken:'token-solo-prueba'}});assert.equal(response.status,200);const settings=await request('/api/admin/configuracion');assert.ok(!JSON.stringify(settings.data).includes('clave-solo-prueba'));assert.ok(!JSON.stringify(settings.data).includes('token-solo-prueba'));const before=sent.length;assert.equal((await request('/api/admin/configuracion/verificar',{method:'POST',body:{}})).status,200);assert.equal(sent.length,before);
 assert.equal((await request('/api/admin/ofertas/'+offer.id,{method:'PUT',body:{...offer,estado:'cerrada'}})).status,200);assert.equal((await request('/api/postulaciones',{method:'POST',form:application({email:'tarde@example.com'}),anonymous:true})).status,409);
 await request('/api/auth/logout',{method:'POST',body:{}});assert.equal((await request('/api/admin/banco')).status,401);
 await stop();cookies.clear();csrf='';await start();await request('/api/auth/session');assert.equal((await request('/api/auth/login',{method:'POST',body:{username:'prueba.admin',password:'PruebaSegura2026!Panel'}})).status,200);assert.equal((await request('/api/admin/postulaciones')).data.length,2);assert.equal((await request('/api/admin/banco')).data.length,1);
 console.log('OK: activación, acceso privado, CSRF, ofertas, PDF protegido, postulaciones persistentes, confirmación, selección manual, banco con autorización y correo simulado. Ningún mensaje real enviado.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{await stop();const resolved=path.resolve(directory),temporaryRoot=path.resolve(os.tmpdir())+path.sep;if(!resolved.startsWith(temporaryRoot)||!path.basename(resolved).startsWith('zentrix-panel-test-'))throw Error('Ruta temporal no válida para limpieza');fs.rmSync(resolved,{recursive:true,force:true});});
