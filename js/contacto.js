// Preparación de consultas: abrir el canal no equivale a confirmar su recepción.
(() => {
  const form = document.getElementById('contact-form');
  if (!form) return;
  const config = window.portalContact || {};
  const status = document.getElementById('form-status');
  const followup = document.getElementById('contact-followup');
  const followupLink = document.getElementById('contact-followup-link');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const product = (window.portalProjects || []).find(p => p.slug === data.get('producto'));
    const fields = Object.fromEntries(['nombre','correo','empresa','telefono','servicio','mensaje'].map(key => [key,String(data.get(key) || '').trim()]));
    fields.producto = product?.nombre || 'Desarrollo personalizado / por definir';
    const summary = `Hola, me gustaría recibir información de Zentrix Technologies.\n\nNombre: ${fields.nombre}\nCorreo: ${fields.correo}\nEmpresa: ${fields.empresa || 'Sin especificar'}\nTeléfono: ${fields.telefono || 'Sin especificar'}\nServicio: ${fields.servicio}\nSolución: ${fields.producto}\n\n${fields.mensaje}`;
    const channel = event.submitter?.value || (config.modoFormulario === 'automatico' ? 'automatico' : 'whatsapp');
    followup.hidden = true;
    if (channel === 'automatico') {
      const submitButton = event.submitter;
      if (submitButton) submitButton.disabled = true;
      status.textContent = 'Enviando tu consulta…';
      try {
        const result = await window.zentrixAPI('/contacto',{method:'POST',body:fields});
        if (!result.accepted) throw new Error('No se pudo completar el envío.');
        status.textContent = result.confirmationSent ? `Recibimos tu consulta. Enviamos una confirmación a ${fields.correo}.` : 'Recibimos tu consulta. No fue posible enviar la confirmación al correo indicado; puedes escribirnos por WhatsApp para consultar.';
      } catch {
        status.textContent = 'No pudimos confirmar el envío. Intenta nuevamente o utiliza WhatsApp para contactarnos.';
      } finally {
        if (submitButton) submitButton.disabled = false;
      }
      return;
    }
    let destination;
    if (channel === 'correo') {
      if (!config.email) { status.textContent = 'Utiliza WhatsApp para esta consulta.'; return; }
      destination = `mailto:${config.email}?subject=${encodeURIComponent(`Consulta: ${fields.servicio} — ${fields.nombre}`)}&body=${encodeURIComponent(summary)}`;
      status.textContent = 'Tu correo está preparado. Completa el envío en tu aplicación de correo. Aún no confirmamos su recepción.';
    } else {
      destination = `${config.whatsappURL}?text=${encodeURIComponent(summary)}`;
      status.textContent = 'Tu mensaje está preparado. Completa el envío en WhatsApp. Aún no confirmamos su recepción.';
    }
    followupLink.href = destination;
    followupLink.textContent = channel === 'correo' ? 'Abrir mi correo preparado' : 'Abrir mi mensaje en WhatsApp';
    followup.hidden = false;
    if (channel === 'correo') window.location.href = destination;
    else window.open(destination, '_blank', 'noopener,noreferrer');
  });
})();
