/* THE ART OF TIME — store interactions and watch journey */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const productCards = [...document.querySelectorAll('.product-card')];
  const products = new Map(productCards.map(card => {
    const trigger = card.querySelector('[data-product]');
    const image = card.querySelector('.product-visual img');
    const id = String(trigger?.dataset.product ?? '');
    return [id, {
      id,
      name: card.dataset.name || card.querySelector('h3')?.textContent?.trim() || `The No. ${id}`,
      category: card.dataset.category || '',
      image: image?.currentSrc || image?.src || '',
      alt: image?.alt || 'Reloj de la colección THE ART OF TIME'
    }];
  }).filter(([id]) => id !== ''));

  const STORAGE = {
    cart: 'the-art-of-time.cart.v1',
    favorites: 'the-art-of-time.favorites.v1'
  };

  function readStorage(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  let cart = readStorage(STORAGE.cart, {});
  if (!cart || Array.isArray(cart) || typeof cart !== 'object') cart = {};
  Object.keys(cart).forEach(id => {
    if (!products.has(id) || !Number.isFinite(Number(cart[id]))) delete cart[id];
    else cart[id] = Math.max(1, Math.min(99, Math.round(Number(cart[id]))));
  });

  let favorites = new Set(
    (Array.isArray(readStorage(STORAGE.favorites, [])) ? readStorage(STORAGE.favorites, []) : [])
      .map(String).filter(id => products.has(id))
  );

  const commerceDialog = document.querySelector('#commerce-dialog');
  const commerceTitle = document.querySelector('#commerce-title');
  const commerceItems = document.querySelector('#commerce-items');
  const commerceFoot = document.querySelector('#commerce-dialog-foot');
  const toast = document.querySelector('#store-toast');
  const productDialog = document.querySelector('.product-dialog');
  const dialogAddButton = document.querySelector('#dialog-add-cart');
  const dialogFavoriteButton = document.querySelector('#dialog-favorite');
  let commerceMode = 'cart';
  let toastTimer = 0;

  function persist() {
    try {
      localStorage.setItem(STORAGE.cart, JSON.stringify(cart));
      localStorage.setItem(STORAGE.favorites, JSON.stringify([...favorites]));
    } catch {
      showToast('No fue posible guardar la selección en este navegador.');
    }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
  }

  function itemCount() {
    return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
  }

  function updateCounters() {
    document.querySelectorAll('[data-cart-count]').forEach(node => {
      node.textContent = String(itemCount());
    });
    document.querySelectorAll('[data-favorite-count]').forEach(node => {
      node.textContent = String(favorites.size);
    });
    document.querySelectorAll('[data-favorite]').forEach(button => {
      const active = favorites.has(String(button.dataset.favorite));
      button.classList.toggle('is-favorite', active);
      button.setAttribute('aria-pressed', String(active));
      const name = products.get(String(button.dataset.favorite))?.name || 'esta pieza';
      button.setAttribute('aria-label', active ? `Quitar ${name} de favoritos` : `Añadir ${name} a favoritos`);
    });
    if (dialogFavoriteButton?.dataset.favorite !== undefined) {
      const active = favorites.has(String(dialogFavoriteButton.dataset.favorite));
      dialogFavoriteButton.classList.toggle('is-favorite', active);
      dialogFavoriteButton.setAttribute('aria-pressed', String(active));
    }
  }

  function animateAction(nodes, id, dataKey, className) {
    nodes.forEach(node => {
      if (String(node.dataset[dataKey]) !== String(id)) return;
      node.classList.remove(className); void node.offsetWidth; node.classList.add(className);
      window.setTimeout(() => node.classList.remove(className), 650);
    });
  }
  function bumpCommerce(mode) {
    const button = document.querySelector(mode === 'cart' ? '[data-commerce-open="cart"]' : '[data-commerce-open="favorites"]');
    if (!button) return;
    button.classList.remove('is-bumped'); void button.offsetWidth; button.classList.add('is-bumped');
    window.setTimeout(() => button.classList.remove('is-bumped'), 650);
  }
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }

  function addToCart(id) {
    id = String(id);
    if (!products.has(id)) return;
    cart[id] = Math.min(99, (Number(cart[id]) || 0) + 1);
    persist();
    updateCounters();
    if (commerceDialog?.open) renderCommerce();
    animateAction(document.querySelectorAll('[data-add-to-cart]'), id, 'addToCart', 'is-added');
    bumpCommerce('cart');
    showToast(`${products.get(id).name} añadida a la bolsa.`);
  }

  function toggleFavorite(id) {
    id = String(id);
    if (!products.has(id)) return;
    const name = products.get(id).name;
    if (favorites.has(id)) {
      favorites.delete(id);
      showToast(`${name} eliminada de favoritos.`);
    } else {
      favorites.add(id);
      animateAction(document.querySelectorAll('[data-favorite]'), id, 'favorite', 'is-favorite');
      bumpCommerce('favorites');
      showToast(`${name} añadida a favoritos.`);
    }
    persist();
    updateCounters();
    if (commerceDialog?.open) renderCommerce();
  }

  function openCommerce(mode = 'cart') {
    commerceMode = mode === 'favorites' ? 'favorites' : 'cart';
    renderCommerce();
    if (!commerceDialog) {
      showToast('El panel de compra no está disponible en este momento.');
      return;
    }
    if (!commerceDialog.open) commerceDialog.showModal();
  }

  function renderCommerce() {
    if (!commerceDialog || !commerceItems || !commerceFoot) return;
    const isCart = commerceMode === 'cart';
    commerceTitle.textContent = isCart ? 'Tu bolsa' : 'Tus favoritos';
    document.querySelectorAll('[data-commerce-tab]').forEach(tab => {
      const active = tab.dataset.commerceTab === commerceMode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const ids = isCart
      ? Object.keys(cart).filter(id => products.has(id) && cart[id] > 0)
      : [...favorites].filter(id => products.has(id));

    if (!ids.length) {
      commerceItems.innerHTML = `
        <div class="commerce-empty">
          <div><strong>${isCart ? 'Tu bolsa está esperando.' : 'Todavía no guardas piezas.'}</strong>
          <p>${isCart ? 'Añade los relojes que deseas cotizar y aquí podrás revisar tu selección.' : 'Guarda las piezas que te interesen para compararlas después.'}</p>
          <p style="margin-top:15px"><a href="#collection" data-commerce-close>Explorar colección ↗</a></p></div>
        </div>`;
      commerceFoot.innerHTML = isCart
        ? '<p class="commerce-note">Los precios y la disponibilidad se confirman antes de cerrar cualquier compra.</p><button class="commerce-secondary" type="button" data-commerce-close>Seguir explorando</button>'
        : '<p class="commerce-note">Tus favoritos se guardan en este navegador para que puedas volver a ellos.</p><button class="commerce-secondary" type="button" data-commerce-close>Seguir explorando</button>';
      return;
    }

    commerceItems.innerHTML = ids.map(id => {
      const item = products.get(id);
      const quantity = Number(cart[id]) || 1;
      const image = escapeHtml(item.image);
      const name = escapeHtml(item.name);
      const alt = escapeHtml(item.alt);
      const controls = isCart
        ? `<div class="quantity-control" aria-label="Cantidad de ${name}">
            <button type="button" data-quantity-step="-1" data-item-id="${id}" aria-label="Disminuir cantidad">−</button>
            <span>${quantity}</span>
            <button type="button" data-quantity-step="1" data-item-id="${id}" aria-label="Aumentar cantidad">＋</button>
          </div><button type="button" class="commerce-remove" data-remove-item="${id}">Quitar</button>`
        : `<button type="button" class="commerce-move" data-move-to-cart="${id}">Añadir a bolsa</button>
           <button type="button" class="commerce-remove" data-remove-favorite="${id}">Quitar</button>`;
      return `<article class="commerce-item">
        <img src="${image}" alt="${alt}" loading="lazy" decoding="async">
        <div class="commerce-item-copy">
          <h3>${name}</h3><p>PRECIO Y DISPONIBILIDAD POR CONFIRMAR</p>
          <div class="commerce-item-actions">${controls}</div>
        </div>
        <span class="commerce-item-price">PRECIO<br>A CONSULTAR</span>
      </article>`;
    }).join('');

    if (isCart) {
      commerceFoot.innerHTML = `
        <p class="commerce-note">Esta bolsa funciona como solicitud de cotización. No se realiza ningún cobro en línea y la disponibilidad se confirma contigo.</p>
        <div class="commerce-foot-row"><span>${itemCount()} PIEZA(S) SELECCIONADA(S)</span><strong>Precio a confirmar</strong></div>
        <button class="commerce-primary" type="button" data-copy-request>Copiar solicitud de cotización</button>
        <button class="commerce-secondary" type="button" data-commerce-close>Seguir explorando</button>`;
    } else {
      commerceFoot.innerHTML = `
        <p class="commerce-note">Tu lista de favoritos queda guardada en este dispositivo. Puedes pasar cualquier pieza a tu bolsa cuando quieras cotizarla.</p>
        <div class="commerce-foot-row"><span>PIEZAS GUARDADAS</span><strong>${favorites.size}</strong></div>
        <button class="commerce-secondary" type="button" data-commerce-close>Seguir explorando</button>`;
    }
  }

  async function copyRequest() {
    const lines = Object.keys(cart)
      .filter(id => products.has(id) && cart[id] > 0)
      .map(id => '• ' + products.get(id).name + ' — Cantidad: ' + cart[id] + ' — Precio: por confirmar');
    if (!lines.length) return;
    const request = [
      'Hola, quiero solicitar información y cotización de estas piezas de THE ART OF TIME:',
      '',
      ...lines,
      '',
      'Por favor, confirmen precio, disponibilidad, características y opciones de entrega.'
    ].join('\n');
    try {
      await navigator.clipboard.writeText(request);
      showToast('Solicitud copiada. Puedes pegarla en tu canal de atención.');
    } catch {
      const field=document.createElement('textarea');
      field.value=request;field.setAttribute('readonly','');
      field.style.position='fixed';field.style.opacity='0';
      document.body.appendChild(field);field.select();
      const copied=document.execCommand('copy');field.remove();
      showToast(copied?'Solicitud copiada. Puedes pegarla en tu canal de atención.':'No se pudo copiar la solicitud. Inténtalo de nuevo.');
    }
  }

  document.addEventListener('click', event => {
    const openButton = event.target.closest('[data-commerce-open]');
    if (openButton) {
      openCommerce(openButton.dataset.commerceOpen);
      return;
    }

    const tabButton = event.target.closest('[data-commerce-tab]');
    if (tabButton) {
      commerceMode = tabButton.dataset.commerceTab === 'favorites' ? 'favorites' : 'cart';
      renderCommerce();
      return;
    }

    const addButton = event.target.closest('[data-add-to-cart]');
    if (addButton) {
      addToCart(addButton.dataset.addToCart);
      return;
    }

    const favoriteButton = event.target.closest('[data-favorite]');
    if (favoriteButton) {
      toggleFavorite(favoriteButton.dataset.favorite);
      return;
    }

    const quantityButton = event.target.closest('[data-quantity-step]');
    if (quantityButton) {
      const id = String(quantityButton.dataset.itemId);
      const next = (Number(cart[id]) || 0) + Number(quantityButton.dataset.quantityStep);
      if (next <= 0) delete cart[id];
      else cart[id] = Math.min(99, next);
      persist();
      updateCounters();
      renderCommerce();
      return;
    }

    const removeItem = event.target.closest('[data-remove-item]');
    if (removeItem) {
      delete cart[String(removeItem.dataset.removeItem)];
      persist(); updateCounters(); renderCommerce();
      showToast('Pieza retirada de tu bolsa.');
      return;
    }

    const moveButton = event.target.closest('[data-move-to-cart]');
    if (moveButton) {
      const id = String(moveButton.dataset.moveToCart);
      favorites.delete(id);
      cart[id] = Math.min(99, (Number(cart[id]) || 0) + 1);
      persist(); updateCounters(); renderCommerce();
      showToast('Pieza añadida a tu bolsa.');
      return;
    }

    const removeFavorite = event.target.closest('[data-remove-favorite]');
    if (removeFavorite) {
      favorites.delete(String(removeFavorite.dataset.removeFavorite));
      persist(); updateCounters(); renderCommerce();
      showToast('Pieza retirada de favoritos.');
      return;
    }

    if (event.target.closest('[data-copy-request]')) {
      copyRequest();
      return;
    }

    if (event.target.closest('[data-commerce-close]')) {
      commerceDialog?.close();
    }
  });

  document.querySelectorAll('[data-product]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const id = String(trigger.dataset.product);
      if (dialogAddButton) dialogAddButton.dataset.addToCart = id;
      if (dialogFavoriteButton) dialogFavoriteButton.dataset.favorite = id;
      updateCounters();
    });
  });

  document.querySelectorAll('[data-commerce-close]').forEach(button => {
    button.addEventListener('click', () => commerceDialog?.close());
  });

  commerceDialog?.addEventListener('click', event => {
    if (event.target === commerceDialog) commerceDialog.close();
  });
  commerceDialog?.addEventListener('close', () => {
    document.querySelectorAll('[data-commerce-open]').forEach(button => button.blur());
  });

  updateCounters();

  // Scroll-driven four-step story; vertical on phones, pinned and horizontal on wider screens.
  const journey = document.querySelector('.watch-journey');
  const journeyFill = document.querySelector('.journey-track-fill');
  const journeySteps = [...document.querySelectorAll('[data-journey-step]')];
  const journeyCount = document.querySelector('[data-journey-count]');
  const journeyGateway = document.querySelector('.journey-to-catalog');
  const journeyPin = document.querySelector('.journey-pin');
  const catalogTransition = document.querySelector('.catalog-transition');
  let journeyFrame = 0;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function updateJourney() {
    journeyFrame = 0;
    if (!journey) return;
    const rect = journey.getBoundingClientRect();
    const mobile = window.matchMedia('(max-width: 650px)').matches;
    let progress = 0;

    // Keep the entire four-stage experience pinned on every viewport.
    // Progress advances only while the user scrolls through the dedicated journey section.
    const visiblePinHeight = journeyPin?.getBoundingClientRect().height || window.innerHeight;
    const distance = Math.max(1, rect.height - visiblePinHeight);
    progress = clamp((-rect.top) / distance, 0, 1);

    journey.style.setProperty('--journey-progress', progress.toFixed(4));
    if (journeyFill) journeyFill.style.transform = mobile
      ? `scaleY(${progress})`
      : `scaleX(${progress})`;

    const activeIndex = Math.min(journeySteps.length - 1, Math.floor(progress * journeySteps.length));
    journeySteps.forEach((step, index) => { const active=index===activeIndex; step.classList.toggle('is-active',active); if(active) step.setAttribute('aria-current','step'); else step.removeAttribute('aria-current'); });
    if (journeyCount && journeySteps.length) {
      journeyCount.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(journeySteps.length).padStart(2, '0')}`;
    }
    journeyGateway?.classList.toggle('is-visible', progress >= .86);
  }

  function scheduleJourneyUpdate() {
    if (!journeyFrame) journeyFrame = requestAnimationFrame(updateJourney);
  }

  if (journey) {
    window.addEventListener('scroll', scheduleJourneyUpdate, { passive: true });
    window.addEventListener('resize', scheduleJourneyUpdate, { passive: true });
    updateJourney();
  }

  if (catalogTransition && !reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          catalogTransition.classList.add('is-visible');
          observer.unobserve(catalogTransition);
        }
      });
    }, { threshold: .18 });
    observer.observe(catalogTransition);
  } else {
    catalogTransition?.classList.add('is-visible');
  }
})();
