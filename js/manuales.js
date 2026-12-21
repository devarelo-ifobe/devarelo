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
      const toggle = document.getElementById('manual-preview-toggle');
      const preview = document.getElementById('manual-preview');
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') !== 'true';
        if (expanded && !viewer.hasAttribute('src')) viewer.src = pdf.href + '#toolbar=1&navpanes=0&view=FitH';
        preview.hidden = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.innerHTML = expanded ? 'Ocultar vista previa <i class="bi bi-chevron-up" aria-hidden="true"></i>' : 'Vista previa <i class="bi bi-chevron-down" aria-hidden="true"></i>';
      });
      document.getElementById('manual-banner-preview').addEventListener('click', () => {
        if (preview.hidden) toggle.click();
        preview.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'center' });
        viewer.focus({ preventScroll: true });
      });
      for (const link of section.querySelectorAll('[data-manual-link]')) link.href = pdf.href;
      document.getElementById('manual-actions').hidden = false;
      document.getElementById('manual-banner-actions').hidden = false;
      section.querySelector('.manual-banner-fallback').hidden = true;
      status.textContent = 'Listo para consultar y descargar.';
      document.getElementById('manual-pending').hidden = true;
    })
    .catch(() => {
      status.textContent = 'El manual de Certisoft no está disponible en este momento.';
      document.getElementById('manual-pending').hidden = false;
    });
})();
