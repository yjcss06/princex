const pages = ['home', 'world', 'ascension', 'character', 'undead'];

// 어센션 캐릭터: 이름/대사/소개는 -logo 이미지에 들어 있음. color 는 상세 페이지 강조색
// fx: 이미지 폭 중 몸통 중심 위치(무기·이펙트 제외), s: 키 보정(머리 위 이펙트가 큰 캐릭터)
// ffx/pfx: 상세 페이지 전신/상반신에서만 따로 쓰는 중심 위치, py: 상반신을 위로 올리는 정도(이미지 높이 비율)
const ascension = [
  { id: 'kain', name: '카인', en: 'KAIN', color: '#b3203a', fx: .41 },
  { id: 'persephone', name: '페르세포네', en: 'PERSEPHONE', color: '#8a3fc8', fx: .48, s: 1.04, ffx: .4 },
  { id: 'asura', name: '아수라', en: 'ASURA', color: '#d2561e', fx: .5, s: 1.1, py: -.04 },
  { id: 'ishtar', name: '이슈타르', en: 'ISHTAR', color: '#1f9a86', fx: .47, s: 1.05, pfx: .6 },
  { id: 'hades', name: '하데스', en: 'HADES', color: '#2f7fd6', fx: .42, s: 1.08, py: -.08 },
];
const undead = [
  { id: 'remnant', color: '#3f7fc0', ar: .668, fx: .47, h: 119, name: 'REMNANT', desc: '죽음 이후에도 육체와 기억을 보존한 존재들. 강한 집념으로 영혼을 육체에 속박하여 부패와 소멸을 거부한다.' },
  { id: 'ravager', color: '#b8453a', ar: .713, fx: .4, h: 104, name: 'RAVAGER', desc: '부패한 육신에 생존 본능만이 남은 존재들. 끝없는 굶주림에 사로잡혀 타인의 생명력을 탐한다.' },
  { id: 'wraith', color: '#7c4fd0', ar: .973, fx: .3, h: 104, name: 'WRAITH', desc: '육체를 잃고 영혼만 남은 존재들. 현실과 영혼의 경계를 떠돌며 불안정한 형체를 유지한다.' },
];

// 페이지 전환: 스크롤 스냅 + 메뉴 강조
const sections = ['home', 'world', 'ascension', 'undead'];
const main = document.querySelector('main');
const video = document.querySelector('.bg-video');

function setActive(id) {
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === id));
  document.querySelector('.gnb').classList.toggle('is-scrolled', id !== 'home');
  id === 'home' && pvModal.hidden ? video.play().catch(() => {}) : video.pause();
}

// 메뉴/점 클릭·새로고침으로 이동 중인지 (지나가는 페이지가 챕터 상태를 건드리지 않도록)
let jumping = false, jumpTimer;
function jumpTo(id, instant) {
  jumping = true;
  clearTimeout(jumpTimer);
  main.scrollTo({ top: document.getElementById(id).offsetTop, behavior: instant ? 'instant' : 'smooth' });
  jumpTimer = setTimeout(() => { jumping = false; }, instant ? 150 : 1500);
}
main.addEventListener('scrollend', () => { clearTimeout(jumpTimer); jumping = false; });

function route(instant) {
  const id = location.hash.slice(1);
  document.getElementById('character').classList.toggle('is-active', id === 'character');
  if (id === 'character') return setActive('ascension');
  if (sections.includes(id)) jumpTo(id, instant === true);
}
addEventListener('hashchange', () => route());

// 새로고침 시 브라우저의 스크롤 복원 대신 주소의 페이지로 바로 이동
history.scrollRestoration = 'manual';
addEventListener('load', () => {
  const id = location.hash.slice(1);
  if (sections.includes(id) && Math.abs(main.scrollTop - document.getElementById(id).offsetTop) > 4) jumpTo(id, true);
});

