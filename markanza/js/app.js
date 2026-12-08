/* Markanza — enrutador. Cada "página" es una dirección con # (por ejemplo #/panel)
   para que funcione abriendo index.html directamente, sin servidor. */
(function () {
  const MZ = window.MZ;
  const app = document.getElementById('app');

  const ADMIN = [
    [/^\/panel$/, () => MZ.views.dashboard(app)],
    [/^\/producto\/([\w-]+)$/, (m) => MZ.views.editor(app, m[1])],
    [/^\/apariencia$/, () => MZ.views.appearance(app)],
    [/^\/compartir$/, () => MZ.views.share(app)],
    [/^\/vista-previa$/, () => MZ.views.preview(app)],
  ];

  function reset() {
    // Limpia manejadores de la pantalla anterior
    ['onclick', 'oninput', 'onchange', 'onsubmit', 'onkeydown', 'ondragover', 'ondragleave', 'ondrop'].forEach((k) => { app[k] = null; });
    document.body.classList.remove('no-scroll');
    document.getElementById('modal-root').innerHTML = '';
  }

  function route() {
    reset();
    const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];

    // Catálogo público: #/c/<slug> y #/c/<slug>/p/<id>
    let m = path.match(/^\/c\/([\w-]+)(?:\/p\/([\w-]+))?$/);
    if (m) { MZ.views.catalog(app, { slug: m[1], openId: m[2] }); return window.scrollTo(0, 0); }

    if (path === '/') MZ.views.landing(app);
    else if (path === '/bienvenida') MZ.views.onboarding(app);
    else {
      const hit = ADMIN.find(([re]) => re.test(path));
      if (!hit) return MZ.nav('/');
      if (!MZ.store.hasBusiness()) return MZ.nav('/bienvenida');
      hit[1](path.match(hit[0]));
    }
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  route();
})();
