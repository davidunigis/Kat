/* Markanza — utilidades generales (sin dependencias) */
(function () {
  const MZ = (window.MZ = window.MZ || {});

  /* ---------- Plantillas HTML seguras ----------
     html`<p>${texto}</p>` escapa automáticamente lo que interpolas.
     Para insertar HTML ya seguro usa otro html`...` (o MZ.raw). */
  class Raw {
    constructor(s) { this.s = s; }
    toString() { return this.s; }
  }
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = (v) => {
    if (v instanceof Raw) return v.s;
    if (Array.isArray(v)) return v.map(val).join('');
    if (v === null || v === undefined || v === false) return '';
    return esc(v);
  };
  MZ.html = (strings, ...vals) => new Raw(strings.reduce((out, s, i) => out + s + (i < vals.length ? val(vals[i]) : ''), ''));
  MZ.raw = (s) => new Raw(s);
  MZ.esc = esc;
  MZ.mount = (el, r) => { el.innerHTML = r instanceof Raw ? r.s : String(r); };
  MZ.$ = (sel, root = document) => root.querySelector(sel);
  MZ.$$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Pequeñas ayudas ---------- */
  MZ.uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  MZ.digits = (s) => String(s || '').replace(/\D/g, '');
  MZ.slugify = (s) =>
    String(s || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  MZ.debounce = (fn, ms = 150) => {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  };
  MZ.dayKey = (d = new Date()) =>
    d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  MZ.norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  MZ.money = (n, cur = '$') => {
    if (n === '' || n === null || n === undefined || isNaN(Number(n))) return '';
    const num = Number(n).toLocaleString('es', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    return `${cur}${cur.length > 1 && /[A-Za-z]$/.test(cur) ? ' ' : ''}${num}`;
  };

  /* Color de texto legible sobre un color de marca */
  MZ.contrast = (hex) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
    if (!m) return '#ffffff';
    const n = parseInt(m[1], 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? '#1B1B2F' : '#ffffff';
  };

  /* Reduce y comprime una foto antes de guardarla (así el catálogo carga rápido) */
  MZ.compressImage = (file, { max = 900, quality = 0.78, square = false } = {}) =>
    new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        let sw = img.naturalWidth, sh = img.naturalHeight, sx = 0, sy = 0;
        if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; }
        const k = Math.min(1, max / Math.max(sw, sh));
        const w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('No se pudo leer la imagen')); };
      img.src = url;
    });

  /* Imagen neutra de respaldo (cuando una foto no carga o el producto no tiene foto) */
  MZ.art = (kind, c1, c2) => {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="400" height="400" fill="url(#g)"/><circle cx="330" cy="70" r="110" fill="#fff" opacity=".16"/>` +
      `<circle cx="50" cy="360" r="130" fill="#fff" opacity=".12"/>` +
      `<rect x="118" y="132" width="164" height="136" rx="18" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="12"/>` +
      `<circle cx="166" cy="180" r="14" fill="#fff" fill-opacity=".85"/><path d="M132 254l52-54 36 34 24-22 38 42z" fill="#fff" fill-opacity=".85"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };
  MZ.fallbackArt = () => MZ.art('foto', '#D9D2C5', '#B8AF9F');

  /* Si una foto remota no carga (sin internet, enlace roto), se cambia por la imagen neutra */
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-fb') && !t.dataset.failed) {
      t.dataset.failed = '1';
      t.src = MZ.fallbackArt();
    }
  }, true);

  /* Unidades de venta típicas de mayoreo */
  MZ.UNITS = ['kg', 'caja', 'costal', 'bulto', 'pieza', 'manojo', 'docena', 'tonelada', 'litro'];

  /* "$52 / kg", "$360 / caja" o "Consultar precio" */
  MZ.priceLabel = (p, cur) =>
    p.price === '' || p.price === null || p.price === undefined || isNaN(Number(p.price))
      ? 'Consultar precio'
      : MZ.money(p.price, cur) + (p.unit ? ' / ' + p.unit : '');

  MZ.copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { /* nada */ }
      ta.remove();
      return ok;
    }
  };

  MZ.nav = (path) => { location.hash = '#' + path; };
})();
