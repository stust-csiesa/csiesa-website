/* 首頁：循環橘點＋問句＋引導圖示。Q 是問句清單：[問句, 網址, 圖示] */
(() => {
const box = document.getElementById('home'), still = App.still, esc = App.esc;
const Q = [
  ['會費一定要繳嗎？', 'fee.html#must', 'payments'], ['系學會在幹嘛？', 'about.html', 'waving_hand'],
  ['最近有什麼活動？', 'events.html', 'event'], ['我離畢業還差多少？', 'graduation.html', 'school'],
  ['專題要找哪個老師？', 'labs.html', 'science'], ['有什麼比賽可以打？', 'contests.html', 'trophy'],
  ['我這張證照算不算？', 'certs.html', 'workspace_premium'], ['會費都花去哪？', 'finance.html', 'monitoring'],
  ['Where do I start?', I18n.lang.startsWith('zh') ? 'start.html?lang=en' : 'start.html', 'explore'], ['系學會的規定在哪看？', 'law.html', 'gavel']
];
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const link = (i, c = '', x = '') => `<a href="${Q[i][1]}" data-q="${i}"${c}>${esc(Q[i][0])}${x}</a>`;
const guide = '<span class="gd" aria-hidden="true"></span>';
const news = n => `<section class="nw"><header><h2>最新公告</h2><a class="tl" href="news.html">全部公告</a></header><ul>${App.news().slice(0, n).map(x => `<li><a href="news.html#${esc(x.id)}"><time datetime="${x.date}">${App.dot(x.date)}</time><b>${esc(x.title)}</b></a></li>`).join('')}</ul></section>`;
const goo = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -11"/></filter></svg>';
const small = matchMedia('(max-width:760px)').matches;
/* 問句散在四周：[x%, y%]；手機改成三排，左右滑 */
const POS = [[19, 25], [80, 21], [15, 45], [33, 15], [86, 41], [81, 62], [17, 61], [67, 87], [59, 14], [84, 79]];

box.className = 'hm';
box.innerHTML = goo + '<canvas aria-hidden="true"></canvas><h1 class="sr">南臺資工系學會</h1>' + `<div class="c"><a href="${Q[0][1]}" data-q="0" class="now">${guide}<span class="qh"></span><span class="go2">帶我去${ar}</span></a></div><div class="qs">${Q.map((q, i) => link(i, ` style="--x:${POS[i][0]}%;--y:${POS[i][1]}%;--n:${i}"`)).join('')}</div>${news(2)}`;

/* ── 橘點 ── */
const cv = box.querySelector('canvas'), g = cv.getContext('2d');
let W, H, DPR, mx = 0, my = 0, px = -999, py = -999, col;
const TAU = Math.PI * 2;
function size() {
  W = box.offsetWidth; H = box.offsetHeight; DPR = Math.min(devicePixelRatio || 1, small ? 2 : 1.75);
  cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  col = g.createLinearGradient(0, 0, W, H); col.addColorStop(0, '#F6AF6A'); col.addColorStop(1, '#EF8454');
}
/* ── 引導圖示：兩個圖示各自模糊再用濾鏡收邊，像液體一樣變形 ── */
const gd = box.querySelector('.gd'), svg = n => `<svg viewBox="0 -960 960 960"><path d="${IC.path(n)}"/></svg>`;
let cur = -1, mraf = 0;
function morph(n) {
  const old = gd.lastElementChild; gd.insertAdjacentHTML('beforeend', svg(n)); const neu = gd.lastElementChild;
  while (gd.children.length > 2) gd.firstElementChild.remove();
  cancelAnimationFrame(mraf);
  if (!old) return;
  if (still) { old.remove(); return; }
  const t0 = performance.now(), D = 620, B = gd.offsetWidth * .16;
  const f = now => {
    const p = Math.min(1, (now - t0) / D), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    old.style.opacity = Math.max(0, 1 - e * 1.25); old.style.filter = `blur(${e * B}px)`; neu.style.opacity = Math.min(1, e * 1.25); neu.style.filter = `blur(${(1 - e) * B}px)`;
    old.style.transform = `rotate(${e * 28}deg) scale(${1 - e * .25})`; neu.style.transform = `rotate(${(e - 1) * 28}deg) scale(${.75 + e * .25})`;
    if (p < 1) mraf = requestAnimationFrame(f); else { old.remove(); neu.removeAttribute('style'); gd.style.filter = ''; }
  };
  gd.style.filter = 'url(#goo)'; mraf = requestAnimationFrame(f);
}
const now = box.querySelector('.now'), qh = box.querySelector('.qh'), all = [...box.querySelectorAll('[data-q]:not(.now)')];
function pick(i) {
  if (i === cur) return;
  cur = i; morph(Q[i][2]);
  all.forEach(a => a.classList.toggle('on', +a.dataset.q === i));
  if (now) {
    now.href = Q[i][1]; now.dataset.q = i;
    if (qh.firstChild && !still) { qh.getAnimations().forEach(a => a.cancel()); qh.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-14px)' }], { duration: 170, easing: 'ease-in', fill: 'forwards' }).onfinish = () => { qh.textContent = Q[i][0]; qh.animate([{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }); }; }
    else qh.textContent = Q[i][0];
  }
  if (small && performance.now() > hold) { const q = box.querySelector('.qs'), a = all[i]; q.scrollTo({ left: a.offsetLeft - (q.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); }
}
let hold = 0; const auto = () => { if (!document.hidden && performance.now() > hold && scrollY < innerHeight) pick((cur + 1) % Q.length); };
size(); pick(0); if (!still) setInterval(auto, 3200);
box.addEventListener('pointerover', e => { const a = e.target.closest('[data-q]'); if (!a || e.pointerType !== 'mouse') return; hold = performance.now() + 4000; pick(+a.dataset.q); });
box.addEventListener('pointermove', e => { if (e.target.closest('[data-q]')) hold = performance.now() + 4000; }, { passive: true });
box.querySelector('.qs')?.addEventListener('pointerdown', () => { hold = performance.now() + 8000; });
box.addEventListener('focusin', e => { const a = e.target.closest('[data-q]'); if (a && a.matches(':focus-visible')) { hold = performance.now() + 9000; pick(+a.dataset.q); } });
/* ── 點下去：橘點先衝出去，鏡頭跟著掃到那一頁 ── */
let rush = 0;
box.addEventListener('click', e => {
  const a = e.target.closest('[data-q]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); pick(+a.dataset.q); rush = performance.now();
  setTimeout(() => App.whip(a.href), still ? 0 : 150);
});
addEventListener('pageshow', e => { if (e.persisted) rush = 0; });

const push = (x, y) => { const dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d > 150 || !d) return [x, y]; const k = (1 - d / 150) ** 2 * 46 / d; return [x + dx * k, y + dy * k]; };
/* 同心圈排成漩渦，大小沿著螺旋一波一波往外傳 */
function swirl(t, r) {
  const cx = W / 2, cy = H * (small ? .345 : .47), gap = small ? 21 : 29, r0 = small ? 128 : Math.min(330, W * .25), R = Math.hypot(W, H) / 1.7;
  g.fillStyle = g.strokeStyle = col; g.lineCap = 'round'; g.beginPath();
  for (let q = r0, i = 0; q < R; q += gap * (1 + i * .012), i++) {
    const n = Math.round(TAU * q / (gap * 1.12)), rot = t * .05 * (i % 2 ? 1 : .6) + i * .13, big = Math.min(1, .35 + (q - r0) / (R - r0) * 1.1) * gap * .44;
    for (let j = 0; j < n; j++) {
      const th = j / n * TAU + rot, s = .5 + .5 * Math.sin(th * 3 + q * .0135 - t * 1.25), z = big * (.1 + s * s * .95), m = q * (1 + r * 1.6);
      let x = cx + Math.cos(th) * m * 1.18 + mx * q * .03, y = cy + Math.sin(th) * m * .86 + my * q * .03;
      if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
      if (r) { const l = 1 + r * .5; g.moveTo(x + z, y); g.arc(x, y, z, 0, TAU); g.lineWidth = z * 2; const lx = cx + (x - cx) * l, ly = cy + (y - cy) * l; if (z > 4) { g.moveTo(lx + z, ly); g.arc(lx, ly, z * .8, 0, TAU); } continue; }
      [x, y] = push(x, y); g.moveTo(x + z, y); g.arc(x, y, z, 0, TAU);
    }
  }
  g.fill();
}

let vis = true, raf = 0, T = 0, last = 0, tx = 0, ty = 0;
function frame(n) {
  raf = 0; const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; T += dt;
  mx += (tx - mx) * .05; my += (ty - my) * .05;
  const r = rush ? Math.min(1, (n - rush) / 260) ** 2 : 0;
  g.clearRect(0, 0, W, H); swirl(T + 4, Math.max(0, r));
  if (vis && !document.hidden && !still) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
new ResizeObserver(() => { size(); wake(); }).observe(box);
new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) wake(); }).observe(box);
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
if (matchMedia('(hover:hover)').matches) box.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; tx = px / W * 2 - 1; ty = py / H * 2 - 1; }, { passive: true });
box.addEventListener('pointerleave', () => { px = py = -999; tx = ty = 0; });

/* 活動海報 */
const lv = EVENTS.filter(e => App.state(e).k !== 'end'), list = [...lv.sort((a, b) => a.start.localeCompare(b.start)), ...EVENTS.filter(e => App.state(e).k === 'end')];
if (lv.length) document.getElementById('evt').textContent = '近期活動';
document.getElementById('strip').innerHTML = list.slice(0, 8).map(e => { const s = App.state(e); return `<a href="events.html#${e.id}"><div class="ph"><img src="${e.poster}" alt="${esc(e.title)}海報" loading="lazy"></div><b>${esc(e.title)}</b><small>${App.when(e)}　${s.t}</small></a>`; }).join('');
})();
