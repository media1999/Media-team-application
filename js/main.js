/* =========================================================
   V-FRAME 360 — MAIN INTERACTION ENGINE
   ========================================================= */

(function(){
  "use strict";

  const isTouch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;

  /* ---------------------------------------------------
     PRELOADER
  --------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const preloaderPct = document.getElementById('preloaderPct');
  let pct = 0;
  const pctInterval = setInterval(() => {
    pct += Math.floor(Math.random() * 12) + 4;
    if (pct >= 100) { pct = 100; clearInterval(pctInterval); }
    preloaderPct.textContent = `LOADING EXPERIENCE — ${pct}%`;
  }, 140);

  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.classList.add('hidden');
      document.body.style.overflow = '';
      initScrollReveals();
    }, 1300);
  });

  /* ---------------------------------------------------
     CUSTOM CURSOR SYSTEM
  --------------------------------------------------- */
  const cursorDot = document.getElementById('cursorDot');
  const cursorRing = document.getElementById('cursorRing');
  const cursorLabel = document.getElementById('cursorLabel');
  const cursorSpotlight = document.getElementById('cursorSpotlight');

  if (!isTouch) {
    let mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 2;
    let dotX = mouseX, dotY = mouseY;
    let ringX = mouseX, ringY = mouseY;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    function animateCursor(){
      dotX += (mouseX - dotX) * 0.35;
      dotY += (mouseY - dotY) * 0.35;
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;

      cursorDot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%,-50%)`;
      cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%,-50%)`;
      cursorSpotlight.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%,-50%)`;

      requestAnimationFrame(animateCursor);
    }
    animateCursor();

    // Hover states
    const hoverables = document.querySelectorAll('a, button, [data-tilt], [data-cursor]');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('hover');
        const label = el.getAttribute('data-cursor');
        cursorLabel.textContent = label ? label.charAt(0).toUpperCase() + label.slice(1) : 'View';
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('hover');
      });
    });

    // Click ripple / shockwave
    window.addEventListener('mousedown', (e) => spawnRipple(e.clientX, e.clientY));

    function spawnRipple(x, y){
      const ripple = document.createElement('div');
      ripple.style.position = 'fixed';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.style.width = '10px';
      ripple.style.height = '10px';
      ripple.style.borderRadius = '50%';
      ripple.style.border = '1.5px solid rgba(52,245,255,0.8)';
      ripple.style.transform = 'translate(-50%,-50%)';
      ripple.style.pointerEvents = 'none';
      ripple.style.zIndex = '9997';
      ripple.style.boxShadow = '0 0 20px rgba(52,245,255,0.6)';
      document.body.appendChild(ripple);
      ripple.animate([
        { width: '10px', height: '10px', opacity: 1 },
        { width: '120px', height: '120px', opacity: 0 }
      ], { duration: 700, easing: 'cubic-bezier(0.16,1,0.3,1)' }).onfinish = () => ripple.remove();
    }

    /* --- Cursor Particle Trail --- */
    const trailCanvas = document.getElementById('cursorTrail');
    const tctx = trailCanvas.getContext('2d');
    function resizeTrail(){ trailCanvas.width = window.innerWidth; trailCanvas.height = window.innerHeight; }
    resizeTrail();
    window.addEventListener('resize', resizeTrail);

    let trailParticles = [];
    window.addEventListener('mousemove', (e) => {
      if (Math.random() > 0.55) {
        trailParticles.push({
          x: e.clientX, y: e.clientY,
          size: Math.random() * 3 + 1.5,
          life: 1,
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.6,
          hue: Math.random() > 0.5 ? '52,245,255' : '139,59,255'
        });
      }
      if (trailParticles.length > 60) trailParticles.splice(0, trailParticles.length - 60);
    });

    function renderTrail(){
      tctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
      trailParticles.forEach(p => {
        p.life -= 0.02;
        p.x += p.vx; p.y += p.vy;
        if (p.life > 0) {
          tctx.beginPath();
          tctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          tctx.fillStyle = `rgba(${p.hue},${p.life * 0.6})`;
          tctx.shadowBlur = 8;
          tctx.shadowColor = `rgba(${p.hue},0.8)`;
          tctx.fill();
        }
      });
      trailParticles = trailParticles.filter(p => p.life > 0);
      requestAnimationFrame(renderTrail);
    }
    renderTrail();
  }

  /* ---------------------------------------------------
     BACKGROUND PARTICLE / VOLUMETRIC CANVAS
  --------------------------------------------------- */
  const bgCanvas = document.getElementById('bg-canvas');
  const bctx = bgCanvas.getContext('2d');
  let W, H;
  function resizeBg(){
    W = bgCanvas.width = window.innerWidth;
    H = bgCanvas.height = window.innerHeight * (document.body.scrollHeight / window.innerHeight > 3 ? 1 : 1);
    H = bgCanvas.height = window.innerHeight;
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  const particleCount = isTouch ? 40 : 90;
  const particles = [];
  const colors = ['52,245,255', '139,59,255', '255,207,112', '43,107,255'];

  for (let i = 0; i < particleCount; i++){
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      z: Math.random() * 0.8 + 0.2,
      r: Math.random() * 2 + 0.4,
      speedY: Math.random() * 0.25 + 0.05,
      speedX: (Math.random() - 0.5) * 0.15,
      color: colors[Math.floor(Math.random() * colors.length)],
      twinkle: Math.random() * Math.PI * 2
    });
  }

  // Floating light-ray beams
  const beams = [];
  for (let i = 0; i < 3; i++){
    beams.push({
      x: Math.random() * W,
      width: Math.random() * 200 + 150,
      speed: Math.random() * 0.15 + 0.05,
      opacity: Math.random() * 0.04 + 0.02,
      hueShift: i
    });
  }

  let scrollFactor = 0;
  window.addEventListener('scroll', () => {
    scrollFactor = window.scrollY * 0.02;
  });

  function drawBg(){
    bctx.clearRect(0, 0, W, H);

    // volumetric beams
    beams.forEach(b => {
      b.x += b.speed;
      if (b.x > W + b.width) b.x = -b.width;
      const grad = bctx.createLinearGradient(b.x, 0, b.x + b.width, H);
      grad.addColorStop(0, `rgba(52,245,255,0)`);
      grad.addColorStop(0.5, `rgba(${b.hueShift === 0 ? '52,245,255' : b.hueShift === 1 ? '139,59,255' : '255,207,112'},${b.opacity})`);
      grad.addColorStop(1, `rgba(52,245,255,0)`);
      bctx.fillStyle = grad;
      bctx.fillRect(b.x - b.width/2, 0, b.width, H);
    });

    // particles (dust/sparks)
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX + Math.sin(p.y * 0.01) * 0.1;
      p.twinkle += 0.02;
      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;

      const alpha = (Math.sin(p.twinkle) * 0.3 + 0.5) * p.z;
      bctx.beginPath();
      bctx.arc(p.x, p.y - scrollFactor % H, p.r * p.z * 2, 0, Math.PI * 2);
      bctx.fillStyle = `rgba(${p.color},${alpha})`;
      bctx.shadowBlur = 6 * p.z;
      bctx.shadowColor = `rgba(${p.color},0.9)`;
      bctx.fill();
    });

    requestAnimationFrame(drawBg);
  }
  drawBg();

  /* ---------------------------------------------------
     NAVBAR — scroll state + progress + active link
  --------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const progress = (scrollTop / docHeight) * 100;
    scrollProgress.style.width = progress + '%';

    if (scrollTop > 60) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');

    let current = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 140;
      if (scrollTop >= top) current = sec.getAttribute('id');
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  }, { passive: true });

  // Mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinksWrap = document.getElementById('navLinks');
  navToggle && navToggle.addEventListener('click', () => {
    navLinksWrap.style.display = navLinksWrap.style.display === 'flex' ? 'none' : 'flex';
    navLinksWrap.style.flexDirection = 'column';
    navLinksWrap.style.position = 'fixed';
    navLinksWrap.style.top = '78px';
    navLinksWrap.style.left = '50%';
    navLinksWrap.style.transform = 'translateX(-50%)';
    navLinksWrap.style.background = 'rgba(10,14,26,0.95)';
    navLinksWrap.style.padding = '20px';
    navLinksWrap.style.borderRadius = '20px';
    navLinksWrap.style.border = '1px solid rgba(255,255,255,0.1)';
    navLinksWrap.style.zIndex = '950';
  });

  /* ---------------------------------------------------
     MAGNETIC BUTTONS
  --------------------------------------------------- */
  if (!isTouch){
    document.querySelectorAll('.magnetic-wrap').forEach(wrap => {
      const btn = wrap.querySelector('.btn') || wrap;
      wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
      });
      wrap.addEventListener('mouseleave', () => {
        btn.style.transform = 'translate(0,0)';
      });
    });

    document.querySelectorAll('.nav-cta').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
    });
  }

  /* ---------------------------------------------------
     3D TILT ON CARDS
  --------------------------------------------------- */
  if (!isTouch){
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const inner = card.querySelector('.role-card-inner') || card;
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        inner.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg) translateZ(10px)`;
      });
      card.addEventListener('mouseleave', () => {
        inner.style.transform = `perspective(900px) rotateY(0) rotateX(0) translateZ(0)`;
        inner.style.transition = 'transform .6s cubic-bezier(0.16,1,0.3,1)';
      });
      card.addEventListener('mouseenter', () => {
        inner.style.transition = 'none';
      });
    });

    document.querySelectorAll('[data-tilt-strong]').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = `perspective(1000px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transition = 'transform .7s cubic-bezier(0.16,1,0.3,1)';
        el.style.transform = `perspective(1000px) rotateY(0) rotateX(0)`;
      });
      el.addEventListener('mouseenter', () => { el.style.transition = 'none'; });
    });
  }

  /* ---------------------------------------------------
     HERO PARALLAX SHARDS (mouse-driven depth)
  --------------------------------------------------- */
  if (!isTouch){
    const depthEls = document.querySelectorAll('[data-depth]');
    window.addEventListener('mousemove', (e) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      depthEls.forEach(el => {
        const depth = parseFloat(el.getAttribute('data-depth')) || 0.5;
        el.style.transform = `translate(${dx * 30 * depth}px, ${dy * 30 * depth}px)`;
      });
    });
  }

  /* ---------------------------------------------------
     HERO TITLE CHAR REVEAL
  --------------------------------------------------- */
  function splitTitle(){
    document.querySelectorAll('.hero-title .line span').forEach((el, i) => {
      const text = el.textContent;
      el.innerHTML = text.split('').map((ch, idx) =>
        `<span style="display:inline-block; transform: translateY(120%); opacity:0;" data-char="${idx}">${ch === ' ' ? '&nbsp;' : ch}</span>`
      ).join('');
    });
  }
  splitTitle();

  window.addEventListener('load', () => {
    if (typeof gsap !== 'undefined'){
      gsap.to('.hero-title .line span span', {
        y: 0, opacity: 1,
        duration: 1.1,
        stagger: 0.035,
        ease: 'power4.out',
        delay: 0.5
      });
    }
  });

  /* ---------------------------------------------------
     HERO WORDS CYCLING HIGHLIGHT
  --------------------------------------------------- */
  const heroWords = document.querySelectorAll('.hero-words .word');
  let wordIndex = 0;
  setInterval(() => {
    heroWords.forEach(w => w.classList.remove('active'));
    heroWords[wordIndex].classList.add('active');
    wordIndex = (wordIndex + 1) % heroWords.length;
  }, 1400);

  /* ---------------------------------------------------
     SCROLL REVEAL ANIMATIONS (GSAP ScrollTrigger)
  --------------------------------------------------- */
  function initScrollReveals(){
    if (typeof gsap === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.reveal-up').forEach(el => {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    gsap.utils.toArray('.reveal-scale').forEach(el => {
      gsap.to(el, {
        opacity: 1, scale: 1, duration: 1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    gsap.utils.toArray('.reveal-left').forEach(el => {
      gsap.to(el, {
        opacity: 1, x: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
    });
    gsap.utils.toArray('.reveal-right').forEach(el => {
      gsap.to(el, {
        opacity: 1, x: 0, duration: 1.1, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 82%' }
      });
    });

    // stagger role cards
    gsap.utils.toArray('.roles-grid .role-card').forEach((card, i) => {
      gsap.fromTo(card, { opacity: 0, y: 60, scale: 0.92 }, {
        opacity: 1, y: 0, scale: 1, duration: 0.9, delay: i * 0.08, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%' }
      });
    });

    // process steps stagger
    gsap.utils.toArray('.process-step').forEach((step, i) => {
      gsap.to(step, {
        opacity: 1, y: 0, duration: 0.8, delay: i * 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: step, start: 'top 90%' }
      });
    });

    // Parallax floating objects in role-detail sections
    gsap.utils.toArray('.role-detail-visual').forEach(visual => {
      gsap.to(visual, {
        y: -30,
        scrollTrigger: { trigger: visual, start: 'top bottom', end: 'bottom top', scrub: 1.2 }
      });
    });

    ScrollTrigger.refresh();
  }

  // Fallback: if load already fired
  if (document.readyState === 'complete') initScrollReveals();

  /* ---------------------------------------------------
     FLOATING OBJECTS GENTLE BOB ANIMATION
  --------------------------------------------------- */
  document.querySelectorAll('.floating-object').forEach((el, i) => {
    el.style.animation = `floatBob ${4 + (i % 3)}s ease-in-out ${i * 0.3}s infinite`;
  });
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    @keyframes floatBob {
      0%, 100% { transform: translateY(0) rotate(0deg); }
      50% { transform: translateY(-16px) rotate(3deg); }
    }
  `;
  document.head.appendChild(styleTag);

  /* ---------------------------------------------------
     SMOOTH ANCHOR SCROLL
  --------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e){
      const targetId = this.getAttribute('href');
      if (targetId.length > 1){
        const target = document.querySelector(targetId);
        if (target){
          e.preventDefault();
          window.scrollTo({
            top: target.offsetTop - 90,
            behavior: 'smooth'
          });
          navLinksWrap && (navLinksWrap.style.display = '');
        }
      }
    });
  });

})();
