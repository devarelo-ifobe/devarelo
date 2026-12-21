# Trabaja con nosotros

Página pública independiente: `html/trabaja-con-nosotros/trabaja-con-nosotros.html`.

Incluye áreas para distribuidores y aliados, desarrollo, validación y calidad, y otros perfiles relacionados con software. El tablón muestra solamente oportunidades reales publicadas. La instalación comienza sin ofertas ni candidatos de demostración.

## Publicar desde el panel

Abrir `/admin/ofertas.html` después de iniciar sesión. Crear una oportunidad, completar sus datos y elegir Borrador, Publicada o Cerrada. Guardar genera la tarjeta y un HTML propio para cada oportunidad publicada.

La base de datos privada es la fuente de verdad. `data/ofertas.json` funciona como exportación pública y entrada inicial para una instalación nueva; no debe utilizarse para modificar una base del panel que ya está funcionando.

## Postulaciones

El visitante puede presentarse de forma general o para una oferta abierta. El formulario recoge una hoja de vida PDF de hasta 5 MB, los datos del perfil y los consentimientos. Una oferta cerrada no admite nuevos registros aunque el formulario se haya abierto antes de su cierre.

El servidor devuelve una referencia tras guardar correctamente. La confirmación por correo queda en cola, y su estado no se presenta como enviado hasta que SMTP lo acepte. El candidato confirma su dirección mediante un enlace. El panel permite revisar el documento y tomar una decisión manual.

Los documentos y datos privados se almacenan fuera de la carpeta pública del proyecto. Ver `docs/PANEL-ADMIN.md` para activar el primer usuario, configurar el correo y utilizar el banco de talento.

## Archivos

- `scripts/generar-trabaja.cjs`: portada de oportunidades y fichas públicas.
- `js/trabaja-con-nosotros.js`: áreas, filtros, carga y envío del formulario al servidor.
- `css/trabaja-con-nosotros.css`: diseño del tablón.
- `backend/`: almacenamiento, autenticación, postulaciones y correo.
- `admin/`: HTML independientes y recursos del panel privado.

El portal completo requiere `npm start`. Una vista previa estática puede mostrar el diseño, pero no registrar postulaciones ni cargar archivos al panel.
