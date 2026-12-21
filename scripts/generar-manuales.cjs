const fs = require('fs');
const {renderPage} = require('./lib/pagina.cjs');
const heading = `<section class="page-heading"><div class="container"><nav aria-label="Ruta de navegación"><ol class="breadcrumb"><li class="breadcrumb-item"><a href="../../index.html">Inicio</a></li><li class="breadcrumb-item active" aria-current="page">Manuales</li></ol></nav><span class="overline">CENTRO DE AYUDA</span><h1>Manuales de uso</h1><p class="lead">Las guías de nuestros sistemas, en un solo lugar.</p></div></section>`;
renderPage({
  file: 'html/manuales/manuales.html',
  id: 'manuales',
  title: 'Manuales de uso',
  description: 'Consulta y descarga el manual de uso de Zima360, Nube Pharma, Certisoft e Inventory.',
  body: heading + fs.readFileSync('scripts/plantillas/manuales.html', 'utf8'),
  scripts: ['js/manuales.js']
});
