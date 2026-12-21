const fs = require('fs');
const {renderPage} = require('./lib/pagina.cjs');
renderPage({
  file: 'html/pqrs/pqrs.html', id: 'pqrs', title: 'PQRS',
  description: 'Prepara una petición, queja, reclamo o sugerencia para Zentrix Technologies.',
  body: fs.readFileSync('scripts/plantillas/pqrs.html', 'utf8'),
  scripts: ['js/pqrs.js']
});
