/* Markanza — datos del prototipo.
   Todo se guarda en el navegador (localStorage). En la versión real,
   estas mismas funciones hablarán con una base de datos (Supabase). */
(function () {
  const MZ = window.MZ;
  const KEY = 'markanza.proto.v1';
  const MAX_IMAGES = 6;

  const blank = () => ({
    business: null,
    products: [],
    stats: { visits: 0, clicks: 0, days: {}, byProduct: {} },
    flags: { shared: false },
  });

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(blank(), JSON.parse(raw));
    } catch (e) { /* datos dañados: empezamos limpio */ }
    return blank();
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* Aplica un cambio; si no hay espacio para guardarlo, lo deshace y avisa. */
  function commit(mutator) {
    const backup = JSON.stringify(state);
    mutator(state);
    if (!save()) {
      state = JSON.parse(backup);
      MZ.ui && MZ.ui.toast('No hay espacio para guardar. Prueba con fotos más pequeñas o menos productos.', 'error');
      return false;
    }
    return true;
  }

  const bump = (obj, key, n = 1) => { obj[key] = (obj[key] || 0) + n; };

  const store = {
    get: () => state,
    MAX_IMAGES,

    hasBusiness: () => !!state.business,
    getBySlug: (slug) => (state.business && state.business.slug === slug ? state.business : null),
    product: (id) => state.products.find((p) => p.id === id),
    categories: () => [...new Set(state.products.map((p) => p.category).filter(Boolean))],

    createBusiness(data) {
      return commit((s) => {
        s.business = Object.assign(
          { name: 'Mi negocio', slug: 'mi-negocio', whatsapp: '', color: '#D94029', logo: '', tagline: '', currency: '$' },
          data
        );
        s.business.slug = MZ.slugify(s.business.slug || s.business.name) || 'mi-catalogo';
      });
    },

    updateBusiness(patch) {
      return commit((s) => {
        Object.assign(s.business, patch);
        s.business.slug = MZ.slugify(s.business.slug || s.business.name) || 'mi-catalogo';
      });
    },

    saveProduct(p) {
      return commit((s) => {
        const i = s.products.findIndex((x) => x.id === p.id);
        if (i >= 0) s.products[i] = p;
        else s.products.unshift(p);
      });
    },

    deleteProduct: (id) => commit((s) => { s.products = s.products.filter((p) => p.id !== id); }),

    duplicateProduct(id) {
      const src = store.product(id);
      if (!src) return false;
      const copy = Object.assign({}, src, { id: MZ.uid(), name: src.name + ' (copia)', createdAt: Date.now(), images: src.images.slice() });
      return commit((s) => { s.products.unshift(copy); });
    },

    toggleAvailable: (id) => commit((s) => { const p = s.products.find((x) => x.id === id); if (p) p.available = !p.available; }),

    markShared: () => { if (!state.flags.shared) commit((s) => { s.flags.shared = true; }); },

    /* ----- Estadísticas ----- */
    trackVisit: () => commit((s) => { bump(s.stats, 'visits'); bump(s.stats.days, MZ.dayKey()); }),
    trackProductView: (id) => commit((s) => { s.stats.byProduct[id] = s.stats.byProduct[id] || { views: 0, clicks: 0 }; s.stats.byProduct[id].views++; }),
    trackClick: (id) => commit((s) => {
      bump(s.stats, 'clicks');
      if (id) { s.stats.byProduct[id] = s.stats.byProduct[id] || { views: 0, clicks: 0 }; s.stats.byProduct[id].clicks++; }
    }),
    last7Days() {
      const out = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(); d.setDate(d.getDate() - i);
        out.push(state.stats.days[MZ.dayKey(d)] || 0);
      }
      return out;
    },

    /* ----- Datos de prototipo ----- */
    reset() { state = blank(); save(); },

    exportJSON: () => JSON.stringify(state),
    importJSON(text) {
      const data = JSON.parse(text);
      if (!data || typeof data !== 'object' || !Array.isArray(data.products)) throw new Error('Archivo no válido');
      const prev = state;
      state = Object.assign(blank(), data);
      if (!save()) { state = prev; throw new Error('El archivo es demasiado grande para este navegador'); }
    },

    loadDemo() {
      const A = MZ.art;
      const mk = (name, price, category, desc, emoji, c1, c2, available = true, extra = []) => ({
        id: MZ.uid(), name, price, category, desc, available,
        images: [A(emoji, c1, c2)].concat(extra), createdAt: Date.now(),
      });
      const products = [
        mk('Vela de soja y lavanda', 18, 'Hogar', 'Vela artesanal de cera de soja con aroma a lavanda. Dura más de 40 horas. Frasco de vidrio reutilizable.', 'vela', '#B79CED', '#6C4AB6', true, [A('vela', '#CDB4F0', '#8B6FD0')]),
        mk('Taza de cerámica esmaltada', 24, 'Hogar', 'Hecha y pintada a mano. Cada pieza es única. Apta para microondas y lavavajillas. Capacidad 350 ml.', 'taza', '#F7B267', '#E4572E', true, [A('taza', '#FAD4A0', '#F08A4B')]),
        mk('Macetero de barro con plato', 15, 'Plantas', 'Macetero de barro natural, ideal para suculentas y cactus. Incluye plato. Diámetro 14 cm.', 'planta', '#8FD694', '#2E8B57'),
        mk('Cuaderno artesanal A5', 12, 'Papelería', 'Tapa dura cosida a mano con 120 hojas lisas de papel reciclado. Perfecto para notas o bocetos.', 'cuaderno', '#7FC8F8', '#2B6CB0'),
        mk('Jabón de avena y miel', 8, 'Cuidado personal', 'Jabón natural en barra, suave para piel sensible. Sin parabenos. 90 g.', 'jabon', '#FFE29A', '#F6AD55'),
        mk('Canasta tejida a mano', 35, 'Hogar', 'Canasta de fibra natural tejida por artesanas locales. Muy resistente, perfecta para organizar o decorar.', 'canasta', '#E9C9A0', '#B5835A', false),
        mk('Lámpara de mesa cálida', 42, 'Hogar', 'Lámpara con base de madera y luz cálida regulable. Bombilla LED incluida.', 'lampara', '#FFD6A5', '#FF8E53'),
        mk('Bolso de tela reutilizable', 14, 'Accesorios', 'Bolso de algodón grueso con asa larga. Cabe de todo y se lava en lavadora.', 'bolso', '#F4A6B7', '#C2417A'),
      ];
      const days = {};
      const seed = [14, 9, 21, 17, 26, 19, 31, 24, 18, 29, 35, 27, 33, 41];
      for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days[MZ.dayKey(d)] = seed[13 - i]; }
      const byProduct = {};
      products.forEach((p, i) => { byProduct[p.id] = { views: 12 + ((i * 7) % 19), clicks: 2 + ((i * 3) % 6) }; });
      state = {
        business: {
          name: 'Casa Aurora', slug: 'casa-aurora', whatsapp: '5700000000', color: '#7A4DD8', logo: '',
          tagline: 'Objetos hechos a mano para tu hogar', currency: '$',
        },
        products,
        stats: { visits: Object.values(days).reduce((a, b) => a + b, 0), clicks: 38, days, byProduct },
        flags: { shared: false },
      };
      save();
    },
  };

  MZ.store = store;
})();
