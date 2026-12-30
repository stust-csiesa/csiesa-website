/* 首頁：循環橘點＋問句＋引導圖示。Q 是問句清單：[問句, 網址, 圖示] */
(() => {
const box = document.getElementById('home'), V = box.dataset.v, still = App.still, esc = App.esc;
const Q = [
  ['會費一定要繳嗎？', 'fee.html#must', 'payments'], ['系學會在幹嘛？', 'about.html', 'waving_hand'],
  ['最近有什麼活動？', 'events.html', 'event'], ['我離畢業還差多少？', 'graduation.html', 'school'],
  ['專題要找哪個老師？', 'labs.html', 'science'], ['有什麼比賽可以打？', 'contests.html', 'trophy'],
  ['我這張證照算不算？', 'certs.html', 'workspace_premium'], ['會費都花去哪？', 'finance.html', 'monitoring'],
  ['Where do I start?', I18n.lang.startsWith('zh') ? 'start.html?lang=en' : 'start.html', 'explore'], ['系學會的規定在哪看？', 'law.html', 'gavel']
];
const KIND = { a: 'zoom', b: 'left', c: 'up' }[V];
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const link = (i, c = '', x = '') => `<a href="${Q[i][1]}" data-q="${i}"${c}>${esc(Q[i][0])}${x}</a>`;
const guide = '<span class="gd" aria-hidden="true"></span>';
const news = n => `<section class="nw"><header><h2>最新公告</h2><a class="tl" href="news.html">全部公告</a></header><ul>${App.news().slice(0, n).map(x => `<li><a href="news.html#${esc(x.id)}"><time datetime="${x.date}">${App.dot(x.date)}</time><b>${esc(x.title)}</b></a></li>`).join('')}</ul></section>`;
const goo = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo"><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 26 -11"/></filter></svg>';
const small = matchMedia('(max-width:760px)').matches;
/* A 的問句散在四周：[x%, y%]；手機改成三排，左右滑 */
const POS = [[19, 25], [80, 21], [15, 45], [33, 15], [86, 41], [81, 62], [17, 61], [67, 87], [59, 14], [84, 79]];

box.className = 'hm';
box.innerHTML = goo + '<canvas aria-hidden="true"></canvas><h1 class="sr">南臺資工系學會</h1>' + {
  a: () => `<div class="c"><a href="${Q[0][1]}" data-q="0" class="now">${guide}<span class="qh"></span><span class="go2">帶我去${ar}</span></a></div><div class="qs">${Q.map((q, i) => link(i, ` style="--x:${POS[i][0]}%;--y:${POS[i][1]}%;--n:${i}"`)).join('')}</div>${news(2)}`,
  b: () => `<div class="c">${guide}<div class="rl">${Q.map((q, i) => link(i, '', ar)).join('')}</div></div>${news(small ? 2 : 3)}`,
  c: () => { const R = small ? [[0, 2, 4], [1, 5, 8], [3, 6], [7, 9]] : [[0, 2, 4], [3, 1, 8], [5, 7, 9, 6]];
    return `<div class="rows">${R.map((r, k) => { const one = h => r.concat(r.length < 3 ? r : []).map((i, j) => link(i, h || j >= r.length ? ' tabindex="-1" aria-hidden="true"' : '')).join(''); return `<div class="rw"><div class="tk" style="--d:${34 + k * 7}s">${one(0)}${one(0 || 1)}${one(1)}${one(1)}</div></div>`; }).join('')}</div>
      <div class="wrap ft2"><a class="cu now" href="${Q[0][1]}" data-q="0">${guide}<span><span class="qh"></span><span class="go2">帶我去${ar}</span></span></a>${news(2)}</div>`; }
}[V]();

/* ── 橘點 ── */
const cv = box.querySelector('canvas'), g = cv.getContext('2d');
let W, H, DPR, mx = 0, my = 0, px = -999, py = -999, col, path;
const TAU = Math.PI * 2;
function size() {
  W = box.offsetWidth; H = box.offsetHeight; DPR = Math.min(devicePixelRatio || 1, small ? (V === 'b' ? 1.5 : 2) : 1.75);
  cv.width = W * DPR; cv.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0);
  col = g.createLinearGradient(0, 0, W, H); col.addColorStop(0, '#F6AF6A'); col.addColorStop(1, '#EF8454');
  if (V === 'c') belt();
}
/* C 的路徑：每列文字上下各一條線，左右兩端用半圓接起來 */
function belt() {
  const rows = [...box.querySelectorAll('.rw')], top = small ? 76 : 88, foot = small ? 270 : 216, h = Math.max(62, (H - top - foot) / rows.length); box.style.setProperty('--rh', h + 'px');
  const pad = small ? 18 : Math.max(40, (W - 1500) / 2), r = h / 2, rx = small ? r * .42 : r, seg = []; let len = 0;
  for (let i = 0; i <= rows.length; i++) {
    const y = top + i * h, ltr = i % 2 === 0, a = i === 0 ? -60 : pad + rx, b = W - pad - rx, x0 = ltr ? a : b, x1 = i === rows.length ? (ltr ? W + 60 : -60) : ltr ? b : pad + rx, l = Math.abs(x1 - x0);
    seg.push({ s: len, l, f: d => [x0 + Math.sign(x1 - x0) * d, y] }); len += l;
    if (i < rows.length) { const al = Math.PI * r; seg.push({ s: len, l: al, f: d => { const th = -Math.PI / 2 + d / r; return [ltr ? b + Math.cos(th) * rx : pad + rx - Math.cos(th) * rx, y + r + Math.sin(th) * r]; } }); len += al; }
  }
  path = { seg, len }; box.style.setProperty('--cut', pad + rx * .8 + 14 + 'px');
}
const at = d => { for (const s of path.seg) if (d <= s.s + s.l) return s.f(d - s.s); return [-99, -99]; };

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
  if (V === 'a' && small && performance.now() > hold) { const q = box.querySelector('.qs'), a = all[i]; q.scrollTo({ left: a.offsetLeft - (q.clientWidth - a.offsetWidth) / 2, behavior: 'smooth' }); }
  if (V === 'b') all.forEach((a, k) => {
    let d = (k - i + Q.length) % Q.length; if (d > Q.length / 2) d -= Q.length;
    const fit = Math.min(1, (small ? W - 40 : W * .52) / a.offsetWidth), s = d ? .56 : fit, y = d ? d * .82 + Math.sign(d) * .12 : 0;
    a.style.transform = `translateY(calc(${y}*var(--h))) scale(${s})`; a.style.opacity = Math.abs(d) > 2 ? 0 : d ? .62 : 1; a.style.pointerEvents = Math.abs(d) > 2 ? 'none' : '';
    a.style.transitionDuration = Math.abs(d) > 2 ? '.01s,.2s' : '';
  });
}
let hold = 0; const auto = () => { if (!document.hidden && performance.now() > hold && scrollY < innerHeight) pick((cur + 1) % Q.length); };
size(); pick(0); document.fonts?.ready.then(() => { if (V === 'b') { const c = cur; cur = -1; pick(c); } }); if (!still) setInterval(auto, 3200);
box.addEventListener('pointerover', e => { const a = e.target.closest('[data-q]'); if (!a || e.pointerType !== 'mouse') return; hold = performance.now() + 4000; if (V !== 'b') pick(+a.dataset.q); });
box.addEventListener('pointermove', e => { if (e.target.closest('[data-q]')) hold = performance.now() + 4000; }, { passive: true });
box.querySelector('.qs')?.addEventListener('pointerdown', () => { hold = performance.now() + 8000; });
box.addEventListener('focusin', e => { const a = e.target.closest('[data-q]'); if (a && a.matches(':focus-visible')) { hold = performance.now() + 9000; pick(+a.dataset.q); } });
if (V === 'b') {
  const rl = box.querySelector('.rl'), dim = (e, v) => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse' && !a.matches('.on')) a.style.opacity = v; };
  rl.addEventListener('pointerover', e => dim(e, 1)); rl.addEventListener('pointerout', e => dim(e, .62));
}

