let TRACKS = [], SHOWCASES = [];
const dataReady = fetch(`data.json?v=${Date.now()}`, { cache: 'no-store' })
  .then((r) => r.json())
  .then((d) => {
    TRACKS = (d.songs || []).map((x) => ({ src: x.file, title: x.title, artist: x.artist || '' }));
    SHOWCASES = d.showcases || [];
  })
  .catch((err) => console.warn('No se pudo leer data.json (usa un servidor local):', err));

const VIEWS = { namespace: 'l8z4-site', key: 'visits', base: 139 };

const LANGS = {
  en: { name: 'English',   enter: 'click to enter',        role: 'developer',     now: 'Now playing',     views: 'views',          prev: 'Previous',   play: 'Play / Pause',     next: 'Next',       volume: 'Volume',      language: 'Language' },
  es: { name: 'Español',   enter: 'click para entrar',     role: 'desarrollador', now: 'Ahora suena',     views: 'visitas',        prev: 'Anterior',   play: 'Reproducir / Pausa', next: 'Siguiente', volume: 'Volumen',     language: 'Idioma' },
  pt: { name: 'Português', enter: 'clique para entrar',    role: 'desenvolvedor', now: 'Tocando agora',   views: 'visualizações',  prev: 'Anterior',   play: 'Tocar / Pausar',   next: 'Próxima',    volume: 'Volume',      language: 'Idioma' },
  fr: { name: 'Français',  enter: 'cliquez pour entrer',   role: 'développeur',   now: 'En lecture',      views: 'vues',           prev: 'Précédent',  play: 'Lecture / Pause',  next: 'Suivant',    volume: 'Volume',      language: 'Langue' },
  de: { name: 'Deutsch',   enter: 'klicken zum Eintreten', role: 'Entwickler',    now: 'Spielt gerade',   views: 'Aufrufe',        prev: 'Zurück',     play: 'Wiedergabe / Pause', next: 'Weiter',   volume: 'Lautstärke',  language: 'Sprache' },
  it: { name: 'Italiano',  enter: 'clicca per entrare',    role: 'sviluppatore',  now: 'In riproduzione', views: 'visite',         prev: 'Precedente', play: 'Riproduci / Pausa', next: 'Successivo', volume: 'Volume',     language: 'Lingua' },
  ja: { name: '日本語',     enter: 'クリックして入る',          role: '開発者',         now: '再生中',           views: '閲覧数',          prev: '前へ',        play: '再生 / 一時停止',     next: '次へ',        volume: '音量',         language: '言語' },
  ko: { name: '한국어',     enter: '클릭하여 입장',            role: '개발자',         now: '재생 중',          views: '조회수',          prev: '이전',        play: '재생 / 일시정지',     next: '다음',        volume: '볼륨',         language: '언어' },
  ru: { name: 'Русский',   enter: 'нажмите, чтобы войти',  role: 'разработчик',   now: 'Сейчас играет',   views: 'просмотры',      prev: 'Назад',      play: 'Пуск / Пауза',     next: 'Далее',      volume: 'Громкость',   language: 'Язык' },
  zh: { name: '中文',       enter: '点击进入',                role: '开发者',         now: '正在播放',          views: '访问量',          prev: '上一首',       play: '播放 / 暂停',        next: '下一首',       volume: '音量',         language: '语言' },
};

const EXTRA = {
  en: { projects: 'Projects',  built: 'Built with' },
  es: { projects: 'Proyectos', built: 'Hecho con' },
  pt: { projects: 'Projetos',  built: 'Feito com' },
  fr: { projects: 'Projets',   built: 'Créé avec' },
  de: { projects: 'Projekte',  built: 'Gebaut mit' },
  it: { projects: 'Progetti',  built: 'Creato con' },
  ja: { projects: 'プロジェクト', built: '使用技術' },
  ko: { projects: '프로젝트',    built: '사용 기술' },
  ru: { projects: 'Проекты',   built: 'Сделано на' },
  zh: { projects: '项目',       built: '构建工具' },
};

const CLOSE = { en: 'Close', es: 'Cerrar', pt: 'Fechar', fr: 'Fermer', de: 'Schließen', it: 'Chiudi', ja: '閉じる', ko: '닫기', ru: 'Закрыть', zh: '关闭' };
for (const k in EXTRA) EXTRA[k].close = CLOSE[k];

const $ = (id) => document.getElementById(id);
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
};

