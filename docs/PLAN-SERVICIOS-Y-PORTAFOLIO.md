# Desarrollo de servicios y portafolio

## Dirección aprobada

Conservar la portada aprobada, Bootstrap, Bootstrap Icons, Montserrat y la paleta de Zentrix. Las páginas comparten navegación, pie, buscador y ayuda. Cada servicio y cada producto tiene un HTML independiente.

Ifobe es la empresa matriz indicada por el propietario. Zentrix Technologies es la marca de software. Los cuatro sistemas se presentan dentro del portafolio y su incorporación como filiales se anuncia como futura, sin atribuirles una constitución societaria actual.

## Páginas de servicios

| Página | Ruta | Contenido |
|---|---|---|
| Desarrollo web | `html/servicios/desarrollo-web/desarrollo-web.html` | Sitios corporativos, páginas de campaña, portales, catálogos y comercio digital; experiencia, adaptación móvil, contenido y publicación. |
| Desarrollo de aplicaciones | `html/servicios/desarrollo-aplicaciones/desarrollo-aplicaciones.html` | Aplicaciones empresariales, escritorio, experiencias móviles y evolución de sistemas; requisitos, permisos, datos, consultas y validación. |
| Automatización e integración | `html/servicios/automatizacion/automatizacion.html` | Conexiones, sincronización, notificaciones y reportes; reglas, permisos, excepciones y documentación. |

Cada página incluye: presentación con fotografía ilustrativa, navegación por secciones, destinatarios, propósito, alcance orientativo, componentes, proceso, entregables, preguntas frecuentes, servicios relacionados y consulta con el servicio seleccionado.

El alcance descrito es una propuesta comercial. No se publican precios, plazos, certificaciones, tecnologías obligatorias ni garantías que no hayan sido acordadas.

## Portafolio confirmado por el propietario

| Solución | Descripción confirmada | Público o contexto |
|---|---|---|
| Zima360 | Gestión de recaudo y creación de planillas de dineros de transportadoras. | Operación de SIMA Seguridad LTDA. |
| Nubefarma | Software de facturación electrónica. | Farmacias de barrio. |
| Certisoft | Gestión y emisión de certificados de valores de recaudo, comparados con los valores entregados por bancos. | SIMA Seguridad LTDA. |
| Inventory | Software de inventario sencillo, ligero y económico. | Pequeñas y medianas empresas que comienzan. |

Se conservan las rutas iniciales `nubeframa` e `inventori` para no romper enlaces; sus nombres visibles son Nubefarma e Inventory. Las tarjetas se filtran por área de solución, a partir de la descripción más reciente, en lugar de clasificar las farmacias como sector público.

La página `html/filiales/filiales.html` incluye la estructura Ifobe → Zentrix → portafolio, filtros, tarjetas y acceso a cada ficha. Cada ficha presenta descripción, público, contexto, funciones confirmadas, enfoque y consulta contextual. No incluye enlaces externos a los sistemas, por instrucción del propietario.

Los nombres sustituyen temporalmente al logo; no se crean logotipos provisionales ni capturas ficticias.

## Contenido pendiente de incorporar

- Logos oficiales de Ifobe y de los cuatro sistemas.
- Capturas reales autorizadas de las interfaces y sus descripciones.
- Revisión final de los nombres comerciales y textos.
- Módulos adicionales, condiciones de uso, soporte, costos y disponibilidad, cuando el propietario los defina.
- Formalización de las filiales, cuando corresponda actualizar la relación empresarial.
- Confirmar el correo e integrar el envío automático si el propietario elige esa modalidad. WhatsApp está configurado y el formulario prepara la consulta para completarla en ese canal. Ver `docs/CONTACTO.md`.

Para Nubefarma no se afirma habilitación, homologación ni integración con entidades tributarias. Para Certisoft no se afirma conexión bancaria automática. No se publican cifras de clientes, transacciones, ahorro o resultados medidos sin evidencia aportada.

## Archivos y mantenimiento

- `data/servicios.cjs`: contenido detallado de servicios.
- `data/proyectos.json`: fuente única de nombres, descripciones, funciones y recursos del portafolio.
- `scripts/lib/pagina.cjs`: plantilla de páginas detalladas y rutas relativas.
- `scripts/generar-detalles.cjs`: construcción de páginas de servicios.
- `scripts/generar-portafolio.cjs`: directorio, fichas e índice de búsqueda de productos.
- `js/proyectos.js`: filtros por área.
- `js/portafolio-datos.js`: índice generado, también utilizado para seleccionar el producto en Contacto.
- `css/servicios.css` y `css/proyectos.css`: estilos propios de estas secciones.

Actualizar contenido y ejecutar `npm run build:pages`, después `npm run check`. El generador mantiene intactos `js/componentes.js`, `js/main.js` y la plantilla de portada. Los enlaces de servicios de la portada ahora conducen a las páginas detalladas.

## Verificación

La revisión automatizada comprueba las 13 páginas, rutas y anclas, identificadores únicos, componentes Bootstrap, iconos, fuentes, opciones activas, buscador, filtros y selección contextual en el formulario. La revisión visual en navegador queda pendiente: no hay una superficie de navegador conectada a las herramientas de esta sesión.