/* ── 點下去：橘點先衝出去，鏡頭跟著掃到那一頁 ── */
let rush = 0;
box.addEventListener('click', e => {
  const a = e.target.closest('[data-q]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); pick(+a.dataset.q); rush = performance.now();
  setTimeout(() => App.whip(a.href, KIND), still ? 0 : 150);
});
addEventListener('pageshow', e => { if (e.persisted) rush = 0; });

const push = (x, y) => { const dx = x - px, dy = y - py, d = Math.hypot(dx, dy); if (d > 150 || !d) return [x, y]; const k = (1 - d / 150) ** 2 * 46 / d; return [x + dx * k, y + dy * k]; };
const D = {
  /* A：同心圈排成漩渦，大小沿著螺旋一波一波往外傳 */
  a(t, r) {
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
  },
  /* B：一片橘點海往你湧過來，大橘點升起、劃過、落下，不斷重來 */
  b(t, r) {
    const hz = H * (small ? .6 : .63), sh = -r * W * 1.3, p = (t / 15 + .28) % 1, sr = Math.min(W * .17, H * .2) * (small ? 1.15 : 1);
    const sx = (small ? .3 + p * .5 : .52 + p * .42) * W + mx * 14 + sh * .4, sy = hz + sr * 1.05 - Math.sin(p * Math.PI) * (sr * 1.05 + H * (small ? .1 : .32));
    g.fillStyle = col; g.save(); g.beginPath(); g.rect(0, 0, W, hz + (H - hz) * .062); g.clip(); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill(); g.restore();
    const roll = t * .7, f = roll % 1, base = Math.floor(roll), rows = 30, cols = small ? 16 : 40;
    for (let k = rows; k >= 0; k--) {
      const z = k + 1.35 - f, id = k + base, s = 1 / z, y0 = (H - hz) * 1.45 * s, al = Math.min(1, (rows - k + f) / 7);
      g.globalAlpha = al; g.beginPath();
      const step = W * (small ? .26 : .108) * s, n = Math.min(cols * 2.4, Math.ceil(W / 2 / step) + 1);
      for (let c = -n; c <= n; c++) {
        const wv = Math.sin(c * .42 + t * 1.1) * .5 + Math.sin(id * .55 + c * .16) * .6, u = small ? 26 : 40;
        let x = W / 2 + (c + (id % 2) * .5) * step + sh * (.4 + s) + mx * 40 * s, y = hz + y0 - wv * u * s * 2.1 + 5; const q = Math.max(.7, step * .23 * (1 + wv * .4));
        if (x < -q || x > W + q || y > H + q) continue;
        g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU);
      }
      g.fill();
    }
    g.globalAlpha = 1;
  },
  /* C：橘點排成一條 S 形的輸送帶，在問句之間穿來穿去 */
  c(t, r) {
    g.fillStyle = col; g.beginPath(); const gap = small ? 21 : 27, L = path.len, n = Math.floor(L / gap), off = t * 46 % gap, run = Math.floor(t * 46 / gap);
    for (let i = 0; i < n; i++) {
      const d = i * gap + off, [x0, y0] = at(d), k = ((i - run) % 11 + 11) % 11, w = .5 + .5 * Math.sin(d * .011 - t * 2.1);
      let q = (small ? 2.6 : 3.4) + w * w * (small ? 4 : 5.6); if (!k) q = small ? 8.5 : 12;
      let [x, y] = push(x0, y0 - r * H * (1 + (i % 7) * .16) ); if (r) { g.moveTo(x + q, y); g.arc(x, y + q * 6 * r, q, 0, TAU); }
      g.moveTo(x + q, y); g.arc(x, y, q, 0, TAU);
    }
    g.fill();
  }
};
let vis = true, raf = 0, T = 0, last = 0, tx = 0, ty = 0;
function frame(n) {
  raf = 0; const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; T += dt;
  mx += (tx - mx) * .05; my += (ty - my) * .05;
  const r = rush ? Math.min(1, (n - rush) / 260) ** 2 : 0;
  g.clearRect(0, 0, W, H); D[V](T + 4, Math.max(0, r));
  if (vis && !document.hidden && !still) raf = requestAnimationFrame(frame);
}
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
new ResizeObserver(() => { size(); wake(); }).observe(box);
new IntersectionObserver(e => { vis = e[0].isIntersecting; if (vis) wake(); }).observe(box);
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
if (matchMedia('(hover:hover)').matches) box.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; tx = px / W * 2 - 1; ty = py / H * 2 - 1; }, { passive: true });
box.addEventListener('pointerleave', () => { px = py = -999; tx = ty = 0; });

/* 頁首：在最上面透明，往下捲才有底 */
const hd = document.querySelector('.hd'), sc = () => hd.classList.toggle('sc', scrollY > 24); sc(); addEventListener('scroll', sc, { passive: true });

/* 活動海報 */
const lv = EVENTS.filter(e => App.state(e).k !== 'end'), list = [...lv.sort((a, b) => a.start.localeCompare(b.start)), ...EVENTS.filter(e => App.state(e).k === 'end')];
if (lv.length) document.getElementById('evt').textContent = '近期活動';
document.getElementById('strip').innerHTML = list.slice(0, 8).map(e => { const s = App.state(e); return `<a href="events.html#${e.id}"><div class="ph"><img src="${e.poster}" alt="${esc(e.title)}海報" loading="lazy"></div><b>${esc(e.title)}</b><small>${App.when(e)}　${s.t}</small></a>`; }).join('');
})();