// 스크롤하면 현재 보이는 페이지에 맞춰 메뉴 강조
let current = 'home';
const observer = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  // 세계관에 들어올 때: 메뉴로 이동했거나 위에서 오면 챕터 1, 아래에서 스크롤해 올라오면 마지막 챕터
  if (e.target.id === 'world') {
    if (jumping || current === 'home') setChapter(0);
    else if (current === 'ascension') setChapter(steps.length - 1);
  }
  if (e.target.id === 'world') lockUntil = performance.now() + 1200;
  current = e.target.id;
  setActive(e.target.id);
  history.replaceState(null, '', '#' + e.target.id);
}), { root: main, threshold: 0.6 });
sections.forEach(id => observer.observe(document.getElementById(id)));

// 화면에 들어온 페이지만 진입 애니메이션 재생
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  e.target.classList.toggle('in', e.isIntersecting);
}), { root: main, threshold: 0.35 });
sections.forEach(id => reveal.observe(document.getElementById(id)));

// 세계관: 다음 장면
const slides = document.querySelectorAll('.world-slide');
const steps = document.querySelectorAll('.step');
let chapter = 0;
function setChapter(i) {
  chapter = i;
  slides.forEach((s, n) => s.classList.toggle('is-active', n === i));
  steps.forEach((b, n) => {
    b.classList.toggle('is-active', n === i);
    b.querySelector('span').textContent = n === i ? '◆' : '◇';
  });
}
steps.forEach(st => st.addEventListener('click', () => setChapter(+st.dataset.step)));

// 페이지 이동: 휠·스와이프·방향키 모두 한 번에 한 페이지씩 (세계관에서는 챕터 1→2→3 을 먼저 넘김)
const world = document.getElementById('world');
let lockUntil = 0;   // 휠/트랙패드 관성 입력을 삼키는 잠금
let touchLock = 0;   // 스와이프 연타 방지 (짧게)
const isCharOpen = () => charPage.classList.contains('is-active');
function navigate(dir, dwell) {
  const now = performance.now();
  const idx = Math.round(main.scrollTop / world.offsetHeight);
  if (sections[idx] === 'world') {
    const next = chapter + dir;
    if (next >= 0 && next < steps.length) {
      setChapter(next);
      return now + (dwell && (next === 0 || next === steps.length - 1) ? 1500 : 900);
    }
  }
  const target = sections[idx + dir];
  if (!target) return now;
  main.scrollTo({ top: document.getElementById(target).offsetTop, behavior: 'smooth' });
  return now + 1000;
}
main.addEventListener('wheel', e => {
  if (e.ctrlKey || Math.abs(e.deltaY) < 4 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
  e.preventDefault();
  if (isCharOpen()) return;
  const now = performance.now();
  if (now < lockUntil) {
    lockUntil = Math.max(lockUntil, now + 250);
    return;
  }
  lockUntil = navigate(Math.sign(e.deltaY), true);
}, { passive: false });

// 터치: 화면은 CSS(touch-action: none)로 고정하고 손을 뗄 때 방향만 판단 → 끊김·반쯤 걸림 없음
let touchX = 0, touchY = 0;
main.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
main.addEventListener('touchend', e => {
  if (isCharOpen()) return;
  const dx = touchX - e.changedTouches[0].clientX, dy = touchY - e.changedTouches[0].clientY;
  const now = performance.now();
  if (now < touchLock) return;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    // 언데드에서 좌우로 밀면 캐릭터 넘김
    if (current === 'undead') { showUndead(cur + Math.sign(dx), Math.sign(dx)); touchLock = now + 450; }
    // 모바일 어센션: 좌우로 밀면 다음 캐릭터 카드
    if (current === 'ascension' && isMobile()) { setAsc(slide + Math.sign(dx)); touchLock = now + 350; }
    return;
  }
  if (Math.abs(dy) < 40) return;
  navigate(Math.sign(dy), false);
  touchLock = now + 650;
}, { passive: true });

