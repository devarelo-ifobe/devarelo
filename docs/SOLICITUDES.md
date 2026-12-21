# Solicitudes de visitas y software especializado

Página pública: `html/solicitudes/solicitudes.html`. Se accede desde Contacto, el pie de página o el buscador.

## Flujo

El cliente elige visita (virtual o presencial) o software especializado. La dirección solo se solicita para visitas presenciales. El sector se solicita para software. El formulario exige autorización de datos y no confirma citas ni cotizaciones.

`js/solicitudes.js` llama a `/solicitudes` a través del conector de Apps Script existente. El servidor valida y guarda el registro en la pestaña **Contactos**, con referencia, datos de la necesidad y evidencia de autorización. No necesita nuevas pestañas.

La pestaña **Correos** conserva dos notificaciones: el aviso interno a `institutoifobe@gmail.com` y la confirmación al solicitante. Se utiliza la misma cola y el mismo Centro de correos del panel. Si no hay cuota de Google, los mensajes quedan pendientes; si falla un envío, se puede reintentar desde el Centro de correos existente. El formulario informa por separado el registro recibido y el estado de la confirmación.

El formulario conserva la referencia al reintentar un envío incierto. El servidor evita duplicar el registro y sus notificaciones. Editar la solicitud inicia una referencia nueva.

## Publicación

1. Publicar en GitHub todos los archivos modificados, incluida la página generada y `js/solicitudes.js`.
2. En el proyecto de Apps Script conectado, actualizar `Code.gs` con `apps-script/Code.gs` del repositorio.
3. En **Implementar → Gestionar implementaciones**, editar la implementación web actual, seleccionar **Nueva versión** e implementar. Conservar la misma dirección `/exec` configurada en `js/apps-script-config.js`.
4. La hoja y los permisos de correo son los existentes. Revisar cualquier nueva solicitud en **Contactos** y sus notificaciones en **Correos**.

Subir a GitHub no actualiza el código que ya está desplegado en Google. Hasta completar el paso de Apps Script, el nuevo formulario no puede registrar solicitudes.

## Verificación local

`node scripts/verificar-solicitudes.cjs` comprueba selección de campos, envío, fallo y reintento desde el navegador simulado. `node scripts/verificar-apps-script.cjs` comprueba validación del servidor, persistencia, destinatarios, cuotas y duplicados con correos simulados. No envían mensajes reales.
