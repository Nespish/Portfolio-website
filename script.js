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

/* ── GLOCK CANVAS FADE ── */
const glockCanvas = document.getElementById('glock-canvas');

function updateGlockFade() {
  if (!glockCanvas) return;
  const el = document.getElementById('about-me');
  if (!el) return;
  const rect  = el.getBoundingClientRect();
  const vh    = window.innerHeight;
  // начинает fade когда top секции на 60% экрана, заканчивает когда top уходит в -30%
  const progress = (rect.top - (-vh * 0.3)) / (vh * 0.6 - (-vh * 0.3));
  glockCanvas.style.opacity = Math.min(1, Math.max(0, progress));
}
window.addEventListener('scroll', updateGlockFade, { passive: true });
updateGlockFade();

/* ── SCROLL-DRIVEN BLUR WORDS ── */
document.querySelectorAll('.scroll-blur-text').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w =>
    `<span class="scroll-blur-word">${w}</span>`
  ).join(' ');
});

const scrollBlurWords = document.querySelectorAll('.scroll-blur-word');

function updateScrollBlur() {
  const vh = window.innerHeight;
  scrollBlurWords.forEach((word, i) => {
    const rect   = word.getBoundingClientRect();
    const center = rect.top + rect.height / 2;
    const prog   = Math.min(1, Math.max(0, (vh * 0.85 - center) / (vh * 0.3)));
    word.style.opacity = prog;
    word.style.filter  = `blur(${(1 - prog) * 8}px)`;
  });
}

window.addEventListener('scroll', updateScrollBlur, { passive: true });
updateScrollBlur();



/* ── BLUR WORD REVEAL ── */
document.querySelectorAll('.blur-reveal-text').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map((w, i) =>
    `<span class="blur-word" style="transition-delay:${i * 0.06}s">${w}</span>`
  ).join(' ');
});

const blurObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.blur-word').forEach(w => w.classList.add('visible'));
      blurObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.blur-reveal-text').forEach(el => blurObserver.observe(el));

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
    tl.to(glockParts['korobka'].position, { x: 0, x: 0, z: 0.5, duration: 0.3 }, 0);
  }
  if (glockParts['trigger']) {
    tl.to(glockParts['trigger'].position, { x: -0.3, x: -0.6, z: -0.2, duration: 0.3 }, 0);
  }
  if (glockParts['ammo']) {
    tl.to(glockParts['ammo'].position, { x: 0, x: -0.2, z: 1.1, duration: 0.3 }, 0);
  }
  if (glockParts['ammo_body']) {
    tl.to(glockParts['ammo_body'].position, { x: -0.3, x: 0.0, z: 0.1, duration: 0.3 }, 0);
  }
}



// 7. Постоянный рендер: параллакс → freeze → следует за about-me
let glockModel = null;
let glockBaseY  = null;
let glockScrollY = 0;
let glockCurrentY = 0;
const glockFreezeSection = document.getElementById('about-me');

window.addEventListener('scroll', () => { glockScrollY = window.scrollY; }, { passive: true });