const langEl = $('lang'), langBtn = $('lang-btn'), langMenu = $('lang-menu'), langCode = $('lang-code');
let currentLang = 'en';

function applyLang(code) {
  if (!LANGS[code]) code = 'en';
  currentLang = code;
  const dict = { ...LANGS[code], ...EXTRA[code] };

  document.documentElement.lang = code;
  langCode.textContent = code.toUpperCase();

  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = dict[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', dict[el.dataset.i18nAria]));

  langMenu.querySelectorAll('li').forEach((li) => li.classList.toggle('active', li.dataset.code === code));
  store.set('l8z4_lang', code);
  window.dispatchEvent(new Event('langchange'));
}

function buildLangMenu() {
  langMenu.innerHTML = Object.entries(LANGS)
    .map(([code, d]) => `<li role="menuitem" data-code="${code}">${d.name}<small>${code.toUpperCase()}</small></li>`)
    .join('');
}

function toggleLang(open) {
  const isOpen = open ?? !langEl.classList.contains('open');
  langEl.classList.toggle('open', isOpen);
  langBtn.setAttribute('aria-expanded', isOpen);
}

langBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleLang(); });
langMenu.addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  applyLang(li.dataset.code);
  toggleLang(false);
});
document.addEventListener('click', () => toggleLang(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleLang(false); });

buildLangMenu();
applyLang(store.get('l8z4_lang') || 'en');

const audio = $('audio');
const titleEl = $('title'), artistEl = $('artist'), countEl = $('count');
const fill = $('fill'), bar = $('bar'), curEl = $('cur'), durEl = $('dur');
const toast = $('toast'), toastText = $('toast-text'), volEl = $('vol');

const FADE_IN = 1800, FADE_OUT = 900;
let index = 0, master = 0.6, gain = 0;
let order = [], pos = 0;

function shuffle(avoid) {
  order = TRACKS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (avoid !== undefined && order.length > 1 && order[0] === avoid) [order[0], order[1]] = [order[1], order[0]];
}
let fadeId = 0, switchId = 0, endFading = false, started = false, pausing = false, toastTimer;

const applyVolume = () => { audio.volume = Math.max(0, Math.min(1, gain * master)); };
const fmt = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '0:00');
const label = (t) => (t.artist ? `${t.title} — ${t.artist}` : t.title);

function fadeTo(target, ms) {
  const id = ++fadeId, from = gain, t0 = performance.now();
  return new Promise((resolve) => {
    (function step(now) {
      if (id !== fadeId) return resolve();
      const t = Math.min((now - t0) / ms, 1);
      gain = from + (target - from) * t;
      applyVolume();
      t < 1 ? requestAnimationFrame(step) : resolve();
    })(t0);
  });
}

function setPlayingUI(on) {
  document.body.classList.toggle('playing', on);
  $('i-play').toggleAttribute('hidden', on);
  $('i-pause').toggleAttribute('hidden', !on);
}

function showToast() {
  toastText.textContent = label(TRACKS[index]);
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4000);
}

function updateInfo() {
  const t = TRACKS[index];
  titleEl.classList.add('fading');
  artistEl.classList.add('fading');
  setTimeout(() => {
    titleEl.textContent = t.title;
    artistEl.textContent = t.artist;
    countEl.textContent = `${pos + 1} / ${TRACKS.length}`;
    titleEl.classList.remove('fading');
    artistEl.classList.remove('fading');
  }, 350);
}

async function go(i) {
  await dataReady;
  if (!TRACKS.length) return;
  const mine = ++switchId;
  if (started && !audio.paused) await fadeTo(0, FADE_OUT);
  if (mine !== switchId) return;
  pausing = false;

  if (!order.length) shuffle();
  if (i >= order.length) { shuffle(index); i = 0; }
  if (i < 0) i = order.length - 1;
  pos = i;
  index = order[pos];
  endFading = false;
  started = true;

  audio.src = TRACKS[index].src;
  gain = 0;
  applyVolume();
  updateInfo();
  fill.style.width = '0%';
  curEl.textContent = '0:00';
  durEl.textContent = '0:00';

  try { await audio.play(); setPlayingUI(true); }
  catch { setPlayingUI(false); return; }

  showToast();
  fadeTo(1, FADE_IN);
}

