(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  const prefersHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const icon = (name, extra = '') => '<svg class="icon ' + extra + '" aria-hidden="true" focusable="false"><use href="#icon-' + name + '"></use></svg>';
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  const products = [
    {id:0,name:'Submariner Date 41',house:'ROLEX / OYSTER PERPETUAL',category:'diver',kind:'DIVER',theme:'champagne',dial:'#172522',strap:'#17201e',metal:'#c6bda9',accent:'#d2b57d',glow:'rgba(194,153,91,.25)',shape:'round',description:'Una referencia de espíritu diver, reconocible por su presencia deportiva, bisel marcado y lectura directa.'},
    {id:1,name:'Speedmaster Moonwatch',house:'OMEGA / SPEEDMASTER',category:'chrono',kind:'CHRONOGRAPH',theme:'graphite',dial:'#17191a',strap:'#282a2a',metal:'#aeb0aa',accent:'#d0c7b4',glow:'rgba(139,151,148,.2)',shape:'round',description:'Una silueta de cronógrafo con lenguaje técnico y proporciones que evocan la instrumentación clásica.'},
    {id:2,name:'Santos de Cartier',house:'CARTIER / SANTOS',category:'classic',kind:'ICONIC DESIGN',theme:'champagne',dial:'#d9d1c0',strap:'#b9a27b',metal:'#c8b27f',accent:'#8e6d43',glow:'rgba(198,164,105,.22)',shape:'square',description:'Una composición geométrica de carácter clásico, con una presencia que destaca por sus líneas definidas.'},
    {id:3,name:'Black Bay 58',house:'TUDOR / BLACK BAY',category:'diver',kind:'VINTAGE DIVER',theme:'blue',dial:'#162b3b',strap:'#1b252b',metal:'#b6b4a9',accent:'#d0b47d',glow:'rgba(74,116,148,.24)',shape:'round',description:'Una lectura contemporánea del reloj de buceo de inspiración vintage, sobrio y de carácter deportivo.'},
    {id:4,name:'Carrera Chronograph',house:'TAG HEUER / CARRERA',category:'chrono',kind:'RACING',theme:'graphite',dial:'#222321',strap:'#202321',metal:'#c3c1b6',accent:'#c6a36c',glow:'rgba(163,132,81,.2)',shape:'round',description:'Un cronógrafo de estética automovilística, con una esfera de lectura dinámica y presencia decidida.'},
    {id:5,name:'Navitimer B01 Chronograph 43',house:'BREITLING / NAVITIMER',category:'chrono',kind:'AVIATION',theme:'jade',dial:'#202b27',strap:'#26322d',metal:'#beb8a9',accent:'#d3b77f',glow:'rgba(94,139,120,.22)',shape:'round',description:'Una pieza de inspiración aeronáutica, con una composición de esfera detallada y lenguaje instrumental.'},
    {id:6,name:'Portugieser Chronograph',house:'IWC / PORTUGIESER',category:'classic',kind:'DRESS CHRONOGRAPH',theme:'champagne',dial:'#d7d0bf',strap:'#4b3327',metal:'#c4bba7',accent:'#8e6e4b',glow:'rgba(191,161,116,.2)',shape:'round',description:'Un diseño clásico de proporciones limpias que combina una lectura elegante con carácter de cronógrafo.'},
    {id:7,name:'White Birch SLGA009',house:'GRAND SEIKO / EVOLUTION 9',category:'classic',kind:'CONTEMPORARY',theme:'silver',dial:'#d8dcd6',strap:'#aeb5b1',metal:'#c9d0cb',accent:'#819b93',glow:'rgba(157,184,177,.23)',shape:'round',description:'Una interpretación contemporánea de la relojería japonesa, inspirada en texturas naturales y superficies serenas.'},
    {id:8,name:'Reverso Tribute',house:'JAEGER-LECOULTRE / REVERSO',category:'classic',kind:'ART DECO',theme:'bronze',dial:'#d9d0be',strap:'#4a3027',metal:'#b79a6d',accent:'#9b7046',glow:'rgba(170,124,74,.22)',shape:'square',description:'Una silueta rectangular de inspiración Art Déco, definida por su geometría y elegancia contenida.'},
    {id:9,name:'Luminor Marina',house:'PANERAI / LUMINOR',category:'sport',kind:'MARINE',theme:'bronze',dial:'#24231f',strap:'#33302a',metal:'#b6a88d',accent:'#c8a977',glow:'rgba(164,127,81,.23)',shape:'round',description:'Una caja de presencia contundente y una esfera de lectura clara, inspirada en instrumentos marinos.'},
    {id:10,name:'Chronomaster Sport',house:'ZENITH / CHRONOMASTER',category:'chrono',kind:'HIGH FREQUENCY',theme:'silver',dial:'#e0ddd4',strap:'#252727',metal:'#c8c8c0',accent:'#a98a60',glow:'rgba(158,171,166,.2)',shape:'round',description:'Un cronógrafo de aire contemporáneo que pone el énfasis en el contraste y la arquitectura de la esfera.'},
    {id:11,name:'Prospex 1965 Diver',house:'SEIKO / PROSPEX',category:'diver',kind:'DIVER',theme:'jade',dial:'#243c36',strap:'#273a33',metal:'#aeb7a9',accent:'#c4a66f',glow:'rgba(87,132,105,.22)',shape:'round',description:'Una pieza deportiva de inspiración histórica, con códigos de reloj de buceo y una estética funcional.'},
    {id:12,name:'Royal Oak',house:'AUDEMARS PIGUET / ROYAL OAK',category:'sport',kind:'LUXURY SPORT',theme:'blue',dial:'#1c2c3e',strap:'#737d83',metal:'#aeb4b8',accent:'#d1b47e',glow:'rgba(83,120,159,.24)',shape:'octagon',description:'Una silueta deportiva de líneas angulares, donde la caja y el brazalete forman una composición integrada.'},
    {id:13,name:'Calatrava',house:'PATEK PHILIPPE / CALATRAVA',category:'classic',kind:'DRESS',theme:'champagne',dial:'#e2ddcf',strap:'#4e3429',metal:'#c5b58e',accent:'#95764c',glow:'rgba(187,157,106,.2)',shape:'round',description:'Una expresión de elegancia clásica y proporciones equilibradas, pensada desde la sencillez formal.'},
    {id:14,name:'Big Bang Unico',house:'HUBLOT / BIG BANG',category:'sport',kind:'MODERN SPORT',theme:'blue',dial:'#24292d',strap:'#252b30',metal:'#89939a',accent:'#bca06e',glow:'rgba(82,116,151,.24)',shape:'round',description:'Un diseño contemporáneo de carácter técnico, con contrastes marcados y una presencia arquitectónica.'},
    {id:15,name:'Spirit Zulu Time',house:'LONGINES / SPIRIT',category:'sport',kind:'GMT',theme:'bronze',dial:'#1c292a',strap:'#34302a',metal:'#b9b09e',accent:'#c5a56e',glow:'rgba(165,130,83,.22)',shape:'round',description:'Una propuesta de espíritu viajero, con códigos clásicos y una lectura visual de carácter instrumental.'}
  ];

  const categoryNames = {diver:'DIVER',chrono:'CHRONOGRAPH',classic:'CLÁSICO',sport:'SPORT / GMT'};
  const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const imageUri = svg => 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);

  function watchSvg(product, variant = 'catalog') {
    const id = 'w' + product.id + (variant === 'hero' ? 'h' : variant === 'journey' ? 'j' : 'c');
    const topStrap = product.strap;
    const metal = product.metal;
    const dial = product.dial;
    const accent = product.accent;
    const isChrono = product.category === 'chrono';
    const isGmt = product.kind === 'GMT';
    const isDiver = product.category === 'diver';
    const markers = Array.from({length:60},(_,i)=>{
      const major = i % 5 === 0;
      return '<rect x="' + (major ? '197.3' : '198.6') + '" y="' + (major ? '195' : '197') + '" width="' + (major ? '5.4' : '2.8') + '" height="' + (major ? '13' : '5.5') + '" rx="1.5" fill="' + (major ? accent : '#b8b8aa') + '" opacity="' + (major ? '.95' : '.6') + '" transform="rotate(' + (i*6) + ' 200 310)"/>';
    }).join('');
    const bezel = isDiver
      ? Array.from({length:12},(_,i)=>'<path d="M200 173 L200 185" stroke="' + accent + '" stroke-width="4" stroke-linecap="round" transform="rotate(' + (i*30) + ' 200 310)" opacity=".9"/>').join('')
      : '';
    let caseShape = '<circle cx="200" cy="310" r="137" fill="url(#' + id + 'metal)" stroke="#e7ddc8" stroke-opacity=".6" stroke-width="2"/>';
    let innerShape = '<circle cx="200" cy="310" r="124" fill="url(#' + id + 'bezel)" stroke="' + metal + '" stroke-opacity=".55" stroke-width="2"/>';
    if (product.shape === 'square') {
      caseShape = '<rect x="58" y="168" width="284" height="284" rx="54" fill="url(#' + id + 'metal)" stroke="#e7ddc8" stroke-opacity=".6" stroke-width="2"/>';
      innerShape = '<rect x="72" y="182" width="256" height="256" rx="43" fill="url(#' + id + 'bezel)" stroke="' + metal + '" stroke-opacity=".65" stroke-width="2"/>';
    } else if (product.shape === 'octagon') {
      caseShape = '<path d="M145 164 L255 164 L346 255 L346 365 L255 456 L145 456 L54 365 L54 255 Z" fill="url(#' + id + 'metal)" stroke="#e7ddc8" stroke-opacity=".6" stroke-width="2"/>';
      innerShape = '<path d="M150 181 L250 181 L329 260 L329 360 L250 439 L150 439 L71 360 L71 260 Z" fill="url(#' + id + 'bezel)" stroke="' + metal + '" stroke-opacity=".65" stroke-width="2"/>';
    }
    const subdials = isChrono
      ? '<g fill="#0c1110" stroke="' + accent + '" stroke-opacity=".68" stroke-width="2"><circle cx="200" cy="260" r="24"/><circle cx="147" cy="321" r="22"/><circle cx="253" cy="321" r="22"/></g><g stroke="' + accent + '" stroke-width="2" stroke-linecap="round"><path d="M200 260 L200 242"/><path d="M147 321 L158 309"/><path d="M253 321 L244 333"/></g>'
      : '';
    const gmtHand = isGmt ? '<path d="M200 310 L200 222 L211 246 Z" fill="' + accent + '" opacity=".92" transform="rotate(46 200 310)"/>' : '';
    const hands = '<g stroke-linecap="round"><path d="M200 310 L200 235" stroke="#eee6d7" stroke-width="7" transform="rotate(38 200 310)"/><path d="M200 310 L200 211" stroke="' + accent + '" stroke-width="4.2" transform="rotate(128 200 310)"/><path d="M200 310 L200 198" stroke="#e3d8c4" stroke-width="1.6" transform="rotate(222 200 310)"/></g><circle cx="200" cy="310" r="8" fill="' + accent + '" stroke="#e8dfcf" stroke-width="2"/>';
    const crown = '<g><rect x="337" y="287" width="24" height="46" rx="8" fill="url(#' + id + 'metal)" stroke="#d9cfbd" stroke-opacity=".5"/><path d="M347 293 V327 M354 293 V327" stroke="#1c211f" stroke-opacity=".55" stroke-width="2"/></g>';
    const brand = '<text x="200" y="220" text-anchor="middle" fill="' + accent + '" font-family="Manrope, sans-serif" font-size="10" letter-spacing="4">A / T</text>';
    const number = product.id + 1;
    const texture = isDiver ? '<circle cx="200" cy="310" r="111" fill="none" stroke="' + accent + '" stroke-opacity=".16" stroke-width="5" stroke-dasharray="2 5"/>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 620" role="img" aria-label="Ilustración conceptual de reloj, referencia ' + number + '">' +
      '<defs>' +
        '<linearGradient id="' + id + 'strap" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + topStrap + '"/><stop offset=".48" stop-color="#343a36"/><stop offset="1" stop-color="' + topStrap + '"/></linearGradient>' +
        '<linearGradient id="' + id + 'metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#eff0e8"/><stop offset=".24" stop-color="' + metal + '"/><stop offset=".5" stop-color="#555e5a"/><stop offset=".76" stop-color="' + metal + '"/><stop offset="1" stop-color="#e7e1d3"/></linearGradient>' +
        '<radialGradient id="' + id + 'bezel" cx=".34" cy=".26" r=".82"><stop stop-color="#5f6962"/><stop offset=".42" stop-color="' + metal + '"/><stop offset="1" stop-color="#343b37"/></radialGradient>' +
        '<radialGradient id="' + id + 'dial" cx=".3" cy=".2" r=".9"><stop stop-color="' + dial + '"/><stop offset=".75" stop-color="#0c1210"/><stop offset="1" stop-color="#050707"/></radialGradient>' +
        '<linearGradient id="' + id + 'glass" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff" stop-opacity=".26"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".08"/></linearGradient>' +
      '</defs>' +
      '<g>' +
        '<path d="M144 4 Q200 18 256 4 L246 181 Q200 194 154 181 Z" fill="url(#' + id + 'strap)" stroke="#b7a17c" stroke-opacity=".25" stroke-width="2"/>' +
        '<path d="M154 439 Q200 425 246 439 L256 616 Q200 603 144 616 Z" fill="url(#' + id + 'strap)" stroke="#b7a17c" stroke-opacity=".25" stroke-width="2"/>' +
        '<path d="M161 26 Q200 34 239 26 M160 52 Q200 60 240 52 M158 78 Q200 86 242 78 M156 104 Q200 112 244 104 M155 130 Q200 138 245 130 M154 156 Q200 164 246 156" stroke="#e5d6bc" stroke-opacity=".12" stroke-width="2" fill="none"/>' +
        '<path d="M155 468 Q200 456 245 468 M156 493 Q200 481 244 493 M158 518 Q200 506 242 518 M160 543 Q200 531 240 543 M162 568 Q200 556 238 568" stroke="#e5d6bc" stroke-opacity=".12" stroke-width="2" fill="none"/>' +
        '<path d="M157 171 L243 171 L270 202 L130 202 Z M130 418 L270 418 L243 451 L157 451 Z" fill="url(#' + id + 'metal)"/>' +
        caseShape + innerShape +
        '<circle cx="200" cy="310" r="112" fill="url(#' + id + 'dial)" stroke="#e4d9c6" stroke-opacity=".72" stroke-width="2"/>' +
        texture + bezel + markers + brand + subdials +
        '<g fill="' + accent + '" font-family="Cormorant Garamond,serif" font-size="16" text-anchor="middle"><text x="200" y="247">XII</text><text x="269" y="316">III</text><text x="200" y="386">VI</text><text x="131" y="316">IX</text></g>' +
        gmtHand + hands +
        '<circle cx="200" cy="310" r="114" fill="url(#' + id + 'glass)" opacity=".28"/>' +
        crown +
        '<path d="M94 246 Q200 164 306 246" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="4"/>' +
      '</g>' +
    '</svg>';
  }

  const productImage = product => imageUri(watchSvg(product));
  const hero = $('.hero');
  const heroWatch = $('[data-hero-watch]');
  const heroIndex = $('[data-hero-index]');
  const heroLabel = $('[data-hero-label]');
  const themeMeta = $('meta[name="theme-color"]');
  let heroSwapTimer = 0;

  function applyHeroProduct(product, index = product.id) {
    if (!hero || !product) return;
    hero.dataset.theme = product.theme;
    hero.style.setProperty('--hero-accent', product.accent);
    hero.style.setProperty('--hero-glow', product.glow);
    if (themeMeta) themeMeta.content = product.theme === 'blue' ? '#0a1118' : product.theme === 'jade' ? '#09110e' : product.theme === 'silver' ? '#101313' : '#090a0a';
    $$('[data-home-watch]').forEach(button => {
      const active = Number(button.dataset.homeWatch) === product.id;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    if (heroWatch) {
      heroWatch.classList.add('is-changing');
      window.clearTimeout(heroSwapTimer);
      heroSwapTimer = window.setTimeout(() => {
        heroWatch.src = productImage(product);
        heroWatch.alt = 'Ilustración conceptual de ' + product.name;
        heroWatch.onload = () => heroWatch.classList.remove('is-changing');
        if (heroWatch.complete) heroWatch.classList.remove('is-changing');
      }, reduceMotion ? 0 : 170);
    }
    if (heroIndex) heroIndex.textContent = String(product.id + 1).padStart(2,'0') + ' / 16';
    if (heroLabel) heroLabel.textContent = 'THE SIGNATURE EDIT';
  }

  $$('[data-home-watch]').forEach(button => {
    button.addEventListener('click', () => {
      const product = products[Number(button.dataset.homeWatch)];
      if (product) applyHeroProduct(product, product.id);
    });
  });
  applyHeroProduct(products[0]);

  // Render the complete catalogue from one structured source of truth.
  const grid = $('#product-grid');
  const resultCount = $('[data-result-count]');
  const searchInput = $('#catalog-search');
  const clearSearch = $('[data-clear-search]');
  let currentFilter = 'all';

  function renderCatalog() {
    if (!grid) return;
    const query = (searchInput?.value || '').trim().toLocaleLowerCase('es-MX');
    const shown = products.filter(product => {
      const matchesCategory = currentFilter === 'all' || product.category === currentFilter;
      const haystack = (product.name + ' ' + product.house + ' ' + product.kind + ' ' + categoryNames[product.category]).toLocaleLowerCase('es-MX');
      return matchesCategory && (!query || haystack.includes(query));
    });
    if (resultCount) resultCount.textContent = String(shown.length).padStart(2,'0') + ' PIEZAS';
    if (clearSearch) clearSearch.hidden = !query;
    if (!shown.length) {
      grid.innerHTML = '<div class="catalog-empty">No encontramos piezas con ese criterio. Prueba con otro nombre o categoría.</div>';
      return;
    }
    grid.innerHTML = shown.map((product, index) => {
      const safeName = escapeHtml(product.name);
      const safeHouse = escapeHtml(product.house);
      const favorite = favorites.has(String(product.id));
      return '<article class="product-card" data-product-card data-category="' + product.category + '">' +
        '<button class="product-visual" type="button" data-product-open="' + product.id + '" aria-label="Ver detalles de ' + safeName + '">' +
          '<span class="product-number">' + String(product.id+1).padStart(2,'0') + ' / 16</span>' +
          '<img src="' + productImage(product) + '" alt="Ilustración conceptual de ' + safeName + '" loading="lazy" decoding="async">' +
          '<span class="product-category">' + categoryNames[product.category] + '</span><span class="product-open" aria-hidden="true">' + icon('arrow-up-right') + '</span>' +
        '</button>' +
        '<button class="favorite-toggle' + (favorite ? ' is-favorite' : '') + '" type="button" data-favorite="' + product.id + '" aria-label="' + (favorite ? 'Quitar ' + safeName + ' de favoritos' : 'Añadir ' + safeName + ' a favoritos') + '" aria-pressed="' + String(favorite) + '">' + icon('heart') + '</button>' +
        '<div class="product-meta"><div class="product-meta-main"><p class="product-house">' + safeHouse + '</p><h3>' + safeName + '</h3><p class="product-price">PRECIO A CONSULTAR</p></div><span class="product-kind">' + product.kind + '</span></div>' +
        '<div class="product-actions"><button class="details-link" type="button" data-product-open="' + product.id + '" aria-label="Ver detalles de ' + safeName + '">VER DETALLES ' + icon('arrow-up-right') + '</button><button class="add-cart-button" type="button" data-add-to-cart="' + product.id + '" aria-label="Añadir ' + safeName + ' a la bolsa">AÑADIR A BOLSA ' + icon('plus') + '</button></div>' +
      '</article>';
    }).join('');
    updateCounters();
    bindCatalogActions();
    if (prefersHover && !reduceMotion) bindCardLight();
  }

  function bindCatalogActions() {
    $$('[data-product-open]', grid).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      openProduct(button.dataset.productOpen);
    }));
    $$('[data-favorite]', grid).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      toggleFavorite(button.dataset.favorite);
    }));
    $$('[data-add-to-cart]', grid).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      addToCart(button.dataset.addToCart);
    }));
  }

  $$('.filter').forEach(button => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter || 'all';
      $$('.filter').forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      renderCatalog();
    });
  });
  searchInput?.addEventListener('input', renderCatalog);
  clearSearch?.addEventListener('click', () => {
    if (!searchInput) return;
    searchInput.value = '';
    renderCatalog();
    searchInput.focus();
  });

  function bindCardLight() {
    $$('.product-visual').forEach(card => {
      if (card.dataset.lightBound === 'true') return;
      card.dataset.lightBound = 'true';
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--mx', x + '%');
        card.style.setProperty('--my', y + '%');
      }, {passive:true});
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--mx','50%');
        card.style.setProperty('--my','50%');
      });
    });
  }

  // Local persistence is limited to this browser; the bag prepares a quote and does not charge.
  const STORAGE = {cart:'the-art-of-time.cart.v2',favorites:'the-art-of-time.favorites.v2'};
  function readStorage(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  let cart = readStorage(STORAGE.cart, {});
  if (!cart || Array.isArray(cart) || typeof cart !== 'object') cart = {};
  Object.keys(cart).forEach(id => {
    if (!products.some(product => String(product.id) === id) || !Number.isFinite(Number(cart[id]))) delete cart[id];
    else cart[id] = clamp(Math.round(Number(cart[id])),1,99);
  });
  const saved = readStorage(STORAGE.favorites, []);
  let favorites = new Set((Array.isArray(saved) ? saved : []).map(String).filter(id => products.some(product => String(product.id) === id)));
  const itemCount = () => Object.values(cart).reduce((sum, quantity) => sum + Number(quantity || 0),0);
  const toast = $('#store-toast');
  let toastTimer = 0;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'),2400);
  }
  function persist() {
    try {
      localStorage.setItem(STORAGE.cart,JSON.stringify(cart));
      localStorage.setItem(STORAGE.favorites,JSON.stringify([...favorites]));
    } catch { showToast('No fue posible guardar tu selección en este navegador.'); }
  }
  function updateCounters() {
    $$('[data-cart-count]').forEach(node => node.textContent = String(itemCount()));
    $$('[data-favorite-count]').forEach(node => node.textContent = String(favorites.size));
    $$('[data-favorite]').forEach(button => {
      const id = String(button.dataset.favorite);
      const active = favorites.has(id);
      button.classList.toggle('is-favorite',active);
      button.setAttribute('aria-pressed',String(active));
      const product = products[Number(id)];
      if (product) button.setAttribute('aria-label',active ? 'Quitar ' + product.name + ' de favoritos' : 'Añadir ' + product.name + ' a favoritos');
    });
    const dialogFavorite = $('[data-dialog-favorite]');
    if (dialogFavorite && dialogFavorite.dataset.favorite !== undefined) {
      const dialogId = String(dialogFavorite.dataset.favorite);
      const active = favorites.has(dialogId);
      dialogFavorite.classList.toggle('is-favorite',active);
      dialogFavorite.setAttribute('aria-pressed',String(active));
      dialogFavorite.setAttribute('aria-label',active ? 'Quitar ' + (products[Number(dialogId)]?.name || 'pieza') + ' de favoritos' : 'Añadir ' + (products[Number(dialogId)]?.name || 'pieza') + ' a favoritos');
    }
  }

  function addToCart(id) {
    id = String(id);
    if (!products[Number(id)]) return;
    cart[id] = Math.min(99,(Number(cart[id]) || 0) + 1);
    persist(); updateCounters();
    showToast(products[Number(id)].name + ' añadida a tu bolsa.');
    if ($('#commerce-dialog')?.open) renderCommerce();
  }
  function toggleFavorite(id) {
    id = String(id);
    const product = products[Number(id)];
    if (!product) return;
    if (favorites.has(id)) {
      favorites.delete(id);
      showToast(product.name + ' eliminada de favoritos.');
    } else {
      favorites.add(id);
      showToast(product.name + ' añadida a favoritos.');
    }
    persist(); updateCounters();
    if ($('#commerce-dialog')?.open) renderCommerce();
  }

  // Product detail dialog
  const productDialog = $('#product-dialog');
  $('[data-dialog-add]')?.addEventListener('click',event => {
    event.stopPropagation();
    addToCart($('[data-dialog-add]').dataset.addToCart);
  });
  $('[data-dialog-favorite]')?.addEventListener('click',event => {
    event.stopPropagation();
    toggleFavorite($('[data-dialog-favorite]').dataset.favorite);
  });
  let productDialogOpener = null;
  let commerceDialogOpener = null;
  function openProduct(id) {
    const product = products[Number(id)];
    if (!product || !productDialog) return;
    $('[data-dialog-image]').src = productImage(product);
    $('[data-dialog-image]').alt = 'Ilustración conceptual de ' + product.name;
    $('#dialog-title').textContent = product.name;
    $('[data-dialog-category]').textContent = product.house + ' / ' + product.kind;
    $('[data-dialog-description]').textContent = product.description;
    $('[data-dialog-add]').dataset.addToCart = String(product.id);
    $('[data-dialog-favorite]').dataset.favorite = String(product.id);
    updateCounters();
    productDialogOpener = document.activeElement;
    document.body.classList.add('dialog-open');
    productDialog.showModal();
  }
  function closeDialogWithMotion(dialog) {
    if (!dialog?.open || dialog.dataset.closing === 'true') return;
    dialog.dataset.closing = 'true';
    if (reduceMotion) {
      dialog.close();
      delete dialog.dataset.closing;
      return;
    }
    dialog.classList.add('is-closing');
    window.setTimeout(() => {
      if (dialog.open) dialog.close();
      dialog.classList.remove('is-closing');
      delete dialog.dataset.closing;
    }, 220);
  }
  $$('[data-product-close]').forEach(button => button.addEventListener('click',() => closeDialogWithMotion(productDialog)));
  productDialog?.addEventListener('click',event => {if(event.target === productDialog)closeDialogWithMotion(productDialog);});
  productDialog?.addEventListener('cancel',event => {event.preventDefault();closeDialogWithMotion(productDialog);});
  productDialog?.addEventListener('close',() => {
    document.body.classList.remove('dialog-open');
    productDialogOpener?.focus?.({preventScroll:true});
    productDialogOpener = null;
  });

  // Favorites and bag dialog
  const commerceDialog = $('#commerce-dialog');
  const commerceItems = $('#commerce-items');
  const commerceFoot = $('#commerce-foot');
  const commerceTitle = $('#commerce-title');
  let commerceMode = 'cart';

  $$('[data-commerce-open]').forEach(button => button.addEventListener('click',event => {
    event.stopPropagation();
    commerceMode = button.dataset.commerceOpen === 'favorites' ? 'favorites' : 'cart';
    renderCommerce();
    if (!commerceDialog.open) {
      commerceDialogOpener = button;
      document.body.classList.add('dialog-open');
      commerceDialog.showModal();
    }
  }));
  $$('[data-commerce-tab]').forEach(button => button.addEventListener('click',event => {
    event.stopPropagation();
    commerceMode = button.dataset.commerceTab === 'favorites' ? 'favorites' : 'cart';
    renderCommerce();
  }));
  $('.commerce-close',commerceDialog)?.addEventListener('click',event => {
    event.stopPropagation();
    closeDialogWithMotion(commerceDialog);
  });

  function bindGeneratedCommerceActions() {
    $$('[data-quantity-step]',commerceItems).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      const id = String(button.dataset.itemId);
      const next = (Number(cart[id]) || 0) + Number(button.dataset.quantityStep);
      if (next < 1) delete cart[id]; else cart[id] = clamp(next,1,99);
      persist(); updateCounters(); renderCommerce();
    }));
    $$('[data-remove-item]',commerceItems).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      delete cart[String(button.dataset.removeItem)];
      persist(); updateCounters(); renderCommerce(); showToast('Pieza retirada de tu bolsa.');
    }));
    $$('[data-move-to-cart]',commerceItems).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      const id = String(button.dataset.moveToCart);
      favorites.delete(id); cart[id] = Math.min(99,(Number(cart[id]) || 0)+1);
      persist(); updateCounters(); renderCommerce(); showToast('Pieza añadida a tu bolsa.');
    }));
    $$('[data-remove-favorite]',commerceItems).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation();
      favorites.delete(String(button.dataset.removeFavorite));
      persist(); updateCounters(); renderCommerce(); showToast('Pieza retirada de favoritos.');
    }));
    $$('[data-copy-request]',commerceFoot).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation(); copyRequest();
    }));
    $$('[data-commerce-close]',commerceItems).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation(); commerceDialog.close();
    }));
    $$('[data-commerce-close]',commerceFoot).forEach(button => button.addEventListener('click',event => {
      event.stopPropagation(); closeDialogWithMotion(commerceDialog);
    }));
  }

  function renderCommerce() {
    if (!commerceDialog || !commerceItems || !commerceFoot) return;
    const isCart = commerceMode === 'cart';
    commerceTitle.textContent = isCart ? 'Tu bolsa.' : 'Tus favoritos.';
    $$('[data-commerce-tab]').forEach(tab => {
      const active = tab.dataset.commerceTab === commerceMode;
      tab.classList.toggle('is-active',active);
      tab.setAttribute('aria-selected',String(active));
    });
    const ids = isCart ? Object.keys(cart).filter(id => products[Number(id)] && cart[id] > 0) : [...favorites].filter(id => products[Number(id)]);
    if (!ids.length) {
      commerceItems.innerHTML = '<div class="commerce-empty"><div><strong>' + (isCart ? 'Tu bolsa está esperando.' : 'Todavía no guardas piezas.') + '</strong><p>' + (isCart ? 'Añade los relojes que te interesan y prepara una solicitud de información.' : 'Guarda las piezas que quieras revisar más adelante.') + '</p><a href="#collection" data-commerce-close>Explorar colección ' + icon('arrow-up-right') + '</a></div></div>';
      commerceFoot.innerHTML = '<p class="commerce-note">' + (isCart ? 'Tu bolsa organiza una solicitud de cotización; no se realiza ningún cobro.' : 'Tus favoritos quedan guardados en este navegador.') + '</p><button class="commerce-secondary" type="button" data-commerce-close>SEGUIR EXPLORANDO</button>';
      bindGeneratedCommerceActions();
      return;
    }
    commerceItems.innerHTML = ids.map(id => {
      const product = products[Number(id)];
      const quantity = Number(cart[id]) || 1;
      const controls = isCart
        ? '<div class="commerce-item-controls"><div class="quantity-control"><button type="button" data-quantity-step="-1" data-item-id="' + id + '" aria-label="Disminuir cantidad">' + icon('minus') + '</button><span>' + quantity + '</span><button type="button" data-quantity-step="1" data-item-id="' + id + '" aria-label="Aumentar cantidad">' + icon('plus') + '</button></div><button class="commerce-remove" type="button" data-remove-item="' + id + '">Quitar</button></div>'
        : '<div class="commerce-item-controls"><button class="commerce-move" type="button" data-move-to-cart="' + id + '">Añadir a bolsa ' + icon('arrow-up-right') + '</button><button class="commerce-remove" type="button" data-remove-favorite="' + id + '">Quitar</button></div>';
      return '<article class="commerce-item"><img src="' + productImage(product) + '" alt="Ilustración conceptual de ' + escapeHtml(product.name) + '"><div><h3>' + escapeHtml(product.name) + '</h3><p>' + escapeHtml(product.house) + '</p>' + controls + '</div><span class="commerce-item-price">PRECIO<br>A CONSULTAR</span></article>';
    }).join('');
    if (isCart) {
      commerceFoot.innerHTML = '<p class="commerce-note">Los precios, las características y la disponibilidad se confirman antes de cualquier operación. Esta bolsa no procesa pagos.</p><div class="commerce-summary"><span>' + itemCount() + ' PIEZA(S) SELECCIONADA(S)</span><span>PRECIO A CONFIRMAR</span></div><button class="commerce-primary" type="button" data-copy-request>COPIAR SOLICITUD</button><button class="commerce-secondary" type="button" data-commerce-close>SEGUIR EXPLORANDO</button>';
    } else {
      commerceFoot.innerHTML = '<p class="commerce-note">Tus favoritos quedan guardados localmente en este navegador.</p><button class="commerce-secondary" type="button" data-commerce-close>SEGUIR EXPLORANDO</button>';
    }
    bindGeneratedCommerceActions();
  }

  async function copyRequest() {
    const lines = Object.keys(cart).filter(id => products[Number(id)] && cart[id] > 0).map(id => '• ' + products[Number(id)].name + ' — Cantidad: ' + cart[id] + ' — Precio: por confirmar');
    if (!lines.length) return;
    const message = ['Hola, quiero solicitar información sobre estas piezas de THE ART OF TIME:','',...lines,'','Por favor, confirmen referencia, características, documentación, precio, disponibilidad y opciones de entrega.'].join('\n');
    try {
      await navigator.clipboard.writeText(message);
      showToast('Solicitud copiada. Ya puedes compartirla con tu asesor.');
    } catch {
      const field = document.createElement('textarea');
      field.value = message; field.setAttribute('readonly','');
      field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.appendChild(field); field.select();
      const copied = document.execCommand('copy'); field.remove();
      showToast(copied ? 'Solicitud copiada.' : 'No se pudo copiar. Inténtalo de nuevo.');
    }
  }

  document.addEventListener('click',event => {
    const target = event.target;
    const openCommerce = target.closest('[data-commerce-open]');
    if (openCommerce) {
      commerceMode = openCommerce.dataset.commerceOpen === 'favorites' ? 'favorites' : 'cart';
      renderCommerce();
      if (!commerceDialog.open) {
        commerceDialogOpener = openCommerce;
        document.body.classList.add('dialog-open');
        commerceDialog.showModal();
      }
      return;
    }
    const tab = target.closest('[data-commerce-tab]');
    if (tab) { commerceMode = tab.dataset.commerceTab === 'favorites' ? 'favorites' : 'cart'; renderCommerce(); return; }
    const productOpen = target.closest('[data-product-open]');
    if (productOpen) { openProduct(productOpen.dataset.productOpen); return; }
    const favorite = target.closest('[data-favorite]');
    if (favorite) { toggleFavorite(favorite.dataset.favorite); return; }
    const add = target.closest('[data-add-to-cart]');
    if (add) { addToCart(add.dataset.addToCart); return; }
    const step = target.closest('[data-quantity-step]');
    if (step) {
      const id = String(step.dataset.itemId);
      const next = (Number(cart[id]) || 0) + Number(step.dataset.quantityStep);
      if (next < 1) delete cart[id]; else cart[id] = clamp(next,1,99);
      persist(); updateCounters(); renderCommerce(); return;
    }
    const remove = target.closest('[data-remove-item]');
    if (remove) { delete cart[String(remove.dataset.removeItem)]; persist(); updateCounters(); renderCommerce(); showToast('Pieza retirada de tu bolsa.'); return; }
    const move = target.closest('[data-move-to-cart]');
    if (move) {
      const id = String(move.dataset.moveToCart);
      favorites.delete(id); cart[id] = Math.min(99,(Number(cart[id]) || 0)+1);
      persist(); updateCounters(); renderCommerce(); showToast('Pieza añadida a tu bolsa.'); return;
    }
    const removeFavorite = target.closest('[data-remove-favorite]');
    if (removeFavorite) { favorites.delete(String(removeFavorite.dataset.removeFavorite)); persist(); updateCounters(); renderCommerce(); return; }
    if (target.closest('[data-copy-request]')) { copyRequest(); return; }
    if (target.closest('[data-commerce-close]')) {
      const closeTarget = target.closest('[data-commerce-close]');
      if (closeTarget?.tagName === 'A') commerceDialog?.close();
      else closeDialogWithMotion(commerceDialog);
    }
  });
  commerceDialog?.addEventListener('click',event => {if(event.target === commerceDialog)closeDialogWithMotion(commerceDialog);});
  commerceDialog?.addEventListener('cancel',event => {event.preventDefault();closeDialogWithMotion(commerceDialog);});
  commerceDialog?.addEventListener('close',() => {
    document.body.classList.remove('dialog-open');
    commerceDialogOpener?.focus?.({preventScroll:true});
    commerceDialogOpener = null;
  });

  // Navigation with focus return and a contained tab sequence on small screens.
  const menuButton = $('.menu-toggle');
  const nav = $('.nav');
  let previousFocus = null;
  function setMenu(open) {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded',String(open));
    menuButton.setAttribute('aria-label',open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('open',open);
    document.body.classList.toggle('menu-open',open);
    if (open) { previousFocus = document.activeElement; nav.querySelector('a')?.focus({preventScroll:true}); }
    else previousFocus?.focus?.({preventScroll:true});
  }
  menuButton?.addEventListener('click',() => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click',() => setMenu(false)));
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') setMenu(false);
    if (event.key === 'Tab' && menuButton?.getAttribute('aria-expanded') === 'true' && nav) {
      const links = [...nav.querySelectorAll('a[href]')];
      if (!links.length) return;
      if (event.shiftKey && document.activeElement === links[0]) { event.preventDefault(); links[links.length-1].focus(); }
      else if (!event.shiftKey && document.activeElement === links[links.length-1]) { event.preventDefault(); links[0].focus(); }
    }
  });
  window.addEventListener('resize',() => { if (innerWidth > 1050 && menuButton?.getAttribute('aria-expanded') === 'true') setMenu(false); },{passive:true});

  // The four stages are pinned by CSS for the entire 420svh section.
  const journey = $('.journey');
  const journeySteps = $$('[data-journey-step]');
  const journeyImage = $('[data-journey-watch]');
  const journeyProgress = $('[data-journey-progress]');
  const journeyCount = $('[data-journey-count]');
  const journeyVisualIndex = $('[data-journey-visual-index]');
  const journeyComplete = $('[data-journey-complete]');
  const journeyImageProducts = [0,5,9,14];
  let journeyFrame = 0;
  let currentJourneyStage = -1;

  function updateJourney() {
    journeyFrame = 0;
    if (!journey || reduceMotion) return;
    const rect = journey.getBoundingClientRect();
    const stickyPanel = journey.querySelector('.journey-sticky');
    const pinnedHeight = stickyPanel?.getBoundingClientRect().height || window.innerHeight;
    const distance = Math.max(1,journey.offsetHeight - pinnedHeight);
    const progress = clamp((-rect.top) / distance,0,1);
    const stage = Math.min(3,Math.floor(progress * 4));
    if (journeyProgress) journeyProgress.style.transform = 'scaleY(' + progress + ')';
    if (stage !== currentJourneyStage) {
      currentJourneyStage = stage;
      const activeProduct = products[journeyImageProducts[stage]];
      if (journeyImage && activeProduct) {
        journeyImage.style.opacity = '0';
        window.setTimeout(() => {
          if (currentJourneyStage !== stage) return;
          journeyImage.src = productImage(activeProduct);
          journeyImage.alt = 'Ilustración conceptual de ' + activeProduct.name;
          journeyImage.style.opacity = '1';
        },reduceMotion ? 0 : 160);
      }
      journeySteps.forEach((step,index) => {
        const active = index === stage;
        step.classList.toggle('is-active',active);
        if (active) step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current');
      });
      if (journeyCount) journeyCount.textContent = String(stage+1).padStart(2,'0') + ' / 04';
      if (journeyVisualIndex) journeyVisualIndex.textContent = ['CURADURÍA','INFORMACIÓN','CONFIRMACIÓN','ENTREGA'][stage];
    }
    const complete = progress >= .985;
    journeyComplete?.classList.toggle('is-visible',complete);
    journeyComplete?.setAttribute('aria-hidden',String(!complete));
  }
  function scheduleJourney() {
    if (!journeyFrame) journeyFrame = requestAnimationFrame(updateJourney);
  }
  if (journey && !reduceMotion) {
    window.addEventListener('scroll',scheduleJourney,{passive:true});
    window.addEventListener('resize',scheduleJourney,{passive:true});
    updateJourney();
  } else {
    const initialJourneyProduct = products[journeyImageProducts[0]];
    if (journeyImage && initialJourneyProduct) {
      journeyImage.src = productImage(initialJourneyProduct);
      journeyImage.alt = 'Ilustración conceptual de ' + initialJourneyProduct.name;
    }
    journeySteps.forEach(step => step.classList.add('is-active'));
  }

  // Films load only when visible, remain muted and can be paused manually.
  const videos = $$('[data-cinematic-video]');
  function syncFilmButton(video) {
    const button = video.closest('.film-frame')?.querySelector('[data-film-toggle]');
    if (!button) return;
    const playing = !video.paused && !video.ended;
    button.innerHTML = (playing ? icon('pause') : icon('play')) + '<span class="film-toggle-label">' + (playing ? 'PAUSAR' : 'REPRODUCIR') + '</span>';
    button.setAttribute('aria-label',playing ? 'Pausar película' : 'Reproducir película');
  }
  videos.forEach(video => {
    const button = video.closest('.film-frame')?.querySelector('[data-film-toggle]');
    video.addEventListener('play',() => syncFilmButton(video));
    video.addEventListener('pause',() => syncFilmButton(video));
    button?.addEventListener('click',() => {
      if (video.paused) {
        video.dataset.userPaused = 'false';
        video.play().then(() => syncFilmButton(video)).catch(() => showToast('El vídeo no está disponible en este momento.'));
      } else {
        video.dataset.userPaused = 'true';
        video.pause();
      }
      syncFilmButton(video);
    });
  });
  if ('IntersectionObserver' in window && videos.length) {
    const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      const video = entry.target;
      if (entry.isIntersecting) {
        if (!reduceMotion && !saveData && video.dataset.userPaused !== 'true') video.play().then(() => syncFilmButton(video)).catch(() => syncFilmButton(video));
      } else if (!video.paused) {
        video.pause();
      }
    }),{threshold:.25});
    videos.forEach(video => videoObserver.observe(video));
  }
  document.addEventListener('visibilitychange',() => { if (document.hidden) videos.forEach(video => video.pause()); });

  // Global scroll effects are batched to one frame.
  const header = $('#site-header');
  const progressBar = $('.scroll-progress');
  let scrollFrame = 0;
  function updateScroll() {
    scrollFrame = 0;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + progress.toFixed(4) + ')';
    header?.classList.toggle('scrolled',window.scrollY > 40);
  }
  window.addEventListener('scroll',() => {if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll);},{passive:true});
  updateScroll();

  $('[data-current-year]').textContent = String(new Date().getFullYear());
  renderCatalog();
  updateCounters();

  // One-time editorial reveals; content remains visible when motion is reduced or JS is unavailable.
  const revealSelectors = ['.collection-heading', '.catalog-toolbar', '.catalog-status', '.product-card', '.journey-heading', '.journey-visual', '.journey-steps', '.films-heading', '.film-card', '.philosophy-content h2', '.philosophy-bottom', '.private h2', '.private-copy', '.private-actions'];
  const revealTargets = revealSelectors.flatMap(selector => $$(selector));
  if ('IntersectionObserver' in window && !reduceMotion && revealTargets.length) {
    const revealed = new WeakSet();
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting || revealed.has(entry.target)) return;
      revealed.add(entry.target);
      entry.target.classList.add('is-revealed');
      revealObserver.unobserve(entry.target);
    }), {threshold:.12,rootMargin:'0px 0px -35px 0px'});
    revealTargets.forEach((element,index) => {
      element.setAttribute('data-reveal','');
      if (element.classList.contains('product-card')) element.style.setProperty('--reveal-order',String(index % 4));
      revealObserver.observe(element);
    });
    document.documentElement.classList.add('has-reveal');
  } else revealTargets.forEach(element => element.classList.add('is-revealed'));

  // Highlight the section currently occupying the reading frame.
  const navLinks = $$('.nav a[href^="#"]');
  const navTargets = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && navTargets.length) {
    const navObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        const active = link.getAttribute('href') === '#' + entry.target.id;
        if (active) link.setAttribute('aria-current','location');
        else link.removeAttribute('aria-current');
      });
    }), {rootMargin:'-25% 0px -60% 0px',threshold:0});
    navTargets.forEach(section => navObserver.observe(section));
  }
})();