> Integraci?n actual: Google Sheets + Apps Script. Consulta [docs/APPS-SCRIPT.md](docs/APPS-SCRIPT.md). Las instrucciones de Node/SQLite de este documento corresponden a la implementaci?n anterior.

# Portal Zentrix Technologies

## Trabaja con nosotros

Página independiente: `html/trabaja-con-nosotros/trabaja-con-nosotros.html`. Incluye áreas de colaboración, tablón de oportunidades y presentación por WhatsApp. Publicar ofertas reales desde `data/ofertas.json`; ver `docs/TRABAJA-CON-NOSOTROS.md`. Por ahora no hay convocatorias publicadas ni un panel administrativo.

**Cada opción tiene un HTML independiente y con nombre propio.** Solo Inicio usa `index.html`. Ver `docs/ESTRUCTURA-HTML.md` para el árbol completo de los 15 documentos y sus recursos compartidos.

La portada sigue una estructura de portal comercial: navegación en dos niveles, campañas con fotografía, catálogo por servicio y accesos rápidos. La identidad visual pertenece a Zentrix; la referencia de composición proporcionada fue https://www.tigo.com.co/.

Verificación: `npm run check` comprueba enlaces, anclas, componentes compartidos, fuentes e iconos locales, búsqueda con acentos y rutas en subcarpetas o archivos locales. No sustituye una revisión visual en navegador.

## Servicios detallados y portafolio

El sitio incluye tres páginas de servicios: desarrollo web, desarrollo de aplicaciones y automatización. El menú “Filiales y proyectos” presenta Ifobe como empresa matriz y las fichas de Zima360, Nube Pharma, Certisoft e Inventory. El contenido del portafolio se orienta a futuros compradores y no enlaza externamente a las aplicaciones.

Consultar `docs/PLAN-SERVICIOS-Y-PORTAFOLIO.md` para la estructura, los contenidos confirmados y los recursos pendientes. Editar los servicios en `data/servicios.cjs` y los productos en `data/proyectos.json`. Los logos y capturas se incorporan desde `assets/images/proyectos/`.

Ejecutar `npm start` y abrir http://127.0.0.1:5173. Requiere Node.js; no necesita instalar dependencias. También se puede abrir `index.html` directamente: las rutas son relativas y los recursos están incluidos localmente.

## Organización por capas

- `index.html`: página de inicio.
- `html/servicios/`, `html/soluciones/`, `html/nosotros/`, `html/contacto/`: HTML independiente por opción del menú.
- `css/variables.css`: identidad visual, colores, fuente y colores del menú. Es la fuente global de estilos de marca.
- `css/base.css`: tipografía, accesibilidad, distribución y espaciado.
- `css/componentes.css`: menú, pie, botones, tarjetas, acordeón y formularios.
- `css/paginas.css`: composiciones de las páginas y ajustes para móviles.
- `css/portal.css`: navegación en dos niveles, carrusel, tarjetas de servicios y accesos de la portada.
- `js/componentes.js`: menú y pie de página compartidos por todos los HTML. Editar aquí para actualizar la navegación de todo el portal.
- `js/main.js`: menú móvil y preparación local de consultas.
- `assets/images/`: imágenes utilizadas por el portal.
- `assets/vendor/bootstrap/`: Bootstrap 5.3.8, CSS y JavaScript oficiales.
- `assets/vendor/bootstrap-icons/`: Bootstrap Icons 1.13.2, CSS y fuentes locales.
- `scripts/plantillas/inicio.html`: contenido de la portada, con carrusel manual de tres servicios y cuatro tarjetas principales.
- `scripts/generar-paginas.cjs`: generador de los cinco HTML. Ejecutar desde la raíz con `npm run build:pages`. El menú y el pie se editan directamente en `js/componentes.js`; el generador no los sobrescribe. Si se modifican los HTML directamente, trasladar esos cambios al generador antes de volver a ejecutarlo.
- `logo_Visual/`: archivos originales de identidad.
- `server.cjs`: servidor Express del portal, API y panel privado.
- `backend/`: SQLite, sesiones, PDF privados y cola de correos.
- `admin/`: acceso y seis m?dulos privados, cada uno con su HTML.

La paleta sigue el tablero proporcionado: #0A1F44, #0066FF, #00C6E8 y #6B7280. Se incluye Montserrat en cuatro pesos, guardada localmente en `assets/vendor/fonts/`, bajo licencia OFL. Las fotografías son ilustrativas; sus fuentes y licencia figuran en `assets/images/CREDITOS.md`.

## Pendiente para publicar

WhatsApp, teléfono y perfiles sociales están configurados con los datos del propietario. El formulario prepara la consulta para completar el envío en WhatsApp. El correo y el modo de confirmación están pendientes de aclaración; consultar `docs/CONTACTO.md`. No se presentan confirmaciones de recepción sin envío verificado. Los textos de servicios y soluciones son una propuesta editorial para revisar con la empresa. No se incluyen métricas, clientes ni testimonios inventados.

El menú adaptable, los desplegables, el acordeón, el carrusel, la ayuda lateral y el cuadro de búsqueda utilizan el JavaScript oficial de Bootstrap. El carrusel se controla manualmente. El buscador filtra servicios, soluciones y páginas existentes de forma local, sin enviar consultas a terceros. Sin JavaScript se ofrece una navegación alternativa. Preparar consultas desde el formulario requiere JavaScript; los enlaces directos de WhatsApp y llamada están en el HTML de Contacto.

El sitio funciona en la raíz de un dominio, en una subcarpeta o como archivo local. Los estilos se cargan en este orden: Bootstrap, Bootstrap Icons, variables, base, componentes, páginas y portal. Los colores del menú se controlan con `--menu-bg`, `--menu-text` y `--menu-active` en `css/variables.css`.
