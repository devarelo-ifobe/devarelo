const fs=require('fs');
const path=require('path');
const pages=JSON.parse(fs.readFileSync('data/paginas.json','utf8'));
const {escapeHTML:e}=require('./lib/pagina.cjs');
for(const page of pages){
 if(!page.anterior)continue;
 const target=path.posix.relative(path.posix.dirname(page.anterior),page.file);
 const title=path.posix.basename(page.file,'.html').replaceAll('-',' ');
 // Compatibilidad con vistas previas estáticas que no ejecutan server.cjs.
 // Este archivo no contiene la página: únicamente abre el HTML con nombre propio.
 const script=`const target=new URL(${JSON.stringify(target)},window.location.href);target.search=window.location.search;target.hash=window.location.hash;window.location.replace(target.href);`;
 fs.writeFileSync(page.anterior,`<!doctype html>\n<html lang="es" data-redirect="${e(target)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${e(target)}"><title>Abrir ${e(title)} | Devarelo</title><script>${script}</script></head><body><p>Abriendo la página. <a href="${e(target)}">Continuar a ${e(title)}</a>.</p></body></html>\n`);
}