addEventListener('keydown', e => {
  const el = e.target instanceof Element ? e.target : null;
  if (!pvModal.hidden || isCharOpen() || el?.closest('input, textarea')) return;
  if (e.key === ' ' && el?.closest('button, a')) return;
  const dir = ['ArrowDown', 'PageDown', ' '].includes(e.key) ? 1 : ['ArrowUp', 'PageUp'].includes(e.key) ? -1 : 0;
  if (current === 'undead' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return showUndead(cur + (e.key === 'ArrowRight' ? 1 : -1), e.key === 'ArrowRight' ? 1 : -1);
  if (!dir) return;
  e.preventDefault();
  const now = performance.now();
  if (now < lockUntil) return;
  lockUntil = navigate(dir, false);
});

// 홈: PV 영상 팝업 (유튜브)
const pvModal = document.getElementById('pvModal');
const pvFrame = document.getElementById('pvFrame');
function openPv() {
  pvFrame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/a6RAagWmG4o?autoplay=1&rel=0" title="FORSAKEN PV" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  pvModal.hidden = false;
  requestAnimationFrame(() => pvModal.classList.add('is-open'));
  video.pause();
}
function closePv() {
  pvModal.classList.remove('is-open');
  setTimeout(() => { pvModal.hidden = true; pvFrame.innerHTML = ''; setActive(current); }, 400);
}
document.getElementById('pvBtn').addEventListener('click', openPv);
document.getElementById('pvClose').addEventListener('click', closePv);
pvModal.addEventListener('click', e => { if (e.target === pvModal) closePv(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !pvModal.hidden) closePv(); });

// 어센션: 카드(흑백 → 호버 시 컬러) 클릭 → 소개 페이지
const cards = document.getElementById('cards');
const charPage = document.getElementById('character');
ascension.forEach((d, i) => {
  const li = document.createElement('li');
  li.className = 'card';
  li.style.setProperty('--fx', d.fx);
  li.style.setProperty('--s', d.s || 1);
  li.style.setProperty('--pfx', d.pfx || d.fx);
  li.style.setProperty('--py', d.py || 0);
  li.innerHTML = `<div class="card-img"><img src="assets/img/asc/${d.id}.webp" alt="${d.name}" loading="lazy"></div><span>${d.name}</span>`;
  // 모바일에서는 옆 카드를 누르면 먼저 가운데로 가져오고, 가운데 카드를 누르면 소개 페이지
  li.addEventListener('click', () => (isMobile() && i !== slide ? setAsc(i) : showCharacter(i)));
  cards.appendChild(li);
});

// 모바일 어센션 캐러셀: 큰 아치 카드 한 장씩, 양옆 카드가 살짝 보임
const isMobile = () => matchMedia('(max-width: 768px)').matches;
let slide = 0;
const pager = document.createElement('div');
pager.className = 'cards-pager';
ascension.forEach((d, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', d.name);
  b.addEventListener('click', () => setAsc(i));
  pager.appendChild(b);
});
cards.after(pager);
function setAsc(i) {
  slide = Math.max(0, Math.min(ascension.length - 1, i));
  cards.style.setProperty('--idx', slide);
  [...cards.children].forEach((c, k) => c.classList.toggle('is-current', k === slide));
  [...pager.children].forEach((b, k) => b.classList.toggle('is-active', k === slide));
}
setAsc(0);
function showCharacter(i) {
  const d = ascension[i];
  const img = `assets/img/asc/${d.id}.webp`;
  charPage.style.setProperty('--c', d.color);
  charPage.style.setProperty('--fx', d.fx);
  charPage.style.setProperty('--ffx', d.ffx || d.fx);
  charPage.style.setProperty('--pfx', d.pfx || d.fx);
  charPage.style.setProperty('--py', d.py || 0);
  charPage.style.setProperty('--s', d.s || 1);
  charPage.dataset.char = d.id;
  document.getElementById('charPortrait').src = img;
  document.getElementById('charFull').src = img;
  document.getElementById('charFull').alt = d.name;
  document.getElementById('charLogo').src = `assets/img/asc/${d.id}-logo.webp`;
  document.getElementById('charLogo').alt = `${d.en} ${d.name}`;
  location.hash = '#character';
}
document.getElementById('backBtn').addEventListener('click', () => { location.hash = '#ascension'; });

// 언데드: 화살표 / 문양 썸네일 / 좌우 스와이프. 넘길 때 방향대로 밀려나고 들어옴
let cur = 0;
const thumbs = document.getElementById('thumbs');
const undeadPage = document.getElementById('undead');
const undeadBox = document.querySelector('.undead');
const undeadImg = document.getElementById('undeadImg');
undead.forEach((d, i) => {
  new Image().src = `assets/img/undead/${d.id}.webp`; // 미리 받아 두어 넘길 때 깜빡임 없음
  const li = document.createElement('li');
  li.innerHTML = `<img src="assets/img/undead/${d.id}-emblem.webp" alt="${d.name}">`;
  li.addEventListener('click', () => showUndead(i, i > cur ? 1 : -1));
  thumbs.appendChild(li);
});
let swapTimer, swapToken = 0;
function setUndead(d) {
  document.getElementById('undeadName').textContent = d.name;
  document.getElementById('undeadDesc').textContent = d.desc;
  document.getElementById('undeadEmblem').src = `assets/img/undead/${d.id}-emblem.webp`;
  undeadImg.src = `assets/img/undead/${d.id}.webp`;
  undeadImg.alt = d.name;
  undeadImg.style.setProperty('--ar', d.ar); // 이미지 가로세로비: 아치 안에서 최대한 크게
  undeadImg.style.setProperty('--fx', d.fx); // 몸통 중심을 아치 정중앙에
  undeadImg.style.setProperty('--h', d.h); // 머리~발 키가 셋 다 같도록 (창·대검은 아치 밖으로 튀어나옴)
  undeadPage.style.setProperty('--uc', d.color);
}
function showUndead(i, dir = 1) {
  const next = (i + undead.length) % undead.length;
  if (next === cur && undeadImg.getAttribute('src')) return;
  cur = next;
  thumbs.querySelectorAll('li').forEach((li, n) => li.classList.toggle('is-active', n === cur));
  const token = ++swapToken;
  undeadBox.style.setProperty('--dir', dir);
  undeadBox.classList.remove('swap-in');
  undeadBox.classList.add('swap');
  clearTimeout(swapTimer);
  swapTimer = setTimeout(async () => {
    setUndead(undead[cur]);
    await undeadImg.decode().catch(() => {});
    if (token !== swapToken) return;
    undeadBox.classList.replace('swap', 'swap-in'); // 반대편에서 대기
    undeadBox.offsetWidth;                            // 위치 확정 후
    undeadBox.classList.remove('swap-in');            // 제자리로 미끄러져 들어옴
  }, 260);
}
document.querySelector('.arrow.prev').addEventListener('click', () => showUndead(cur - 1, -1));
document.querySelector('.arrow.next').addEventListener('click', () => showUndead(cur + 1, 1));

// 인트로: 로고가 떠오른 뒤 걷히고, 홈 등장 연출을 다시 재생. 같은 세션에서는 다시 안 띄움
(() => {
  const intro = document.getElementById('intro');
  let seen = false;
  try { seen = sessionStorage.getItem('introSeen') === '1'; sessionStorage.setItem('introSeen', '1'); } catch (e) {}
  if (seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return intro.remove();
  const t0 = performance.now();
  const finish = () => {
    if (!intro.isConnected || intro.classList.contains('done')) return;
    intro.classList.add('done');
    const home = document.getElementById('home');
    if (current === 'home') { home.classList.remove('in'); home.offsetWidth; home.classList.add('in'); }
    setTimeout(() => intro.remove(), 900);
  };
  addEventListener('load', () => setTimeout(finish, Math.max(0, 2000 - (performance.now() - t0))));
  setTimeout(finish, 3800); // 느린 회선에서도 오래 막지 않음
  intro.addEventListener('click', finish);
})();

setUndead(undead[0]);
thumbs.firstElementChild.classList.add('is-active');
route(true);
