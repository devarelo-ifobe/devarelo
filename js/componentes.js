// Única fuente de la navegación y el pie. Todas las páginas importan este archivo.
const portalRoot = new URL('../', document.currentScript.src);
const portalURL = path => new URL(path, portalRoot).href;
const currentPage = document.body.dataset.page;
const servicePages = ['desarrollo-web', 'desarrollo-aplicaciones', 'automatizacion'];
const currentSection = servicePages.includes(currentPage) ? 'servicios' : currentPage.startsWith('proyecto-') ? 'filiales' : ['trabaja-con-nosotros','confirmar-correo'].includes(currentPage)||currentPage.startsWith('oferta-') ? 'nosotros' : currentPage;
const navState = id => id === currentSection ? ' active' : '';
const current = id => id === currentPage ? ' aria-current="page"' : '';
const menuIcon = name => `<i class="bi bi-${name}" aria-hidden="true"></i>`;
const publicContact = window.portalContact || {};
const contactEscape = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const whatsappLink = publicContact.whatsappURL || portalURL('html/contacto/contacto.html');
const footerContact = `<div class="footer-contact-links"><a href="${contactEscape(whatsappLink)}" target="_blank" rel="noopener noreferrer">${menuIcon('whatsapp')}${contactEscape(publicContact.telefono)}</a>${publicContact.email ? `<a href="mailto:${contactEscape(publicContact.email)}">${menuIcon('envelope')}${contactEscape(publicContact.email)}</a>` : ''}</div><div class="footer-socials">${(publicContact.redes || []).map(network => `<a href="${contactEscape(network.url)}" target="_blank" rel="noopener noreferrer" aria-label="${contactEscape(network.nombre)}: @${contactEscape(network.usuario)}" title="${contactEscape(network.nombre)}: @${contactEscape(network.usuario)}">${menuIcon(network.icono)}</a>`).join('')}</div>`;
const dropdownLink = (path, label, icon, pageId = '') => `<li><a class="dropdown-item${pageId === currentPage ? ' active' : ''}" href="${portalURL(path)}"${pageId ? current(pageId) : ''}>${menuIcon(icon)}${label}</a></li>`;

