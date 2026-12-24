# Conectar Devarelo con Google Sheets

El portal se sirve como archivos estáticos. El panel y los formularios usan `js/apps-script-api.js`; no necesitan Node ni SQLite en producción. La hoja es Google Sheets, no Excel de Microsoft 365.

El flujo actual de postulación **no requiere PUBLIC_URL ni enlaces de verificación**. Al enviar, se guardan los datos en Postulaciones y el PDF en Drive; se intenta enviar inmediatamente un correo de recibido con la referencia y la vacante. Si el correo falla, se registra en Correos y puede reintentarse desde el panel. PUBLIC_URL es opcional para este flujo. Las instrucciones antiguas de confirmación mediante enlace ya no se aplican a postulaciones nuevas.

Cada envío corresponde a una sola vacante. El área queda fijada al elegirla y no se aceptan dos postulaciones con el mismo correo para la misma vacante. El candidato puede cambiar de vacante antes de enviar usando el botón de otra tarjeta; no se realiza ningún envío colectivo.

## Correo de recibido y seguimiento

El acuse incluye una plantilla HTML con el logo original de Devarelo de 180 × 60 píxeles, la vacante, la referencia y el botón **Consultar mi postulación**. Se conserva una versión de texto para lectores sin HTML. El logo está incluido en Code.gs y se adjunta como imagen interna del correo: no requiere configurar una URL ni subir otra imagen a Drive.

El enlace privado usa la URL del propio despliegue de Apps Script y dura 180 días. La página muestra únicamente la vacante, referencia, estado y fecha de actualización; no muestra correo, notas internas ni enlaces al PDF. El postulante consulta los cambios guardados desde el panel y puede pulsar Actualizar estado. Quien posea el enlace puede consultar ese estado; no debe compartirse. Al reenviar el correo de recibido se genera un nuevo enlace y el anterior deja de ser válido. Los registros anteriores necesitan reenviar el acuse para disponer de enlace de seguimiento.

Para aplicar esta versión, reemplaza Code.gs completo (incluye el logo y bcrypt) y actualiza **la misma implementación** a una nueva versión. Mantener la misma URL permite conservar los enlaces enviados; evita crear un despliegue distinto para cada cambio. No se requieren permisos nuevos. Puedes revisar el diseño abriendo `docs/vista-previa-correo.html`: contiene datos y un enlace de ejemplo.

