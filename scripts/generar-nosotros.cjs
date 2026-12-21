const fs = require('fs');
const {renderPage, escapeHTML} = require('./lib/pagina.cjs');
const legal = JSON.parse(fs.readFileSync('data/legal.json','utf8'));
const body = fs.readFileSync('scripts/plantillas/nosotros.html','utf8').replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!Object.hasOwn(legal,key)) throw Error(`Dato institucional ausente: ${key}`);
  return escapeHTML(legal[key]);
});
module.exports = {body};
if (require.main === module) renderPage({file:'html/nosotros/nosotros.html', id:'nosotros', title:'Quiénes somos', description:'Conoce Zentrix Technologies, la propuesta tecnológica de IFOBE en Caucasia, Antioquia: identidad, servicios, forma de trabajo y canales de atención.', body});
