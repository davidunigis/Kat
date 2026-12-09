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

  /* Imágenes de ejemplo dibujadas con código (no necesitan internet).
     MZ.art('vela', colorA, colorB) -> ilustración vectorial sencilla sobre un degradado. */
  const W = (o = 0.95) => `fill="#fff" fill-opacity="${o}"`;
  const SHAPES = {
    vela: `<ellipse cx="200" cy="306" rx="82" ry="12" ${W(0.4)}/><rect x="158" y="182" width="84" height="124" rx="12" ${W()}/>
      <path d="M200 128c20 22 22 40 0 54-22-14-20-32 0-54z" fill="#FFD27A"/><rect x="197" y="178" width="6" height="14" rx="3" fill="#6B4A2B"/>`,
    taza: `<ellipse cx="190" cy="306" rx="92" ry="13" ${W(0.4)}/><path d="M128 178h124v66a46 46 0 0 1-46 46h-32a46 46 0 0 1-46-46z" ${W()}/>
      <path d="M252 198h8a30 30 0 0 1 0 60h-14" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="15" stroke-linecap="round"/>
      <path d="M165 150c-10-12 10-18 0-32M200 150c-10-12 10-18 0-32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="9" stroke-linecap="round"/>`,
    planta: `<path d="M142 238h116l-16 76h-84z" ${W()}/><rect x="136" y="226" width="128" height="22" rx="8" ${W()}/>
      <ellipse cx="200" cy="170" rx="20" ry="64" ${W(0.9)}/><ellipse cx="200" cy="190" rx="18" ry="58" transform="rotate(-42 200 226)" ${W(0.8)}/>
      <ellipse cx="200" cy="190" rx="18" ry="58" transform="rotate(42 200 226)" ${W(0.8)}/>`,
    cuaderno: `<rect x="132" y="96" width="136" height="196" rx="14" ${W()}/><rect x="132" y="96" width="26" height="196" rx="10" fill="#000" fill-opacity=".12"/>
      <rect x="180" y="140" width="64" height="10" rx="5" fill="#000" fill-opacity=".14"/><rect x="180" y="166" width="48" height="10" rx="5" fill="#000" fill-opacity=".14"/>
      <rect x="246" y="96" width="12" height="196" fill="#E4572E" fill-opacity=".9"/>`,
    jabon: `<rect x="112" y="196" width="176" height="94" rx="38" ${W()}/><rect x="136" y="214" width="128" height="58" rx="26" fill="#000" fill-opacity=".07"/>
      <circle cx="150" cy="150" r="26" ${W(0.7)}/><circle cx="204" cy="120" r="16" ${W(0.55)}/><circle cx="246" cy="158" r="20" ${W(0.65)}/>`,
    canasta: `<path d="M128 190h144l-18 108a14 14 0 0 1-14 12h-80a14 14 0 0 1-14-12z" ${W()}/>
      <path d="M142 226h116M148 262h104" stroke="#000" stroke-opacity=".14" stroke-width="8" stroke-linecap="round"/>
      <path d="M150 190c0-72 100-72 100 0" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="14" stroke-linecap="round"/>`,
    lampara: `<path d="M148 130h104l30 96H118z" ${W()}/><rect x="195" y="226" width="10" height="64" fill="#fff" fill-opacity=".95"/>
      <ellipse cx="200" cy="296" rx="52" ry="12" ${W()}/><ellipse cx="200" cy="130" rx="52" ry="9" fill="#fff" fill-opacity=".55"/>`,
    bolso: `<rect x="120" y="180" width="160" height="124" rx="18" ${W()}/>
      <path d="M156 180c0-66 88-66 88 0" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="14" stroke-linecap="round"/>
      <rect x="120" y="212" width="160" height="14" fill="#000" fill-opacity=".1"/>`,
    foto: `<rect x="118" y="132" width="164" height="136" rx="18" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="12"/>
      <circle cx="166" cy="180" r="14" fill="#fff" fill-opacity=".85"/><path d="M132 254l52-54 36 34 24-22 38 42z" fill="#fff" fill-opacity=".85"/>`,
  };
  MZ.art = (kind, c1, c2) => {
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="400" height="400" fill="url(#g)"/><circle cx="330" cy="70" r="110" fill="#fff" opacity=".16"/>` +
      `<circle cx="50" cy="360" r="130" fill="#fff" opacity=".12"/>${SHAPES[kind] || SHAPES.foto}</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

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
