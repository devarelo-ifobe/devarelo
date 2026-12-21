// PDF de Certisoft disponible en el centro de ayuda.
(() => {
  const section = document.getElementById('manuales');
  if (!section) return;
  const pdf = new URL('../assets/manuales/Manual-de-uso-CERTISOFZIMA.pdf', document.currentScript.src);
  const status = document.getElementById('manual-status');
  fetch(pdf.href, { method: 'HEAD', cache: 'no-store' })
    .then(response => {
      if (!response.ok || !/application\/pdf\b/i.test(response.headers.get('content-type') || '')) throw new Error('PDF pendiente');
      const viewer = document.getElementById('manual-viewer');
      viewer.src = `${pdf.href}#toolbar=1&navpanes=1&view=FitH`;
      viewer.hidden = false;
      for (const link of section.querySelectorAll('[data-manual-link]')) link.href = pdf.href;
      document.getElementById('manual-actions').hidden = false;
      status.textContent = 'Consulta el documento aquí o ábrelo en otra pestaña. Usa los controles del visor para cambiar de página, buscar y ampliar el contenido.';
      document.getElementById('manual-pending').hidden = true;
    })
    .catch(() => {
      status.textContent = 'El manual de Certisoft no está disponible en este momento.';
      document.getElementById('manual-pending').hidden = false;
    });
})();
