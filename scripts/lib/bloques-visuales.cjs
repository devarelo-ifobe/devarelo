const campaigns = {
  nosotros: ['equipo-tecnologia.jpg','Personas colaborando con computadores en una mesa de trabajo','TECNOLOGÍA QUE CONECTA','Las buenas ideas se construyen conversando.','Cuéntanos cómo funciona tu negocio. Juntos podemos identificar el siguiente paso para tu operación.','Conversemos sobre tu idea'],
  servicios: ['desarrollo-software.jpg','Computador portátil en un espacio de desarrollo de software','DE TU PROCESO A TU SOLUCIÓN','Menos obstáculos. Más posibilidades.','Software, aplicaciones y automatización para dar forma a lo que tu empresa necesita.','Solicitar un proyecto'],
  soluciones: ['gestion-digital.jpg','Pantalla con información y gráficos de gestión digital','INFORMACIÓN QUE TE AYUDA A AVANZAR','Conecta los datos con tu día a día.','Explora herramientas para organizar procesos, facilitar tareas y mantener tu información al alcance.','Cuéntanos tu necesidad'],
  solicitudes: ['equipo-tecnologia.jpg','Reunión de trabajo para conversar sobre un proyecto digital','EMPECEMOS POR ESCUCHARTE','Tu próxima solución empieza aquí.','Una visita de diagnóstico o una idea de software: elige cómo empezar y cuéntanos qué quieres mejorar.','Completar mi solicitud'],
  contacto: ['desarrollo-software.jpg','Espacio de trabajo con un computador portátil','HABLEMOS DE LO QUE SIGUE','Una conversación puede abrir nuevas posibilidades.','¿Necesitas organizar un proceso o construir una herramienta? Tenemos un espacio para conocer tu idea.','Solicitar una visita']
};
function decoratePage(id, body, root) {
  const campaign=campaigns[id];
  if (!campaign || body.includes('class="editorial-campaign"')) return body;
  const [image,alt,label,title,description,button]=campaign;
  const href=id==='solicitudes'?'#request-form':`${root}html/solicitudes/solicitudes.html`;
  const panel=`<section class="editorial-campaign" aria-label="${label}"><div class="container"><div class="editorial-campaign-frame"><figure><img src="${root}assets/images/${image}" alt="${alt}" width="1200" height="800" loading="lazy"><figcaption>Imagen ilustrativa</figcaption></figure><div class="editorial-campaign-copy"><span class="overline">${label}</span><h2>${title}</h2><p>${description}</p><a class="btn btn-light" href="${href}">${button} <i class="bi bi-arrow-right" aria-hidden="true"></i></a></div></div></div></section>`;
  const marker='<section class="section-padding';
  const index=body.indexOf(marker);
  return index<0?body+panel:body.slice(0,index)+panel+body.slice(index);
}
module.exports={decoratePage};
