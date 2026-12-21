(() => {
  const form = document.getElementById('pqrs-form');
  if (!form) return;
  const config = window.portalContact || {};
  const pqrsEmail = config.pqrsEmail || config.email;
  const status = document.getElementById('pqrs-status');
  const followup = document.getElementById('pqrs-followup');
  document.getElementById('pqrs-email-button').hidden = !pqrsEmail;
  form.addEventListener('input', () => { followup.hidden = true; status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const fields = Object.fromEntries(['tipo','nombre','correo','asunto','mensaje'].map(key => [key, String(data.get(key) || '').trim()]));
    if (!['Petición','Queja','Reclamo','Sugerencia'].includes(fields.tipo) || fields.asunto.length < 5 || fields.mensaje.length < 15 || !fields.nombre) {
      status.textContent = 'Revisa los campos y describe tu solicitud con más detalle.';
      return;
    }
    const message = `PQRS — ${fields.tipo}\n\nNombre: ${fields.nombre}\nCorreo: ${fields.correo}\nAsunto: ${fields.asunto}\n\n${fields.mensaje}`;
    const email = event.submitter?.value === 'correo';
    if ((email && !pqrsEmail) || (!email && !config.whatsappURL)) {
      status.textContent = 'Este canal no está disponible. Utiliza los datos de contacto del pie de página.';
      return;
    }
    const destination = email
      ? `mailto:${pqrsEmail}?subject=${encodeURIComponent(`PQRS: ${fields.tipo} — ${fields.asunto}`)}&body=${encodeURIComponent(message)}`
      : `${config.whatsappURL}?text=${encodeURIComponent(message)}`;
    followup.href = destination;
    followup.hidden = false;
    status.textContent = 'Tu solicitud está preparada. Completa el envío en el canal elegido. Aún no se ha confirmado su recepción ni generado un número de radicado.';
    if (email) window.location.href = destination;
    else window.open(destination, '_blank', 'noopener,noreferrer');
  });
})();
