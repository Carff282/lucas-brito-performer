/* ================================================================
   SCRIPT.JS — Lucas Brito | Personal Trainer & Preparador Físico
   Versão: 1.0
   Módulos:
     1. Inicialização AOS (animações de scroll)
     2. Navbar — efeito scroll + menu mobile
     3. FAQ Accordion
     4. Contadores animados (hero stats)
     5. Botão flutuante WhatsApp
     6. Smooth scroll para links âncora
     7. Active link na navbar conforme seção visível
     8. Lazy loading de imagens
     9. Bloqueio de right-click nas imagens de resultado
    10. Inicialização geral (DOMContentLoaded)
   ================================================================ */


/* ----------------------------------------------------------------
   MÓDULO 1 — AOS (Animate On Scroll)
   Inicializa a biblioteca com configurações globais.
   once: true  → animação roda apenas uma vez por elemento.
   ---------------------------------------------------------------- */
function initAOS() {
  AOS.init({
    duration: 700,          // duração da animação em ms
    easing: 'ease-out-quad', // easing suave
    once: true,             // não repete ao rolar para cima
    offset: 60,             // distância do viewport para disparar
    delay: 0,               // delay base (sobrescrito por data-aos-delay)
    anchorPlacement: 'top-bottom', // dispara quando topo do elemento entra
  });
}


/* ----------------------------------------------------------------
   MÓDULO 2 — NAVBAR
   2a. Efeito glassmorphism ao rolar a página (classe .scrolled)
   2b. Menu hamburger mobile — toggle com ícone animado
   2c. Fecha o menu ao clicar num link interno
   ---------------------------------------------------------------- */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const menuBtn   = document.getElementById('menu-btn');
  const menuIcon  = document.getElementById('menu-icon');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!navbar) return;

  /* 2a — Scroll: adiciona/remove classe .scrolled */
  function handleNavbarScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  // Throttle para não travar o scroll em mobile
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        handleNavbarScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Verifica estado inicial (caso a página abra já rolada)
  handleNavbarScroll();

  /* 2b — Hamburger: toggle do menu mobile */
  let menuOpen = false;

  function toggleMenu() {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('hidden', !menuOpen);

    // Troca ícone: bars → xmark
    if (menuOpen) {
      menuIcon.classList.remove('fa-bars');
      menuIcon.classList.add('fa-xmark');
    } else {
      menuIcon.classList.remove('fa-xmark');
      menuIcon.classList.add('fa-bars');
    }

    // Acessibilidade: aria-expanded
    menuBtn.setAttribute('aria-expanded', String(menuOpen));
  }

  if (menuBtn) {
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Abrir menu de navegação');
    menuBtn.addEventListener('click', toggleMenu);
  }

  /* 2c — Fecha menu ao clicar num link mobile */
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (menuOpen) toggleMenu();
    });
  });

  // Fecha menu ao redimensionar para desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 768 && menuOpen) {
      toggleMenu();
    }
  });
}


/* ----------------------------------------------------------------
   MÓDULO 3 — FAQ ACCORDION
   Abre/fecha cada item do FAQ com animação suave via max-height.
   Apenas um item pode estar aberto por vez (accordion clássico).
   ---------------------------------------------------------------- */
function initFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');

  if (!faqItems.length) return;

  faqItems.forEach(item => {
    const btn    = item.querySelector('.faq-btn');
    const answer = item.querySelector('.faq-answer');

    if (!btn || !answer) return;

    // Acessibilidade: ids dinâmicos para aria
    const itemId = `faq-${Math.random().toString(36).slice(2, 7)}`;
    btn.setAttribute('aria-controls', itemId);
    btn.setAttribute('aria-expanded', 'false');
    answer.setAttribute('id', itemId);
    answer.setAttribute('role', 'region');

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('faq-open');

      // Fecha todos os outros itens abertos
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          closeItem(otherItem);
        }
      });

      // Toggle no item clicado
      if (isOpen) {
        closeItem(item);
      } else {
        openItem(item);
      }
    });
  });

  /* Abre um FAQ item */
  function openItem(item) {
    const btn    = item.querySelector('.faq-btn');
    const answer = item.querySelector('.faq-answer');

    item.classList.add('faq-open');
    answer.classList.remove('hidden');

    // Força reflow para a transição CSS funcionar
    answer.offsetHeight;
    answer.classList.add('faq-answer-open');

    btn.setAttribute('aria-expanded', 'true');
  }

  /* Fecha um FAQ item */
  function closeItem(item) {
    const btn    = item.querySelector('.faq-btn');
    const answer = item.querySelector('.faq-answer');

    item.classList.remove('faq-open');
    answer.classList.remove('faq-answer-open');
    btn.setAttribute('aria-expanded', 'false');

    // Aguarda a transição terminar antes de dar display:none
    answer.addEventListener('transitionend', () => {
      if (!item.classList.contains('faq-open')) {
        answer.classList.add('hidden');
      }
    }, { once: true });
  }
}


