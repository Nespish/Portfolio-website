/* ═══════════════════════════════════════
   NESPISH PORTFOLIO — script.js
═══════════════════════════════════════ */

/* ── CURSOR ── */
const cursorDot    = document.getElementById('cursor-dot');
const cursorCircle = document.getElementById('cursor-circle');

let mouseX = 0, mouseY = 0;
let circleX = 0, circleY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX + 'px';
  cursorDot.style.top  = mouseY + 'px';
});

// Lagging circle
function animateCircle() {
  circleX += (mouseX - circleX) * 0.1;
  circleY += (mouseY - circleY) * 0.1;
  cursorCircle.style.left = circleX + 'px';
  cursorCircle.style.top  = circleY + 'px';
  requestAnimationFrame(animateCircle);
}
animateCircle();

// Grow on interactive elements
document.querySelectorAll('a, .work-item, .comm-row, button').forEach(el => {
  el.addEventListener('mouseenter', () => cursorCircle.classList.add('big'));
  el.addEventListener('mouseleave', () => cursorCircle.classList.remove('big'));
});


/* ── WORK PREVIEW (follows mouse) ── */
const preview      = document.getElementById('work-preview');
const previewImg   = document.getElementById('work-preview-img');
const previewLabel = document.getElementById('work-preview-label');

// Preview follows mouse with slight offset
document.addEventListener('mousemove', (e) => {
  if (preview) {
    preview.style.left = (e.clientX + 28) + 'px';
    preview.style.top  = (e.clientY - 70) + 'px';
  }
});

document.querySelectorAll('.work-item').forEach(item => {
  const imgSrc = item.dataset.previewImg;
  const label  = item.dataset.previewLabel || 'image';

  item.addEventListener('mouseenter', () => {
    if (imgSrc) {
      previewImg.src = imgSrc;
      previewImg.style.display = 'block';
      previewLabel.style.display = 'none';
    } else {
      previewImg.style.display = 'none';
      previewLabel.style.display = 'flex';
      previewLabel.textContent = label;
    }
    preview.classList.add('show');
  });

  item.addEventListener('mouseleave', () => {
    preview.classList.remove('show');
  });
});


/* ── SCROLL REVEAL ── */
const revealEls = document.querySelectorAll('[data-reveal]');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.revealDelay || 0;
      entry.target.style.transitionDelay = delay + 's';
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

revealEls.forEach(el => revealObserver.observe(el));


/* ── ACTIVE NAV LINK on scroll ── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a');

const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => link.style.color = '');
      const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if (active) active.style.color = 'var(--fg)';
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => navObserver.observe(s));


/* ── SNOW ── */
const snowCanvas = document.getElementById('snow-canvas');
const snowCtx = snowCanvas.getContext('2d');
let flakes = [];
const FLAKE_COUNT = 22;

function resizeSnow() {
  snowCanvas.width  = snowCanvas.offsetWidth;
  snowCanvas.height = snowCanvas.offsetHeight;
}
resizeSnow();
window.addEventListener('resize', resizeSnow);

for (let i = 0; i < FLAKE_COUNT; i++) {
  flakes.push({
    x:     Math.random() * window.innerWidth,
    y:     Math.random() * window.innerHeight,
    r:     Math.random() * 2 + 0.5,
    speed: Math.random() * 0.2,
    drift: (Math.random() - 0.5) * 0.4,
  });
}

function drawSnow() {
  snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  const h = snowCanvas.height;

  for (const f of flakes) {
    const opacityByY = f.y / h;
    snowCtx.beginPath();
    snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    snowCtx.fillStyle = `rgba(232, 228, 222, ${opacityByY * 0.85})`;
    snowCtx.fill();

    f.y += f.speed;
    f.x += f.drift;
    if (f.y > h) { f.y = 0; f.x = Math.random() * snowCanvas.width; }
    if (f.x > snowCanvas.width) f.x = 0;
    if (f.x < 0) f.x = snowCanvas.width;
  }
  requestAnimationFrame(drawSnow);
}
drawSnow();

/* ── HERO NAME BLUR ── */
const heroName = document.querySelector('.text-reveal');
if (heroName) {
  heroName.style.position = 'relative';
  const blurClone = heroName.cloneNode(true);
  blurClone.classList.add('hero-name-blur');
  blurClone.removeAttribute('data-reveal');
  blurClone.setAttribute('aria-hidden', 'true');
  heroName.appendChild(blurClone);
}

/* ── TIMELINE SCROLL LINE ── */
const tlSection  = document.getElementById('timeline');
const tlFill     = document.getElementById('tl-line-fill');
const tlDot      = document.getElementById('tl-glow-dot');
const tlLine     = tlFill ? tlFill.parentElement : null;

function updateTimeline() {
  if (!tlSection || !tlFill || !tlDot || !tlLine) return;
  const rect   = tlSection.getBoundingClientRect();
  const sectH  = tlSection.offsetHeight;
  const lineH  = tlLine.offsetHeight;
  const vh     = window.innerHeight;

  const scrolled = vh - rect.top;
  const progress = Math.max(0, Math.min(1, scrolled / (vh + sectH * 0.5)));
  const eased    = Math.pow(progress, 2);
  const fillH    = Math.min(eased * sectH, lineH);

  tlFill.style.height = fillH + 'px';
  tlDot.style.top     = fillH + 'px';
}
window.addEventListener('scroll', updateTimeline, { passive: true });
updateTimeline();

