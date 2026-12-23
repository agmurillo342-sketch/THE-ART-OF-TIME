(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const ambient = document.querySelector('.ambient-cursor');
  let scrollFrame = 0;

  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    nav?.classList.toggle('open', open);
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -45px 0px'});
    revealItems.forEach((item, index) => {
      if (item.closest('.hero-copy')) window.setTimeout(() => item.classList.add('visible'), 650 + index * 150);
      else observer.observe(item);
    });
  } else revealItems.forEach(item => item.classList.add('visible'));

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    if (progress) progress.style.width = (ratio * 100).toFixed(2) + '%';
    header?.classList.toggle('scrolled', window.scrollY > 35);
    scrollFrame = 0;
  };
  window.addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, {passive:true});
  updateScroll();

  if (finePointer && !reduceMotion && ambient) {
    let lightFrame = 0;
    window.addEventListener('pointermove', event => {
      cancelAnimationFrame(lightFrame);
      lightFrame = requestAnimationFrame(() => {
        ambient.style.transform = `translate3d(${event.clientX - 220}px,${event.clientY - 220}px,0)`;
        ambient.classList.add('active');
      });
    }, {passive:true});
    document.documentElement.addEventListener('pointerleave', () => ambient.classList.remove('active'));
  }

  document.querySelectorAll('.tilt').forEach(card => {
    let frame = 0;
    const reset = () => {
      card.style.setProperty('--rx','0deg');
      card.style.setProperty('--ry','0deg');
      card.style.setProperty('--mx','50%');
      card.style.setProperty('--my','50%');
    };
    card.addEventListener('pointermove', event => {
      if (reduceMotion || event.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      const x = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
      const y = Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--rx',((.5-y)*7).toFixed(2)+'deg');
        card.style.setProperty('--ry',((x-.5)*8).toFixed(2)+'deg');
        card.style.setProperty('--mx',(x*100).toFixed(1)+'%');
        card.style.setProperty('--my',(y*100).toFixed(1)+'%');
      });
    }, {passive:true});
    card.addEventListener('pointerleave',reset);
    card.addEventListener('blur',reset);
  });

  const hero = document.querySelector('.hero');
  const heroImage = document.querySelector('.hero-image');
  const heroWatch = document.querySelector('.hero-watch');
  if (finePointer && !reduceMotion) {
    let heroFrame = 0;
    hero?.addEventListener('pointermove', event => {
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX-rect.left)/rect.width-.5;
      const y = (event.clientY-rect.top)/rect.height-.5;
      cancelAnimationFrame(heroFrame);
      heroFrame = requestAnimationFrame(() => {
        if (heroImage) heroImage.style.transform = `scale(1.05) translate3d(${-x*13}px,${-y*10}px,0)`;
        if (heroWatch) heroWatch.style.translate = `${x*13}px ${y*10}px`;
      });
    }, {passive:true});
    hero?.addEventListener('pointerleave', () => {
      if (heroImage) heroImage.style.transform = '';
      if (heroWatch) heroWatch.style.translate = '';
    });
  }

  const filters = document.querySelectorAll('.filter');
  const products = document.querySelectorAll('.product-card');
  filters.forEach(button => button.addEventListener('click', () => {
    filters.forEach(item => {
      const selected = item === button;
      item.classList.toggle('active',selected);
      item.setAttribute('aria-pressed',String(selected));
    });
    const filter = button.dataset.filter;
    products.forEach(product => {
      const visible = filter === 'all' || product.dataset.category === filter;
      product.classList.toggle('is-hidden',!visible);
    });
  }));

  const productData = [
    {name:'The No. 01',image:'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=85',alt:'Reloj clásico de acero'},
    {name:'The No. 02',image:'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=85',alt:'Reloj contemporáneo'},
    {name:'The No. 03',image:'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1000&q=85',alt:'Reloj de esfera oscura'},
    {name:'The No. 04',image:'https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?auto=format&fit=crop&w=1000&q=85',alt:'Reloj deportivo elegante'}
  ];
  const dialog = document.querySelector('.product-dialog');
  const dialogTitle = document.querySelector('#dialog-title');
  const dialogImage = document.querySelector('#dialog-image');
  const dialogContact = document.querySelector('#dialog-contact');
  document.querySelectorAll('[data-product]').forEach(button => button.addEventListener('click', () => {
    const item = productData[Number(button.dataset.product)];
    if(!item || !dialog) return;
    dialogTitle.textContent = item.name;
    dialogImage.src = item.image;
    dialogImage.alt = item.alt;
    dialogContact.href = `mailto:concierge@theartof.time?subject=${encodeURIComponent('Consulta sobre '+item.name)}`;
    dialog.showModal();
  }));
  document.querySelector('.dialog-close')?.addEventListener('click',()=>dialog?.close());
  dialog?.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&dialog?.open)dialog.close();});
})();