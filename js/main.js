// ============ Sabrosito Show — main.js ============

// Paleta de colores de marca usada por los efectos animados
const FX_COLORS = ['#7B2FF7', '#FF3D9A', '#FF8A3D', '#FFC93D', '#5B1FC2'];

function fxRandom(min, max) {
  return Math.random() * (max - min) + min;
}

function fxSparkleSVG(color) {
  return `<svg viewBox="0 0 24 24" fill="${color}"><path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8 5.8 21.3l2.4-7.4L2 9.4h7.6z"></path></svg>`;
}

/**
 * Genera destellos (sparkles), confeti, globos flotantes y haces de luz
 * dentro de cualquier elemento con [data-fx]. Ejemplo:
 * <div class="fx-layer" data-fx="spotlight,sparkle,confetti" data-count="16"></div>
 */
function initFX() {
  const layers = document.querySelectorAll('[data-fx]');
  layers.forEach((layer) => {
    if (layer.dataset.fxDone) return;
    layer.dataset.fxDone = '1';

    const types = layer.dataset.fx.split(',').map((t) => t.trim());
    const count = parseInt(layer.dataset.count, 10) || 14;
    const frag = document.createDocumentFragment();

    if (types.includes('spotlight')) {
      [20, 50, 80].forEach((leftPct, i) => {
        const spot = document.createElement('div');
        spot.className = 'fx-spot';
        const color = FX_COLORS[i % FX_COLORS.length];
        spot.style.left = leftPct + '%';
        spot.style.background = `linear-gradient(180deg, ${color}, transparent)`;
        spot.style.animationDelay = i * 1.6 + 's';
        frag.appendChild(spot);
      });
    }

    if (types.includes('sparkle')) {
      for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'fx-sparkle';
        const size = fxRandom(7, 16);
        s.style.left = fxRandom(0, 100) + '%';
        s.style.top = fxRandom(0, 100) + '%';
        s.style.width = size + 'px';
        s.style.height = size + 'px';
        s.style.animationDuration = fxRandom(2, 4.5) + 's';
        s.style.animationDelay = fxRandom(0, 3) + 's';
        s.innerHTML = fxSparkleSVG(FX_COLORS[i % FX_COLORS.length]);
        frag.appendChild(s);
      }
    }

    if (types.includes('confetti')) {
      for (let i = 0; i < count; i++) {
        const c = document.createElement('span');
        c.className = 'fx-confetti';
        const size = fxRandom(6, 12);
        const isRound = Math.random() > 0.5;
        c.style.left = fxRandom(0, 100) + '%';
        c.style.width = size + 'px';
        c.style.height = size + 'px';
        c.style.background = FX_COLORS[i % FX_COLORS.length];
        c.style.borderRadius = isRound ? '999px' : '2px';
        c.style.animationDuration = fxRandom(6, 13) + 's';
        c.style.animationDelay = fxRandom(0, 8) + 's';
        frag.appendChild(c);
      }
    }

    if (types.includes('balloon')) {
      const balloonCount = Math.max(4, Math.round(count / 2));
      for (let i = 0; i < balloonCount; i++) {
        const b = document.createElement('div');
        b.className = 'fx-balloon';
        const size = fxRandom(26, 56);
        b.style.left = fxRandom(0, 100) + '%';
        b.style.width = size + 'px';
        b.style.height = size * 1.2 + 'px';
        b.style.background = `radial-gradient(circle at 30% 30%, #fff, ${FX_COLORS[i % FX_COLORS.length]})`;
        b.style.animationDuration = fxRandom(5, 8.5) + 's';
        b.style.animationDelay = fxRandom(0, 4) + 's';
        frag.appendChild(b);
      }
    }

    layer.appendChild(frag);
  });
}

/**
 * Añade un brillo suave que sigue al cursor dentro de las secciones
 * decoradas (.hero, .fx-section). Puramente visual, no interfiere
 * con los clics porque tiene pointer-events:none.
 */
function initCursorGlow() {
  const zones = document.querySelectorAll('.hero, .fx-section');
  zones.forEach((zone) => {
    if (zone.dataset.glowDone) return;
    zone.dataset.glowDone = '1';
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    zone.appendChild(glow);
    zone.addEventListener('mousemove', (e) => {
      const rect = zone.getBoundingClientRect();
      glow.style.left = e.clientX - rect.left + 'px';
      glow.style.top = e.clientY - rect.top + 'px';
    });
  });
}

/**
 * Inclinación 3D sutil de las tarjetas con brillo (.glow-card) al
 * mover el cursor sobre ellas.
 */
