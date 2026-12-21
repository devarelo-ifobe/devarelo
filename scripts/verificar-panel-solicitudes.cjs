const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
async function main(){
 const nodes={};
 const node=id=>nodes[id]||=( {value:'',disabled:false,handlers:{},innerHTML:'',textContent:'',addEventListener(event,handler){this.handlers[event]=handler;}} );
 const fields={status:'asignada',assignee_name:'Ingeniera',assignee_email:'ingeniera@example.com',message:'Vamos a revisar tu necesidad.',internalNote:'Solo para el equipo'};
 const form=node('request-management-form');form.reportValidity=()=>true;form.elements=Object.keys(fields).map(name=>({name,disabled:false}));
 let record={id:'solicitud-demo',reference:'ZTX-2026-000001',nombre:'<script>Cliente</script>',correo:'cliente@example.com',telefono:'123',empresa:'Empresa',servicio:'Software especializado',status:'recibida',version:1,created_at:'2026-12-21T12:00:00Z',mensaje:'Necesidad',solicitud:{ciudad:'Caucasia',mensaje:'Una necesidad de prueba'},history:[{status:'recibida',actor:'Portal',at:'2026-12-21T12:00:00Z',message:'Recibida',internalNote:''}],notifications:[]};
 let fail=true,uuid=0;const calls=[],notices=[];
 const api=async(route,options={})=>{calls.push({route,options});if(route==='/admin/solicitudes/almacenamiento')return {table:'Contactos',requests:1,spreadsheetURL:'https://docs.google.com/spreadsheets/d/prueba',tableURL:'https://docs.google.com/spreadsheets/d/prueba#gid=123'};if(options.method==='PUT'){if(fail)throw Error('Conexión interrumpida');record={...record,status:fields.status,version:record.version+1};return {ok:true,version:record.version,notified:true};}return route==='/admin/solicitudes'?[record]:record;};
 const context={URL,URLSearchParams,Intl,Date,document:{currentScript:{src:'https://example.com/zentrix/admin/assets/solicitudes.js'},getElementById:node},window:{location:{search:'?id=solicitud-demo'},crypto:{randomUUID:()=>String(++uuid)}},bootstrap:{Offcanvas:{getOrCreateInstance:()=>({show(){}})}},FormData:class{constructor(){return new Map(Object.entries(fields));}}};
 vm.createContext(context);vm.runInContext(fs.readFileSync('admin/assets/expediente.js','utf8'),context);vm.runInContext(fs.readFileSync('admin/assets/solicitudes.js','utf8'),context);
 await context.window.initZentrixRequests({api,notice:message=>notices.push(message)});
 assert.equal(node('requests-storage-link').href,'https://docs.google.com/spreadsheets/d/prueba#gid=123');assert.equal(node('requests-storage-link').hidden,false);assert.ok(node('requests-storage-status').textContent.includes('Contactos'));assert.ok(node('requests-table').innerHTML.includes('ZTX-2026-000001'));assert.ok(node('requests-table').innerHTML.includes('&lt;script&gt;Cliente'));assert.ok(!node('request-detail').innerHTML.includes('<script>Cliente'));
 assert.ok(node('request-detail').innerHTML.includes('https://example.com/zentrix/admin/correos.html'));
 const submit={preventDefault(){}};
 await form.handlers.submit(submit);assert.ok(node('request-save-status').textContent.includes('Conexión interrumpida'));assert.ok(form.elements.every(input=>!input.disabled));
 fail=false;await form.handlers.submit(submit);const puts=calls.filter(call=>call.options.method==='PUT');assert.equal(puts.length,2);assert.equal(puts[0].options.body.mutationId,puts[1].options.body.mutationId);assert.equal(puts[1].options.body.version,1);assert.equal(puts[1].options.body.internalNote,'Solo para el equipo');assert.ok(notices.length);
 node('requests-search').value='no-existe';node('requests-search').handlers.input();assert.ok(node('requests-table').innerHTML.includes('No hay solicitudes'));
 for(const file of fs.readdirSync('admin').filter(name=>name.endsWith('.html')&&!['login.html','activar.html'].includes(name))){const html=fs.readFileSync('admin/'+file,'utf8');assert.ok(html.includes('../admin/solicitudes.html'),file);assert.ok(!/\b(?:href|src)="\/(?!\/)/.test(html),file);}
 console.log('OK: panel de solicitudes, búsqueda, escape HTML, guardado/reintento sin duplicados y rutas bajo GitHub Pages. API simulada.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
