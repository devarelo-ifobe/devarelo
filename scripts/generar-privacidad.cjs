const fs = require('fs');
const {renderPage, escapeHTML} = require('./lib/pagina.cjs');
const legal = JSON.parse(fs.readFileSync('data/legal.json', 'utf8'));
const body = fs.readFileSync('scripts/plantillas/privacidad.html', 'utf8')
  .replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!Object.hasOwn(legal, key)) throw Error(`Dato legal ausente: ${key}`);
    return escapeHTML(legal[key]);
  });
renderPage({file: 'html/privacidad/privacidad.html', id: 'privacidad', title: 'Política de privacidad', description: 'Política de privacidad y tratamiento de datos personales de IFOBE para el portal Zentrix Technologies.', body});