function animateGlock() {
  requestAnimationFrame(animateGlock);
  if (glockModel && glockBaseY !== null) {
    const vh         = window.innerHeight;
    const worldPerPx = 4.142 / vh; // 1 пиксель скролла → world units
    const freezeAt   = glockFreezeSection
      ? Math.max(0, glockFreezeSection.offsetTop - vh * 0.5)
      : Infinity;

    let targetY;
    if (glockScrollY <= freezeAt) {
      // Фаза 1: параллакс
      targetY = glockBaseY - glockScrollY * 0.0022;
    } else {
      // Фаза 2: прикреплён к about-me, двигается 1:1 со скроллом
      const frozenY = glockBaseY - freezeAt * 0.0022;
      targetY = frozenY + (glockScrollY - freezeAt) * worldPerPx;
    }

    glockCurrentY += (targetY - glockCurrentY) * 0.05;
    glockModel.position.y = glockCurrentY;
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



/* ══════════════════════════════════════
   FLUID BACKGROUND (WebGL shader)
══════════════════════════════════════ */
(function initFluidBg() {
  const bgCanvas = document.getElementById('bg-glow');
  const gl = bgCanvas.getContext('webgl');
  if (!gl) return;

  const vert = `
    attribute vec2 a_pos;
    void main() { gl_Position = vec4(a_pos, 0., 1.); }
  `;

  const frag = `
    precision highp float;
    uniform float uTime;
    uniform vec2  uRes;
    uniform vec2  uMouse;
    uniform vec2  uMouseRaw;

    vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
    vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
    vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    vec3 fade(vec3 t){return t*t*t*(t*(t*6.-15.)+10.);}

    float cnoise(vec3 P){
      vec3 Pi0=floor(P),Pi1=Pi0+vec3(1.);
      Pi0=mod289(Pi0);Pi1=mod289(Pi1);
      vec3 Pf0=fract(P),Pf1=Pf0-vec3(1.);
      vec4 ix=vec4(Pi0.x,Pi1.x,Pi0.x,Pi1.x);
      vec4 iy=vec4(Pi0.yy,Pi1.yy);
      vec4 iz0=Pi0.zzzz,iz1=Pi1.zzzz;
      vec4 ixy=permute(permute(ix)+iy);
      vec4 ixy0=permute(ixy+iz0),ixy1=permute(ixy+iz1);
      vec4 gx0=ixy0*(1./7.),gy0=fract(floor(gx0)*(1./7.))-.5;
      gx0=fract(gx0);vec4 gz0=vec4(.5)-abs(gx0)-abs(gy0);
      vec4 sz0=step(gz0,vec4(0.));gx0-=sz0*(step(0.,gx0)-.5);gy0-=sz0*(step(0.,gy0)-.5);
      vec4 gx1=ixy1*(1./7.),gy1=fract(floor(gx1)*(1./7.))-.5;
      gx1=fract(gx1);vec4 gz1=vec4(.5)-abs(gx1)-abs(gy1);
      vec4 sz1=step(gz1,vec4(0.));gx1-=sz1*(step(0.,gx1)-.5);gy1-=sz1*(step(0.,gy1)-.5);
      vec3 g000=vec3(gx0.x,gy0.x,gz0.x),g100=vec3(gx0.y,gy0.y,gz0.y);
      vec3 g010=vec3(gx0.z,gy0.z,gz0.z),g110=vec3(gx0.w,gy0.w,gz0.w);
      vec3 g001=vec3(gx1.x,gy1.x,gz1.x),g101=vec3(gx1.y,gy1.y,gz1.y);
      vec3 g011=vec3(gx1.z,gy1.z,gz1.z),g111=vec3(gx1.w,gy1.w,gz1.w);
      vec4 norm0=taylorInvSqrt(vec4(dot(g000,g000),dot(g010,g010),dot(g100,g100),dot(g110,g110)));
      g000*=norm0.x;g010*=norm0.y;g100*=norm0.z;g110*=norm0.w;
      vec4 norm1=taylorInvSqrt(vec4(dot(g001,g001),dot(g011,g011),dot(g101,g101),dot(g111,g111)));
      g001*=norm1.x;g011*=norm1.y;g101*=norm1.z;g111*=norm1.w;
      float n000=dot(g000,Pf0),n100=dot(g100,vec3(Pf1.x,Pf0.yz));
      float n010=dot(g010,vec3(Pf0.x,Pf1.y,Pf0.z)),n110=dot(g110,vec3(Pf1.xy,Pf0.z));
      float n001=dot(g001,vec3(Pf0.xy,Pf1.z)),n101=dot(g101,vec3(Pf1.x,Pf0.y,Pf1.z));
      float n011=dot(g011,vec3(Pf0.x,Pf1.yz)),n111=dot(g111,Pf1);
      vec3 fade_xyz=fade(Pf0);
      vec4 n_z=mix(vec4(n000,n100,n010,n110),vec4(n001,n101,n011,n111),fade_xyz.z);
      vec2 n_yz=mix(n_z.xy,n_z.zw,fade_xyz.y);
      return 2.2*mix(n_yz.x,n_yz.y,fade_xyz.x);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      vec2 p  = uv * 2. - 1.;
      p.x    *= uRes.x / uRes.y;

      float t  = uTime * 0.18;
      vec2  m  = uMouse    * vec2(uRes.x / uRes.y, 1.);
      vec2  mr = uMouseRaw * vec2(uRes.x / uRes.y, 1.);

      /* пятно курсора */
      float cursorDist = length(p - mr);
      float angle  = atan(p.y - mr.y, p.x - mr.x);
      float wobble = cnoise(vec3(cos(angle)*1.5, sin(angle)*1.5, t*2.)) * 0.12;
      float cursorBlob = smoothstep(0.55 + wobble, 0.05, cursorDist);

      /* domain warp */
      vec2 warp = vec2(
        cnoise(vec3(p * 1.3 + t * 0.3,  t * 0.2)),
        cnoise(vec3(p * 1.3 - t * 0.25 + 4., t * 0.18))
      ) * 0.55;
      float mInf = smoothstep(1.0, 0.0, length(p - mr));
      warp += (p - mr) * mInf * 0.15;

      /* noise layers */
      float n1 = cnoise(vec3(p*1.1  + vec2( t*.4,  t*.25),  t*.3));
      float n2 = cnoise(vec3(p*2.1  + vec2(-t*.3,  t*.5 ),  t*.2+5.));
      float n3 = cnoise(vec3(p*0.7  + vec2( t*.2, -t*.35) + m*0.3, t*.15+2.));
      float n4 = cnoise(vec3(p*3.5  + vec2( t*.6,  t*.4 ),  t*.4+8.));
      float n5 = cnoise(vec3((p+warp)*1.5      + m*0.4, t*.25+1.));
      float n6 = cnoise(vec3((p+warp*1.4)*2.2  - t*.2,  t*.3+3.));

      float h = n1*.3 + n2*.2 + n3*.25 + n4*.08 + n5*.12 + n6*.05;
      h = h * 0.5 + 0.5;
      h = mix(h, 0.85, cursorBlob * 0.7);

      /* нормаль через числовую производную */
      float eps = 0.004;
      float hL = cnoise(vec3((p+vec2(-eps,0.)+warp)*1.5+m*.4,t*.25+1.))*.12 + cnoise(vec3(p*1.1+vec2(-eps,0.)+vec2(t*.4,t*.25),t*.3))*.3 + cnoise(vec3(p*2.1+vec2(-eps,0.)+vec2(-t*.3,t*.5),t*.2+5.))*.2;
      float hR = cnoise(vec3((p+vec2( eps,0.)+warp)*1.5+m*.4,t*.25+1.))*.12 + cnoise(vec3(p*1.1+vec2( eps,0.)+vec2(t*.4,t*.25),t*.3))*.3 + cnoise(vec3(p*2.1+vec2( eps,0.)+vec2(-t*.3,t*.5),t*.2+5.))*.2;
      float hD = cnoise(vec3((p+vec2(0.,-eps)+warp)*1.5+m*.4,t*.25+1.))*.12 + cnoise(vec3(p*1.1+vec2(0.,-eps)+vec2(t*.4,t*.25),t*.3))*.3 + cnoise(vec3(p*2.1+vec2(0.,-eps)+vec2(-t*.3,t*.5),t*.2+5.))*.2;
      float hU = cnoise(vec3((p+vec2(0., eps)+warp)*1.5+m*.4,t*.25+1.))*.12 + cnoise(vec3(p*1.1+vec2(0., eps)+vec2(t*.4,t*.25),t*.3))*.3 + cnoise(vec3(p*2.1+vec2(0., eps)+vec2(-t*.3,t*.5),t*.2+5.))*.2;

      float cL = smoothstep(0.55+wobble,0.05,length(p+vec2(-eps,0.)-mr));
      float cR = smoothstep(0.55+wobble,0.05,length(p+vec2( eps,0.)-mr));
      float cD = smoothstep(0.55+wobble,0.05,length(p+vec2(0.,-eps)-mr));
      float cU = smoothstep(0.55+wobble,0.05,length(p+vec2(0., eps)-mr));

      vec3 normal = normalize(vec3(
        ((hR+cR*.5)-(hL+cL*.5))/(2.*eps)*.08,
        ((hU+cU*.5)-(hD+cD*.5))/(2.*eps)*.08,
        1.0
      ));

      /* освещение */
      vec3 lA   = normalize(vec3(0.8, 1.2, 2.0));
      vec3 lM   = normalize(vec3(mr.x*1.5, mr.y*1.5, 1.2));
      vec3 view = vec3(0.,0.,1.);

      float diffA   = max(dot(normal,lA),0.);
      float diffM   = max(dot(normal,lM),0.)*.8;
      float specA   = pow(max(dot(reflect(-lA,normal),view),0.),40.)*.9;
      float specM   = pow(max(dot(reflect(-lM,normal),view),0.),60.)*.8;
      float fresnel = pow(1.-max(dot(normal,view),0.),4.)*.3;

      float lighting = diffA*.5 + diffM + specA + specM + fresnel;
      float base = h*0.06 + 0.005;
      float col  = clamp(base + lighting*0.14, 0., 1.);

      col = clamp(col + pow(smoothstep(0.25,0.0,cursorDist),2.)*0.12, 0.,1.);

      float vig = 1. - smoothstep(0.5, 1.4, length(p*.7));
      col *= mix(0.02, 0.65, vig);

      float grain = fract(sin(dot(gl_FragCoord.xy + uTime*100., vec2(12.9898,78.233)))*43758.5453);
      col += (grain-.5)*.025;

      float r = col * 0.80;
      float g = col * 0.75;
      float b = col * 1.00;
      gl_FragColor = vec4(r, g, b, 1.0);
    }
  `;

  /* compile */
  function mkShader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, mkShader(gl.VERTEX_SHADER,   vert));
  gl.attachShader(prog, mkShader(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uTime_     = gl.getUniformLocation(prog, 'uTime');
  const uRes_      = gl.getUniformLocation(prog, 'uRes');
  const uMouse_    = gl.getUniformLocation(prog, 'uMouse');
  const uMouseRaw_ = gl.getUniformLocation(prog, 'uMouseRaw');

  /* mouse — переиспользуем уже существующие mouseX/mouseY из cursor-кода */
  const bgSmooth = { x: 0, y: 0 };
  const bgRaw    = { x: 0, y: 0 };
  const bgMouse  = { x: 0, y: 0 };

  document.addEventListener('mousemove', (e) => {
    bgMouse.x =  (e.clientX / window.innerWidth  - 0.5) * 2;
    bgMouse.y = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  function resizeBg() {
    bgCanvas.width  = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    gl.viewport(0, 0, bgCanvas.width, bgCanvas.height);
  }
  resizeBg();
  window.addEventListener('resize', resizeBg);

  let bgT = 0;
  function bgLoop() {
    requestAnimationFrame(bgLoop);
    bgT += 0.016;
    bgSmooth.x += (bgMouse.x - bgSmooth.x) * 0.035;
    bgSmooth.y += (bgMouse.y - bgSmooth.y) * 0.035;
    bgRaw.x    += (bgMouse.x - bgRaw.x)    * 0.12;
    bgRaw.y    += (bgMouse.y - bgRaw.y)    * 0.12;

    gl.uniform1f(uTime_,     bgT);
    gl.uniform2f(uRes_,      bgCanvas.width, bgCanvas.height);
    gl.uniform2f(uMouse_,    bgSmooth.x, bgSmooth.y);
    gl.uniform2f(uMouseRaw_, bgRaw.x,    bgRaw.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  bgLoop();
})();