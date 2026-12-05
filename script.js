/* Millicom - interacciones de la página */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  // Encabezado que cambia al desplazarse.
  const header = $('#siteHeader');
  const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Menú lateral: abrir, cerrar, Escape y clic fuera.
  const menuToggle = $('#menuToggle');
  const drawer = $('#drawerMenu');
  const drawerClose = $('#drawerClose');
  const setDrawer = (open) => {
    if (!drawer || !menuToggle) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  };
  menuToggle?.addEventListener('click', () => setDrawer(true));
  drawerClose?.addEventListener('click', () => setDrawer(false));
  drawer?.addEventListener('click', (event) => { if (event.target === drawer) setDrawer(false); });
  $$('#drawerMenu a').forEach(link => link.addEventListener('click', () => setDrawer(false)));

  // Carrusel principal con autoplay, controles, teclado y pausa al pasar el ratón.
  const slides = $$('.hero-slide');
  const dots = $$('.dot');
  const previous = $('#heroPrev');
  const next = $('#heroNext');
  const slider = $('.hero-slider');
  let activeSlide = Math.max(0, slides.findIndex(slide => slide.classList.contains('active')));
  let sliderTimer = null;
  const showSlide = (index) => {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === activeSlide;
      slide.classList.toggle('active', active);
      slide.setAttribute('aria-hidden', String(!active));
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === activeSlide);
      dot.setAttribute('aria-pressed', String(i === activeSlide));
    });
  };
  const stopSlider = () => { if (sliderTimer) window.clearInterval(sliderTimer); sliderTimer = null; };
  const startSlider = () => {
    stopSlider();
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sliderTimer = window.setInterval(() => showSlide(activeSlide + 1), 6500);
  };
  previous?.addEventListener('click', () => { showSlide(activeSlide - 1); startSlider(); });
  next?.addEventListener('click', () => { showSlide(activeSlide + 1); startSlider(); });
  dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); startSlider(); }));
  slider?.addEventListener('mouseenter', stopSlider);
  slider?.addEventListener('mouseleave', startSlider);
  slider?.addEventListener('focusin', stopSlider);
  slider?.addEventListener('focusout', startSlider);
  showSlide(activeSlide);
  startSlider();

  // Carrusel de tarjetas: mide el ancho real y permite arrastrar en móvil.
  const track = $('#wwdTrack');
  const cards = $$('.wwd-card');
  const viewport = $('.wwd-viewport');
  let cardIndex = 0;
  const visibleCards = () => window.innerWidth <= 640 ? 1 : window.innerWidth <= 960 ? 2 : 3;
  const moveCards = (index) => {
    if (!track || !cards.length) return;
    const maxIndex = Math.max(0, cards.length - visibleCards());
    cardIndex = Math.max(0, Math.min(index, maxIndex));
    const firstCard = cards[0];
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 20;
    const distance = firstCard.getBoundingClientRect().width + gap;
    track.style.transform = `translate3d(${-cardIndex * distance}px,0,0)`;
    $('#wwdPrev')?.toggleAttribute('disabled', maxIndex === 0);
    $('#wwdNext')?.toggleAttribute('disabled', maxIndex === 0);
  };
  $('#wwdPrev')?.addEventListener('click', () => {
    const max = Math.max(0, cards.length - visibleCards());
    moveCards(cardIndex <= 0 ? max : cardIndex - 1);
  });
  $('#wwdNext')?.addEventListener('click', () => {
    const max = Math.max(0, cards.length - visibleCards());
    moveCards(cardIndex >= max ? 0 : cardIndex + 1);
  });
  let touchStartX = 0;
  viewport?.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  viewport?.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) moveCards(cardIndex + (delta < 0 ? 1 : -1));
  }, { passive: true });
  window.addEventListener('resize', () => moveCards(cardIndex));
  moveCards(0);

  // Ventanas de información para las tarjetas MOBILE, B2B, HOME y otras.
  const cardInfo = {
    MOBILE: ['Mobile services', 'Conectividad móvil, comunicación y servicios digitales para mantener conectadas a las personas.'],
    B2B: ['Business solutions', 'Soluciones empresariales, conectividad, infraestructura y servicios digitales para organizaciones.'],
    HOME: ['Home services', 'Internet residencial, banda ancha y entretenimiento para hogares.'],
    PROCUREMENT: ['Procurement', 'Información sobre compras, proveedores y procesos de abastecimiento de Millicom.'],
    PARTNERSHIPS: ['Partnerships', 'Alianzas y colaboraciones que impulsan la conectividad y la innovación.']
  };
  const modal = document.createElement('section');
  modal.className = 'interaction-modal';
  modal.id = 'informationModal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modalTitle');
  modal.hidden = true;
  modal.innerHTML = `<div class="modal-panel"><button class="modal-close" type="button" aria-label="Close">×</button><p class="modal-eyebrow">MILLICOM</p><h2 id="modalTitle"></h2><p class="modal-copy"></p><button class="btn btn-primary modal-ok" type="button">Close</button></div>`;
  document.body.append(modal);
  const closeModal = () => { modal.hidden = true; document.body.classList.remove('modal-open'); };
  $('.modal-close', modal).addEventListener('click', closeModal);
  $('.modal-ok', modal).addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  $$('.wwd-card').forEach(card => {
    card.setAttribute('href', card.getAttribute('href') || '#what-we-do');
    card.addEventListener('click', event => {
      event.preventDefault();
      const name = $('h3', card)?.textContent.trim().toUpperCase() || 'MILLICOM';
      const info = cardInfo[name] || ['Learn more', 'Conoce más sobre las actividades y servicios de Millicom.'];
      $('#modalTitle', modal).textContent = info[0];
      $('.modal-copy', modal).textContent = info[1];
      modal.hidden = false;
      document.body.classList.add('modal-open');
      $('.modal-close', modal).focus();
    });
  });

  // Buscador interno que lleva a las secciones coincidentes.
  const searchButton = $('#siteSearch');
  const searchPanel = document.createElement('form');
  searchPanel.className = 'search-panel';
  searchPanel.innerHTML = `<label for="siteSearchInput">Search this website</label><div class="search-row"><input id="siteSearchInput" type="search" placeholder="Search Millicom..." autocomplete="off" required><button class="btn btn-primary" type="submit">Search</button><button class="search-close" type="button" aria-label="Close search">×</button></div><p class="search-feedback" aria-live="polite"></p>`;
  document.body.append(searchPanel);
  searchButton?.addEventListener('click', () => {
    searchPanel.classList.toggle('visible');
    if (searchPanel.classList.contains('visible')) $('#siteSearchInput').focus();
  });
  $('.search-close', searchPanel).addEventListener('click', () => searchPanel.classList.remove('visible'));
  searchPanel.addEventListener('submit', event => {
    event.preventDefault();
    const query = $('#siteSearchInput').value.trim().toLocaleLowerCase();
    const searchable = $$('main h1, main h2, main h3, main h4, main p, main a');
    const match = searchable.find(el => el.textContent.toLocaleLowerCase().includes(query));
    const feedback = $('.search-feedback', searchPanel);
    if (match) {
      const section = match.closest('section, article') || match;
      section.scrollIntoView({ behavior: 'smooth', block: 'center' });
      feedback.textContent = `Result found: ${match.textContent.trim().slice(0, 100)}`;
      searchPanel.classList.remove('visible');
    } else {
      feedback.textContent = 'No results found. Try another word.';
    }
  });

  // Aviso de cookies persistente: la elección se conserva al volver a entrar.
  const cookieBanner = $('#cookieBanner');
  const cookieKey = 'millicomCookieConsent';
  try { if (localStorage.getItem(cookieKey) === 'accepted') cookieBanner?.remove(); } catch (_) { /* Navegación privada: el aviso sigue funcionando. */ }
  $('#acceptCookies')?.addEventListener('click', () => {
    try { localStorage.setItem(cookieKey, 'accepted'); } catch (_) {}
    cookieBanner?.classList.add('cookie-dismiss');
    window.setTimeout(() => cookieBanner?.remove(), 250);
  });

  // Navegación a secciones existentes para evitar enlaces internos vacíos.
  const sectionFallbacks = {
    company: '#brands', purpose: '#responsibility', governance: '#responsibility', leadership: '#responsibility',
    careers: '#media', investors: '#press-releases', impact: '#responsibility', presentations: '#press-releases',
    'press-coverage': '#media', features: '#media', contacts: '#footer', cookies: '#footer',
    accessibility: '#footer', compliance: '#footer', disclaimer: '#footer', ethics: '#footer',
    privacy: '#footer', sitemap: '#top', terms: '#footer', replay: '#media', results: '#press-releases',
    'press-release': '#press-releases', story1: '#media', story2: '#media', story3: '#media'
  };
  $$('a[href^="#"]').forEach(link => {
    const id = link.getAttribute('href').slice(1);
    if (id && !document.getElementById(id) && sectionFallbacks[id]) link.setAttribute('href', sectionFallbacks[id]);
  });

  // Enlace de volver arriba.
  const topButton = document.createElement('button');
  topButton.className = 'back-to-top';
  topButton.type = 'button';
  topButton.setAttribute('aria-label', 'Back to top');
  topButton.textContent = '↑';
  document.body.append(topButton);
  const updateTopButton = () => topButton.classList.toggle('visible', window.scrollY > 500);
  window.addEventListener('scroll', updateTopButton, { passive: true });
  updateTopButton();
  topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // Cerrar capas con Escape.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setDrawer(false);
      closeModal();
      searchPanel.classList.remove('visible');
    }
  });
});
