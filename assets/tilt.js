/* 卡片傾斜：滑鼠碰到時依位置轉角度；手機跟著陀螺儀小幅變化，沒有陀螺儀就用按壓。
   角度依卡片大小自動縮放，大張的只動一點。要加新的卡片，把選擇器寫進 PICK。 */
(() => {
const PICK = '.nw,.nl li,.board,.strip .ph,.ev .ph,.evd .po,.labs li,.tch a,.ct a,.ll a,.gate>a,.yrs a,.calc,.tally,.fcard,.dep li,.fig3 li';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const touch = matchMedia('(hover:none)').matches;
const live = new Map(); /* 卡片 → {x,y 現在, tx,ty 目標, ax,ay 最大角度} */
let raf = 0;
const cap = v => Math.max(-1, Math.min(1, v));
const get = el => {
  let s = live.get(el);
  if (!s) {
    const w = el.offsetWidth, h = el.offsetHeight, d = w * h > 260000 ? 9 : 20, deg = n => Math.min(8, Math.atan(d / (n / 2)) * 57.3);
    live.set(el, s = { x: 0, y: 0, tx: 0, ty: 0, ax: deg(h), ay: deg(w) });
    el.style.transitionProperty = 'opacity,background-color,color,padding,box-shadow';
  }
  return s;
};
const run = () => { if (!raf) raf = requestAnimationFrame(step); };
function step() {
  raf = 0;
  let busy = false;
  for (const [el, s] of live) {
    const dx = s.tx - s.x, dy = s.ty - s.y;
    if (Math.abs(dx) + Math.abs(dy) < .004) {
      s.x = s.tx; s.y = s.ty;
      if (!s.x && !s.y) { el.style.transform = ''; el.style.transitionProperty = ''; live.delete(el); continue; }
    } else { s.x += dx * .13; s.y += dy * .13; busy = true; }
    el.style.transform = `perspective(900px) rotateX(${(-s.y * s.ax).toFixed(2)}deg) rotateY(${(s.x * s.ay).toFixed(2)}deg)`;
  }
  if (busy) run();
}
const ready = el => !el.matches('.rv:not(.in)');
const chain = t => { const a = []; for (let el = t.closest?.(PICK); el; el = el.parentElement?.closest(PICK)) if (ready(el)) a.push(el); return a; };
let over = [];
function point(e) {
  const now = chain(e.target);
  over.forEach(el => { if (!now.includes(el)) { const s = live.get(el); if (s) s.tx = s.ty = 0; } });
  now.forEach(el => {
    const s = get(el);
    if (!over.includes(el) || !s.r) { const t = el.style.transform; el.style.transform = 'none'; const r = el.getBoundingClientRect(); el.style.transform = t; s.r = [r.left + scrollX, r.top + scrollY, r.width, r.height]; }
    s.tx = cap((e.pageX - s.r[0]) / s.r[2] * 2 - 1); s.ty = cap((e.pageY - s.r[1]) / s.r[3] * 2 - 1);
  });
  over = now; run();
}
const leave = () => { over.forEach(el => { const s = live.get(el); if (s) s.tx = s.ty = 0; }); over = []; run(); };

if (!touch) {
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') point(e); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', leave);
  return;
}

/* 手機：只處理看得到的卡片 */
let gyro = false, seen = new Set(), base = null, last = [0, 0];
const io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { seen.add(x.target); if (gyro) { aim(x.target); run(); } } else { seen.delete(x.target); const s = live.get(x.target); if (s) { s.x = s.y = s.tx = s.ty = 0; } } }), { rootMargin: '-4% 0px' });
const known = new WeakSet();
const scan = () => document.querySelectorAll(PICK).forEach(el => { if (!known.has(el)) { known.add(el); io.observe(el); } });
let kick = 0;
const aim = el => {
  if (!ready(el) || !el.isConnected) { if (!el.isConnected) { seen.delete(el); live.delete(el); } return; }
  if (!known.k) known.k = new WeakMap();
  let k = known.k.get(el); if (!k) known.k.set(el, k = [.55 + (kick * 37 % 10) / 22, .55 + (kick++ * 53 % 10) / 22]); /* 每張幅度略有不同 */
  const s = get(el); s.tx = last[0] * k[0]; s.ty = last[1] * k[1];
};
function turn(e) {
  if (e.beta == null) return;
  if (!gyro) { gyro = true; scan(); new MutationObserver(() => { clearTimeout(turn.t); turn.t = setTimeout(scan, 120); }).observe(document.getElementById('main') || document.body, { childList: true, subtree: true }); }
  const a = screen.orientation?.angle ?? 0;
  let x = e.gamma, y = e.beta;
  if (a === 90) [x, y] = [y, -x]; else if (a === 270 || a === -90) [x, y] = [-y, x];
  if (!base || Math.abs(x - base[0]) > 60 || Math.abs(y - base[1]) > 60) base = [x, y];
  base[0] += (x - base[0]) * .012; base[1] += (y - base[1]) * .012; /* 慢慢把現在的拿法當成正面 */
  const n = [cap((x - base[0]) / 16), cap((y - base[1]) / 16)];
  if (Math.abs(n[0] - last[0]) + Math.abs(n[1] - last[1]) < .02) return;
  last = n; seen.forEach(aim); run();
}
const listen = () => addEventListener('deviceorientation', turn, { passive: true });
document.addEventListener('visibilitychange', () => { base = null; });

/* 沒有陀螺儀時：按著的地方往下傾一點 */
addEventListener('pointerdown', e => { if (!gyro) point(e); }, { passive: true });
for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { if (!gyro) leave(); }, { passive: true });

/* iPhone 要使用者自己按才讀得到陀螺儀，所以讀不到時在頁尾放一顆小按鈕，不主動跳視窗 */
if (!('DeviceOrientationEvent' in window)) return;
listen();
const ask = DeviceOrientationEvent.requestPermission, KEY = 'csiesa-tilt';
if (!ask) return;
const go = r => { if (r !== 'granted') return; try { localStorage.setItem(KEY, '1'); } catch {} listen(); document.querySelector('.tg')?.remove(); };
const req = () => ask.call(DeviceOrientationEvent).then(go).catch(() => {});
addEventListener('load', () => setTimeout(async () => {
  let want; try { want = localStorage.getItem(KEY); } catch {}
  if (!gyro && want) await req(); /* 之前同意過，這次不會再跳視窗 */
    await new Promise(r => setTimeout(r, 400));
  if (gyro) return;
  document.querySelector('.fine')?.insertAdjacentHTML('beforebegin', `<button class="tg" type="button">${IC('3d_rotation')}<span>讓卡片跟著手機傾斜</span></button>`);
  document.querySelector('.tg')?.addEventListener('click', req);
}, 900));
})();
