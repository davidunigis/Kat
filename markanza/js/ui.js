/* Carlos — piezas de interfaz reutilizables: iconos, avisos y confirmaciones */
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

  /* Logotipo Carlos: letras en mayúsculas espaciadas sobre una regla terracota (identidad Carlos A, ronda 3).
     Las letras usan el color del texto (currentColor); la regla es siempre terracota. */
  MZ.logoLockup = (height = 24) => {
    const w = (height * 359.558 / 69).toFixed(1);
    return raw(`<svg width="${w}" height="${height}" viewBox="0 4 359.558 69" role="img" aria-label="Carlos"><g fill="currentColor"><path d="M15.55 34.58Q15.55 29.35 17.88 25.49Q20.22 21.64 24.01 19.49Q27.81 17.35 32.27 17.35Q35.76 17.35 38.56 18.25Q41.36 19.15 43.62 20.72Q45.88 22.3 47.52 24.29V14.49Q44.5 11.94 40.93 10.62Q37.37 9.29 31.99 9.29Q26.59 9.29 21.96 11.13Q17.33 12.97 13.89 16.36Q10.45 19.76 8.53 24.4Q6.62 29.03 6.62 34.58Q6.62 40.13 8.53 44.77Q10.45 49.41 13.89 52.8Q17.33 56.19 21.96 58.03Q26.59 59.87 31.99 59.87Q37.37 59.87 40.93 58.54Q44.5 57.2 47.52 54.67V44.87Q45.88 46.86 43.62 48.43Q41.36 50 38.56 50.91Q35.76 51.81 32.27 51.81Q27.81 51.81 24.01 49.67Q20.22 47.52 17.88 43.64Q15.55 39.76 15.55 34.58Z"/><path d="M80.26 46.44H106.07L104.5 39.5H81.83ZM93.02 23.98 100.8 42.1 100.96 44.14 107.59 59H116.92L93.02 7.46L69.13 59H78.46L85.23 43.7L85.35 41.89Z"/><path d="M149.36 35.72 164.88 59H174.83L158.26 35.72ZM139.24 10.16V59H147.53V10.16ZM144.18 17.31H153.98Q156.83 17.31 158.94 18.28Q161.06 19.25 162.25 21.07Q163.44 22.9 163.44 25.51Q163.44 28.11 162.25 29.94Q161.06 31.77 158.94 32.74Q156.83 33.71 153.98 33.71H144.18V40.51H154.33Q159.69 40.51 163.61 38.64Q167.53 36.76 169.72 33.33Q171.9 29.89 171.9 25.34Q171.9 20.72 169.72 17.31Q167.53 13.91 163.61 12.04Q159.69 10.16 154.33 10.16H144.18Z"/><path d="M197.5 10.16V59H225.15V51.59H205.78V10.16Z"/><path d="M253.78 34.58Q253.78 29.54 255.92 25.62Q258.06 21.71 261.81 19.45Q265.56 17.19 270.39 17.19Q275.33 17.19 279.04 19.45Q282.76 21.71 284.87 25.62Q286.99 29.54 286.99 34.58Q286.99 39.6 284.86 43.53Q282.72 47.45 279 49.71Q275.27 51.97 270.39 51.97Q265.56 51.97 261.81 49.71Q258.06 47.45 255.92 43.53Q253.78 39.6 253.78 34.58ZM245.01 34.58Q245.01 40.02 246.9 44.69Q248.78 49.35 252.2 52.78Q255.62 56.21 260.26 58.13Q264.91 60.05 270.39 60.05Q275.92 60.05 280.54 58.13Q285.16 56.21 288.58 52.78Q292 49.35 293.88 44.69Q295.77 40.02 295.77 34.58Q295.77 29.09 293.87 24.47Q291.98 19.86 288.55 16.47Q285.11 13.08 280.5 11.18Q275.88 9.29 270.39 9.29Q264.98 9.29 260.34 11.18Q255.7 13.08 252.27 16.47Q248.83 19.86 246.92 24.47Q245.01 29.09 245.01 34.58Z"/><path d="M323.81 43.27 317.67 47.56Q319.3 50.89 322.03 53.76Q324.76 56.63 328.42 58.34Q332.08 60.05 336.37 60.05Q339.51 60.05 342.42 59.05Q345.32 58.06 347.62 56.19Q349.92 54.33 351.26 51.61Q352.59 48.9 352.59 45.48Q352.59 42.26 351.49 39.87Q350.4 37.48 348.6 35.72Q346.8 33.97 344.6 32.78Q342.41 31.58 340.21 30.8Q336.3 29.44 333.85 28.11Q331.4 26.78 330.26 25.27Q329.12 23.75 329.12 21.87Q329.12 19.79 330.73 18.21Q332.34 16.63 335.73 16.63Q338.2 16.63 340.04 17.59Q341.88 18.55 343.27 20.11Q344.66 21.67 345.62 23.47L352.28 19.7Q351.06 17.14 348.85 14.76Q346.65 12.38 343.44 10.83Q340.23 9.29 335.87 9.29Q331.51 9.29 328.03 10.94Q324.56 12.59 322.56 15.55Q320.55 18.52 320.55 22.44Q320.55 25.88 321.86 28.28Q323.17 30.69 325.2 32.34Q327.23 33.99 329.47 35.04Q331.72 36.1 333.51 36.74Q336.6 37.86 338.94 39Q341.29 40.15 342.61 41.78Q343.92 43.42 343.92 46.13Q343.92 49.04 341.83 50.85Q339.74 52.65 336.35 52.65Q333.62 52.65 331.36 51.48Q329.1 50.31 327.26 48.19Q325.42 46.08 323.81 43.27Z"/></g><path d="M4 70H355.56" stroke="#B5532F" stroke-width="2.4" fill="none"/></svg>`);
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
