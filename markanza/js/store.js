/* Kanasta — datos del prototipo.
   Todo se guarda en el navegador (localStorage). En la versión real,
   estas mismas funciones hablarán con una base de datos (Supabase). */
(function () {
  const MZ = window.MZ;
  const KEY = 'markanza.proto.v1'; // se conserva el nombre antiguo para no perder los datos ya guardados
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
          { name: 'Mi negocio', slug: 'mi-negocio', whatsapp: '', color: '#B5532F', logo: '', tagline: '', currency: '$' },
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
      const P = MZ.DEMO_PHOTOS;
      const mk = (key, name, price, unit, minOrder, category, desc, available = true) => ({
        id: MZ.uid(), name, price, unit, minOrder, category, desc, available,
        images: [MZ.unsplash(P[key].raw, 800)],
        credits: [{ author: P[key].author, authorUrl: P[key].authorUrl, pageUrl: P[key].pageUrl }],
        createdAt: Date.now(),
      });
      const products = [
        mk('aguacate', 'Aguacate Hass', 52, 'kg', '20 kg', 'Frutas', 'Aguacate Hass de Michoacán, calibre 18-20, listo para madurar en 3 a 5 días. Se entrega en caja de 10 kg.'),
        mk('jitomate', 'Jitomate saladette', 360, 'caja', '1 caja (20 kg)', 'Verduras', 'Jitomate saladette de primera, firme y de color parejo. Ideal para salsas y restaurantes. Caja de 20 kg.'),
        mk('limon', 'Limón persa', 28, 'kg', '25 kg', 'Frutas', 'Limón persa sin semilla, jugoso y de cáscara delgada. Venta por kilo o por costal de 40 kg.'),
        mk('cebolla', 'Cebolla blanca', 620, 'costal', '1 costal', 'Verduras', 'Cebolla blanca mediana, seca y limpia. Costal de 25 kg.'),
        mk('jalapeno', 'Chile serrano', 38, 'kg', '10 kg', 'Chiles', 'Chile serrano fresco, picoso y de buen tamaño. Se surte diario desde la madrugada.'),
        mk('chiles', 'Chile de árbol seco', 210, 'kg', '5 kg', 'Chiles', 'Chile de árbol seco, limpio y muy picoso. Ideal para salsas y aderezos. Bulto de 10 kg o por kilo.'),
        mk('nopal', 'Nopal fresco', 35, 'kg', '10 kg', 'Verduras', 'Nopal tierno en penca, recién cortado. Se vende por kilo o en bulto de 20 kg.'),
        mk('mango', 'Mango Tommy y Kent', 420, 'caja', '1 caja (15 kg)', 'Frutas', 'Mango de temporada, dulce y de buen tamaño. Fuera de temporada: regresa a partir de marzo.', false),
        mk('papa', 'Papa blanca', 540, 'costal', '1 costal', 'Verduras', 'Papa blanca lavada, mediana, ideal para freír y guisar. Costal de 20 kg.'),
        mk('frijol', 'Frijol negro', 38, 'kg', '25 kg', 'Granos', 'Frijol negro nuevo, limpio y sin piedra. Costal de 30 kg.'),
        mk('cilantro', 'Cilantro', 12, 'manojo', '50 manojos', 'Hierbas', 'Cilantro fresco, manojo grande y bien surtido. Llega todos los días en la mañana.'),
      ];
      const days = {};
      const seed = [14, 9, 21, 17, 26, 19, 31, 24, 18, 29, 35, 27, 33, 41];
      for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days[MZ.dayKey(d)] = seed[13 - i]; }
      const byProduct = {};
      products.forEach((p, i) => { byProduct[p.id] = { views: 12 + ((i * 7) % 19), clicks: 2 + ((i * 3) % 6) }; });
      state = {
        business: {
          name: 'Frutas y Verduras Don Beto', slug: 'don-beto', whatsapp: '525500000000', color: '#2E7A55', logo: '',
          tagline: 'Mayoreo y medio mayoreo · Central de Abasto', currency: '$',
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
