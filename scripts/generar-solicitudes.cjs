const fs = require('fs');
const {renderPage} = require('./lib/pagina.cjs');
renderPage({file:'html/solicitudes/solicitudes.html', id:'solicitudes', title:'Solicita una visita o software a medida', description:'Solicita una visita de diagnóstico o comparte tu idea de software especializado con Zentrix Technologies.', body:fs.readFileSync('scripts/plantillas/solicitudes.html','utf8'), scripts:['js/solicitudes.js']});
