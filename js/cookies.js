// Aviso informativo: no habilita analítica, publicidad ni tratamiento de formularios.
(() => {
  const banner = document.getElementById('privacy-notice');
  const dismiss = document.getElementById('privacy-notice-dismiss');
  const remember = document.getElementById('privacy-notice-remember');
  if (!banner || !dismiss || !remember) return;
  const key = 'Devarelo.privacy.notice.v1';
  const duration = 180 * 24 * 60 * 60 * 1000;
  function remembered() {
    try {
      const value = JSON.parse(localStorage.getItem(key) || 'null');
      return value?.version === 1 && Number.isFinite(value.until) && value.until > Date.now() && value.until <= Date.now() + duration;
    } catch { return false; }
  }
  function visibility(show) {
    banner.hidden = !show;
    document.body.classList.toggle('privacy-notice-visible', show);
  }
  function close(save) {
    if (save) {
      try { localStorage.setItem(key, JSON.stringify({version:1,until:Date.now()+duration})); } catch { /* La navegación funciona sin almacenamiento. */ }
    }
    visibility(false);
    document.querySelector('[data-privacy-settings]')?.focus({preventScroll:true});
  }
  dismiss.addEventListener('click', () => close(false));
  remember.addEventListener('click', () => close(true));
  window.addEventListener('storage', event => {
    if (event.key === key) visibility(!remembered());
  });
  visibility(!remembered());
})();
