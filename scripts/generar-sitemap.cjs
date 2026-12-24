const fs = require('fs');
const base = 'https://devarelo-ifobe.github.io/devarelo/';
const pages = JSON.parse(fs.readFileSync('data/paginas.json', 'utf8'))
  .filter(page => page.id !== 'confirmar-correo');
const escapeXML = value => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const urls = pages.map(page => {
  if (!fs.existsSync(page.file)) throw new Error(`Página no encontrada: ${page.file}`);
  const path = page.file === 'index.html' ? '' : page.file;
  return `  <url><loc>${escapeXML(new URL(path, base).href)}</loc></url>`;
});
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`, 'utf8');
console.log(`Sitemap generado: ${urls.length} páginas públicas.`);