async function togglePlay() {
  if (!started) return go(pos);
  if (audio.paused || pausing) {
    pausing = false;
    try { await audio.play(); } catch { return; }
    setPlayingUI(true);
    fadeTo(1, 600);
  } else {
    pausing = true;
    setPlayingUI(false);
    await fadeTo(0, 400);
    if (!pausing) return;
    pausing = false;
    audio.pause();
  }
}

$('play').addEventListener('click', togglePlay);
$('next').addEventListener('click', () => go(pos + 1));
$('prev').addEventListener('click', () => go(audio.currentTime > 4 ? pos : pos - 1));

audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;
  fill.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
  curEl.textContent = fmt(audio.currentTime);
  durEl.textContent = fmt(audio.duration);

  if (!endFading && !audio.paused && audio.duration - audio.currentTime < 1.6) {
    endFading = true;
    fadeTo(0, 1500);
  }
});
audio.addEventListener('ended', () => go(pos + 1));

bar.addEventListener('click', (e) => {
  if (!audio.duration) return;
  const r = bar.getBoundingClientRect();
  audio.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * audio.duration;
  if (endFading) { endFading = false; fadeTo(1, 300); }
});

const paintVolume = () => volEl.style.setProperty('--v', `${volEl.value}%`);
volEl.addEventListener('input', () => { master = volEl.value / 100; applyVolume(); paintVolume(); });
paintVolume();

document.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' || !started) return;
  e.preventDefault();
  if (!e.repeat && !screaming) togglePlay();
});

document.addEventListener('keyup', (e) => { if (e.code === 'Space' && started) e.preventDefault(); });
$('enter').tabIndex = 0;
$('enter').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('enter').click(); });

$('enter').addEventListener('click', () => {
  $('enter').classList.add('hide');
  document.body.classList.add('entered');
  setTimeout(() => document.body.classList.add('ready'), 3500);
  go(0);
});

const viewsEl = $('views-count');

async function requestCount(hit) {
  const { namespace: ns, key } = VIEWS;
  const endpoints = [
    { url: `https://abacus.jasoncameron.dev/${hit ? 'hit' : 'get'}/${ns}/${key}`, read: (d) => d.value },
    { url: `https://api.counterapi.dev/v1/${ns}/${key}${hit ? '/up' : ''}`,         read: (d) => d.count },
  ];
  for (const { url, read } of endpoints) {
    try {
      const res = await fetch(url);
      if (res.status === 404 && !hit) return 0;
      if (!res.ok) continue;
      const n = Number(read(await res.json()));
      if (Number.isFinite(n)) return n;
    } catch {}
  }
  return null;
}

function countUp(el, to, ms = 1400) {
  const t0 = performance.now();
  (function step(now) {
    const t = Math.min((now - t0) / ms, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3))).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  })(t0);
}

(async function initViews() {
  const visited = store.get('l8z4_visited') === '1';
  let value = await requestCount(!visited);

  if (value === null) {
    const local = Number(store.get('l8z4_local') || 0) + (visited ? 0 : 1);
    store.set('l8z4_local', local);
    value = local;
  }
  store.set('l8z4_visited', '1');
  countUp(viewsEl, VIEWS.base + value);
})();

document.addEventListener('pointerdown', (e) => {
  const target = e.target.closest('.fx');
  if (!target) return;
  const r = target.getBoundingClientRect();
  const ripple = document.createElement('span');
  ripple.className = 'ripple';
  ripple.style.left = `${e.clientX - r.left}px`;
  ripple.style.top = `${e.clientY - r.top}px`;
  target.appendChild(ripple);
  ripple.addEventListener('animationend', () => ripple.remove());
});

if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const cursor = $('cursor');
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;

  document.body.classList.add('has-cursor');

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    document.body.classList.add('cursor-on');
  });
  document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));
  document.addEventListener('mousedown', () => cursor.classList.add('down'));
  document.addEventListener('mouseup',   () => cursor.classList.remove('down'));
  document.addEventListener('mouseover', (e) => {
    cursor.classList.toggle('hover', !!e.target.closest('a, button, li, .bar, input, #enter, .slide'));
  });

  (function loop() {
    cx += (mx - cx) * 0.2;
    cy += (my - cy) * 0.2;
    cursor.style.transform = `translate(${cx}px, ${cy}px)`;
    requestAnimationFrame(loop);
  })();
}

const pick = (v) => (v && typeof v === 'object' && !Array.isArray(v)) ? (v[currentLang] || v.en || Object.values(v)[0] || '') : (v || '');

