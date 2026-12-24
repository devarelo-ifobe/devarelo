# Solicitudes de visitas y software especializado

Página pública: `html/solicitudes/solicitudes.html`. Se accede desde Contacto, el pie de página o el buscador.

## Flujo

El cliente elige visita (virtual o presencial) o software especializado. La dirección solo se solicita para visitas presenciales. El sector se solicita para software. El formulario exige autorización de datos y no confirma citas ni cotizaciones.

`js/solicitudes.js` llama a `/solicitudes` a través del conector de Apps Script existente. El servidor valida y guarda el registro en la pestaña **Contactos**, con referencia, datos de la necesidad y evidencia de autorización. No necesita nuevas pestañas.

La pestaña **Correos** conserva el aviso interno a `devarelo@hotmail.com` y la confirmación al solicitante. Se utiliza la misma cola y el mismo Centro de correos del panel. Si no hay cuota de Google, los mensajes quedan pendientes; si falla un envío, se puede reintentar desde el Centro de correos. El formulario informa por separado el registro recibido y el estado de la confirmación.

El formulario conserva la referencia al reintentar un envío incierto. El servidor evita duplicar el registro y sus notificaciones. Editar la solicitud inicia una referencia nueva.

## Administración y seguimiento

En **Administración → Solicitudes** se muestran las solicitudes de visitas y software. Se puede buscar por consecutivo, nombre, correo, empresa o profesional y filtrar por estado o servicio. **Gestionar** abre el expediente con los datos originales, historial, formulario de seguimiento y notificaciones.

El bloque **Guardado en línea** consulta al servidor la hoja realmente conectada y el número de solicitudes guardadas. **Abrir hoja de solicitudes** lleva a la pestaña **Contactos** del mismo archivo que contiene **Postulaciones**, **Ofertas** y **Correos**. Este enlace solo se entrega a administradores autenticados. Si no se puede comprobar la conexión, el panel informa el error y no muestra un destino supuesto.

Los registros se guardan en Google Sheets, no en los archivos estáticos publicados en GitHub ni en una caché del navegador. El servidor fuerza y verifica la escritura antes de confirmar un nuevo registro o un cambio de seguimiento. Al publicar actualizaciones se deben conservar el mismo proyecto de Apps Script y su propiedad `SHEET_ID`. `instalar()` conserva un destino ya configurado: no lo sustituye silenciosamente por otra hoja vinculada. Una implementación en otro proyecto con otra hoja mostraría otros registros.

Cada caso recibe un consecutivo corto como `DV-0001`. La numeración se asigna dentro del bloqueo del servidor para evitar duplicados y se conserva al reintentar. Las referencias que ya se enviaron se mantienen para que coincidan con los correos y registros existentes; las solicitudes antiguas sin referencia reciben una corta al consultar el panel. El ID técnico anterior se conserva como clave interna.

Estados disponibles: Recibida, En revisión, Profesional asignado, En proceso, Pendiente del cliente, Resuelta, Cerrada y Cancelada. Para asignar se indica nombre y correo del técnico o ingeniero. Profesional asignado y En proceso requieren un profesional. Vaciar ambos campos retira la asignación, utilizando un estado compatible.

Cada cambio de estado, asignación o respuesta genera una notificación al cliente, otra al profesional actualmente asignado y una copia a `devarelo@hotmail.com`. Las respuestas se escriben en **Respuesta para el cliente**. Las notas internas quedan en el historial privado y nunca se incluyen en los correos; una nota interna por sí sola no genera notificaciones. El correo al profesional no le concede acceso al panel ni crea una cuenta.

Desde **Expediente → Correos → Recuperar avisos** se recuperan las notificaciones del último cambio público guardado: se crean las faltantes, se reintentan las fallidas y se procesan las pendientes. No se repiten las ya enviadas ni se agrega otro cambio al historial. Cada guardado informa por destinatario si Google aceptó el correo, si sigue pendiente o si falló. Google aceptar un mensaje no confirma su entrega en bandeja ni su lectura.

El historial registra fecha, usuario administrador, estado, asignación, respuesta y nota interna. El guardado usa versiones: si otra persona modificó el caso, se debe recargar antes de guardar. Los reintentos conservan el identificador del cambio para no duplicar historial ni correos. Las notificaciones muestran su estado real y se reintentan desde el Centro de correos.

## Publicación

1. Publicar en GitHub los archivos modificados, incluida la carpeta `admin/`, la página pública generada y `js/solicitudes.js`. Las rutas generadas del panel son relativas para funcionar bajo `/Devarelo/`.
2. En el proyecto de Apps Script conectado, actualizar `Code.gs` con `apps-script/Code.gs` del repositorio.
3. En **Implementar → Gestionar implementaciones**, editar la implementación web actual, seleccionar **Nueva versión** e implementar. Conservar la misma dirección `/exec` configurada en `js/apps-script-config.js`.
4. La hoja y los permisos de correo son los existentes. Se amplían las columnas de **Contactos** conservando sus datos. Entrar a **Administración → Solicitudes** para gestionar los casos.

Subir a GitHub no actualiza el código que ya está desplegado en Google. Hasta completar el paso de Apps Script, el nuevo formulario no puede registrar solicitudes.

## Verificación local

`node scripts/verificar-solicitudes.cjs` comprueba el formulario público. `node scripts/verificar-panel-solicitudes.cjs` comprueba listado, detalle, búsqueda, guardado y reintento en el panel simulado. `node scripts/verificar-apps-script.cjs` comprueba validación, acceso privado, consecutivos, migración, versiones, asignación, historial, privacidad de notas y correos simulados. No envían mensajes reales.
