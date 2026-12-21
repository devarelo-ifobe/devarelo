const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const code=fs.readFileSync('js/cookies.js','utf8');
const key='zentrix.privacy.notice.v1';
function setup(value,blocked=false){
 const storage=new Map(value===undefined?[]:[[key,value]]),events={},classes=new Set();let focused=false;
 const node=()=>({hidden:true,handlers:{},addEventListener(name,fn){this.handlers[name]=fn;}});
 const nodes={'privacy-notice':node(),'privacy-notice-dismiss':node(),'privacy-notice-remember':node()};
 const context={Date,Number,JSON,localStorage:{getItem(k){if(blocked)throw Error('Bloqueado');return storage.get(k)||null;},setItem(k,v){if(blocked)throw Error('Bloqueado');storage.set(k,v);}},window:{addEventListener(name,fn){events[name]=fn;}},document:{getElementById:id=>nodes[id],body:{classList:{toggle(name,on){if(on)classes.add(name);else classes.delete(name);}}},querySelector:()=>({focus(){focused=true;}})}};
 vm.runInNewContext(code,context);
 return {nodes,storage,events,classes,focused:()=>focused};
}
let instance=setup();assert.equal(instance.nodes['privacy-notice'].hidden,false);assert.equal(instance.storage.size,0);
instance.nodes['privacy-notice-dismiss'].handlers.click();assert.equal(instance.nodes['privacy-notice'].hidden,true);assert.equal(instance.storage.size,0);assert.equal(instance.focused(),true);
instance=setup();instance.nodes['privacy-notice-remember'].handlers.click();const saved=instance.storage.get(key);assert.equal(JSON.parse(saved).version,1);assert.ok(JSON.parse(saved).until>Date.now());assert.equal(setup(saved).nodes['privacy-notice'].hidden,true);
assert.equal(setup(JSON.stringify({version:1,until:Date.now()-1})).nodes['privacy-notice'].hidden,false);
assert.equal(setup('no es JSON').nodes['privacy-notice'].hidden,false);
instance=setup(undefined,true);assert.doesNotThrow(()=>instance.nodes['privacy-notice-remember'].handlers.click());assert.equal(instance.nodes['privacy-notice'].hidden,true);
instance=setup(saved);instance.storage.delete(key);instance.events.storage({key});assert.equal(instance.nodes['privacy-notice'].hidden,false);
for(const file of ['index.html',...JSON.parse(fs.readFileSync('data/paginas.json','utf8')).map(page=>page.file)]){
 const html=fs.readFileSync(file,'utf8');assert.ok(html.includes('js/cookies.js'),file);assert.ok(html.includes('componentes.js?v=20261221-visual'),file);
}
console.log('OK: aviso sin escritura inicial, cierre sin guardar, recordatorio, vencimiento, almacenamiento bloqueado y páginas enlazadas.');