function initTilt() {
  const cards = document.querySelectorAll('.glow-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      const rotateX = (y * -8).toFixed(2);
      const rotateY = (x * 8).toFixed(2);
      card.style.transform = `perspective(700px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/**
 * Anima los números de las estadísticas (data-count-to) cuando
 * entran en pantalla.
 */
function initCounters() {
  const counters = document.querySelectorAll('.count-up[data-count-to]');
  if (!counters.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.countTo, 10) || 0;
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach((c) => obs.observe(c));
}

/**
 * Efecto ripple (onda) al hacer clic sobre cualquier botón .btn.
 */
function initRipple() {
  document.querySelectorAll('.btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement('span');
      const size = Math.max(rect.width, rect.height) * 1.4;
      ripple.className = 'ripple';
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = e.clientX - rect.left - size / 2 + 'px';
      ripple.style.top = e.clientY - rect.top - size / 2 + 'px';
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });
}

/**
 * Lanza un pequeño estallido de confeti desde los botones principales
 * y el botón flotante de WhatsApp al hacer clic, como celebración.
 */
function initClickBurst() {
  document.querySelectorAll('.btn-primary, .wa-float').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      const originX = e.clientX;
      const originY = e.clientY;
      const pieces = 14;
      for (let i = 0; i < pieces; i++) {
        const p = document.createElement('span');
        p.className = 'burst-confetti';
        const angle = fxRandom(0, Math.PI * 2);
        const distance = fxRandom(50, 130);
        p.style.setProperty('--bx', Math.cos(angle) * distance + 'px');
        p.style.setProperty('--by', Math.sin(angle) * distance + 'px');
        p.style.setProperty('--br', fxRandom(-180, 180) + 'deg');
        p.style.left = originX + 'px';
        p.style.top = originY + 'px';
        p.style.background = FX_COLORS[i % FX_COLORS.length];
        p.style.borderRadius = Math.random() > 0.5 ? '999px' : '2px';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 950);
      }
    });
  });
}


// Menú móvil
document.addEventListener('DOMContentLoaded', () => {
  const burger = document.querySelector('.burger');
  const navLinks = document.querySelector('.nav-links');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navLinks.classList.toggle('open');
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  // Marcar link activo según la página actual
  const current = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === current) a.classList.add('active');
  });

  // ---------- Galería: filtros ----------
  const filterBtns = document.querySelectorAll('.gallery-filters button');
  const galleryItems = document.querySelectorAll('.gallery-item');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      galleryItems.forEach(item => {
        if (cat === 'todos' || item.dataset.category === cat) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // ---------- Carrusel automático de la galería (home) ----------
  const scroller = document.querySelector('.gallery-scroller');
  if (scroller && !scroller.querySelector('.marquee-track')) {
    const imgs = Array.from(scroller.querySelectorAll('img'));
    if (imgs.length) {
      const track = document.createElement('div');
      track.className = 'marquee-track';
      // duplicamos las imágenes para lograr el loop infinito
      [...imgs, ...imgs].forEach(img => track.appendChild(img.cloneNode(true)));
      scroller.innerHTML = '';
      scroller.appendChild(track);
    }
  }

  // ---------- Galería: lightbox ----------
  const lightbox = document.querySelector('.lightbox');
  if (lightbox) {
    const lightboxImg = lightbox.querySelector('img');
    const lightboxCaption = lightbox.querySelector('p');
    document.querySelectorAll('.gallery-item img, .gallery-scroller img').forEach(img => {
      img.addEventListener('click', () => {
        lightboxImg.src = img.src;
        lightboxImg.alt = img.alt;
        if (lightboxCaption) lightboxCaption.textContent = img.alt;
        lightbox.classList.add('open');
      });
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('close')) {
        lightbox.classList.remove('open');
      }
    });
  }

  // ---------- Animaciones al hacer scroll ----------
  const revealTargets = document.querySelectorAll(
    '.section-head, .hero-media, .split > div, .service-row, .contact-form, .contact-side, .help-box, .cta-banner'
  );
  revealTargets.forEach(el => el.classList.add('reveal'));

  const revealGroups = document.querySelectorAll(
    '.services-grid, .packages-grid, .stats-grid, .values-grid, .gallery-masonry'
  );
  revealGroups.forEach(el => el.classList.add('reveal-group'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal, .reveal-group').forEach(el => observer.observe(el));

  // ---------- Efectos: destellos, confeti, globos y luces ----------
  initFX();
  initCursorGlow();
  initTilt();
  initCounters();
  initRipple();
  initClickBurst();

  // ---------- Formulario de contacto -> WhatsApp ----------
  const form = document.querySelector('#contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nombre = data.get('nombre') || '';
      const tipoEvento = data.get('tipoEvento') || '';
      const fecha = data.get('fecha') || '';
      const invitados = data.get('invitados') || '';
      const zona = data.get('zona') || '';
      const servicio = data.get('servicio') || '';
      const mensaje = data.get('mensaje') || '';

      let texto = `Hola, quiero cotizar un evento con Sabrosito Show.%0A`;
      if (nombre) texto += `Nombre: ${nombre}%0A`;
      if (tipoEvento) texto += `Tipo de evento: ${tipoEvento}%0A`;
      if (fecha) texto += `Fecha: ${fecha}%0A`;
      if (invitados) texto += `Invitados aprox.: ${invitados}%0A`;
      if (zona) texto += `Distrito/zona: ${zona}%0A`;
      if (servicio) texto += `Servicio de interés: ${servicio}%0A`;
      if (mensaje) texto += `Mensaje: ${mensaje}%0A`;

      const url = `https://wa.me/51939398947?text=${encodeURIComponent(decodeURIComponent(texto))}`;
      window.open(url, '_blank');
    });
  }
});
