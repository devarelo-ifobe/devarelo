(() => {
  const form = document.getElementById('request-form');
  if (!form) return;
  const visit = document.getElementById('request-visit');
  const software = document.getElementById('request-software');
  const address = document.getElementById('request-address');
  const mode = document.getElementById('request-mode');
  const status = document.getElementById('request-status');
  const button = document.getElementById('request-submit');
  const date = document.getElementById('request-date');
  const today = new Date();
  date.min = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  let reference = '';
  let sending = false;
  let accepted = false;
  function update() {
    const isVisit = form.elements.tipo.value === 'visita';
    visit.hidden = visit.disabled = !isVisit;
    software.hidden = software.disabled = isVisit;
    const presencial = isVisit && mode.value === 'presencial';
    document.getElementById('request-address-wrap').hidden = !presencial;
    address.disabled = !presencial;
    address.required = presencial;
  }
  form.addEventListener('change', update);
  form.addEventListener('input', () => {
    if (!sending) { reference = ''; accepted = false; button.disabled = false; status.textContent = ''; }
  });
  update();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (sending || accepted || !form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form));
    for (const key of Object.keys(data)) data[key] = String(data[key]).trim();
    if (data.mensaje.length < 20 || !data.nombre || !data.telefono || !data.ciudad) {
      status.textContent = 'Completa tus datos y describe la necesidad con al menos 20 caracteres.';
      return;
    }
    reference ||= window.crypto.randomUUID();
    data.requestId = reference;
    data.consentimiento = form.elements.consentimiento.checked ? 'true' : 'false';
    sending = true;
    button.disabled = true;
    form.setAttribute('aria-busy','true');
    // Mantener los campos estables hasta conocer el resultado del envío.
    const controls = [...form.elements].filter(control => !control.disabled);
    controls.forEach(control => { control.disabled = true; });
    status.textContent = 'Enviando tu solicitud…';
    try {
      const result = await window.zentrixAPI('/solicitudes', {method:'POST', body:data});
      if (!result?.accepted || !result.reference) throw Error('No se pudo confirmar el registro.');
      accepted = true;
      status.textContent = `Solicitud recibida. Referencia: ${result.reference}. ` + (result.confirmationStatus === 'enviado' ? 'Enviamos la confirmación a tu correo.' : 'La confirmación por correo está pendiente de envío.') + ' Nuestro equipo te contactará; la visita y el alcance del proyecto quedan por confirmar.';
    } catch (error) {
      status.textContent = `No pudimos confirmar el envío. ${error.message || 'Intenta nuevamente.'} Puedes reintentar o escribir a institutoifobe@gmail.com. Si ya se registró, el reintento conservará la misma referencia.`;
    } finally {
      controls.forEach(control => { control.disabled = false; });
      button.disabled = accepted;
      form.removeAttribute('aria-busy');
      sending = false;
      update();
    }
  });
})();
