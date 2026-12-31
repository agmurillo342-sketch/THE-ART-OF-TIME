(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const header = document.querySelector('.site-header');
  const progress = document.querySelector('.scroll-progress');
  const ambient = document.querySelector('.ambient-cursor');
  let scrollFrame = 0;
  let previousFocus = null;

  function setMenu(open) {
    if (!menuButton || !nav) return;
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    if (open) {
      previousFocus = document.activeElement;
      nav.querySelector('a')?.focus({preventScroll:true});
    } else previousFocus?.focus?.({preventScroll:true});
  }
  menuButton?.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') setMenu(false);
    if (event.key === 'Tab' && menuButton?.getAttribute('aria-expanded') === 'true' && nav) {
      const items = [...nav.querySelectorAll('a[href]')];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  window.addEventListener('resize', () => { if (innerWidth > 900 && menuButton?.getAttribute('aria-expanded') === 'true') setMenu(false); }, {passive:true});

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), {threshold:.12,rootMargin:'0px 0px -45px 0px'});
    revealItems.forEach((item,index) => item.closest('.hero-copy') ? setTimeout(()=>item.classList.add('visible'),450+index*110) : observer.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const ratio = max > 0 ? scrollY / max : 0;
    if (progress) progress.style.width = (ratio * 100).toFixed(2) + '%';
    header?.classList.toggle('scrolled', scrollY > 35);
    scrollFrame = 0;
  };
  addEventListener('scroll',()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)},{passive:true});
  updateScroll();

  if (finePointer && !reduceMotion && ambient) {
    let lightFrame=0;
    addEventListener('pointermove',event=>{cancelAnimationFrame(lightFrame);lightFrame=requestAnimationFrame(()=>{ambient.style.transform='translate3d('+(event.clientX-220)+'px,'+(event.clientY-220)+'px,0)';ambient.classList.add('active')})},{passive:true});
    document.documentElement.addEventListener('pointerleave',()=>ambient.classList.remove('active'));
  }
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.tilt').forEach(card=>{
      let frame=0;
      const reset=()=>{card.style.setProperty('--rx','0deg');card.style.setProperty('--ry','0deg');card.style.setProperty('--mx','50%');card.style.setProperty('--my','50%')};
      card.addEventListener('pointermove',event=>{if(event.pointerType!=='mouse')return;const r=card.getBoundingClientRect(),x=Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(event.clientY-r.top)/r.height));cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{card.style.setProperty('--rx',((.5-y)*5)+'deg');card.style.setProperty('--ry',((x-.5)*6)+'deg');card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%')})},{passive:true});
      card.addEventListener('pointerleave',reset);card.addEventListener('blur',reset);
    });
    const hero=document.querySelector('.hero'),heroImage=document.querySelector('.hero-image'),heroWatch=document.querySelector('.hero-watch');
    let heroFrame=0;
    hero?.addEventListener('pointermove',event=>{const r=hero.getBoundingClientRect(),x=(event.clientX-r.left)/r.width-.5,y=(event.clientY-r.top)/r.height-.5;cancelAnimationFrame(heroFrame);heroFrame=requestAnimationFrame(()=>{if(heroImage)heroImage.style.transform='scale(1.04) translate3d('+(-x*10)+'px,'+(-y*8)+'px,0)';if(heroWatch)heroWatch.style.translate=(x*9)+'px '+(y*7)+'px'})},{passive:true});
    hero?.addEventListener('pointerleave',()=>{if(heroImage)heroImage.style.transform='';if(heroWatch)heroWatch.style.translate=''});
  }

  const filters=[...document.querySelectorAll('.filter')],cards=[...document.querySelectorAll('.product-card')];
  filters.forEach(button=>button.addEventListener('click',()=>{filters.forEach(item=>{const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active))});const type=button.dataset.filter;cards.forEach(card=>card.classList.toggle('is-hidden',type!=='all'&&card.dataset.category!==type))}));

  const productData=[...document.querySelectorAll('.product-card')].map(card=>({name:card.dataset.name||card.querySelector('h3')?.textContent?.trim(),theme:card.dataset.theme||'champagne',image:card.querySelector('.product-visual img')?.currentSrc||card.querySelector('.product-visual img')?.src,alt:card.querySelector('.product-visual img')?.alt||'Reloj de la colección'}));
  const dialog=document.querySelector('.product-dialog'),title=document.querySelector('#dialog-title'),image=document.querySelector('#dialog-image'),contact=document.querySelector('#dialog-contact');
  const hero=document.querySelector('.hero'),heroImage=document.querySelector('.hero-image'),heroWatch=document.querySelector('.hero-watch'),themeLabel=document.querySelector('[data-hero-theme-label]');
  const dialogFilm=document.querySelector('#dialog-film');
  const dialogFilmToggle=document.querySelector('#dialog-film-toggle');
  function syncDialogFilmToggle(){
    if(!dialogFilmToggle||!dialogFilm)return;
    const playing=!dialogFilm.paused&&!dialogFilm.ended;
    dialogFilmToggle.textContent=playing?'PAUSAR PELÍCULA':'REPRODUCIR PELÍCULA';
    dialogFilmToggle.setAttribute('aria-label',playing?'Pausar película':'Reproducir película');
  }
  dialogFilmToggle?.addEventListener('click',()=>{
    if(!dialogFilm)return;
    if(dialogFilm.paused){
      dialogFilm.play().then(syncDialogFilmToggle).catch(syncDialogFilmToggle);
    }else{
      dialogFilm.pause();
      syncDialogFilmToggle();
    }
  });
  dialogFilm?.addEventListener('play',syncDialogFilmToggle);
  dialogFilm?.addEventListener('pause',syncDialogFilmToggle);
  const themeNames={champagne:'SIGNATURE COLLECTION',jade:'CONTEMPORARY COLLECTION',bronze:'HERITAGE COLLECTION',midnight:'MODERN COLLECTION'};
  const heroModelName=document.querySelector('[data-hero-model-name]');
  const themeChrome={champagne:'#0a0c0a',jade:'#08110e',bronze:'#100b09',midnight:'#080c14'};
  const themeColorMeta=document.querySelector('meta[name="theme-color"]');
  let themeSwapToken=0;
  function applyProductTheme(item,index){
    if(!hero||!item)return;
    const token=++themeSwapToken;
    hero.dataset.theme=item.theme;
    document.documentElement.dataset.watchTheme=item.theme;
    if(themeColorMeta)themeColorMeta.setAttribute('content',themeChrome[item.theme]||themeChrome.champagne);
    document.querySelectorAll('[data-home-watch]').forEach(button=>{
      const active=Number(button.dataset.homeWatch)===index;
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-pressed',String(active));
    });
    if(heroImage){
      heroImage.classList.add('is-changing');
      window.setTimeout(()=>{
        if(token!==themeSwapToken)return;
        heroImage.style.backgroundImage='none';
        heroImage.classList.remove('is-changing');
      },reduceMotion?0:220);
    }
    if(heroWatch){
      heroWatch.classList.add('is-swapping');
      window.setTimeout(()=>{
        if(token!==themeSwapToken)return;
        heroWatch.src=item.image;
        heroWatch.onload=()=>heroWatch.classList.remove('is-swapping');
        if(heroWatch.complete)heroWatch.classList.remove('is-swapping');
      },reduceMotion?0:220);
    }
    if(themeLabel)themeLabel.textContent=themeNames[item.theme]||'THE ART OF TIME';
    if(heroModelName)heroModelName.textContent=item.name;
  }
  const homeWatchButtons=[...document.querySelectorAll('[data-home-watch]')];
  homeWatchButtons.forEach((button,index)=>{
    button.addEventListener('click',()=>{
      const item=productData[Number(button.dataset.homeWatch)];
      if(item)applyProductTheme(item,Number(button.dataset.homeWatch));
    });
    button.addEventListener('keydown',event=>{
      if(!['ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
      event.preventDefault();
      const next=event.key==='Home'?0:event.key==='End'?homeWatchButtons.length-1:
        (index+(event.key==='ArrowRight'?1:-1)+homeWatchButtons.length)%homeWatchButtons.length;
      homeWatchButtons[next]?.focus();
      homeWatchButtons[next]?.click();
      homeWatchButtons[next]?.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduceMotion?'auto':'smooth'});
    });
  });
  if(productData[0])applyProductTheme(productData[0],0);

  document.querySelectorAll('[data-product]').forEach(trigger=>trigger.addEventListener('click',()=>{
    const item=productData[Number(trigger.dataset.product)];
    if(!item||!dialog)return;
    applyProductTheme(item,Number(trigger.dataset.product));
    title.textContent=item.name;
    image.src=item.image;
    image.alt=item.alt;
    if(contact)contact.href='#collection';
    dialog.showModal();
    cinematicVideos.forEach(video=>video.pause());
    if(dialogFilm){dialogFilm.currentTime=0;syncDialogFilmToggle();if(!reduceMotion&&!saveData)dialogFilm.play().then(syncDialogFilmToggle).catch(syncDialogFilmToggle);}
  }));
  function closeProductDialog(){dialogFilm?.pause();syncDialogFilmToggle();dialog?.close();}
  document.querySelector('.dialog-close')?.addEventListener('click',closeProductDialog);
  dialog?.addEventListener('click',event=>{if(event.target===dialog)closeProductDialog()});
  dialog?.addEventListener('close',()=>{
    dialogFilm?.pause();
    syncDialogFilmToggle();
    cinematicVideos.forEach(video=>{if(video.dataset.inView==='true')video.play().catch(()=>{});});
  });

  // Keep showcase films lightweight: load/play only while visible and motion is allowed.
  const cinematicVideos=[...document.querySelectorAll('[data-cinematic-video]')];
  const filmToggles=[...document.querySelectorAll('[data-film-toggle]')];
  function syncFilmToggle(video){
    const button=video.closest('.watch-film-frame')?.querySelector('[data-film-toggle]');
    if(!button)return;
    button.hidden=false;
    button.textContent=video.paused?'REPRODUCIR':'PAUSAR';
    button.setAttribute('aria-label',video.paused?'Reproducir vídeo':'Pausar vídeo');
  }
  filmToggles.forEach(button=>{
    const video=button.closest('.watch-film-frame')?.querySelector('video');
    if(!video)return;
    button.addEventListener('click',()=>{
      if(video.paused){
        video.dataset.userPaused='false';
        video.play().then(()=>syncFilmToggle(video)).catch(()=>syncFilmToggle(video));
      }else{
        video.dataset.userPaused='true';
        video.pause();
        syncFilmToggle(video);
      }
    });
    video.addEventListener('play',()=>syncFilmToggle(video));
    video.addEventListener('pause',()=>syncFilmToggle(video));
  });
  if(reduceMotion||saveData){
    cinematicVideos.forEach(video=>{video.removeAttribute('autoplay');video.preload='none';video.pause();syncFilmToggle(video);});
  }else if('IntersectionObserver' in window){
    const filmObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        const video=entry.target;
        video.dataset.inView=String(entry.isIntersecting);
        if(entry.isIntersecting){
          video.preload='auto';
          if(video.dataset.userPaused!=='true')video.play().catch(()=>syncFilmToggle(video));
        }else video.pause();
      });
    },{threshold:.2,rootMargin:'120px 0px'});
    cinematicVideos.forEach(video=>filmObserver.observe(video));
  }else cinematicVideos.forEach(video=>video.play().catch(()=>syncFilmToggle(video)));
})();