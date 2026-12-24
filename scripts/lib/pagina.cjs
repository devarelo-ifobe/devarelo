const fs = require('fs');
const path = require('path');
const {createHash} = require('crypto');
const {decoratePage} = require('./bloques-visuales.cjs');
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const icon = name => `<i class="bi bi-${name}" aria-hidden="true"></i>`;
function renderPage({ file, id, title, description, body, scripts = [] }) {
  const root = '../'.repeat(file.split('/').length - 1) || './';
  const canonical = id === 'confirmar-correo' ? '' : file === 'index.html' ? 'https://devarelo-ifobe.github.io/devarelo/' : `https://devarelo-ifobe.github.io/devarelo/${file}`;
  body = decoratePage(id, body, root);
  const styles = ['assets/vendor/bootstrap/bootstrap.min.css','assets/vendor/bootstrap-icons/bootstrap-icons.min.css','css/variables.css','css/base.css','css/componentes.css','css/paginas.css','css/portal.css','css/servicios.css','css/proyectos.css','css/navegacion.css','css/contacto.css','css/trabaja-con-nosotros.css','css/vacantes.css'];
  if (id === 'manuales') {
    const version = createHash('sha256').update(fs.readFileSync('css/manuales.css')).digest('hex').slice(0, 12);
    styles.push('css/manuales.css?v=' + version);
  }
  const js = ['assets/vendor/bootstrap/bootstrap.bundle.min.js','js/apps-script-config.js','js/apps-script-api.js','js/contacto-datos.js','js/componentes.js','js/cookies.js','js/portafolio-datos.js','js/main.js','js/contacto.js', ...scripts, 'js/ofertas-online.js'];
  const nav = [['index.html','Inicio'],['html/servicios/servicios.html','Servicios'],['html/filiales/filiales.html','Filiales y proyectos'],['html/trabaja-con-nosotros/trabaja-con-nosotros.html','Trabaja con nosotros'],['html/contacto/contacto.html','Contacto']];
  const html = `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<meta name="description" content="${escapeHTML(description)}">\n<meta name="theme-color" content="#0a1f44">\n${id === 'confirmar-correo' ? '<meta name="robots" content="noindex, nofollow">' : `<link rel="canonical" href="${escapeHTML(canonical)}">`}\n<title>${escapeHTML(title)} | Devarelo</title>\n<link rel="icon" href="${root}assets/images/logo-devarelo.png" type="image/png">\n${styles.map(file => `<link rel="stylesheet" href="${root}${file}${['css/componentes.css','css/portal.css','css/navegacion.css'].includes(file)?'?v=20261223-headerfix2':file==='css/paginas.css'?'?v=20261221-visual':file==='css/trabaja-con-nosotros.css'?'?v=3':''}">`).join('\n')}\n${js.map(file => `<script src="${root}${file}${file === 'js/componentes.js' ? '?v=20261223-headerfix2' : ['js/manuales.js','js/solicitudes.js','js/pqrs.js'].includes(file) ? '?v=' + createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12) : file.startsWith('js/')?'?v=20261219-panel':''}" defer></script>`).join('\n')}\n</head>\n<body data-page="${id}">\n<a class="skip-link" href="#contenido">Saltar al contenido</a>\n<div id="site-header"></div>\n<main id="contenido">${body}</main>\n<div id="site-footer"></div>\n<noscript><div class="container py-3">${nav.map(([url,label]) => `<a href="${root}${url}">${label}</a>`).join(' · ')}</div></noscript>\n</body>\n</html>\n`;
  fs.mkdirSync(path.dirname(file), {recursive:true});
  fs.writeFileSync(file, html);
}
module.exports = {renderPage, escapeHTML, icon};
