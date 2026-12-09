/* Markanza — catálogo público: lo que ven los clientes de tu cliente */
(function () {
  const MZ = window.MZ;
  const { html, raw, icon, store } = MZ;
  MZ.views = MZ.views || {};

  const cover = (p) => (p.images && p.images[0]) || MZ.fallbackArt();
  const priceLabel = (p, b) => MZ.priceLabel(p, b.currency);

  /* Tarjeta de producto (también se usa en la vista previa del editor) */
  MZ.productCard = (p, b, { tag = 'button' } = {}) => {
    const attrs = tag === 'button' ? `type="button" data-open="${MZ.esc(p.id)}"` : '';
    return html`
      <${raw(tag)} class="card" ${raw(attrs)}>
        <span class="card-img">
          <img src="${cover(p)}" alt="" loading="lazy" data-fb>
          ${p.available ? '' : html`<span class="badge-out">Agotado</span>`}
        </span>
        <span class="card-info">
          <span class="card-name">${p.name || 'Nombre del producto'}</span>
          <span class="card-price">${priceLabel(p, b)}</span>
        </span>
      </${raw(tag)}>`;
  };

  /* Crédito de las fotos de Unsplash (lo exige su licencia del API) */
  const UTM = '?utm_source=markanza&utm_medium=referral';
  const creditLine = (p) => {
    const list = (p.credits || []).filter((c) => c && c.author);
    const uniq = list.filter((c, i) => list.findIndex((x) => x.author === c.author) === i);
    if (!uniq.length) return '';
    return html`<p class="credit">Foto: ${uniq.map((c, i) => html`${i ? ', ' : ''}<a href="${c.authorUrl}" target="_blank" rel="noopener">${c.author}</a>`)} en <a href="https://unsplash.com/${UTM}" target="_blank" rel="noopener">Unsplash</a></p>`;
  };

  const waUrl = (b, text) => `https://wa.me/${MZ.digits(b.whatsapp)}?text=${encodeURIComponent(text)}`;

  /* Dibuja el catálogo dentro de `root`.
     opts: { business, products, preview (no cuenta visitas), inPhone, openId } */
  MZ.renderCatalog = function (root, opts = {}) {
    const s = store.get();
    const b = opts.business || s.business;
    const products = opts.products || s.products;
    const preview = !!opts.preview;
    const view = { q: '', cat: '' };

    if (!b) {
      root.innerHTML = html`<div class="cat-missing"><h1>Este catálogo no existe</h1><p>Revisa que el enlace esté completo.</p></div>`.s;
      return;
    }

    const cats = [...new Set(products.map((p) => p.category).filter(Boolean))];
    const initial = (b.name || 'M').trim().charAt(0).toUpperCase();
    const hasWa = MZ.digits(b.whatsapp).length >= 7;

    root.innerHTML = html`
      <div class="cat ${opts.inPhone ? 'in-phone' : ''}" style="--brand:${b.color};--brand-ink:${MZ.contrast(b.color)}">
        <header class="cat-head">
          ${b.logo
            ? html`<img class="cat-logo" src="${b.logo}" alt="">`
            : html`<span class="cat-logo cat-logo-letter" aria-hidden="true">${initial}</span>`}
          <div class="cat-title">
            <h1>${b.name}</h1>
            ${b.tagline ? html`<p>${b.tagline}</p>` : ''}
          </div>
        </header>
        <div class="cat-tools">
          <label class="cat-search">
            ${icon('search', 18)}
            <input type="search" placeholder="Buscar en el catálogo" aria-label="Buscar en el catálogo" data-q>
          </label>
          ${cats.length > 1
            ? html`<div class="chips" role="group" aria-label="Categorías">
                <button class="chip is-on" data-cat="">Todo</button>
                ${cats.map((c) => html`<button class="chip" data-cat="${c}">${c}</button>`)}
              </div>`
            : ''}
        </div>
        <main class="cat-grid" data-grid></main>
        <footer class="cat-foot">Catálogo creado con <strong>Markanza</strong></footer>
        ${hasWa
          ? html`<a class="fab" data-fab href="${waUrl(b, `Hola ${b.name}, vi tu catálogo y quisiera una cotización.`)}" target="_blank" rel="noopener">${icon('chat', 22)}<span>Escríbenos</span></a>`
          : ''}
      </div>`.s;

    const cat = root.querySelector('.cat');
    const grid = root.querySelector('[data-grid]');

    function drawGrid() {
      const q = MZ.norm(view.q.trim());
      const list = products.filter(
        (p) => (!view.cat || p.category === view.cat) && (!q || MZ.norm(p.name + ' ' + p.desc + ' ' + p.category).includes(q))
      );
      if (!products.length) {
        grid.innerHTML = html`<div class="cat-empty"><span>${icon('box', 44)}</span><p>Muy pronto verás productos aquí.</p></div>`.s;
      } else if (!list.length) {
        grid.innerHTML = html`<div class="cat-empty"><span>${icon('search', 44)}</span><p>No encontramos “${view.q}”. Prueba con otra palabra.</p></div>`.s;
      } else {
        grid.innerHTML = list.map((p) => MZ.productCard(p, b).s).join('');
      }
    }
    drawGrid();

    /* ----- Hoja de detalle del producto ----- */
    let closeSheet = null;
    function openSheet(id, { silent = false } = {}) {
      const p = products.find((x) => x.id === id);
      if (!p) return;
      if (closeSheet) closeSheet(true);
      if (!preview && !silent) store.trackProductView(id);

      const imgs = p.images && p.images.length ? p.images : [cover(p)];
      const msg = `Hola ${b.name}, vi tu catálogo y quiero cotizar:\n*${p.name}*${p.price === '' ? '' : ' — ' + priceLabel(p, b)}\n¿Qué cantidad manejan y hay disponible?`;
      const wrap = document.createElement('div');
      wrap.className = 'sheet-backdrop';
      wrap.innerHTML = html`
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${p.name}">
          <button class="sheet-close" data-close aria-label="Cerrar">${icon('x', 20)}</button>
          <div class="gallery" data-gallery>
            ${imgs.map((src, i) => html`<img src="${src}" alt="${p.name} — foto ${i + 1}" data-fb>`)}
          </div>
          ${imgs.length > 1 ? html`<div class="dots" data-dots>${imgs.map((_, i) => html`<i class="${i === 0 ? 'on' : ''}"></i>`)}</div>` : ''}
          <div class="sheet-body">
            ${p.category ? html`<span class="sheet-cat">${p.category}</span>` : ''}
            <h2>${p.name}</h2>
            <p class="sheet-price">${priceLabel(p, b)}</p>
            ${p.minOrder ? html`<p class="sheet-min">${icon('box', 18)} Pedido mínimo: ${p.minOrder}</p>` : ''}
            ${p.available ? '' : html`<p class="sheet-out">No disponible por ahora. Escríbenos y te avisamos cuándo regresa.</p>`}
            ${p.desc ? html`<p class="sheet-desc">${p.desc}</p>` : ''}
            ${creditLine(p)}
            <div class="sheet-actions">
              ${hasWa
                ? html`<a class="btn btn-wa btn-lg" data-wa href="${waUrl(b, msg)}" target="_blank" rel="noopener">${icon('chat', 20)} ${p.available ? 'Pedir por WhatsApp' : 'Preguntar por WhatsApp'}</a>`
                : ''}
              <button class="btn btn-ghost" data-share>${icon('share', 18)} Compartir</button>
            </div>
          </div>
        </div>`.s;
      cat.appendChild(wrap);
      if (!opts.inPhone) document.body.classList.add('no-scroll');
      requestAnimationFrame(() => wrap.classList.add('in'));
      if (opts.slug && !preview) history.replaceState(null, '', `#/c/${opts.slug}/p/${id}`);

      const gallery = wrap.querySelector('[data-gallery]');
      const dots = wrap.querySelectorAll('[data-dots] i');
      if (dots.length) {
        gallery.addEventListener('scroll', () => {
          const i = Math.round(gallery.scrollLeft / gallery.clientWidth);
          dots.forEach((d, k) => d.classList.toggle('on', k === i));
        });
      }

      const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };
      closeSheet = (quick) => {
        document.removeEventListener('keydown', onKey);
        document.body.classList.remove('no-scroll');
        closeSheet = null;
        if (opts.slug && !preview && !quick) history.replaceState(null, '', `#/c/${opts.slug}`);
        if (quick) return wrap.remove();
        wrap.classList.remove('in');
        setTimeout(() => wrap.remove(), 200);
      };
      document.addEventListener('keydown', onKey);

      wrap.addEventListener('click', async (e) => {
        if (e.target === wrap || e.target.closest('[data-close]')) return closeSheet();
        if (e.target.closest('[data-wa]')) { if (!preview) store.trackClick(id); return; }
        if (e.target.closest('[data-share]')) {
          const url = location.href.split('#')[0] + `#/c/${b.slug}/p/${id}`;
          if (navigator.share && !preview) { try { await navigator.share({ title: p.name, url }); return; } catch (_) { /* cancelado */ } }
          (await MZ.copyText(url)) ? MZ.ui.toast('Enlace del producto copiado') : MZ.ui.toast('No pudimos copiar el enlace', 'error');
        }
      });
      wrap.querySelector('[data-close]').focus();
    }

    /* ----- Eventos del catálogo ----- */
    cat.addEventListener('click', (e) => {
      const card = e.target.closest('[data-open]');
      if (card) return openSheet(card.dataset.open);
      const chip = e.target.closest('[data-cat]');
      if (chip) {
        view.cat = chip.dataset.cat;
        cat.querySelectorAll('.chip').forEach((c) => c.classList.toggle('is-on', c === chip));
        drawGrid();
        return;
      }
      if (e.target.closest('[data-fab]') && !preview) store.trackClick(null);
    });
    cat.addEventListener('input', (e) => {
      if (e.target.matches('[data-q]')) { view.q = e.target.value; drawGrid(); }
    });

    if (!preview) {
      const k = 'mz.visit.' + b.slug;
      if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); store.trackVisit(); }
    }
    if (opts.openId) openSheet(opts.openId, { silent: false });
  };

  /* Pantalla completa: ruta pública #/c/<slug> y vista previa del dueño */
  MZ.views.catalog = function (el, { slug, openId }) {
    const b = store.getBySlug(slug);
    document.title = b ? `${b.name} — Catálogo` : 'Catálogo no encontrado';
    el.innerHTML = '<div id="cat-root"></div>';
    if (!b) {
      el.firstChild.innerHTML = html`<div class="cat-missing"><h1>Este catálogo no existe</h1><p>Revisa que el enlace esté completo. Si lo creaste en otro navegador, ábrelo desde ahí: en este prototipo los datos se guardan solo en el navegador donde se crearon.</p><a class="btn btn-primary" href="#/">Ir al inicio</a></div>`.s;
      return;
    }
    MZ.renderCatalog(el.firstChild, { slug, openId });
  };

  MZ.views.preview = function (el) {
    const b = store.get().business;
    document.title = 'Vista previa — ' + b.name;
    el.innerHTML = html`
      <div class="preview-bar">
        <span>${icon('eye', 18)} Así ve tu catálogo un cliente</span>
        <a class="btn btn-sm btn-light" href="#/panel">${icon('back', 16)} Volver a mi panel</a>
      </div>
      <div id="cat-root"></div>`.s;
    MZ.renderCatalog(el.querySelector('#cat-root'), { preview: true });
  };
})();
