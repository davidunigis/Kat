/* Markanza — pantallas del dueño del catálogo: inicio, bienvenida, panel, producto, mi negocio y compartir */
(function () {
  const MZ = window.MZ;
  const { html, raw, icon, store, ui } = MZ;
  const views = (MZ.views = MZ.views || {});

  const SWATCHES = ['#D94029', '#E8890C', '#B8860B', '#2E8B57', '#0F8B8D', '#2B6CB0', '#7A4DD8', '#C2417A', '#1B1B2F'];
  const CURRENCIES = ['$', 'US$', '€', 'S/', 'Q', 'L', '₡', 'Bs', 'RD$'];
  const catalogUrl = (b) => location.href.split('#')[0] + '#/c/' + b.slug;

  /* =============== Estructura común del panel =============== */
  function shell(active, inner) {
    const tab = (key, label, ico) =>
      html`<a href="#/${key}" class="${active === key ? 'is-on' : ''}" ${raw(active === key ? 'aria-current="page"' : '')}>${icon(ico, 20)}<span>${label}</span></a>`;
    return html`
      <div class="shell">
        <header class="topbar">
          <a class="brand" href="#/panel">${MZ.logoMark(30)}<span>Markanza</span></a>
          <nav class="nav" aria-label="Principal">
            ${tab('panel', 'Productos', 'box')}${tab('compartir', 'Compartir', 'share')}${tab('apariencia', 'Mi negocio', 'palette')}
          </nav>
          <a class="btn btn-ghost btn-sm" href="#/vista-previa">${icon('eye', 18)}<span class="hide-sm">Ver mi catálogo</span></a>
        </header>
        <main class="page">${inner}</main>
        <nav class="tabbar" aria-label="Principal">
          ${tab('panel', 'Productos', 'box')}
          <a href="#/producto/nuevo" class="tab-add" aria-label="Agregar producto">${icon('plus', 26)}</a>
          ${tab('compartir', 'Compartir', 'share')}${tab('apariencia', 'Mi negocio', 'palette')}
        </nav>
      </div>`;
  }

  const swatchesHTML = (current, name = 'color') =>
    html`<div class="swatches" role="radiogroup" aria-label="Color de marca">
      ${SWATCHES.map((c) => html`<label class="swatch" title="${c}"><input type="radio" name="${name}" value="${c}" ${raw(c.toLowerCase() === String(current).toLowerCase() ? 'checked' : '')}><span style="background:${c}"></span></label>`)}
      <label class="swatch swatch-custom" title="Otro color"><input type="color" data-custom-color value="${current}"><span>${icon('plus', 16)}</span></label>
    </div>`;

  /* =============== Inicio (landing) =============== */
  views.landing = function (el) {
    document.title = 'Markanza — Tu catálogo, listo para compartir';
    const has = store.hasBusiness();
    const P = MZ.DEMO_PHOTOS;
    const tiles = [['aguacate', 'Aguacate Hass', '$52 / kg'], ['jitomate', 'Jitomate saladette', '$360 / caja'], ['limon', 'Limón persa', '$28 / kg'], ['papa', 'Papa blanca', '$540 / costal']];
    MZ.mount(el, html`
      <div class="landing">
        <header class="l-nav">
          <a class="brand" href="#/">${MZ.logoMark(32)}<span>Markanza</span></a>
          <a class="btn btn-ghost btn-sm" href="${has ? '#/panel' : '#/bienvenida'}">${has ? 'Ir a mi panel' : 'Entrar'}</a>
        </header>
        <section class="hero">
          <div class="hero-copy">
            <span class="pill">${icon('sparkle', 16)} Hecho para locatarios y mayoristas</span>
            <h1>Tu catálogo de mayoreo, listo en <em>minutos</em>.</h1>
            <p>Sube fotos de tu mercancía, pon el precio por kilo, caja o costal y comparte un enlace. Tus clientes ven lo que tienes hoy y te escriben directo por WhatsApp.</p>
            <div class="hero-cta">
              <a class="btn btn-primary btn-lg" href="${has ? '#/panel' : '#/bienvenida'}">${has ? 'Continuar con mi catálogo' : 'Crear mi catálogo gratis'} ${icon('arrow', 20)}</a>
              <button class="btn btn-ghost btn-lg" data-act="demo">Ver una demo de la Central de Abasto</button>
            </div>
            <p class="fine">Prototipo de prueba: todo se guarda solo en este navegador.</p>
          </div>
          <div class="hero-art" aria-hidden="true">
            <div class="phone phone-hero">
              <div class="phone-screen hero-screen">
                <div class="mock-head"><span class="mock-logo">D</span><div><b>Frutas y Verduras Don Beto</b><small>Central de Abasto · Mayoreo</small></div></div>
                <div class="mock-grid">
                  ${tiles.map((t) => html`<div class="mock-card"><img src="${MZ.unsplash(P[t[0]].raw, 300)}" alt="" data-fb><b>${t[1]}</b><small>${t[2]}</small></div>`)}
                </div>
                <div class="mock-fab">${icon('chat', 18)} Escríbenos</div>
              </div>
            </div>
          </div>
        </section>
        <section class="steps">
          <h2>Tres pasos y listo</h2>
          <ol>
            <li><span>1</span><h3>Sube fotos de tu mercancía</h3><p>Tómalas con el celular, en tu puesto. Nosotros las optimizamos.</p></li>
            <li><span>2</span><h3>Pon precio y unidad</h3><p>Por kilo, caja, costal o manojo, y tu pedido mínimo.</p></li>
            <li><span>3</span><h3>Comparte tu enlace</h3><p>Por WhatsApp o con un código QR. Tus clientes cotizan con un toque.</p></li>
          </ol>
        </section>
        <footer class="l-foot">Markanza · prototipo</footer>
      </div>`);
    el.onclick = async (e) => {
      if (!e.target.closest('[data-act="demo"]')) return;
      if (store.hasBusiness() && !(await ui.confirm({ title: '¿Cargar la demo?', text: 'Reemplazará los datos que tengas ahora en este prototipo.', ok: 'Cargar demo' }))) return;
      store.loadDemo();
      MZ.nav('/panel');
    };
  };

  /* =============== Bienvenida (3 pasos) =============== */
  views.onboarding = function (el) {
    document.title = 'Crea tu catálogo — Markanza';
    if (store.hasBusiness()) return MZ.nav('/panel');
    let step = 0;
    const d = { name: '', whatsapp: '', color: '#D94029', logo: '' };

    function render(error = '') {
      const body = [
        html`<h1>¿Cómo se llama tu negocio?</h1>
          <p class="lead">Este nombre aparecerá arriba de tu catálogo.</p>
          <div class="field ${error ? 'has-error' : ''}">
            <input class="input input-lg" id="name" value="${d.name}" placeholder="Ej. Frutas y Verduras Don Beto" autocomplete="off" maxlength="40" aria-label="Nombre del negocio">
            ${error ? html`<p class="error">${error}</p>` : ''}
          </div>
          <p class="addr">Tu dirección será <b>markanza.com/<span id="slug">${MZ.slugify(d.name) || 'tu-negocio'}</span></b></p>`,
        html`<h1>¿Cuál es tu WhatsApp?</h1>
          <p class="lead">Aquí te llegarán los pedidos de tus clientes. Puedes cambiarlo cuando quieras.</p>
          <div class="field ${error ? 'has-error' : ''}">
            <input class="input input-lg" id="wa" type="tel" inputmode="tel" value="${d.whatsapp}" placeholder="+52 55 1234 5678" aria-label="Número de WhatsApp">
            ${error ? html`<p class="error">${error}</p>` : html`<p class="hint">Escríbelo con el código de país. México es +52.</p>`}
          </div>`,
        html`<h1>Dale tu estilo</h1>
          <p class="lead">Elige un color. Opcionalmente, sube tu logo.</p>
          ${swatchesHTML(d.color)}
          <div class="logo-row">
            ${d.logo ? html`<img class="logo-prev" src="${d.logo}" alt="Tu logo">` : html`<span class="logo-prev logo-prev-empty">${(d.name || 'M').charAt(0).toUpperCase()}</span>`}
            <button type="button" class="btn btn-ghost btn-sm" data-act="logo">${icon('upload', 16)} ${d.logo ? 'Cambiar logo' : 'Subir logo (opcional)'}</button>
            <input type="file" id="logo" accept="image/*" hidden>
          </div>
          <div class="mini-head" style="--brand:${d.color};--brand-ink:${MZ.contrast(d.color)}">
            ${d.logo ? html`<img src="${d.logo}" alt="">` : html`<span>${(d.name || 'M').charAt(0).toUpperCase()}</span>`}
            <b>${d.name || 'Tu negocio'}</b>
            <i>Vista previa</i>
          </div>`,
      ][step];

      MZ.mount(el, html`
        <div class="onb">
          <a class="brand" href="#/">${MZ.logoMark(30)}<span>Markanza</span></a>
          <div class="onb-card">
            <div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow="${step + 1}" aria-label="Paso ${step + 1} de 3"><i style="width:${((step + 1) / 3) * 100}%"></i></div>
            <p class="onb-step">Paso ${step + 1} de 3</p>
            <form novalidate>
              ${body}
              <div class="onb-actions">
                ${step > 0 ? html`<button type="button" class="btn btn-ghost" data-act="prev">${icon('back', 18)} Atrás</button>` : html`<span></span>`}
                <div>
                  ${step === 1 ? html`<button type="button" class="btn btn-link" data-act="skip">Lo haré después</button>` : ''}
                  <button type="submit" class="btn btn-primary btn-lg">${step === 2 ? 'Crear mi catálogo' : 'Continuar'} ${icon(step === 2 ? 'check' : 'arrow', 20)}</button>
                </div>
              </div>
            </form>
          </div>
        </div>`);
      const first = el.querySelector('#name, #wa');
      if (first) { first.focus(); first.setSelectionRange(first.value.length, first.value.length); }
    }

    function next() {
      if (step === 0) {
        if (!d.name.trim()) return render('Escribe el nombre de tu negocio para continuar.');
        d.name = d.name.trim();
      }
      if (step === 1 && d.whatsapp && MZ.digits(d.whatsapp).length < 8) return render('Parece incompleto. Incluye el código de país, por ejemplo +52 55 1234 5678.');
      if (step < 2) { step++; return render(); }
      const ok = store.createBusiness({ name: d.name, slug: d.name, whatsapp: MZ.digits(d.whatsapp), color: d.color, logo: d.logo });
      if (!ok) return;
      ui.toast('¡Tu catálogo está creado! Ahora agrega tu primer producto.');
      MZ.nav('/producto/nuevo');
    }

    el.oninput = (e) => {
      if (e.target.id === 'name') { d.name = e.target.value; const s = el.querySelector('#slug'); if (s) s.textContent = MZ.slugify(d.name) || 'tu-negocio'; }
      if (e.target.id === 'wa') d.whatsapp = e.target.value;
      if (e.target.matches('[data-custom-color]')) {
        d.color = e.target.value;
        const mh = el.querySelector('.mini-head');
        if (mh) mh.style.cssText = `--brand:${d.color};--brand-ink:${MZ.contrast(d.color)}`;
      }
    };
    el.onchange = async (e) => {
      if (e.target.name === 'color' || e.target.matches('[data-custom-color]')) { d.color = e.target.value; render(); }
      if (e.target.id === 'logo' && e.target.files[0]) {
        try { d.logo = await MZ.compressImage(e.target.files[0], { max: 256, square: true, quality: 0.85 }); render(); }
        catch (_) { ui.toast('No pudimos leer esa imagen. Prueba con otra.', 'error'); }
      }
    };
    el.onclick = (e) => {
      const a = e.target.closest('[data-act]');
      if (!a) return;
      if (a.dataset.act === 'prev') { step--; render(); }
      if (a.dataset.act === 'skip') { d.whatsapp = ''; step++; render(); }
      if (a.dataset.act === 'logo') el.querySelector('#logo').click();
    };
    el.onsubmit = (e) => { e.preventDefault(); next(); };
    render();
  };

  /* =============== Panel de productos =============== */
  function spark(vals) {
    const max = Math.max(1, ...vals), w = 96, h = 28;
    const pts = vals.map((v, i) => `${((i / (vals.length - 1)) * w).toFixed(1)},${(h - 3 - (v / max) * (h - 8)).toFixed(1)}`).join(' ');
    return raw(`<svg class="spark" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  }

  views.dashboard = function (el) {
    const b = store.get().business;
    document.title = 'Mis productos — Markanza';
    const view = { q: '', cat: '' };

    function adminCard(p) {
      const img = p.images[0] || MZ.fallbackArt();
      return html`
        <article class="pcard ${p.available ? '' : 'is-off'}" data-id="${p.id}">
          <button class="pimg" data-act="edit" aria-label="Editar ${p.name}">
            <img src="${img}" alt="" loading="lazy" data-fb>
            ${p.available ? '' : html`<span class="badge-out">Agotado</span>`}
          </button>
          <div class="pbody">
            <h3>${p.name}</h3>
            <p class="price">${MZ.priceLabel(p, b.currency)}</p>
            <div class="prow">
              <label class="switch"><input type="checkbox" data-act="toggle" ${raw(p.available ? 'checked' : '')}><span class="track"></span><span class="switch-label">${p.available ? 'Disponible' : 'Agotado'}</span></label>
              <span class="icons">
                <button class="icon-btn" data-act="edit" title="Editar" aria-label="Editar ${p.name}">${icon('edit', 18)}</button>
                <button class="icon-btn" data-act="dup" title="Duplicar" aria-label="Duplicar ${p.name}">${icon('copy', 18)}</button>
                <button class="icon-btn icon-danger" data-act="del" title="Eliminar" aria-label="Eliminar ${p.name}">${icon('trash', 18)}</button>
              </span>
            </div>
          </div>
        </article>`;
    }

    function stats() {
      const s = store.get();
      return html`
        <div class="stats">
          <div class="stat"><span class="stat-ico">${icon('box', 20)}</span><div><b>${s.products.length}</b><small>Productos · ${s.products.filter((p) => p.available).length} disponibles</small></div></div>
          <div class="stat"><span class="stat-ico">${icon('users', 20)}</span><div><b>${s.stats.visits}</b><small>Visitas a tu catálogo</small></div>${spark(store.last7Days())}</div>
          <div class="stat"><span class="stat-ico">${icon('chat', 20)}</span><div><b>${s.stats.clicks}</b><small>Te escribieron por WhatsApp</small></div></div>
        </div>`;
    }

    function checklist() {
      const s = store.get();
      const steps = [
        ['Crear tu catálogo', true, null],
        ['Agregar tu primer producto', s.products.length > 0, '#/producto/nuevo'],
        ['Compartir tu enlace con clientes', s.flags.shared, '#/compartir'],
      ];
      if (steps.every((x) => x[1])) return '';
      const done = steps.filter((x) => x[1]).length;
      return html`
        <section class="check card-box">
          <div class="check-head"><h2>Empieza por aquí</h2><span>${done} de 3</span></div>
          <ul>${steps.map(([t, ok, href]) => html`<li class="${ok ? 'ok' : ''}"><span class="dot">${ok ? icon('check', 14) : ''}</span>${!ok && href ? html`<a href="${href}">${t}</a>` : t}</li>`)}</ul>
        </section>`;
    }

    function drawGrid() {
      const s = store.get();
      const q = MZ.norm(view.q.trim());
      const list = s.products.filter((p) => (!view.cat || p.category === view.cat) && (!q || MZ.norm(p.name + ' ' + p.category).includes(q)));
      const grid = el.querySelector('#grid');
      if (!s.products.length) {
        grid.innerHTML = html`
          <div class="empty">
            <span class="empty-art">${icon('camera', 40)}</span>
            <h2>Agrega tu primer producto</h2>
            <p>Sube una foto, ponle nombre y precio. Toma menos de un minuto.</p>
            <a class="btn btn-primary btn-lg" href="#/producto/nuevo">${icon('plus', 20)} Agregar producto</a>
          </div>`.s;
      } else if (!list.length) {
        grid.innerHTML = html`<div class="empty"><span class="empty-art">${icon('search', 40)}</span><p>No hay productos con ese nombre.</p></div>`.s;
      } else {
        grid.innerHTML = list.map((p) => adminCard(p).s).join('');
      }
      el.querySelector('#stats').innerHTML = stats().s;
      el.querySelector('#check').innerHTML = checklist().s;
    }

    function draw() {
      const s = store.get();
      const cats = store.categories();
      MZ.mount(el, shell('panel', html`
        <div class="page-head">
          <div><h1>Hola, ${b.name}</h1><p class="sub">Aquí administras todo lo que ven tus clientes.</p></div>
          <a class="btn btn-primary btn-lg hide-xs" href="#/producto/nuevo">${icon('plus', 20)} Agregar producto</a>
        </div>
        <div id="check"></div>
        <div id="stats"></div>
        ${s.products.length ? html`
          <div class="toolbar">
            <label class="searchbox">${icon('search', 18)}<input type="search" id="q" placeholder="Buscar un producto" aria-label="Buscar un producto"></label>
            ${cats.length > 1 ? html`<div class="chips"><button class="chip is-on" data-cat="">Todo</button>${cats.map((c) => html`<button class="chip" data-cat="${c}">${c}</button>`)}</div>` : ''}
          </div>` : ''}
        <div class="grid" id="grid"></div>`));
      drawGrid();
    }

    el.oninput = (e) => { if (e.target.id === 'q') { view.q = e.target.value; drawGrid(); } };
    el.onchange = (e) => {
      if (e.target.dataset.act !== 'toggle') return;
      const id = e.target.closest('[data-id]').dataset.id;
      store.toggleAvailable(id);
      drawGrid();
      ui.toast(store.product(id).available ? 'Marcado como disponible' : 'Marcado como agotado');
    };
    el.onclick = async (e) => {
      const chip = e.target.closest('[data-cat]');
      if (chip) {
        view.cat = chip.dataset.cat;
        el.querySelectorAll('.toolbar .chip').forEach((c) => c.classList.toggle('is-on', c === chip));
        return drawGrid();
      }
      const a = e.target.closest('[data-act]');
      const card = e.target.closest('[data-id]');
      if (!a || !card) return;
      const id = card.dataset.id;
      if (a.dataset.act === 'edit') MZ.nav('/producto/' + id);
      if (a.dataset.act === 'dup') { if (store.duplicateProduct(id)) { drawGrid(); ui.toast('Producto duplicado'); } }
      if (a.dataset.act === 'del') {
        const p = store.product(id);
        if (await ui.confirm({ title: '¿Eliminar este producto?', text: `“${p.name}” dejará de aparecer en tu catálogo. Esto no se puede deshacer.`, ok: 'Sí, eliminar', danger: true })) {
          store.deleteProduct(id); drawGrid(); ui.toast('Producto eliminado');
        }
      }
    };
    draw();
  };

  /* =============== Crear / editar producto =============== */
  views.editor = function (el, id) {
    const b = store.get().business;
    const isNew = id === 'nuevo';
    const existing = isNew ? null : store.product(id);
    if (!isNew && !existing) { ui.toast('No encontramos ese producto', 'error'); return MZ.nav('/panel'); }
    document.title = (isNew ? 'Nuevo producto' : 'Editar producto') + ' — Markanza';

    const draft = isNew
      ? { id: MZ.uid(), name: '', price: '', unit: 'kg', minOrder: '', category: '', desc: '', available: true, images: [], createdAt: Date.now() }
      : JSON.parse(JSON.stringify(existing));
    let dirty = false, busy = 0;
    const cats = store.categories();

    MZ.mount(el, shell('panel', html`
      <div class="editor-top">
        <button class="btn btn-ghost btn-sm" data-act="back">${icon('back', 18)} Productos</button>
        <h1>${isNew ? 'Nuevo producto' : 'Editar producto'}</h1>
      </div>
      <div class="editor-grid">
        <form class="panel-form" novalidate>
          <section>
            <h2><span class="num">1</span> Fotos</h2>
            <div class="dropzone" id="dz" tabindex="0" role="button" aria-label="Agregar fotos" data-act="pick">
              ${icon('camera', 30)}
              <b>Toca aquí para elegir fotos</b>
              <small>o arrástralas hasta este cuadro · hasta ${store.MAX_IMAGES} fotos</small>
            </div>
            <input type="file" id="file" accept="image/*" multiple hidden>
            <div class="thumbs" id="thumbs"></div>
          </section>
          <section>
            <h2><span class="num">2</span> Datos del producto</h2>
            <div class="field" id="f-name">
              <label for="name">Nombre</label>
              <input class="input" id="name" maxlength="60" placeholder="Ej. Jitomate saladette" value="${draft.name}" autocomplete="off">
              <p class="error" hidden></p>
            </div>
            <div class="row2">
              <div class="field" id="f-price">
                <label for="price">Precio <span class="opt">(opcional)</span></label>
                <div class="affix"><span>${b.currency}</span><input class="input" id="price" type="number" inputmode="decimal" min="0" step="any" placeholder="0" value="${draft.price}"></div>
                <p class="error" hidden></p>
              </div>
              <div class="field">
                <label for="unit">Se vende por</label>
                <select class="input" id="unit">${MZ.UNITS.map((u) => html`<option ${raw(u === draft.unit ? 'selected' : '')}>${u}</option>`)}</select>
              </div>
            </div>
            <p class="hint hint-tight">Si dejas el precio vacío, tus clientes verán “Consultar precio”.</p>
            <div class="field">
              <label for="minOrder">Pedido mínimo <span class="opt">(opcional)</span></label>
              <input class="input" id="minOrder" maxlength="30" placeholder="Ej. 20 kg, 1 caja o 50 manojos" value="${draft.minOrder || ''}" autocomplete="off">
            </div>
            <div class="field">
              <label for="category">Categoría <span class="opt">(opcional)</span></label>
              <input class="input" id="category" maxlength="30" placeholder="Ej. Frutas, Verduras, Chiles" value="${draft.category}" autocomplete="off">
              ${cats.length ? html`<div class="chips mini" id="catchips">${cats.map((c) => html`<button type="button" class="chip" data-cat="${c}">${c}</button>`)}</div>` : ''}
            </div>
            <div class="field">
              <label for="desc">Descripción <span class="opt">(opcional)</span></label>
              <textarea class="input" id="desc" rows="4" maxlength="400" placeholder="Calidad, calibre, origen, cómo se empaca…">${draft.desc}</textarea>
            </div>
            <label class="switch switch-lg"><input type="checkbox" id="available" ${raw(draft.available ? 'checked' : '')}><span class="track"></span><span class="switch-label">Disponible para la venta</span></label>
          </section>
          <div class="savebar">
            <button type="button" class="btn btn-ghost" data-act="back">Cancelar</button>
            ${isNew ? html`<button type="button" class="btn btn-ghost" data-act="save-more">Guardar y agregar otro</button>` : ''}
            <button type="submit" class="btn btn-primary btn-lg">${icon('check', 20)} Guardar producto</button>
          </div>
        </form>
        <aside class="side">
          <p class="side-title">Así lo verán tus clientes</p>
          <div class="cat cat-mini" style="--brand:${b.color};--brand-ink:${MZ.contrast(b.color)}"><div class="cat-grid" id="pv"></div></div>
        </aside>
      </div>`));

    const $ = (s) => el.querySelector(s);
    function drawPreview() { $('#pv').innerHTML = MZ.productCard({ ...draft, price: draft.price === '' ? '' : Number(draft.price) }, b, { tag: 'div' }).s; }
    function drawThumbs() {
      $('#thumbs').innerHTML =
        draft.images.map((src, i) => html`
          <div class="thumb">
            <img src="${src}" alt="Foto ${i + 1}">
            ${i === 0 ? html`<span class="tag">Portada</span>` : html`<button type="button" class="thumb-cover" data-act="cover" data-i="${i}">${icon('star', 14)} Portada</button>`}
            <button type="button" class="thumb-rm" data-act="rm" data-i="${i}" aria-label="Quitar foto ${i + 1}">${icon('x', 16)}</button>
          </div>`).map((x) => x.s).join('') +
        (busy ? '<div class="thumb thumb-loading"><span class="spinner"></span></div>'.repeat(busy) : '');
      drawPreview();
    }
    drawThumbs();

    async function addFiles(fileList) {
      const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
      if (!files.length) return ui.toast('Elige archivos de imagen (JPG, PNG…)', 'error');
      const room = store.MAX_IMAGES - draft.images.length;
      if (files.length > room) ui.toast(`Máximo ${store.MAX_IMAGES} fotos por producto.`, 'error');
      const take = files.slice(0, Math.max(0, room));
      busy += take.length; drawThumbs();
      for (const f of take) {
        try { draft.images.push(await MZ.compressImage(f)); dirty = true; }
        catch (_) { ui.toast(`No pudimos leer “${f.name}”.`, 'error'); }
        busy--; drawThumbs();
      }
    }

    function showError(field, msg) {
      const box = $('#f-' + field);
      box.classList.add('has-error');
      const p = box.querySelector('.error'); p.textContent = msg; p.hidden = false;
      box.querySelector('input').focus();
    }
    function clearErrors() {
      el.querySelectorAll('.has-error').forEach((x) => { x.classList.remove('has-error'); x.querySelector('.error').hidden = true; });
    }
    function validate() {
      clearErrors();
      if (!draft.name.trim()) { showError('name', 'Escribe el nombre del producto.'); return false; }
      if (draft.price !== '' && (isNaN(Number(draft.price)) || Number(draft.price) < 0)) { showError('price', 'Escribe un precio válido, por ejemplo 25 o 12.50.'); return false; }
      return true;
    }
    function save(another) {
      if (!validate()) return;
      const p = { ...draft, name: draft.name.trim(), category: draft.category.trim(), desc: draft.desc.trim(), minOrder: (draft.minOrder || '').trim(), price: draft.price === '' ? '' : Number(draft.price) };
      if (!p.images.some((src) => /^https:\/\/images\.unsplash\.com\//.test(src))) delete p.credits;
      if (!store.saveProduct(p)) return;
      dirty = false;
      ui.toast(another ? 'Guardado. Agrega el siguiente.' : '¡Producto guardado!');
      if (another) { views.editor(el, 'nuevo'); window.scrollTo(0, 0); } else MZ.nav('/panel');
    }
    async function leave() {
      if (dirty && !(await ui.confirm({ title: '¿Salir sin guardar?', text: 'Perderás los cambios que hiciste en este producto.', ok: 'Salir sin guardar', cancel: 'Seguir editando', danger: true }))) return;
      MZ.nav('/panel');
    }

    el.oninput = (e) => {
      const map = { name: 'name', price: 'price', category: 'category', desc: 'desc', minOrder: 'minOrder' };
      if (!map[e.target.id]) return;
      draft[map[e.target.id]] = e.target.value; dirty = true;
      if (e.target.id === 'name' || e.target.id === 'price') clearErrors();
      drawPreview();
    };
    el.onchange = (e) => {
      if (e.target.id === 'available') { draft.available = e.target.checked; dirty = true; drawPreview(); }
      if (e.target.id === 'unit') { draft.unit = e.target.value; dirty = true; drawPreview(); }
      if (e.target.id === 'file') { addFiles(e.target.files); e.target.value = ''; }
    };
    el.onclick = (e) => {
      const chip = e.target.closest('#catchips [data-cat]');
      if (chip) { draft.category = chip.dataset.cat; $('#category').value = draft.category; dirty = true; return; }
      const a = e.target.closest('[data-act]');
      if (!a) return;
      const i = Number(a.dataset.i);
      switch (a.dataset.act) {
        case 'pick': $('#file').click(); break;
        case 'cover': draft.images.unshift(draft.images.splice(i, 1)[0]); dirty = true; drawThumbs(); break;
        case 'rm': draft.images.splice(i, 1); dirty = true; drawThumbs(); break;
        case 'back': leave(); break;
        case 'save-more': save(true); break;
      }
    };
    el.onkeydown = (e) => {
      if (e.target.id === 'dz' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); $('#file').click(); }
    };
    el.onsubmit = (e) => { e.preventDefault(); save(false); };
    const dz = $('#dz');
    el.ondragover = (e) => { if (e.target.closest('#dz')) { e.preventDefault(); dz.classList.add('drag'); } };
    el.ondragleave = (e) => { if (e.target.closest('#dz')) dz.classList.remove('drag'); };
    el.ondrop = (e) => { if (e.target.closest('#dz')) { e.preventDefault(); dz.classList.remove('drag'); addFiles(e.dataTransfer.files); } };
    if (isNew) $('#name').focus();
  };

  /* =============== Mi negocio (apariencia y datos) =============== */
  views.appearance = function (el) {
    const b0 = store.get().business;
    document.title = 'Mi negocio — Markanza';
    const d = { ...b0 };
    let dirty = false;

    MZ.mount(el, shell('apariencia', html`
      <div class="page-head"><div><h1>Mi negocio</h1><p class="sub">Cambia cómo se ve tu catálogo. Mira el resultado al instante.</p></div></div>
      <div class="editor-grid">
        <form class="panel-form" novalidate>
          <section>
            <div class="field" id="f-name"><label for="name">Nombre del negocio</label>
              <input class="input" id="name" maxlength="40" value="${d.name}"><p class="error" hidden></p></div>
            <div class="field"><label for="tagline">Frase corta <span class="opt">(opcional)</span></label>
              <input class="input" id="tagline" maxlength="70" placeholder="Ej. Mayoreo · Central de Abasto, Nave C" value="${d.tagline}"></div>
            <div class="field" id="f-wa"><label for="wa">WhatsApp para pedidos</label>
              <input class="input" id="wa" type="tel" inputmode="tel" placeholder="+52 55 1234 5678" value="${d.whatsapp ? '+' + d.whatsapp : ''}">
              <p class="error" hidden></p><p class="hint">Con código de país. Aquí te llegan los mensajes de tus clientes.</p></div>
            <div class="field"><label for="currency">Moneda</label>
              <select class="input" id="currency">${CURRENCIES.map((c) => html`<option ${raw(c === d.currency ? 'selected' : '')}>${c}</option>`)}</select></div>
          </section>
          <section>
            <h2>Color y logo</h2>
            <div id="sw">${swatchesHTML(d.color)}</div>
            <div class="logo-row">
              <span id="logoprev"></span>
              <button type="button" class="btn btn-ghost btn-sm" data-act="logo">${icon('upload', 16)} Subir logo</button>
              <button type="button" class="btn btn-link" data-act="logo-rm" id="logorm">Quitar logo</button>
              <input type="file" id="logo" accept="image/*" hidden>
            </div>
          </section>
          <section>
            <div class="field" id="f-slug"><label for="slug">Dirección de tu catálogo</label>
              <div class="affix affix-left"><span>markanza.com/</span><input class="input" id="slug" maxlength="40" value="${d.slug}"></div>
              <p class="hint">Solo letras, números y guiones.</p></div>
          </section>
          <div class="savebar"><button type="submit" class="btn btn-primary btn-lg">${icon('check', 20)} Guardar cambios</button></div>
          <details class="data-box">
            <summary>Opciones del prototipo</summary>
            <p>Los datos viven solo en este navegador. Puedes llevarte una copia o empezar de cero.</p>
            <div class="data-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-act="export">${icon('download', 16)} Descargar copia</button>
              <button type="button" class="btn btn-ghost btn-sm" data-act="import">${icon('upload', 16)} Cargar copia</button>
              <button type="button" class="btn btn-ghost btn-sm" data-act="demo">${icon('sparkle', 16)} Cargar demo</button>
              <button type="button" class="btn btn-danger-ghost btn-sm" data-act="reset">${icon('trash', 16)} Borrar todo</button>
              <input type="file" id="import" accept="application/json,.json" hidden>
            </div>
          </details>
        </form>
        <aside class="side"><p class="side-title">Vista previa</p><div class="phone"><div class="phone-screen" id="phone"></div></div></aside>
      </div>`));

    const $ = (s) => el.querySelector(s);
    const drawPhone = () => MZ.renderCatalog($('#phone'), { business: d, preview: true, inPhone: true });
    const drawPhoneSoon = MZ.debounce(drawPhone, 120);
    function drawLogo() {
      $('#logoprev').innerHTML = d.logo ? `<img class="logo-prev" src="${d.logo}" alt="Tu logo">` : html`<span class="logo-prev logo-prev-empty">${(d.name || 'M').charAt(0).toUpperCase()}</span>`.s;
      $('#logorm').hidden = !d.logo;
    }
    drawLogo(); drawPhone();

    function err(field, msg) {
      const box = $('#f-' + field); box.classList.add('has-error');
      const p = box.querySelector('.error'); if (p) { p.textContent = msg; p.hidden = false; }
      box.querySelector('input').focus();
    }
    function save() {
      el.querySelectorAll('.has-error').forEach((x) => { x.classList.remove('has-error'); const p = x.querySelector('.error'); if (p) p.hidden = true; });
      if (!d.name.trim()) return err('name', 'Tu negocio necesita un nombre.');
      const wa = MZ.digits(d.whatsapp);
      if (wa && wa.length < 8) return err('wa', 'Parece incompleto. Incluye el código de país (México: +52).');
      const slug = MZ.slugify(d.slug);
      if (!slug) return err('slug', 'Escribe una dirección con letras o números.');
      if (store.updateBusiness({ name: d.name.trim(), tagline: d.tagline.trim(), whatsapp: wa, currency: d.currency, color: d.color, logo: d.logo, slug })) {
        dirty = false; ui.toast('Cambios guardados'); views.appearance(el);
      }
    }

    el.oninput = (e) => {
      const m = { name: 'name', tagline: 'tagline', wa: 'whatsapp', slug: 'slug' };
      if (e.target.matches('[data-custom-color]')) { d.color = e.target.value; dirty = true; return drawPhoneSoon(); }
      if (!m[e.target.id]) return;
      d[m[e.target.id]] = e.target.value; dirty = true;
      if (e.target.id === 'name') drawLogo();
      drawPhoneSoon();
    };
    el.onchange = async (e) => {
      if (e.target.id === 'currency') { d.currency = e.target.value; drawPhone(); }
      if (e.target.name === 'color') { d.color = e.target.value; dirty = true; drawPhone(); }
      if (e.target.id === 'logo' && e.target.files[0]) {
        try { d.logo = await MZ.compressImage(e.target.files[0], { max: 256, square: true, quality: 0.85 }); drawLogo(); drawPhone(); }
        catch (_) { ui.toast('No pudimos leer esa imagen. Prueba con otra.', 'error'); }
      }
      if (e.target.id === 'import' && e.target.files[0]) {
        try { store.importJSON(await e.target.files[0].text()); ui.toast('Copia cargada'); MZ.nav('/panel'); }
        catch (err2) { ui.toast(err2.message || 'No pudimos cargar ese archivo', 'error'); }
      }
    };
    el.onclick = async (e) => {
      const a = e.target.closest('[data-act]');
      if (!a) return;
      switch (a.dataset.act) {
        case 'logo': $('#logo').click(); break;
        case 'logo-rm': d.logo = ''; drawLogo(); drawPhone(); break;
        case 'import': $('#import').click(); break;
        case 'export': {
          const url = URL.createObjectURL(new Blob([store.exportJSON()], { type: 'application/json' }));
          const link = Object.assign(document.createElement('a'), { href: url, download: `markanza-${b0.slug}.json` });
          link.click(); URL.revokeObjectURL(url); break;
        }
        case 'demo':
          if (await ui.confirm({ title: '¿Cargar la demo?', text: 'Reemplazará todos tus datos actuales.', ok: 'Cargar demo' })) { store.loadDemo(); ui.toast('Demo cargada'); MZ.nav('/panel'); }
          break;
        case 'reset':
          if (await ui.confirm({ title: '¿Borrar todo?', text: 'Se eliminarán tu negocio, productos y estadísticas de este navegador.', ok: 'Sí, borrar todo', danger: true })) { store.reset(); MZ.nav('/'); }
          break;
      }
    };
    el.onsubmit = (e) => { e.preventDefault(); save(); };
  };

  /* =============== Compartir =============== */
  views.share = function (el) {
    const b = store.get().business;
    document.title = 'Compartir — Markanza';
    const url = catalogUrl(b);
    const defaultMsg = `¡Hola! Mira el catálogo de ${b.name}:`;
    let qr;
    try { qr = qrcode(0, 'M'); qr.addData(url); qr.make(); } catch (_) { qr = null; }

    MZ.mount(el, shell('compartir', html`
      <div class="page-head"><div><h1>Comparte tu catálogo</h1><p class="sub">Envía tu enlace y tus clientes lo abren sin instalar nada.</p></div></div>
      <div class="editor-grid">
        <div class="share-col">
          <section class="card-box">
            <h2>${icon('link', 20)} Tu enlace</h2>
            <div class="copyrow"><input class="input" id="url" readonly value="${url}" aria-label="Enlace de tu catálogo"><button class="btn btn-primary" data-act="copy">${icon('copy', 18)} Copiar</button></div>
            <div class="field"><label for="msg">Mensaje para enviar</label><textarea class="input" id="msg" rows="2">${defaultMsg}</textarea></div>
            <div class="btn-row">
              <button class="btn btn-wa" data-act="wa">${icon('chat', 18)} Enviar por WhatsApp</button>
              <a class="btn btn-ghost" href="#/c/${b.slug}" target="_blank" rel="noopener" data-act="open">${icon('external', 18)} Abrir como cliente</a>
            </div>
            <p class="note">En este prototipo el enlace funciona solo en este navegador. En la versión real lo abrirá cualquier persona, desde cualquier celular.</p>
          </section>
          <section class="card-box qr-box">
            <h2>Código QR</h2>
            <p class="sub">Imprímelo y pégalo en tu local, en tus empaques o en tu tarjeta.</p>
            <div class="qr" id="qr" style="--brand:${b.color}">${qr ? raw(qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true })) : 'No se pudo generar el código'}</div>
            <button class="btn btn-ghost" data-act="qr">${icon('download', 18)} Descargar QR</button>
          </section>
        </div>
        <aside class="side"><p class="side-title">Lo que verá tu cliente</p><div class="phone"><div class="phone-screen" id="phone"></div></div></aside>
      </div>`));

    MZ.renderCatalog(el.querySelector('#phone'), { preview: true, inPhone: true });

    el.onclick = async (e) => {
      const a = e.target.closest('[data-act]');
      if (!a) return;
      const msg = el.querySelector('#msg').value.trim();
      switch (a.dataset.act) {
        case 'copy':
          if (await MZ.copyText(url)) { ui.toast('¡Enlace copiado!'); store.markShared(); }
          else { el.querySelector('#url').select(); ui.toast('Selecciona y copia el enlace manualmente', 'error'); }
          break;
        case 'wa':
          store.markShared();
          window.open(`https://wa.me/?text=${encodeURIComponent((msg ? msg + ' ' : '') + url)}`, '_blank', 'noopener');
          break;
        case 'open': store.markShared(); break;
        case 'qr': {
          if (!qr) return;
          const n = qr.getModuleCount(), cell = 16, margin = 2 * cell, size = n * cell + margin * 2;
          const c = document.createElement('canvas'); c.width = c.height = size;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
          ctx.fillStyle = '#1B1B2F';
          for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (qr.isDark(r, k)) ctx.fillRect(margin + k * cell, margin + r * cell, cell, cell);
          const link = Object.assign(document.createElement('a'), { href: c.toDataURL('image/png'), download: `qr-${b.slug}.png` });
          link.click(); store.markShared(); ui.toast('QR descargado');
        }
      }
    };
  };
})();
