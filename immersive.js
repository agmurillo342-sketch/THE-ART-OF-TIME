/* THE ART OF TIME — immersive interaction layer */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const body = document.body;

  // Glass surfaces are semantic groups; their finish is provided by immersive.css.
  document.querySelectorAll('.product-card,.manifesto-note,.statement-side,.private-cta,.nav,.header-index')
    .forEach(node => node.classList.add('glass-sheen'));

  // Pointer light: desktop only, with no layout work on every pointer event.
  if (finePointer && !reduced) {
    const cursor = document.createElement('div');
    cursor.className = 'cinematic-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    body.appendChild(cursor);

    let pointerFrame = 0;
    let pointerX = -500;
    let pointerY = -500;
    window.addEventListener('pointermove', event => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        cursor.style.transform = `translate3d(${pointerX - 135}px,${pointerY - 135}px,0)`;
        cursor.classList.add('is-active');
        root.style.setProperty('--pointer-x', `${(pointerX / Math.max(1, innerWidth)) * 100}%`);
        root.style.setProperty('--pointer-y', `${(pointerY / Math.max(1, innerHeight)) * 100}%`);
        pointerFrame = 0;
      });
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('is-active'));

    // Specular reflection follows the pointer across the product glass.
    document.querySelectorAll('.product-visual').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty('--spot-x', `${x.toFixed(1)}%`);
        card.style.setProperty('--spot-y', `${y.toFixed(1)}%`);
        card.classList.add('is-lit');
      }, { passive: true });
      card.addEventListener('pointerleave', () => card.classList.remove('is-lit'));
    });
  }

  // Progressive reveal with a stagger on the product cards.
  const revealTargets = document.querySelectorAll(
    '.product-card,.manifesto-note,.statement-side,.editorial-image,.private-cta'
  );
  if (!reduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('cinema-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.13, rootMargin: '0px 0px -36px 0px' });

    revealTargets.forEach(node => {
      node.classList.add('immersive-enter');
      observer.observe(node);
    });
  } else {
    revealTargets.forEach(node => node.classList.add('cinema-visible'));
  }

  // Soft magnetic response, without moving the hit area far from the control.
  if (finePointer && !reduced) {
    const magnetic = document.querySelectorAll('.circle-link,.private-cta,.nav-contact,.details-link,.dialog-contact');
    magnetic.forEach(node => {
      node.addEventListener('pointermove', event => {
        const rect = node.getBoundingClientRect();
        const dx = event.clientX - (rect.left + rect.width / 2);
        const dy = event.clientY - (rect.top + rect.height / 2);
        node.style.translate = `${(dx / rect.width * 5).toFixed(2)}px ${(dy / rect.height * 5).toFixed(2)}px`;
      }, { passive: true });
      node.addEventListener('pointerleave', () => { node.style.translate = ''; });
      node.addEventListener('blur', () => { node.style.translate = ''; });
    });
  }

  // Cursor-reactive depth field across the page.
  if (finePointer && !reduced) {
    let frame = 0, px = 50, py = 30;
    window.addEventListener('pointermove', event => {
      px = event.clientX / Math.max(1, innerWidth) * 100;
      py = event.clientY / Math.max(1, innerHeight) * 100;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        root.style.setProperty('--cursor-x', px.toFixed(2) + '%');
        root.style.setProperty('--cursor-y', py.toFixed(2) + '%');
        root.style.setProperty('--cursor-parallax-x', ((px - 50) / 50).toFixed(3));
        root.style.setProperty('--cursor-parallax-y', ((py - 50) / 50).toFixed(3));
        frame = 0;
      });
    }, { passive: true });

    document.querySelectorAll('.product-card,.watch-film,.journey-step,.manifesto-note,.statement-side').forEach(panel => {
      let moveFrame = 0;
      panel.addEventListener('pointermove', event => {
        const rect = panel.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        if (moveFrame) cancelAnimationFrame(moveFrame);
        moveFrame = requestAnimationFrame(() => {
          panel.style.setProperty('--depth-x', ((x - .5) * 5).toFixed(2) + 'deg');
          panel.style.setProperty('--depth-y', ((.5 - y) * 4).toFixed(2) + 'deg');
          panel.style.setProperty('--depth-light-x', (x * 100).toFixed(1) + '%');
          panel.style.setProperty('--depth-light-y', (y * 100).toFixed(1) + '%');
          panel.classList.add('depth-active');
        });
      }, { passive: true });
      panel.addEventListener('pointerleave', () => {
        panel.classList.remove('depth-active');
        panel.style.setProperty('--depth-x', '0deg');
        panel.style.setProperty('--depth-y', '0deg');
      });
    });
  }

  // Give keyboard focus the same clarity as pointer hover.
  document.querySelectorAll('a,button').forEach(control => {
    control.addEventListener('focus', () => control.classList.add('is-keyboard-focused'));
    control.addEventListener('blur', () => control.classList.remove('is-keyboard-focused'));
  });
})();
