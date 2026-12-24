> Integraci?n actual: Google Sheets + Apps Script. Consulta [APPS-SCRIPT.md](APPS-SCRIPT.md). Las instrucciones de Node/SQLite de este documento corresponden a la implementaci?n anterior.

# Panel privado de Devarelo

## Arranque y primer acceso

Requiere Node.js 24 y las dependencias de `package.json`. Ejecutar `npm install` al preparar otro equipo y `npm start` desde la raíz del proyecto.

El portal está en http://127.0.0.1:5173 y el panel en http://127.0.0.1:5173/admin/login.html. El panel y el cargue de hojas de vida requieren este servidor; una vista previa de HTML estático no ejecuta estas funciones.

En Windows se crea el almacenamiento privado fuera del proyecto, en `%LOCALAPPDATA%\Devarelo\Talento`. Abrir su archivo `primer-acceso.html` y pulsar el enlace para elegir usuario y contraseña. Es una activación de un solo uso, no una contraseña predeterminada. Después se usa el formulario normal de inicio de sesión.

El directorio puede cambiarse con `Devarelo_PRIVATE_DIR`. No apuntarlo a una carpeta publicada por un servidor estático. En otros sistemas se utiliza `~/.local/share/Devarelo-talento`.

## Módulos y páginas

- `admin/resumen.html`: métricas reales, últimas postulaciones y estado del correo.
- `admin/ofertas.html`: crear, editar, publicar, guardar borradores y cerrar ofertas.
- `admin/postulaciones.html`: filtros, ficha del candidato, descarga del PDF, notas, estados y decisión manual.
- `admin/banco-talento.html`: perfiles autorizados incorporados manualmente; permite retirarlos del banco sin borrar la postulación.
- `admin/correos.html`: cola, intentos, estado y reintento de fallos.
- `admin/configuracion.html`: correo, dirección pública y cambio de contraseña.

Cada pantalla tiene un HTML propio. El servidor comprueba la sesión antes de entregar las páginas privadas o sus datos. Los recursos visuales comunes están en `admin/assets/`.

## Ofertas

La base SQLite privada es la fuente de verdad del panel. Se importan las ofertas existentes de `data/ofertas.json` una sola vez, al inicializar una base nueva. Después, la publicación desde el panel exporta los datos públicos a ese archivo y reconstruye Trabaja con nosotros y cada ficha HTML.

Un borrador no se muestra en el portal. Una oferta cerrada deja de aceptar postulaciones, aunque un visitante conserve una pestaña antigua. Convertir una oferta publicada en borrador retira su ficha pública. No se han añadido ofertas ficticias a la instalación real.

Las condiciones, modalidades, requisitos y salarios deben introducirse con información real. El sistema no genera ni decide condiciones laborales.

## Recepción y documentos

El formulario público registra nombre, correo, área, presentación, datos opcionales y un PDF de hasta 5 MB. La autorización de revisión es obligatoria; la de conservación en el banco es opcional y comienza desmarcada.

Se revisan tamaño, extensión, tipo y marcas básicas del formato PDF. Esto no equivale a análisis antivirus ni a interpretar el contenido del documento. Los archivos se descargan como adjuntos y no se muestran en un visor web.

Los PDF se guardan con nombres aleatorios dentro del directorio privado. No se publican URLs de archivo. La ruta `/api/admin/postulaciones/:id/cv` requiere iniciar sesión; también registra la descarga.

Las postulaciones y archivos persisten al reiniciar el servidor. SQLite guarda los usuarios, sesiones, ofertas, candidatos, postulaciones, notas, consentimientos, tokens y correos. Para una copia de respaldo consistente, detener el servidor y copiar el directorio privado completo, incluidos base y hojas de vida. Los respaldos también contienen datos personales y credenciales de envío.

## Confirmación y selección

Cada registro recibe una referencia y deja en cola un acuse con enlace para confirmar el correo. El enlace dura 72 horas y requiere pulsar “Confirmar mi correo”; abrir el enlace no modifica el registro por sí solo.

El equipo revisa cada postulación. Estados: nueva, en revisión, preseleccionada, seleccionada, no seleccionada y retirada. No existen puntuaciones, clasificación por inteligencia artificial ni selección automática.

Para seleccionar a una persona o añadirla al banco, el correo debe estar confirmado. Para entrar al banco se exige además que haya autorizado la conservación. En la revisión, la persona administradora elige el estado y si desea enviar la notificación de selección. El envío de selección tiene una clave que evita duplicarlo al guardar varias veces.

La comunicación de selección indica que la persona continúa en el proceso; no declara celebrado un contrato. Sus condiciones se acuerdan fuera del sistema.

## Correo configurado por el propietario

Recepción y remitente inicial: `info@hotmail.com`. No se han proporcionado credenciales, por lo que el envío real permanece pendiente de conexión.

Desde Configuración se establecen remitente, destinatario interno, servidor, puerto, usuario y autenticación. También puede usarse `.env`, basado en `.env.example`; las variables de entorno tienen prioridad.

Hotmail/Outlook.com requiere autenticación moderna OAuth2 para SMTP: servidor `smtp-mail.outlook.com`, puerto 587, STARTTLS, según [Microsoft](https://support.microsoft.com/es-es/outlook/pop-imap-and-smtp-settings-for-outlook-com). El token debe estar autorizado para SMTP; ver [Nodemailer OAuth2](https://nodemailer.com/smtp/oauth2). La interfaz admite un token de acceso, que debe renovarse al expirar. No incorpora todavía el flujo completo de autorización y renovación automática de Microsoft.

La configuración con contraseña se mantiene para proveedores SMTP que la admitan. No se deshabilita la validación TLS. “Comprobar conexión” verifica conexión y autenticación, sin enviar un mensaje.

La cola se procesa cada 30 segundos cuando existe configuración de envío. Sin ella permanece pendiente. Un fallo se muestra como fallido y requiere reintento manual. Si el proceso se interrumpe durante un envío, el resultado se considera incierto y no se reenvía automáticamente. “Enviado” significa aceptado por SMTP; no garantiza recepción en la bandeja principal ni lectura.

Las credenciales se guardan en la base privada y no se devuelven a la interfaz ni se incluyen en los JavaScript públicos. Los campos vacíos conservan el secreto anterior. No se ha enviado ningún correo real durante las pruebas de desarrollo.

## Entorno local y publicación

El servidor escucha en `127.0.0.1` por defecto. Esta entrega funciona localmente; no se ha publicado en internet. Para un alojamiento real se necesita HTTPS, configurar el origen público correcto para los enlaces de correo y proteger el almacenamiento privado y sus respaldos.

En producción se requiere terminar TLS de forma adecuada para las cookies seguras. El ejemplo no habilita confianza indiscriminada en cabeceras de proxies. La configuración de un proxy de alojamiento debe realizarse con los datos de ese entorno.

## Verificación

`npm run check` incluye pruebas aisladas de activación, sesión, CSRF, acceso al PDF, publicación, carga, persistencia, validación de correo, decisión manual, autorización del banco, notificaciones y fallos. Usa directorios temporales, perfiles ficticios y transporte de correo simulado. No se usan postulaciones reales ni se envían correos.

La revisión visual en un navegador conectado queda pendiente; no hay uno disponible en las herramientas de esta sesión.
