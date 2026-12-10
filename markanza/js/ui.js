/* Kanasta — piezas de interfaz reutilizables: iconos, avisos y confirmaciones */
(function () {
  const MZ = window.MZ;
  const { html, raw } = MZ;

  /* Iconos: Material Symbols (Google). Nombre interno -> nombre del icono de Google.
     Catálogo completo: https://fonts.google.com/icons */
  const ICONS = {
    plus: 'add', edit: 'edit', trash: 'delete', copy: 'content_copy', share: 'share',
    eye: 'visibility', image: 'image', check: 'check', search: 'search', x: 'close',
    back: 'arrow_back', arrow: 'arrow_forward', palette: 'palette', box: 'inventory_2',
    link: 'link', download: 'download', upload: 'upload', star: 'star', camera: 'add_a_photo',
    chat: 'chat', external: 'open_in_new', users: 'groups', sparkle: 'auto_awesome', dots: 'more_horiz',
  };

  MZ.icon = (name, size = 20) =>
    raw(`<span class="mi" style="font-size:${size}px" aria-hidden="true">${ICONS[name] || 'help'}</span>`);

  /* Logotipo Kanasta (propuesta A): letras en mayúsculas espaciadas sobre una regla terracota.
     Las letras usan el color del texto (currentColor); la regla es siempre terracota. */
  MZ.logoLockup = (height = 24) => {
    const w = (height * 426.256 / 69).toFixed(1);
    return raw(`<svg width="${w}" height="${height}" viewBox="0 4 426.256 69" role="img" aria-label="Kanasta"><g fill="currentColor"><path d="M9.41 10.16V59H17.87V10.16ZM36.01 10.16 15.41 33.27 36.88 59H47.01L25.35 33.05L45.97 10.16Z"/><path d="M75.23 46.44H101.05L99.48 39.5H76.8ZM88 23.98 95.78 42.1 95.94 44.14 102.56 59H111.9L88 7.46L64.1 59H73.44L80.2 43.7L80.33 41.89Z"/><path d="M169.89 10.16V42.95L134.22 7.72V59H142.33V26.21L178 61.44V10.16Z"/><path d="M211.49 46.44H237.3L235.73 39.5H213.06ZM224.26 23.98 232.03 42.1 232.19 44.14 238.82 59H248.15L224.26 7.46L200.36 59H209.69L216.46 43.7L216.58 41.89Z"/><path d="M273.72 43.27 267.58 47.56Q269.2 50.89 271.93 53.76Q274.66 56.63 278.33 58.34Q281.99 60.05 286.28 60.05Q289.42 60.05 292.32 59.05Q295.23 58.06 297.53 56.19Q299.83 54.33 301.17 51.61Q302.5 48.9 302.5 45.48Q302.5 42.26 301.4 39.87Q300.3 37.48 298.51 35.72Q296.71 33.97 294.51 32.78Q292.31 31.58 290.12 30.8Q286.21 29.44 283.76 28.11Q281.31 26.78 280.17 25.27Q279.02 23.75 279.02 21.87Q279.02 19.79 280.64 18.21Q282.25 16.63 285.63 16.63Q288.11 16.63 289.95 17.59Q291.79 18.55 293.18 20.11Q294.56 21.67 295.52 23.47L302.19 19.7Q300.97 17.14 298.76 14.76Q296.55 12.38 293.34 10.83Q290.13 9.29 285.77 9.29Q281.41 9.29 277.94 10.94Q274.47 12.59 272.47 15.55Q270.46 18.52 270.46 22.44Q270.46 25.88 271.77 28.28Q273.08 30.69 275.11 32.34Q277.14 33.99 279.38 35.04Q281.62 36.1 283.42 36.74Q286.51 37.86 288.85 39Q291.2 40.15 292.51 41.78Q293.83 43.42 293.83 46.13Q293.83 49.04 291.74 50.85Q289.65 52.65 286.26 52.65Q283.52 52.65 281.26 51.48Q279.01 50.31 277.17 48.19Q275.33 46.08 273.72 43.27Z"/><path d="M322.73 17.75H335.64V59H343.92V17.75H356.83V10.16H322.73Z"/><path d="M385.42 46.44H411.23L409.66 39.5H386.99ZM398.19 23.98 405.97 42.1 406.12 44.14 412.75 59H422.08L398.19 7.46L374.29 59H383.62L390.39 43.7L390.51 41.89Z"/></g><path d="M4 70H422.26" stroke="#B5532F" stroke-width="2.4" fill="none"/></svg>`);
  };

  const ui = (MZ.ui = {});

  /* Avisos breves (toast) */
  ui.toast = (msg, type = 'ok') => {
    const root = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = 'toast toast-' + type;
    t.setAttribute('role', type === 'error' ? 'alert' : 'status');
    t.innerHTML = html`${type === 'error' ? MZ.icon('x', 18) : MZ.icon('check', 18)}<span>${msg}</span>`.s;
    while (root.children.length >= 3) root.firstChild.remove();
    root.appendChild(t);
    requestAnimationFrame(() => t.classList.add('in'));
    setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 250); }, type === 'error' ? 5000 : 2800);
  };

  /* Ventana de confirmación. Devuelve una promesa con true / false */
  ui.confirm = ({ title, text = '', ok = 'Aceptar', cancel = 'Cancelar', danger = false }) =>
    new Promise((resolve) => {
      const root = document.getElementById('modal-root');
      const wrap = document.createElement('div');
      wrap.className = 'modal-backdrop';
      wrap.innerHTML = html`
        <div class="modal" role="dialog" aria-modal="true" aria-labelledby="mtitle">
          <h2 id="mtitle">${title}</h2>
          ${text ? html`<p>${text}</p>` : ''}
          <div class="modal-actions">
            <button class="btn btn-ghost" data-r="0">${cancel}</button>
            <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-r="1">${ok}</button>
          </div>
        </div>`.s;
      const done = (v) => { document.removeEventListener('keydown', onKey); wrap.remove(); resolve(v); };
      const onKey = (e) => { if (e.key === 'Escape') done(false); };
      wrap.addEventListener('click', (e) => {
        if (e.target === wrap) return done(false);
        const b = e.target.closest('[data-r]');
        if (b) done(b.dataset.r === '1');
      });
      document.addEventListener('keydown', onKey);
      root.appendChild(wrap);
      wrap.querySelector('[data-r="0"]').focus();
    });
})();
