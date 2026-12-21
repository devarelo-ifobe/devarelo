const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('node:assert/strict');
function discoverPages(directory) {
  return fs.readdirSync(directory,{withFileTypes:true}).flatMap(entry => entry.isDirectory() ? discoverPages(path.posix.join(directory,entry.name)) : entry.name.endsWith('.html') ? [path.posix.join(directory,entry.name)] : []);
}
const routeRegistry=JSON.parse(fs.readFileSync('data/paginas.json','utf8'));
const compatibilityPaths=new Set(routeRegistry.map(page=>page.anterior).filter(Boolean));
const pages = ['index.html', ...discoverPages('html').filter(file=>!compatibilityPaths.has(file))];
for(const page of routeRegistry){
 if(!page.anterior)continue;
 const alias=fs.readFileSync(page.anterior,'utf8');
 assert.ok(alias.includes('http-equiv="refresh"'),'Falta redirección estática: '+page.anterior);
 assert.ok(alias.includes('window.location.replace'),'Falta compatibilidad de parámetros');
 assert.ok(!alias.includes('<main'),'La compatibilidad no debe duplicar el contenido');
 const target=alias.match(/data-redirect="([^"]+)"/)[1];
 assert.equal(path.posix.normalize(path.posix.join(path.posix.dirname(page.anterior),target)),page.file);
}
const layout = fs.readFileSync('js/componentes.js', 'utf8');
const behavior = fs.readFileSync('js/main.js', 'utf8');
const iconCSS = fs.readFileSync('assets/vendor/bootstrap-icons/bootstrap-icons.min.css', 'utf8');
const icons = new Set();
let checkedLinks = 0;
function checkURL(url, base) {
  if (!url || /^(?:https?:|mailto:|tel:|data:)/.test(url)) return;
  const target = new URL(url, base);
  const relative = decodeURIComponent(target.pathname).replace(/^\/zentrix\//, '');
  const file = path.resolve(relative);
  assert.ok(file.startsWith(process.cwd() + path.sep), `Fuera del proyecto: ${url}`);
  assert.ok(fs.existsSync(file), `Archivo ausente: ${relative}`);
  if (target.hash && file.endsWith('.html')) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${target.hash.slice(1)}"`), `Ancla ausente: ${url}`);
  checkedLinks++;
}
function makeNode() {
  return { innerHTML: '', textContent: '', hidden: false, value: '', handlers: {}, classList: { contains: () => false }, addEventListener(name, fn) { this.handlers[name] = fn; }, focus() { this.focused = true; } };
}
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${page}: un título principal`);
  assert.ok(!html.includes('capabilities-panel'), 'No debe reaparecer la portada anterior');
  const id = html.match(/data-page="([^"]+)"/)[1];
  const nodes = Object.fromEntries(['site-header','site-footer','main-nav','contact-form','portal-search','search-modal','search-results','search-status','search-empty','form-status'].map(id => [id, makeNode()]));
  const downloads = [];
  if(id==='contacto'){
    nodes.servicio=makeNode();nodes.servicio.options=['Desarrollo web','Desarrollo de aplicaciones','Automatización e integración'].map(value=>({value}));
    nodes.producto=makeNode();
  }
  const context = vm.createContext({ URL, URLSearchParams, Date, Blob, window:{location:{search:id==='contacto'?'?servicio=web&proyecto=inventori':''}}, setTimeout: fn => fn(), FormData: class { get(key) { return { nombre: 'Prueba', correo: 'prueba@example.com', mensaje: 'Necesitamos organizar nuestra operación.', servicio: 'Software', empresa: 'Empresa' }[key]; } }, bootstrap: { Collapse: { getOrCreateInstance: () => ({ hide() {} }) } }, document: { currentScript: { src: 'https://example.com/zentrix/js/componentes.js' }, body: { dataset: { page: id }, append() {} }, getElementById: id => nodes[id], querySelector: () => makeNode(), addEventListener() {}, createElement: () => ({ click() { downloads.push(this.download); }, remove() {} }) } });
  vm.runInContext(fs.readFileSync('js/contacto-datos.js','utf8'),context);
  vm.runInContext(layout, context);
  const header = nodes['site-header'].innerHTML;
  const footer = nodes['site-footer'].innerHTML;
  assert.equal((header.match(/aria-current="(?:page|location)"/g) || []).length, 1, `${page}: opción activa`);
  const combined = html + header + footer;
  const ids = [...combined.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, `${page}: identificadores únicos`);
  for (const m of combined.matchAll(/(?:href|src)="([^"]+)"/g)) checkURL(m[1], `https://example.com/zentrix/${page}`);
  for (const m of combined.matchAll(/data-bs-target="#([^"]+)"/g)) assert.ok(ids.includes(m[1]), `Destino Bootstrap ausente: ${m[1]}`);
  for (const m of combined.matchAll(/\bbi-([a-z0-9-]+)/g)) icons.add(m[1]);
  vm.runInContext(fs.readFileSync('js/portafolio-datos.js','utf8'),context);
  vm.runInContext(behavior, context);
  assert.ok(nodes['search-results'].innerHTML.includes('Desarrollo de aplicaciones'));
  if(id==='contacto'){
    assert.equal(nodes.servicio.value,'Desarrollo web');
    assert.equal(nodes.producto.value,'inventori');
  }
  nodes['portal-search'].value='Nube Pharma';nodes['portal-search'].handlers.input();
  assert.ok(nodes['search-results'].innerHTML.includes('html/filiales/nubeframa/nube-pharma.html'));
  nodes['portal-search'].value = 'AUTOMATIZACIÓN';
  nodes['portal-search'].handlers.input();
  assert.ok(nodes['search-results'].innerHTML.includes('automatizacion'));
  assert.equal(nodes['search-empty'].hidden, true);
  nodes['portal-search'].value = 'gestión inventarios';
  nodes['portal-search'].handlers.input();
  assert.ok(nodes['search-results'].innerHTML.includes('#gestion'));
  nodes['portal-search'].value = '<img src=x onerror=alert(1)>';
  nodes['portal-search'].handlers.input();
  assert.equal(nodes['search-results'].innerHTML, '');
  assert.equal(nodes['search-empty'].hidden, false);
  nodes['search-modal'].handlers['shown.bs.modal']();
  assert.equal(nodes['portal-search'].focused, true);
}
const projects=JSON.parse(fs.readFileSync('data/proyectos.json','utf8'));
const filters=['todos','recaudo','farmacias','certificados','inventarios'].map(value=>({dataset:{projectFilter:value},handlers:{},classList:{toggle(){}},setAttribute(){},addEventListener(name,fn){this.handlers[name]=fn;}}));
const cards=projects.map(p=>({dataset:{projectCategory:p.categoria},hidden:false}));
const counter={};
vm.runInNewContext(fs.readFileSync('js/proyectos.js','utf8'),{document:{querySelectorAll:selector=>selector==='[data-project-filter]'?filters:cards,getElementById:()=>counter}});
for(let i=1;i<filters.length;i++){
 filters[i].handlers.click();
 assert.equal(cards.filter(card=>!card.hidden).length,1);
 assert.equal(cards.find(card=>!card.hidden).dataset.projectCategory,filters[i].dataset.projectFilter);
 assert.equal(counter.textContent,'1 solución');
}
filters[0].handlers.click();assert.equal(cards.filter(card=>!card.hidden).length,projects.length);
for (const name of icons) assert.ok(iconCSS.includes(`.bi-${name}::before`), `Icono no incluido: ${name}`);
for (const file of ['css/variables.css', 'assets/vendor/bootstrap-icons/bootstrap-icons.min.css']) {
  for (const m of fs.readFileSync(file,'utf8').matchAll(/url\(['"]?([^'"\)]+)['"]?\)/g)) {
    const relative = m[1].split('?')[0];
    assert.ok(fs.existsSync(path.resolve(path.dirname(file), relative)), `Fuente ausente: ${relative}`);
  }
}
const code = fs.readFileSync('js/componentes.js','utf8');
for (const protocol of ['file:///C:/portal/', 'https://example.com/subcarpeta/']) {
  const nodes = { 'site-header': {}, 'site-footer': {} };
  vm.runInNewContext(code, { URL, Date, window:{portalContact:{}}, document: { currentScript: { src: protocol+'js/componentes.js' }, body: { dataset: { page: 'inicio' } }, getElementById: id => nodes[id] } });
  assert.ok(nodes['site-header'].innerHTML.includes(protocol+'html/servicios/servicios.html'));
}
console.log(`OK: ${pages.length} páginas, ${checkedLinks} enlaces y recursos, ${icons.size} iconos. Búsqueda con acentos, varias palabras, sin resultados y entradas HTML; menús y rutas locales/subcarpetas correctos.`);
