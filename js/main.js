const nav = document.getElementById('main-nav');
const menuButton = document.querySelector('.navbar-toggler');
function closeMenu() { bootstrap.Collapse.getOrCreateInstance(nav, {toggle:false}).hide(); }
document.addEventListener('keydown', e => { if(e.key==='Escape' && nav.classList.contains('show')) { closeMenu(); menuButton.focus(); } });
document.addEventListener('click',e=>{if(!e.target.closest('.navbar') && nav.classList.contains('show'))closeMenu();});

// Búsqueda local: solo enlaza al contenido real publicado en el portal.
const searchEntries = [
  ['Solicitar una visita o software a medida', 'Comparte tu necesidad y recibe una referencia por correo.', 'html/solicitudes/solicitudes.html', 'solicitud visita diagnostico software especializado proyecto cotizacion medida'],
  ['Privacidad', 'Tratamiento de datos personales y derechos del titular.', 'html/privacidad/privacidad.html', 'privacidad datos personales ifobe politica habeas data'],
  ['PQRS', 'Prepara una petición, queja, reclamo o sugerencia.', 'html/pqrs/pqrs.html', 'pqrs peticion queja reclamo sugerencia ayuda atencion'],
  ['Manuales de uso', 'Consulta el manual completo de nuestros sistemas en PDF.', 'html/manuales/manuales.html', 'ayuda manuales instrucciones pdf zima360 nubefarma certisoft inventory'],
  ['Desarrollo de aplicaciones', 'Sistemas a medida para tu operación.', 'html/servicios/desarrollo-aplicaciones/desarrollo-aplicaciones.html', 'software desarrollo sistemas aplicaciones medida escritorio movil'],
  ['Desarrollo web', 'Sitios, portales y herramientas accesibles desde el navegador.', 'html/servicios/desarrollo-web/desarrollo-web.html', 'web aplicaciones sitios paginas portales plataformas'],
  ['Automatización e integración', 'Conecta herramientas y reduce tareas repetitivas.', 'html/servicios/automatizacion/automatizacion.html', 'automatizacion integracion procesos tareas'],
  ['Gestión e inventarios', 'Organiza productos, movimientos y reportes.', 'html/soluciones/soluciones.html#gestion', 'gestion inventarios productos reportes stock'],
  ['Portales empresariales', 'Acceso organizado a información y servicios.', 'html/soluciones/soluciones.html#portales', 'portal clientes colaboradores empresas'],
  ['Procesos conectados', 'Integración y coordinación entre aplicaciones.', 'html/soluciones/soluciones.html#procesos', 'procesos integracion datos herramientas'],
  ['Conoce a Zentrix', 'Nuestra forma de trabajar y nuestros principios.', 'html/nosotros/nosotros.html', 'nosotros empresa equipo zentrix metodologia'],
  ['Preguntas frecuentes', 'Respuestas sobre cómo comenzar un proyecto.', 'html/servicios/servicios.html#services-faq', 'ayuda preguntas dudas alcance propuesta'],
  ['Hablemos de tu proyecto', 'Prepara una consulta sobre tu necesidad.', 'html/contacto/contacto.html', 'contacto consulta proyecto cotizacion presupuesto'],
  ['Filiales y proyectos', 'El portafolio de software de Zentrix, con Ifobe como empresa matriz.', 'html/filiales/filiales.html', 'filiales proyectos portafolio soluciones ifobe'],
  ['Trabaja con nosotros', 'Ofertas y posibilidades para distribuidores, desarrolladores, validadores y otros perfiles.', 'html/trabaja-con-nosotros/trabaja-con-nosotros.html', 'trabajo empleo vacantes ofertas convocatorias distribuidores desarrolladores validadores calidad qa aliados colaborar'],
  ...(window.portalProjects || []).map(p => [p.nombre, p.resumen, p.path, `${p.area} portafolio proyectos filiales`])
];
const normalizeSearch = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const searchInput = document.getElementById('portal-search');
function updateSearch() {
  const terms = normalizeSearch(searchInput.value).trim().split(/\s+/).filter(Boolean);
  const matches = searchEntries.filter(([title,desc,,tags]) => terms.every(term => normalizeSearch(`${title} ${desc} ${tags}`).includes(term)));
  document.getElementById('search-results').innerHTML = matches.map(([title,desc,path]) => `<li><a href="${portalURL(path)}"><span>${title}<small>${desc}</small></span><i class="bi bi-arrow-right" aria-hidden="true"></i></a></li>`).join('');
  document.getElementById('search-status').textContent = terms.length ? `${matches.length} ${matches.length === 1 ? 'resultado' : 'resultados'}` : 'Explora nuestros servicios y soluciones.';
  document.getElementById('search-empty').hidden = matches.length > 0;
}
searchInput.addEventListener('input', updateSearch);
document.getElementById('search-modal').addEventListener('shown.bs.modal', () => searchInput.focus());
updateSearch();

// Solo se aceptan identificadores conocidos para seleccionar un servicio.
const requestedService = new URLSearchParams(window.location.search).get('servicio');
const serviceLabels = {web:'Desarrollo web', aplicaciones:'Desarrollo de aplicaciones', automatizacion:'Automatización e integración'};
const serviceSelect = document.getElementById('servicio');
if (serviceSelect && Object.hasOwn(serviceLabels, requestedService)) {
  const label = serviceLabels[requestedService];
  if ([...serviceSelect.options].some(option => option.value === label)) serviceSelect.value = label;
}
const requestedProduct = new URLSearchParams(window.location.search).get('proyecto');
const productSelect = document.getElementById('producto');
if (productSelect && (window.portalProjects || []).some(project => project.slug === requestedProduct)) {
  productSelect.value = requestedProduct;
}