/* ----------------------------------------------------------------
   MÓDULO 4 — CONTADORES ANIMADOS (Hero Stats)
   Anima os números no hero de 0 até o valor alvo quando
   o elemento entra na viewport pela primeira vez.
   ---------------------------------------------------------------- */
function initCounters() {
  // Seleciona todos os elementos com data-count
  const counters = document.querySelectorAll('[data-count]');

  if (!counters.length) return;

  /* Formata número com sufixo */
  function formatNumber(value, suffix) {
    if (suffix) return `${value}${suffix}`;
    return value.toLocaleString('pt-BR');
  }

  /* Anima um único contador */
  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-count'), 10);
    const suffix   = el.getAttribute('data-suffix') || '';
    const duration = 1800; // ms
    const steps    = 60;
    const stepTime = Math.floor(duration / steps);
    let current    = 0;
    const increment = target / steps;

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = formatNumber(Math.floor(current), suffix);
    }, stepTime);
  }

  /* Intersection Observer — dispara ao entrar na viewport */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target); // só anima uma vez
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(counter => observer.observe(counter));
}


/* ----------------------------------------------------------------
   MÓDULO 5 — BOTÃO FLUTUANTE WHATSAPP
   Cria e injeta o botão flutuante dinamicamente no DOM.
   Assim o botão existe mesmo se o HTML não o incluir manualmente.
   ---------------------------------------------------------------- */
function initWhatsAppFloat() {
  // Evita duplicar se já existir no HTML
  if (document.getElementById('whatsapp-float')) return;

  const phone   = '5599991160983';
  const message = encodeURIComponent('Olá, professor Lucas Brito! Tenho interesse em suas aulas 💪.');
  const url     = `https://wa.me/${phone}?text=${message}`;

  const btn = document.createElement('a');
  btn.id            = 'whatsapp-float';
  btn.href          = url;
  btn.target        = '_blank';
  btn.rel           = 'noopener noreferrer';
  btn.setAttribute('aria-label', 'Falar com Lucas no WhatsApp');
  btn.innerHTML     = '<i class="fa-brands fa-whatsapp"></i>';

  document.body.appendChild(btn);

  /* Esconde o botão ao chegar no footer para não sobrepor */
  const footer = document.querySelector('footer');

  if (footer) {
    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        btn.style.opacity    = entry.isIntersecting ? '0' : '1';
        btn.style.pointerEvents = entry.isIntersecting ? 'none' : 'auto';
      });
    }, { threshold: 0.3 });

    footerObserver.observe(footer);
  }
}


/* ----------------------------------------------------------------
   MÓDULO 6 — SMOOTH SCROLL
   Intercepta todos os links âncora (#) e faz scroll suave,
   compensando a altura fixa da navbar.
   ---------------------------------------------------------------- */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');

      // Ignora links que são só "#"
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();

      const navbar     = document.getElementById('navbar');
      const navHeight  = navbar ? navbar.offsetHeight : 0;
      const targetTop  = target.getBoundingClientRect().top + window.pageYOffset;
      const offset     = targetTop - navHeight - 16; // 16px de respiro

      window.scrollTo({
        top: offset,
        behavior: 'smooth',
      });
    });
  });
}


/* ----------------------------------------------------------------
   MÓDULO 7 — ACTIVE LINK NA NAVBAR (ScrollSpy)
   Detecta qual seção está visível e adiciona .active no link
   correspondente da navbar para destacar a seção atual.
   ---------------------------------------------------------------- */
function initScrollSpy() {
  const sections  = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-link');

  if (!sections.length || !navLinks.length) return;

  const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');

        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          if (href === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }, {
    // Dispara quando 40% da seção está visível
    threshold: 0.4,
    // Margem negativa para compensar a navbar fixa
    rootMargin: '-80px 0px -40% 0px',
  });

  sections.forEach(section => spyObserver.observe(section));
}


/* ----------------------------------------------------------------
   MÓDULO 8 — LAZY LOADING DE IMAGENS
   Adiciona loading="lazy" em todas as imagens que não têm
   o atributo definido, melhora a performance inicial da página.
   ---------------------------------------------------------------- */
function initLazyImages() {
  document.querySelectorAll('img:not([loading])').forEach(img => {
    // Não aplica lazy no hero (above the fold)
    if (img.closest('#hero')) return;
    img.setAttribute('loading', 'lazy');
    img.setAttribute('decoding', 'async');
  });
}


/* ----------------------------------------------------------------
   MÓDULO 9 — PROTEÇÃO DAS IMAGENS DE RESULTADO
   Bloqueia right-click e drag nas fotos dos alunos (antes/depois)
   para proteger a privacidade dos resultados compartilhados.
   ---------------------------------------------------------------- */
function initImageProtection() {
  document.querySelectorAll('#resultados img').forEach(img => {
    img.addEventListener('contextmenu', e => e.preventDefault());
    img.addEventListener('dragstart',   e => e.preventDefault());
  });
}