Referencias: [MailApp: HTML e imágenes internas](https://developers.google.com/apps-script/reference/mail/mail-app) y [URL del despliegue](https://developers.google.com/apps-script/reference/script/service).

## Configurar la cuenta de Google

1. Abre la hoja donde quieres guardar los datos y entra en **Extensiones → Apps Script**. Copia el `apps-script/Code.gs` actualizado al archivo de código y guarda. Activa la visualización del manifiesto en Configuración del proyecto y copia `apps-script/appsscript.json`.
   Ejecuta **instalar** desde el selector de funciones y autoriza los permisos. Esto prepara la misma hoja que abrió el editor, aunque hubiera otro SHEET_ID configurado antes. Se crean **Usuarios, Configuracion, Ofertas, Postulaciones, Correos y Contactos**. No borra las pestañas existentes. Recarga la hoja para ver el menú **Devarelo → Crear o actualizar las pestañas**.
   Si usas un proyecto independiente sin hoja vinculada, instalar reutiliza SHEET_ID o crea un archivo nuevo en Drive y muestra su enlace en el registro de ejecución. Pegar el código o desplegarlo no ejecuta instalar automáticamente.
   Usuarios guarda el nombre, rol, estado y password_hash del administrador. En la hoja abre el men? Devarelo ? Configurar usuario y contrase?a para elegir el acceso. La contrase?a se almacena protegida con bcrypt en la propia pesta?a Usuarios, nunca en texto visible. Puedes cambiar username, nombre y activo en las columnas visibles; el estado No bloquea el acceso y las sesiones existentes. Esta entrega admite un administrador.
2. En Configuración del proyecto → Propiedades de la secuencia de comandos, añade `ADMIN_USERNAME`, `ADMIN_PASSWORD` (una contraseña única, generada por un gestor, de al menos 4 caracteres), `PUBLIC_URL` (URL HTTPS del portal, sin barra final) y opcionalmente `HR_EMAIL`. No pongas estas propiedades en archivos públicos. `HR_EMAIL` queda reservado para avisos internos; esta versión no los envía.
3. Ejecuta `instalar` desde el editor y autoriza Sheets, Drive y correo. Se crean la hoja y la carpeta de PDF; sus IDs quedan en las propiedades `SHEET_ID` y `CV_FOLDER_ID`. Si ya existen, puedes fijar esos IDs antes de instalar. Mantén la hoja y la carpeta privadas. Cada tabla tiene columnas visibles para los datos (nombre, correo, tel?fono, vacante, estado y dem?s), adem?s de ID y Datos JSON para el funcionamiento del panel. Edita los registros desde el panel; las columnas visibles de Usuarios s? controlan usuario, estado y credenciales. En las otras tablas, el registro JSON sigue siendo la fuente de verdad. Puedes repetir instalar() sin duplicar la hoja ni borrar los registros; tambi?n completa las columnas de registros anteriores.
4. Implementar → Nueva implementación → Aplicación web. Ejecutar como tu cuenta y permitir acceso a cualquier usuario. Las operaciones privadas se autorizan con la sesión del panel; las públicas solo admiten consultas de vacantes y formularios. Copia la URL que termina en `/exec` en `js/apps-script-config.js`.
5. En Activadores, añade uno para `procesarCorreos`, basado en tiempo, cada cinco minutos. Los correos salen con la cuenta que autorizó Apps Script y están sujetos a las cuotas de Google; no se usa SMTP. También puedes procesarlos desde el panel.
6. Publica los archivos estáticos en tu alojamiento HTTPS. Entra a `/admin/login.html` con el usuario y la contrase?a que configuraste desde la hoja. No se necesita la antigua pantalla de activación; redirige al login.

Después de cambiar el código de Apps Script, actualiza la implementación a una nueva versión. Usa siempre `/exec`, no `/dev`.

## Comprobación real tras desplegar

También puedes configurar la contraseña directamente en Usuarios: escribe una contraseña de 4 a 64 caracteres (máximo 72 bytes) en la columna **contraseña** de la fila del administrador. Al siguiente acceso, el script la convierte a bcrypt en password_hash y vacía la celda de entrada. No se guarda texto plano en Datos JSON. Por compatibilidad, también convierte una contraseña escrita como texto en la antigua columna password_hash. Después de actualizar Code.gs, ejecuta instalar para añadir la nueva columna y actualiza la implementación web a una nueva versión.

- Iniciar sesión; crear una vacante abierta y comprobar que aparece en Trabaja con nosotros. Cerrar la vacante y comprobar que desaparece.
- Enviar una postulación con PDF, comprobar la fila en Sheets y el PDF privado en Drive. Procesar el correo y confirmar desde el enlace recibido.
- Revisar la postulación, descargar el PDF desde el panel, seleccionar y enviar la notificación. El banco exige correo confirmado y autorización del candidato.
- Cerrar sesión y comprobar que los datos privados ya no se pueden consultar.

## Límites de esta entrega

La conexión real requiere completar los pasos en la cuenta de Google; no hay URL ni credenciales incluidas. Las sesiones duran una hora y pueden caducar antes si Google vacía la caché. Cambiar la contraseña invalida las sesiones anteriores. Hay un límite global de diez intentos de login en quince minutos; puede bloquear temporalmente a todos los administradores. El límite de solicitudes públicas por correo es básico y no sustituye un control antiabuso dedicado. Para portales de gran volumen, añade controles antiabuso antes de difundir el formulario.

Los registros se guardan con columnas legibles y una copia JSON por fila, y las consultas recorren las hojas: esta solución está pensada para un volumen pequeño. Los archivos del backend Node se conservan como implementación anterior; el navegador ya no los utiliza. Los comprobadores antiguos que simulan `/api` pertenecen a esa implementación. El comprobador nuevo se ejecuta con `node scripts/verificar-apps-script.cjs`.

Documentación oficial: https://developers.google.com/apps-script/guides/web y https://developers.google.com/apps-script/guides/content.
