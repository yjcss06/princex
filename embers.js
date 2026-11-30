// 불씨 파티클
(() => {
  const cv = document.getElementById('embers');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return cv.remove();
  const ctx = cv.getContext('2d');
  let w, h, dpr;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    w = cv.width = innerWidth * dpr;
    h = cv.height = innerHeight * dpr;
  };
  addEventListener('resize', resize);
  resize();

  const make = fromBottom => ({
    x: Math.random() * w,
    y: fromBottom ? h + 10 : Math.random() * h,
    r: (Math.random() * 1.8 + .6) * dpr,
    vy: (Math.random() * .5 + .25) * dpr,
    sway: Math.random() * 6.283,
    a: Math.random() * .7 + .3,
  });
  // 불씨 색은 CSS 변수 --ember-rgb 를 따름 (챕터별 테마 전환)
  const readRgb = () => getComputedStyle(document.body).getPropertyValue('--ember-rgb').trim() || '255,190,100';
  let rgb = readRgb();
  new MutationObserver(() => { rgb = readRgb(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  const ps = Array.from({ length: Math.round(innerWidth / 18) }, () => make(false));

  (function frame() {
    ctx.clearRect(0, 0, w, h);
    ps.forEach((p, i) => {
      p.y -= p.vy;
      p.sway += .015;
      p.x += Math.sin(p.sway) * .4 * dpr;
      p.a -= .0008;
      if (p.y < -10 || p.a <= 0) ps[i] = make(true);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(${rgb},${p.a})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, 6.283);
      ctx.fill();
    });
    requestAnimationFrame(frame);
  })();
})();