/* ----------------------------------------------------------------
   MÓDULO 10 — TOAST DE BOAS-VINDAS
   Exibe uma mensagem discreta na primeira visita do usuário,
   incentivando o contato via WhatsApp.
   Usa sessionStorage para não exibir a cada navegação.
   ---------------------------------------------------------------- */
function initWelcomeToast() {
  // Só exibe uma vez por sessão
  if (sessionStorage.getItem('lb_welcomed')) return;

  const toast = document.createElement('div');
  toast.id = 'welcome-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  toast.style.cssText = `
    position: fixed;
    bottom: 6rem;
    right: 1.5rem;
    z-index: 998;
    background: #161616;
    border: 1px solid #c9a84c;
    border-radius: 1rem;
    padding: 1rem 1.25rem;
    max-width: 260px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.5);
    transform: translateX(calc(100% + 2rem));
    transition: transform 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
    font-family: Inter, sans-serif;
  `;

  toast.innerHTML = `
    <p style="font-size:0.8rem; color:#9ca3af; margin-bottom:0.3rem;">👋 Olá! Bem-vindo ao site do</p>
    <p style="font-size:0.9rem; font-weight:700; color:#ffffff; margin-bottom:0.5rem;">Lucas Brito Personal</p>
    <p style="font-size:0.75rem; color:#c9a84c;">Vagas limitadas este mês.</p>
    <button id="toast-close" aria-label="Fechar aviso"
      style="position:absolute; top:0.5rem; right:0.75rem;
             background:none; border:none; color:#6b7280;
             font-size:1rem; cursor:pointer; line-height:1;">×</button>
  `;

  document.body.appendChild(toast);

  // Anima entrada após 2 segundos
  setTimeout(() => {
    toast.style.transform = 'translateX(0)';
  }, 2000);

  // Fecha após 7 segundos automaticamente
  const autoClose = setTimeout(() => removeToast(), 7000);

  // Botão de fechar manual
  document.getElementById('toast-close')?.addEventListener('click', () => {
    clearTimeout(autoClose);
    removeToast();
  });

  function removeToast() {
    toast.style.transform = 'translateX(calc(100% + 2rem))';
    setTimeout(() => toast.remove(), 400);
    sessionStorage.setItem('lb_welcomed', '1');
  }
}


/* ----------------------------------------------------------------
   MÓDULO 11 — PARALLAX SUAVE NO HERO
   Move levemente a imagem de fundo ao rolar para criar
   profundidade. Desativado se prefers-reduced-motion estiver ativo.
   ---------------------------------------------------------------- */
function initParallax() {
  // Respeita preferência de acessibilidade
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const heroImg = document.querySelector('#hero img');
  if (!heroImg) return;

  let rafId = null;

  function updateParallax() {
    const scrollY = window.pageYOffset;
    // Move a imagem 30% mais devagar que o scroll
    heroImg.style.transform = `translateY(${scrollY * 0.3}px)`;
    rafId = null;
  }

  window.addEventListener('scroll', () => {
    if (!rafId) {
      rafId = requestAnimationFrame(updateParallax);
    }
  }, { passive: true });
}


/* ----------------------------------------------------------------
   MÓDULO 12 — HIGHLIGHT DE SEÇÃO AO ENTRAR NA VIEWPORT
   Adiciona classe .in-view nas seções para efeitos CSS extras
   além do AOS (ex.: borda dourada sutil no card ativo).
   ---------------------------------------------------------------- */
function initSectionHighlight() {
  const sections = document.querySelectorAll('section');

  const highlightObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      entry.target.classList.toggle('in-view', entry.isIntersecting);
    });
  }, { threshold: 0.2 });

  sections.forEach(sec => highlightObserver.observe(sec));
}


/* ================================================================
   INICIALIZAÇÃO PRINCIPAL
   Aguarda o DOM estar pronto antes de inicializar todos os módulos.
   Ordem importa: AOS primeiro, depois interações, depois visuais.
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {

  // 1. Animações de scroll
  initAOS();

  // 2. Navbar scroll + menu mobile
  initNavbar();

  // 3. FAQ accordion
  initFAQ();

  // 4. Contadores numéricos no hero
  initCounters();

  // 5. Botão flutuante WhatsApp
  initWhatsAppFloat();

  // 6. Smooth scroll nos links âncora
  initSmoothScroll();

  // 7. ScrollSpy — link ativo na navbar
  initScrollSpy();

  // 8. Lazy loading de imagens
  initLazyImages();

  // 9. Proteção das fotos de resultado
  initImageProtection();

  // 10. Toast de boas-vindas (1x por sessão)
  initWelcomeToast();

  // 11. Parallax suave no hero
  initParallax();

  // 12. Highlight de seção
  initSectionHighlight();

  console.log('%c🏋️ LB Performance — Site carregado com sucesso!',
    'color:#c9a84c; font-weight:bold; font-size:14px;');
});


/* ================================================================
   SCRIPT DA TAG <script> — AOS CDN
   Lembre-se de incluir no HTML (antes de fechar </body>):

   <script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
   <script src="script.js"></script>
   ================================================================ */