dataReady.then(() => {
  const root = $('projects'), track = $('track'), desc = $('s-desc'), tags = $('s-tags'), ttl = $('s-title');
  const n = SHOWCASES.length;
  countEl.textContent = `1 / ${TRACKS.length}`;
  if (!n) return;

  root.hidden = false;
  track.innerHTML = SHOWCASES.map((s, i) =>
    `<figure class="slide" data-i="${i}"><img src="${s.image}" alt="${s.title || ''}" draggable="false" loading="lazy"></figure>`
  ).join('');
  const slides = [...track.children];
  let cur = 0, dragX = null, moved = false;

  function info() {
    const s = SHOWCASES[cur];
    const built = [].concat(s.buildWith || s.build_with || []);
    ttl.textContent = s.title || '';
    desc.textContent = pick(s.description);
    tags.innerHTML = built.length
      ? `<small>${EXTRA[currentLang].built}</small>` + built.map((b) => `<span>${b}</span>`).join('')
      : '';
  }

  function layout() {
    slides.forEach((el, i) => {
      let d = i - cur;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const a = Math.abs(d);
      el.style.transform = `translate(-50%, -50%) translateX(${d * 62}%) translateZ(${-a * 150}px) scale(${1 - a * 0.06})`;
      el.style.zIndex = 10 - a;
      el.style.opacity = a > 2 ? 0 : 1 - a * 0.3;
      el.style.pointerEvents = a > 2 ? 'none' : 'auto';
      el.classList.toggle('active', d === 0);
    });
  }

  function show(i) {
    cur = (i + n) % n;
    layout();
    root.classList.add('swap');
    setTimeout(() => { info(); root.classList.remove('swap'); }, 220);
    start();
  }

  const AUTO_MS = 4000;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hover = false, timer, modalOpen = false;
  function stop() { clearInterval(timer); }
  function start() {
    stop();
    if (n < 2 || hover || reduced || modalOpen) return;
    timer = setInterval(() => { if (!document.hidden) show(cur + 1); }, AUTO_MS);
  }
  root.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hover = true; stop(); } });
  root.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { hover = false; start(); } });

  const modal = $('modal'), mImg = $('m-img'), mThumbs = $('m-thumbs');
  let shots = [];

  const tagsHTML = (s) => {
    const built = [].concat(s.buildWith || s.build_with || []);
    return built.length ? `<small>${EXTRA[currentLang].built}</small>` + built.map((b) => `<span>${b}</span>`).join('') : '';
  };
  function fillModalText() {
    const s = SHOWCASES[cur];
    $('m-title').textContent = s.title || '';
    $('m-desc').textContent = pick(s.details) || pick(s.description);
    $('m-tags').innerHTML = tagsHTML(s);
  }
  function setShot(i) {
    mImg.src = shots[i];
    mThumbs.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i));
  }
  function openModal() {
    const s = SHOWCASES[cur];
    shots = [s.image, ...(s.gallery || [])];
    mThumbs.innerHTML = shots.length > 1
      ? shots.map((src, i) => `<button type="button" class="fx" data-i="${i}"><img src="${src}" alt="" draggable="false"></button>`).join('')
      : '';
    mImg.alt = s.title || '';
    fillModalText();
    setShot(0);
    modalOpen = true;
    stop();
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    modal.querySelector('.modal-card').scrollTop = 0;
  }
  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    start();
  }
  mThumbs.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) setShot(+b.dataset.i);
  });
  $('m-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  track.addEventListener('click', (e) => {
    const el = e.target.closest('.slide');
    if (!el || moved) return;
    if (+el.dataset.i !== cur) show(+el.dataset.i);
    else openModal();
  });
  track.addEventListener('pointerdown', (e) => { dragX = e.clientX; moved = false; });
  track.addEventListener('pointercancel', () => { dragX = null; });
  window.addEventListener('pointerup', (e) => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null;
    if (Math.abs(dx) > 40) { moved = true; show(cur + (dx < 0 ? 1 : -1)); }
  });
  $('s-prev').addEventListener('click', () => show(cur - 1));
  $('s-next').addEventListener('click', () => show(cur + 1));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeModal();
    if (modalOpen || e.target.matches('input')) return;
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  window.addEventListener('langchange', () => { info(); if (modalOpen) fillModalText(); });

  root.classList.toggle('single', n < 2);
  layout();
  info();
  start();
});

/* 
source by : l8z4 
discord : https://discord.gg/cs7Jhuqaxd 
*/
