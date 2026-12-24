# Contacto comercial

La fuente de datos públicos es `data/contacto.json`. Después de modificarla, ejecutar `npm run build:pages` y `npm run check`.

## Canales proporcionados

- WhatsApp y teléfono: +57 312 794 7484.
- Facebook: Devarelo.
- Instagram: Devarelo.
- TikTok: Devarelo.
- YouTube: Devarelo.

Los perfiles se enlazan con los identificadores que indicó el propietario. No se ha verificado su titularidad mediante las herramientas. La condición de WhatsApp Business verificado fue informada por el propietario; el sitio no añade una insignia propia de verificación.

El propietario corrigió la escritura de la marca a Devarelo. El correo completo está pendiente de confirmar, incluyendo su dominio. Hasta recibir la dirección correcta, `email` permanece en `null`; el correo no se publica ni se utiliza como destinatario.

## Funcionamiento actual

El botón flotante abre el número de WhatsApp. Contacto incluye WhatsApp, llamada y redes. El formulario valida los datos y prepara el mensaje con nombre, correo, empresa, teléfono, servicio, producto y descripción. El visitante completa el envío en WhatsApp. Cuando se confirme el correo, también podrá abrir un correo preparado para esa dirección.

Abrir WhatsApp o una aplicación de correo no demuestra que se haya enviado o recibido una consulta. El mensaje de estado lo indica expresamente; no se presenta una confirmación de recepción en este modo.

Se utiliza el enlace estándar `wa.me`; no se conecta la API de Meta ni se necesitan tokens para abrir una conversación. Los mensajes de prueba se simulan localmente y no se envían a terceros.

## Envío automático y confirmación

Se solicitó al propietario elegir entre el funcionamiento anterior y un envío directo desde el portal con confirmación por correo. La modalidad automática permanece desactivada. Activarla requiere implementar y conectar el servicio de envío y sus credenciales en el servidor, confirmar el destinatario y configurar el remitente autorizado.

La interfaz tiene estados preparados para recepción, fallo y confirmación no enviada, pero el servidor todavía no implementa `/api/contacto`. No cambiar `modoFormulario` a `automatico` hasta completar y probar esa integración. La validación y los límites también deben aplicarse en el servidor antes de enviar correos.

## Archivos

- `scripts/generar-contacto.cjs`: genera la página de contacto y los datos públicos.
- `js/contacto-datos.js`: configuración pública generada, sin credenciales.
- `js/contacto.js`: validación, preparación de mensajes y estados del formulario.
- `css/contacto.css`: canales, redes y botones.
- `scripts/verificar-contacto.cjs`: pruebas simuladas; no manda consultas reales.