/* ── TIMELINE ITEM SCROLL OPACITY ── */
const tlItems = document.querySelectorAll('.tl-item');
const TL_FADE_RANGE = 180;

function updateTlOpacity() {
  const vh = window.innerHeight;
  tlItems.forEach(item => {
    const rect = item.getBoundingClientRect();
    const itemCenter = rect.top + rect.height / 2;
    const progress = (vh - itemCenter) / (vh / 2);
    item.style.opacity = Math.min(1, Math.max(0, progress));
  });
}

window.addEventListener('scroll', updateTlOpacity, { passive: true });
updateTlOpacity();

/* ── HERO PARALLAX + TAGLINE FADE ── */
const heroTextReveal = document.querySelector('.text-reveal');
const heroTagline    = document.querySelector('.hero-tagline');

function updateHeroParallax() {
  if (heroTextReveal) {
    heroTextReveal.style.transform = `translateY(${window.scrollY * 0.35}px)`;
  }
  if (heroTagline) {
    heroTagline.style.opacity = Math.max(0, 1 - window.scrollY / 250);
  }
}

window.addEventListener('scroll', updateHeroParallax, { passive: true });

/* ── SMOOTH SCROLL for nav links ── */
navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(link.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// 1. Регистрируем плагин скролла
gsap.registerPlugin(ScrollTrigger);

// 2. Создаем сцену внутри твоего сайта
const scene = new THREE.Scene();
const canvas = document.getElementById('glock-canvas');

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 10);
camera.position.set(0, 0, 5); // Отодвигаем камеру, чтобы видеть модель

const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0); // прозрачный фон

// 3. Свет
const ambientLight = new THREE.AmbientLight(0xffffff, 3);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 5);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xffffff, 3);
fillLight.position.set(-5, -2, 5);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xe8e4de, 2);
rimLight.position.set(0, -10, -5);
scene.add(rimLight);

// 4. Сборщик деталей
let glockParts = {};

// 5. Загружаем модельку из твоей папки assets
const loader = new THREE.GLTFLoader();
loader.load(
  'assets/glock.glb', // Путь к файлу
  (gltf) => {
    const model = gltf.scene;
    scene.add(model);

    // Сначала поворот, потом масштаб и центровка
    model.rotation.set(-Math.PI / 1.5, -Math.PI / 3.6, 0.3);

    const box1 = new THREE.Box3().setFromObject(model);
    const size1 = box1.getSize(new THREE.Vector3());
    const maxDim = Math.max(size1.x, size1.y, size1.z);
    model.scale.setScalar(3 / maxDim);

    const box2 = new THREE.Box3().setFromObject(model);
    const center = box2.getCenter(new THREE.Vector3());
    model.position.sub(center);
    model.position.x -= 1.8;
    model.position.y += 0.5;
    glockModel = model;
    glockBaseY = model.position.y;

    // Находим все детали
    model.traverse((child) => {
      if (child.isMesh) {
        glockParts[child.name] = child;
      }
    });

    console.log('Найденные детали Глока:', glockParts);
    
    // Включаем скролл-анимацию
    initGlockScroll();
  }
);

// 6. Сама магия разборки
function initGlockScroll() {
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: "#hero",
      start: "top top",
      endTrigger: "#timeline",
      end: "bottom bottom",
      scrub: 1,
    }
  });

  // Настройка осей (пример для твоих названий деталей):
  // Юзай '.position.y' (вверх/вниз), '.position.x' (влево/вправо) или '.position.z' (вперед/назад)
  
  // локальный Y = мировой Z (к камере) после rotation.x = -PI/2
  if (glockParts['magazine']) {
    tl.to(glockParts['magazine'].position, { x: 0.3, x: -0.5, z: -0.8, duration: 0.3 }, 0);
  }
  if (glockParts['korobka']) {
    tl.to(glockParts['korobka'].position, { x: 0.3, x: -0.01, z: 0, duration: 0.3 }, 0);
  }
  if (glockParts['trigger']) {
    tl.to(glockParts['trigger'].position, { x: -0.3, x: -0.1, z: -0.2, duration: 0.3 }, 0);
  }
  if (glockParts['ammo']) {
    tl.to(glockParts['ammo'].position, { x: 0, x: 0, z: 0.8, duration: 0.3 }, 0);
  }
  if (glockParts['ammo_body']) {
    tl.to(glockParts['ammo_body'].position, { x: -0.3, x: 0.0, z: 0.1, duration: 0.3 }, 0);
  }
}



// 7. Постоянный рендер + параллакс с задержкой
let glockParallaxTarget = 0;
let glockParallaxCurrent = 0;
let glockModel = null;
let glockBaseY = null;

window.addEventListener('scroll', () => {
  glockParallaxTarget = window.scrollY * 0.0035;
}, { passive: true });

function animateGlock() {
  requestAnimationFrame(animateGlock);
  if (glockModel && glockBaseY !== null) {
    glockParallaxCurrent += (glockParallaxTarget - glockParallaxCurrent) * 0.06;
    glockModel.position.y = glockBaseY - glockParallaxCurrent;
  }
  renderer.render(scene, camera);
}
animateGlock();

// 8. Ресайз
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});