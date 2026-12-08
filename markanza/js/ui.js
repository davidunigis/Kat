/* Markanza — piezas de interfaz reutilizables: iconos, avisos y confirmaciones */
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

  MZ.logoMark = (size = 30) =>
    raw(`<svg width="${size}" height="${size}" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#D94029"/><path d="M8 23V10l8 8 8-8v13" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`);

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