document.getElementById('site-header').innerHTML = `
<header class="site-header">
  <div class="utility-bar"><div class="container utility-inner">
    <div class="utility-sections"><a class="utility-active" href="${portalURL('index.html')}">ZENTRIX TECHNOLOGIES</a><a href="${portalURL('html/filiales/filiales.html#grupo')}">Empresa matriz: Ifobe</a></div>
    <div class="utility-links"><a class="utility-method" href="${portalURL('html/trabaja-con-nosotros/trabaja-con-nosotros.html')}">Trabaja con nosotros</a><button type="button" data-bs-toggle="offcanvas" data-bs-target="#help-panel" aria-controls="help-panel">${menuIcon('question-circle')}Centro de ayuda</button><a href="${portalURL('html/contacto/contacto.html')}">${menuIcon('chat-dots')}Contacto</a></div>
  </div></div>
  <nav class="navbar navbar-expand-lg" aria-label="Navegación principal"><div class="container">
    <a class="navbar-brand" href="${portalURL('index.html')}"><img src="${portalURL('assets/images/logo-zentrix.png')}" alt="Zentrix Technologies, inicio" width="195" height="65"></a>
    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#main-nav" aria-controls="main-nav" aria-expanded="false" aria-label="Abrir o cerrar menú"><span class="navbar-toggler-icon"></span></button>
    <div class="collapse navbar-collapse" id="main-nav">
      <ul class="navbar-nav">
        <li class="nav-item"><a class="nav-link${navState('inicio')}" href="${portalURL('index.html')}"${current('inicio')}>Inicio</a></li>
        <li class="nav-item dropdown nav-with-submenu"><a class="nav-link${navState('servicios')}" href="${portalURL('html/servicios/servicios.html')}"${current('servicios')}>Servicios</a><button class="nav-dropdown-toggle dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Mostrar opciones de servicios"></button><ul class="dropdown-menu">
          <li><a class="dropdown-item" href="${portalURL('html/servicios/servicios.html')}">${menuIcon('grid')}Todos los servicios</a></li>
          <li><hr class="dropdown-divider"></li>
          ${dropdownLink('html/servicios/desarrollo-aplicaciones/desarrollo-aplicaciones.html','Desarrollo de aplicaciones','code-slash','desarrollo-aplicaciones')}
          ${dropdownLink('html/servicios/desarrollo-web/desarrollo-web.html','Desarrollo web','window-stack','desarrollo-web')}
          ${dropdownLink('html/servicios/automatizacion/automatizacion.html','Automatización e integración','diagram-3','automatizacion')}
        </ul></li>
        <li class="nav-item dropdown nav-with-submenu"><a class="nav-link${navState('soluciones')}" href="${portalURL('html/soluciones/soluciones.html')}"${current('soluciones')}>Soluciones</a><button class="nav-dropdown-toggle dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Mostrar opciones de soluciones"></button><ul class="dropdown-menu">
          <li><a class="dropdown-item" href="${portalURL('html/soluciones/soluciones.html')}">${menuIcon('grid')}Todas las soluciones</a></li>
          <li><hr class="dropdown-divider"></li>
          ${dropdownLink('html/soluciones/soluciones.html#gestion','Gestión e inventarios','boxes')}
          ${dropdownLink('html/soluciones/soluciones.html#portales','Portales empresariales','person-workspace')}
          ${dropdownLink('html/soluciones/soluciones.html#procesos','Procesos conectados','shuffle')}
        </ul></li>
        <li class="nav-item dropdown nav-with-submenu"><a class="nav-link${navState('nosotros')}" href="${portalURL('html/nosotros/nosotros.html')}"${current('nosotros')}>Nosotros</a><button class="nav-dropdown-toggle dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Mostrar opciones de la empresa"></button><ul class="dropdown-menu"><li><a class="dropdown-item" href="${portalURL('html/nosotros/nosotros.html')}">${menuIcon('building')}Quiénes somos</a></li><li><a class="dropdown-item${currentPage==='trabaja-con-nosotros'?' active':''}" href="${portalURL('html/trabaja-con-nosotros/trabaja-con-nosotros.html')}"${(currentPage.startsWith('oferta-')||currentPage==='confirmar-correo')?' aria-current="location"':current('trabaja-con-nosotros')}>${menuIcon('briefcase')}Trabaja con nosotros</a></li></ul></li>
        <li class="nav-item"><a class="nav-link${navState('filiales')}" href="${portalURL('html/filiales/filiales.html')}"${currentPage.startsWith('proyecto-')?' aria-current="location"':current('filiales')}>Filiales y proyectos</a></li>
        <li class="nav-item"><a class="nav-link${navState('manuales')}" href="${portalURL('html/manuales/manuales.html')}"${current('manuales')}>Manuales</a></li>
      </ul>
      <div class="header-tools"><a class="header-contact${navState('contacto')}" href="${portalURL('html/contacto/contacto.html')}"${current('contacto')}>${menuIcon('chat-square-text')}Hablemos</a><button class="search-trigger" type="button" data-bs-toggle="modal" data-bs-target="#search-modal">${menuIcon('search')}Buscar</button></div>
    </div>
  </div></nav>
</header>`;

