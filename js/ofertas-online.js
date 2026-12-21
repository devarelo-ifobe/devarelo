// Vacantes leídas de Sheets en cada visita; el contenido de la hoja se inserta como texto.
(() => {
 const board=document.querySelector('.career-board-main');if(!board)return;
 const text=(tag,value,parent,classes)=>{const el=document.createElement(tag);el.textContent=value||'';if(classes)el.className=classes;parent.append(el);return el;};
 const areas={desarrollo:'Desarrollo de software',distribucion:'Distribuidores y aliados',calidad:'Validación y calidad',otros:'Diseño, soporte y otros perfiles'};
 board.replaceChildren();
 const status=text('p','Consultando las convocatorias…',board);status.setAttribute('role','status');
 window.zentrixAPI('/ofertas').then(offers=>{
  window.portalOffers=offers;board.replaceChildren();
  const selected=new URLSearchParams(location.search).get('oferta');
  if(!offers.length)text('p','Todavía no hay convocatorias abiertas. Puedes presentar tu perfil en el formulario.',board);
  const cards=[];
  offers.forEach(offer=>{
   const card=document.createElement('article');card.className='career-live-offer';cards.push(card);
   const top=document.createElement('div');top.className='career-live-heading';
   const identity=document.createElement('div');identity.className='career-live-identity';
   const symbol=text('span','',identity,'career-live-symbol');const glyph=document.createElement('i');glyph.className='bi bi-'+({desarrollo:'code-slash',distribucion:'briefcase',calidad:'patch-check',otros:'people'}[offer.area]||'briefcase');glyph.setAttribute('aria-hidden','true');symbol.append(glyph);
   const brand=document.createElement('div');text('span','ZENTRIX TECHNOLOGIES',brand,'career-live-company');text('span',areas[offer.area]||'Talento Zentrix',brand,'career-live-area');identity.append(brand);top.append(identity);
   text('span','Vacante abierta',top,'career-live-badge');card.append(top);
   text('h3',offer.titulo,card);text('p',offer.resumen,card,'career-live-summary');
   const meta=document.createElement('dl');meta.className='career-live-meta';
   for(const [key,label,icon] of [['modalidad','Modalidad','laptop'],['vinculacion','Vinculación','briefcase'],['ubicacion','Ubicación','geo-alt']])if(offer[key]){
    const item=document.createElement('div');const term=text('dt','',item);const glyph=document.createElement('i');glyph.className='bi bi-'+icon;glyph.setAttribute('aria-hidden','true');term.append(glyph);text('span',label,term);text('dd',offer[key],item);meta.append(item);
   }
   card.append(meta);
   const details=document.createElement('details');details.className='career-live-details';text('summary','Explorar la oportunidad',details);if(offer.descripcion)text('p',offer.descripcion,details);
   for(const [key,label] of [['funciones','Qué harás'],['requisitos','Qué buscamos'],['condiciones','Qué ofrecemos']]){if(!offer[key]?.length)continue;text('h4',label,details);const list=document.createElement('ul');offer[key].forEach(item=>text('li',item,list));details.append(list);}
   card.append(details);const footer=document.createElement('div');footer.className='career-live-footer';
   const note=document.createElement('div');note.className='career-live-note';const noteIcon=document.createElement('i');noteIcon.className='bi bi-file-earmark-person';noteIcon.setAttribute('aria-hidden','true');note.append(noteIcon);text('small','Postulación directa a esta vacante',note);footer.append(note);
   const link=text('a','Postularme',footer,'btn btn-primary');link.setAttribute('aria-label','Postularme a '+offer.titulo);const arrow=document.createElement('i');arrow.className='bi bi-arrow-up-right';arrow.setAttribute('aria-hidden','true');link.append(arrow);link.href='#presentacion';card.append(footer);
   link.addEventListener('click',()=>{cards.forEach(item=>item.classList.toggle('is-selected',item===card));window.dispatchEvent(new CustomEvent('zentrix:offer',{detail:offer}));});board.append(card);
   if(selected===offer.id){card.classList.add('is-selected');window.dispatchEvent(new CustomEvent('zentrix:offer',{detail:offer}));}
  });
  if(selected&&!offers.some(offer=>offer.id===selected))window.dispatchEvent(new CustomEvent('zentrix:offer-unavailable'));
  const state=document.querySelector('.career-board-state');if(state)state.textContent=offers.length+' convocatorias abiertas';
 }).catch(error=>{board.replaceChildren();text('p',error.message,board).setAttribute('role','status');window.dispatchEvent(new CustomEvent('zentrix:offers-error'));});
})();
