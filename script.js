(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  // Reveal sections when they enter the viewport.
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  // Cursor-tracked specular highlight and perspective tilt.
  const tiltCards = document.querySelectorAll('.tilt');
  tiltCards.forEach(card => {
    let frame = 0;
    const reset = () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    };
    card.addEventListener('pointermove', event => {
      if (reduceMotion || event.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--rx', ((.5 - y) * 5).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((x - .5) * 6).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
    });
    card.addEventListener('pointerleave', reset);
    card.addEventListener('blur', reset);
  });

  // Subtle, bounded hero parallax with no continuous animation loop.
  const hero = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');
  hero?.addEventListener('pointermove', event => {
    if (reduceMotion || event.pointerType !== 'mouse' || !heroImage) return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    heroImage.style.transform = `scale(1.04) translate3d(${x * -9}px,${y * -7}px,0)`;
  });
  hero?.addEventListener('pointerleave', () => {
    if (heroImage) heroImage.style.transform = '';
  });

  // Collection filters.
  const filters = document.querySelectorAll('.filter');
  const products = document.querySelectorAll('.product-card');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => item.classList.toggle('active', item === button));
    const filter = button.dataset.filter;
    products.forEach(product => {
      product.classList.toggle('is-hidden', filter !== 'all' && product.dataset.category !== filter);
    });
  }));

  // Product detail dialog: reference catalog only, without fabricated stock or prices.
  const productData = [
    {name:'The No. 01',series:'THE SIGNATURE SERIES',image:'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=85',alt:'Reloj clásico de acero'},
    {name:'The No. 02',series:'THE MODERN SERIES',image:'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=85',alt:'Reloj contemporáneo'},
    {name:'The No. 03',series:'THE HERITAGE SERIES',image:'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1000&q=85',alt:'Reloj de esfera oscura'},
    {name:'The No. 04',series:'THE AVANT-GARDE SERIES',image:'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=1000&q=85',alt:'Reloj deportivo elegante'}
  ];
  const dialog = document.querySelector('.product-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogImage = document.querySelector('#dialog-image');
  const dialogContact = document.querySelector('#dialog-contact');
  const closeButton = document.querySelector('.dialog-close');

  document.querySelectorAll('[data-product]').forEach(button => {
    button.addEventListener('click', () => {
      const item = productData[Number(button.dataset.product)];
      if (!item || !dialog) return;
      dialogTitle.textContent = item.name;
      dialogImage.src = item.image;
      dialogImage.alt = item.alt;
      dialogContact.href = `mailto:concierge@theartof.time?subject=${encodeURIComponent('Consulta sobre ' + item.name)}`;
      dialog.showModal();
    });
  });
  closeButton?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && dialog?.open) dialog.close();
  });
})();