document.getElementById('site-footer').innerHTML = `
<footer class="site-footer"><div class="container"><div class="row gy-4 footer-main">
  <div class="col-lg-5"><a class="footer-brand" href="${portalURL('index.html')}"><img src="${portalURL('assets/images/logo-zentrix.png')}" width="210" height="70" alt="Zentrix Technologies" loading="lazy"></a><p>Software que conecta tu negocio.<br>Soluciones digitales a la medida de tu empresa.</p>${footerContact}</div>
  <div class="col-6 col-lg-2"><h2 class="footer-heading">Conoce Zentrix</h2><ul class="list-unstyled"><li><a href="${portalURL('html/nosotros/nosotros.html')}">Nosotros</a></li><li><a href="${portalURL('html/soluciones/soluciones.html')}">Soluciones</a></li><li><a href="${portalURL('html/filiales/filiales.html')}">Filiales y proyectos</a></li><li><a href="${portalURL('html/trabaja-con-nosotros/trabaja-con-nosotros.html')}">Trabaja con nosotros</a></li><li><a href="${portalURL('html/contacto/contacto.html')}">Contacto</a></li></ul></div>
  <div class="col-6 col-lg-3"><h2 class="footer-heading">Nuestros servicios</h2><ul class="list-unstyled"><li><a href="${portalURL('html/servicios/desarrollo-aplicaciones/desarrollo-aplicaciones.html')}">Software a medida</a></li><li><a href="${portalURL('html/servicios/desarrollo-web/desarrollo-web.html')}">Aplicaciones web</a></li><li><a href="${portalURL('html/servicios/automatizacion/automatizacion.html')}">Automatización e integración</a></li></ul></div>
  <div class="col-lg-2"><h2 class="footer-heading">Podemos ayudarte</h2><ul class="list-unstyled"><li><a href="${portalURL('html/manuales/manuales.html')}">Manuales de uso</a></li><li><a href="${portalURL('html/servicios/servicios.html#services-faq')}">Preguntas frecuentes</a></li><li><a href="${portalURL('html/contacto/contacto.html')}">Preparar una consulta</a></li></ul></div>
</div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Zentrix Technologies.</span><span>Empresa matriz: Ifobe ? <a href="${portalURL('admin/login.html')}">Administraci?n</a></span><a href="#contenido">Volver arriba ${menuIcon('arrow-up')}</a></div></div></footer>
<a class="help-float help-whatsapp" href="${contactEscape(whatsappLink)}" target="_blank" rel="noopener noreferrer" aria-label="Escribir a Zentrix por WhatsApp">${menuIcon('whatsapp')}WhatsApp</a>
<div class="offcanvas offcanvas-end" tabindex="-1" id="help-panel" aria-labelledby="help-title"><div class="offcanvas-header"><h2 class="offcanvas-title" id="help-title">¿Cómo podemos ayudarte?</h2><button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Cerrar ayuda"></button></div><div class="offcanvas-body"><a class="help-option" href="${portalURL('html/manuales/manuales.html')}">${menuIcon('journal-bookmark')}<span><strong>Manuales de uso</strong><small>Consulta los manuales de nuestros sistemas en PDF.</small></span></a><p class="small">Encuentra información sobre nuestros servicios o prepara tu primera consulta.</p><a class="help-option" href="${portalURL('html/servicios/servicios.html#services-faq')}">${menuIcon('question-circle')}<span><strong>Preguntas frecuentes</strong><small>Alcance, proyectos existentes y cómo empezar.</small></span></a><a class="help-option" href="${portalURL('html/contacto/contacto.html')}">${menuIcon('chat-square-text')}<span><strong>Hablemos de tu proyecto</strong><small>Organiza tu necesidad y prepara una consulta.</small></span></a><a class="help-option" href="${portalURL('html/servicios/servicios.html')}">${menuIcon('grid')}<span><strong>Explorar servicios</strong><small>Software, aplicaciones web y automatización.</small></span></a></div></div>
<div class="modal fade search-modal" id="search-modal" tabindex="-1" aria-labelledby="search-title" aria-hidden="true"><div class="modal-dialog modal-dialog-centered modal-lg"><div class="modal-content"><div class="modal-header"><h2 class="modal-title" id="search-title">¿Qué estás buscando?</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar búsqueda"></button></div><div class="modal-body"><label class="visually-hidden" for="portal-search">Buscar servicios y soluciones</label><input type="search" class="form-control portal-search-input" id="portal-search" placeholder="Busca software, inventarios, aplicaciones…" autocomplete="off" aria-controls="search-results"><p class="small mt-3 mb-0" id="search-status" role="status" aria-live="polite"></p><ul class="search-results" id="search-results"></ul><p class="search-empty" id="search-empty" hidden>No encontramos resultados. Prueba con otra palabra o <a href="${portalURL('html/contacto/contacto.html')}">cuéntanos qué necesitas</a>.</p></div></div></div></div>`;
