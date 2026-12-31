/* 每一頁上方的顆粒：全站共用一塊畫布、同一批點。
   換頁時同一批點從上一頁的排列慢慢走到下一頁的排列；往下捲時散開、變淡；捲過去就停下來不畫。
   F 裡一頁一種排列：吃第 i 顆點和時間 t，回傳 [x, y, 大小, 深淺]，座標以右側那塊的高度為 1、中心為原點 */
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mq = matchMedia('(max-width:760px)');
const box = document.createElement('div'); let cv = document.createElement('canvas');
box.className = 'fd'; box.setAttribute('aria-hidden', 'true'); box.append(cv); document.getElementById('main').before(box);
const ctx = () => cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); let g = ctx();
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, floor = Math.floor, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let N = 0, W = 0, H = 0, DPR = 1, small = false, u, buf, arr, cur, from, to = '', T = 3, t0 = -9, raf = 0, last = 0, top = null, rect = [], cx = 0, cy = 0, sc = 1, asp = 1.6, jy = 0, cap = 2, slow = 0, cnt = 0, half = false, lost = false, gone = 0;
/* 小工具：把 i 排成 c 欄的方陣；波的深淺 */
const wv = x => .5 + .5 * sin(x);
const rings = (i, n, r0, dr, k) => { /* 同心圓：第 k 圈放 k 比例的點 */ let a = 0, q = 0; for (;; q++) { const m = Math.round(TAU * (r0 + q * dr) / k); if (i < a + m) return [r0 + q * dr, (i - a) / m * TAU, q]; a += m; } };
/* 會流動的排列走到盡頭要接回起點：fl 取 0～1 的位置，en 在兩頭淡出，看不到接縫 */
const fl = x => x - floor(x), en = (p, w = .07) => sm(0, w, p) * sm(0, w, 1 - p);
/* 會流動的要整排整排走：最後湊不滿的那一排不畫，不然會看到缺口跟著跑 */
const full = (r, c) => r < floor(N / c) ? 1 : 0;
/* 等載入：聚成一圈，尾巴淡、頭亮，一直繞 */
const RING = (i, t) => { const v = i / N, a = v * TAU * .94 + t * 2.6, r = .33 + ((i % 6) / 5 - .5) * .1 * (.35 + v); return [cos(a) * r, sin(a) * r, .3 + 1 * v, .08 + .92 * v * v]; };
/* 每一種都要有自己的循環：停著不滑，一秒內就要看得出在動，但不能急 */
const F = {
  /* 畢業：一群點沿著樓梯一階一階往上走 */
  graduation(i, t) { const s = 7, c = i % 44, r = floor(i / 44), x = fl(c / 44 + t * .035), v = x * s, k = Math.min(s - 1, floor(v) + sm(.72, 1, v - floor(v))) / (s - 1), h = .16 + k * .8, y = r / (N / 44), l = wv(x * 14 - t * 2.4); return [(x - .5) * asp * .98, .5 - y * h - (y > .86 ? .035 * l : 0), .5 + .55 * l * (y > .86 ? 1.3 : .8), (y > .86 ? 1 : .55) * en(x, .05)]; },
  /* 證照：三枚圓章像齒輪一樣轉，輪流亮起、撐開一點 */
  certs(i, t) { const m = 3, j = i % m, [q, a, k] = rings(floor(i / m), 0, .035, .034, .034), X = [-.62, 0, .62][j] * asp / 1.7, d = j % 2 ? -1 : 1, A = a + t * .42 * d * (k % 2 ? 1 : .5), b = 1 + .09 * sin(t * 1.7 - j * 2.1), w = b * (1 + .07 * cos((A - t * .5 * d) * 10) * (q > .28 ? 1 : 0)); return [X * 1.05 + cos(A) * q * w, [.06, -.1, .06][j] + sin(A) * q * w, .4 + .75 * wv(q * 20 - t * 2.3 + j * 2), q > .4 ? 0 : .95 - q]; },
  /* 比賽：一層層箭頭一直往上推 */
  contests(i, t) { const c = 58, x = (i % c) / (c - 1) - .5, r = floor(i / c), y = fl(r / floor(N / c) - t * .055), p = Math.abs(x) * .62; return [x * asp, small ? y * .76 - .5 + p * .75 : y * 1.25 - .8 + p, .4 + .75 * wv(y * 15 + t * 1.2), (.35 + .65 * (1 - Math.abs(x) * 1.6)) * en(y) * full(r, c)]; },
  /* 實驗室：原子，三條軌道上的點繞著核心跑 */
  labs(i, t) { if (i < N * .16) { const [q, a] = rings(i, 0, .012, .026, .026), k = 1 + .14 * sin(t * 2); return [cos(a + t * .6) * q * k, sin(a + t * .6) * q * k, .8 + .4 * wv(q * 30 - t * 2.4), 1]; } const m = 3, j = i % m, l = floor(i / m) % 5, n = floor(i / m / 5), a = n / (N * .84 / m / 5) * TAU + t * (.5 + l * .02), b = j * Math.PI / 3 + .3, e = wv(a - t * 1.9 + j * 2), X = cos(a) * (.6 + l * .022) * Math.min(small ? 1.5 : 1.15, asp * .72), Yy = sin(a) * (.19 + l * .02 + .02 * e); return [X * cos(b) - Yy * sin(b), (X * sin(b) + Yy * cos(b)) * (small ? .52 : .78), .4 + 1.05 * e * e * e, .45 + .55 * e]; },
  /* 活動：一層層的海浪往前推 */
  events(i, t) { const c = 72, x = (i % c) / (c - 1) - .5, r = floor(i / c), y = r / (N / c) - .5, a = x * 7 - t * 1.25 + r * .34, h = sin(a) * .068 + sin(x * 13 - t * .8 + r * .5) * .02; return [x * asp * 1.05 + cos(a) * .035, y * .98 + h, .35 + .9 * wv(a + 1.2), .55 + .45 * wv(a)]; },
  /* 會費：一枚大硬幣，漣漪從中間往外推 */
  fee(i, t) { const [q, a, k] = rings(i, 0, .05, small ? .036 : .03, small ? .037 : .031), A = a + t * .1 * (k % 2 ? 1 : -.7), v = q * 13 - t * 1.9, w = q + .022 * sin(v) * Math.min(1, q * 5); return [cos(A) * w * (small ? 2.4 : 1.05), sin(A) * w * (small ? .96 : 1.05), .35 + .95 * wv(v), 1 - sm(.55, .95, q) * .7]; },
  /* 小物：織紋，菱形一圈圈放大，布面跟著起伏 */
  goods(i, t) { const c = 56, r = floor(i / c), x = (i % c + (r % 2) * .5) / c - .5, y = r / (N / c) - .5, d = Math.abs(((x * asp * 3.2 + 9) % 1) - .5) + Math.abs(((y * 3.2 + 9.5) % 1) - .5), v = wv(d * 11 - t * 1.8); return [x * asp + .016 * cos(x * 9 - t * 1.4), y + .034 * sin(x * 8 + y * 3 - t * 1.5), .3 + 1.05 * v, .4 + .6 * v]; },
  /* 財報：長條圖，每一根輪流長高變矮 */
  finance(i, t) { const b = 11, w = 5, j = i % b, k = floor(i / b), c = k % w, r = floor(k / w), m = N / b / w, h = .24 + .4 * wv(j * .62 - t * 1.25) + .32 * (j / b), y = r / m; return [((j + (c / (w - 1)) * .66 + .17) / b - .5) * asp, .5 - y * h, y > .9 ? 1.15 : .72, .5 + .5 * y]; },
  /* 法規：條文一行行往上走，讀到哪亮到哪 */
  law(i, t) { const c = 64, r = floor(i / c), n = floor(N / c), x = (i % c) / (c - 1), L = [1, .93, .97, .52, 1, .9, .6, 1, .95, .98, .44][r % 11], y = fl(r / n - t * .035), e = Math.pow(wv(x * 3 + r * .7 - t * 2.1), 4); return [(x * L - .5) * asp * .94, (y - .5) * 1.05 - .02 * e, .5 + .85 * e, (.42 + .58 * e) * en(y, .1) * full(r, c)]; },
  /* 公告：從左下一圈圈往外送的廣播 */
  news(i, t) { const c = 46, a = -Math.PI / 2 * ((i % c) / (c - 1)) * 1.06 + .05, r = floor(i / c), z = fl(r / floor(N / c) + t * .045), q = .1 + z * 1.18; return [cos(a) * q * asp * .8 - asp * .46, sin(a) * q * (small ? .8 : 1) + .52, .35 + .95 * wv(q * 15 - t * 2.2), (1 - sm(.7, 1.3, q) * .6) * en(z) * full(r, c)]; },
  /* 關於我們：六個部門各一群圍著中間，一群接一群起伏 */
  about(i, t) { const j = i % 7, [q, a] = rings(floor(i / 7), 0, .012, .028, .029), b = j * TAU / 6 + t * .16, R = j === 6 ? 0 : 1, l = sin(t * 1.9 - j * 1.05), k = (j === 6 ? 1.12 : .82) * (1 + .13 * l), A = a - t * .4 * (j % 2 ? 1 : -1); return [cos(b) * .5 * R * Math.min(small ? 2.4 : 1.25, asp * .78) + cos(A) * q * k, sin(b) * .3 * R - .06 * l + sin(A) * q * k, .4 + .9 * wv(q * 24 - t * 2.4 + j), .95 - q * 1.2]; },
  /* 常用連結：兩個扣在一起的環，各往一邊轉 */
  links(i, t) { const j = i % 2, d = j ? 1 : -1, l = floor(i / 2) % 9, n = floor(i / 18), a = n / (N / 18) * TAU + t * .22 * d + l * .05, v = a * 3 + l * .5 - t * 2.2 * d, r = .24 + l * .024 + .014 * sin(v), S = small ? 1.7 : 1; return [cos(a) * r * 1.35 * S + d * .27 * S, sin(a) * r + d * .08, .4 + .9 * wv(v), .5 + .5 * wv(v)]; },
  /* 從這裡開始：路一直往前走 */
  start(i, t) { const c = 17, l = (i % c) / (c - 1) - .5, r = floor(i / c), p = fl(r / floor(N / c) - t * .03), y = Math.pow(p, 1.35), w = .62 - .54 * y, X = sin(p * 5.2 + .4 + t * .25) * .42 * (1 - y * .35); return [X * Math.min(1.3, asp * .8) + l * w, .52 - y * 1.02, (.35 + .8 * wv(p * 20 + t * .6)) * (1.15 - y * .6), (1 - y * .35) * en(p, .06) * full(r, c)]; },
  /* 球隊：一道道拋物線，球沿著飛過去 */
  teams(i, t) { const m = 13, j = i % m, n = floor(i / m), x = fl(n / floor(N / m) + t * .05 + j * .003), h = .34 + j * .055, y = 1 - 4 * (x - .5) * (x - .5), e = Math.pow(wv(x * 6 - t * 1.9 + j * .16), 5); return [(x - .5) * asp * (.62 + j * .03), .5 - y * h * 1.02, .62 + 1.05 * e, (.5 + .5 * e) * en(x, .05) * full(n, m)]; }
};
const page = () => (location.pathname.split('/').pop() || 'index').replace('.html', '');
function setup() {
  if (!g) return false; const pr = g.createProgram();
  for (const [k, s] of [[g.VERTEX_SHADER, 'attribute vec4 a;uniform vec2 V;uniform float D;varying float s,c,o;varying vec3 h;void main(){c=max(a.z,.6);o=a.w*min(1.,a.z/.6);h=mix(vec3(.965,.686,.416),vec3(.937,.518,.329),clamp(a.x/V.x,0.,1.));s=2.*c+3.;gl_PointSize=s*D;gl_Position=o<.012?vec4(3.,3.,0.,1.):vec4(a.xy/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}'], [g.FRAGMENT_SHADER, 'precision mediump float;varying float s,c,o;varying vec3 h;void main(){float d=length(gl_PointCoord-.5)*s,k=o*(1.-smoothstep(c-.5,c+.5,d));gl_FragColor=vec4(h*k,k);}']]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); g.attachShader(pr, o); }
  g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) return false; g.useProgram(pr); u = { V: g.getUniformLocation(pr, 'V'), D: g.getUniformLocation(pr, 'D') };
  buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); const l = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); return true;
}
/* 文字的位置：點走到字旁邊就淡掉，永遠不壓在字上 */
function marks() {
  rect = []; if (!top) return; const y0 = top.getBoundingClientRect().top, r = document.createRange();
  for (const el of top.querySelectorAll('h1,.lead,.sib,.fw')) { if (el.hidden) continue; r.selectNodeContents(el); const q = [...r.getClientRects()].filter(b => b.width > 1); if (!q.length) continue; const a = Math.min(...q.map(b => b.left)), b = Math.max(...q.map(b => b.right)), c = Math.min(...q.map(b => b.top)), d = Math.max(...q.map(b => b.bottom)); rect.push([(a + b) / 2, (c + d) / 2 - y0, (b - a) / 2, (d - c) / 2]); }
}
function size() {
  small = mq.matches; const w = box.clientWidth, h = top.offsetHeight; if (!w || !h) return; const n = small ? 900 : 1700;
  box.style.height = h + 'px'; W = w; H = h; DPR = Math.min(devicePixelRatio || 1, cap);
  const a = Math.round(W * DPR), b = Math.round(H * DPR); if (cv.width !== a || cv.height !== b) { cv.width = a; cv.height = b; g.viewport(0, 0, a, b); }
  if (n !== N) { N = n; arr = new Float32Array(N * 4); cur = new Float32Array(N * 4); from = null; g.bufferData(g.ARRAY_BUFFER, arr.byteLength, g.DYNAMIC_DRAW); }
  /* 排列放在哪：永遠放在文字以外的空地，整個圖形完整露出來，不從字後面穿過去。手機在文字下面，電腦在文字右邊 */
  if (to === 'load') { rect = []; asp = 1; sc = small ? 170 : 190; cx = W / 2; cy = H / 2 + 24; return; }
  marks();
  if (small) { const y = Math.max(...rect.map(b => b[1] + b[3])) + 20; sc = Math.max(50, H - y - 18); cy = y + sc / 2; asp = Math.min(3.6, (W * .92) / sc); cx = W / 2; }
  else { sc = H - 116; cy = 92 + sc / 2; const x0 = Math.max(W * .5, W - 900, ...rect.map(b => b[0] + b[2] + 40)); asp = Math.max(.9, Math.min(2.2, (W - x0 - 24) / sc)); if (asp * sc > W - x0 - 24) { sc = (W - x0 - 24) / asp; } cx = W - 34 - asp * sc / 2; }
}
function draw() {
  const f = to === 'load' ? RING : F[to], y = scrollY, q = Math.max(0, Math.min(1, jy / H)), e = q * q * (3 - 2 * q), n = performance.now(), M = small ? 1.2 : 2.15, zone = small ? 20 : 38; let done = true;
  for (let i = 0; i < N; i++) {
    const p = f(i, T), k = i * 4; let X = cx + p[0] * sc, Y = cy + p[1] * sc, z = p[2] * M, o = p[3];
    if (from) { const d = (n - t0 - (i * .618034 % 1) * 280) / 950, m = d <= 0 ? 0 : d >= 1 ? 1 : fresh ? 1 - (1 - d) ** 3 : d * d * (3 - 2 * d); if (d < 1) { done = false; const s = 1 - .3 * sin(m * Math.PI); X = from[k] + (X - from[k]) * m; Y = from[k + 1] + (Y - from[k + 1]) * m; z = (from[k + 2] + (z - from[k + 2]) * m) * s; o = from[k + 3] + (o - from[k + 3]) * m; } }
    cur[k] = X; cur[k + 1] = Y; cur[k + 2] = z; cur[k + 3] = o;
    if (e) { const a = i * 2.39996, d = e * (small ? 60 : 120); X += (X - cx) * e * .45 + cos(a) * d * .5; Y += (Y - cy) * e * .3 + sin(a) * d * .5 + e * H * .18; z *= 1 + e * .5; o *= 1 - e; }
    for (const b of rect) { const l = hyp(Math.max(Math.abs(X - b[0]) - b[2], 0), Math.max(Math.abs(Y - b[1]) - b[3], 0)); if (l < zone) { const v = sm(3, zone, l); o *= v; } }
    o *= sm(0, 26, H - Y) * sm(58, 96, Y); /* 上緣讓給選單，下緣淡出 */
    arr[k] = X; arr[k + 1] = Y; arr[k + 2] = z; arr[k + 3] = o;
  }
  if (from && done) from = null;
  g.uniform2f(u.V, W, H); g.uniform1f(u.D, DPR); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bufferSubData(g.ARRAY_BUFFER, 0, arr); g.drawArrays(g.POINTS, 0, N);
}
const on = () => !lost && top?.isConnected && top.offsetHeight > 0 && scrollY < H && !document.hidden;
function frame(n) {
  raf = 0; if (!on()) return; beat = performance.now(); const ms = n - last; if (half && ms < 24) { raf = requestAnimationFrame(frame); return; } last = n; T += Math.min(.05, ms / 1000 || 0);
  if (ms < 200) { slow += ms; if (++cnt === 40) { const a = slow / 40; slow = cnt = 0; if (a > 24 && !half) { if (cap > 1.25) { cap = Math.max(1.25, Math.min(cap, devicePixelRatio) - .4); size(); } else half = true; } } }
  jy += (scrollY - jy) * Math.min(1, ms / 1000 * 10); draw(); if (!still) raf = requestAnimationFrame(frame);
}
let beat = 0;
const wake = () => { if (N && !raf && on()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const ro = new ResizeObserver(() => { if (!top?.isConnected) return; box.hidden = !top.offsetHeight; if (box.hidden) return; size(); if (N) { draw(); wake(); } });
/* 換頁後叫一次：找到新的頁首，決定排列 */
let ok = null;
let fresh = false; /* 第一次出現：一開始就看得到，慢慢停下來 */
const scatter = f => { fresh = true; from = new Float32Array(N * 4); t0 = performance.now(); for (let i = 0; i < N; i++) { const p = f(i, T), a = i * 2.39996, d = .16 + (i * .7548 % 1) * .3; from[i * 4] = cx + (p[0] + cos(a) * d) * sc; from[i * 4 + 1] = cy + (p[1] + sin(a) * d) * sc; from[i * 4 + 2] = .6; } };
let hide = null;
const leave = ms => { if (to && !box.hidden && !hide) hide = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }); };
/* 換頁時資料還沒到：同一批點先聚成一圈轉，等 enter 再散成新頁的圖形 */
const load = () => {
  ok ??= setup(); if (!ok || to === 'load') return; hide?.cancel(); hide = null; ro.disconnect(); const was = to && N && top;
  if (!top?.isConnected || !top.offsetHeight) { top = box; box.hidden = false; box.style.height = (mq.matches ? 380 : 360) + 'px'; }
  if (was) { from = cur.slice(); fresh = false; t0 = performance.now(); } to = 'load'; jy = 0; size(); if (!was && N) scatter(RING); if (N) { draw(); wake(); }
};
const enter = () => {
  const el = document.querySelector('#main > .top'), k = page(); ro.disconnect();
  const shown = to && !box.hidden && !hide; hide?.cancel(); hide = null; top = el && F[k] ? el : null;
  if (!top) { to = ''; if (shown && !still) { hide = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); hide.onfinish = () => { if (!top) box.hidden = true; hide?.cancel(); }; } else box.hidden = true; return; }
  box.hidden = !top.offsetHeight;
  ok ??= setup(); if (!ok) return; const was = to && N && k !== to; if (was) { from = cur.slice(); fresh = false; t0 = performance.now(); }
  to = k; jy = scrollY; size();
  /* 第一次出現：從散開的地方聚過來 */
  if (!was && N && !still) scatter(F[k]); ro.observe(top); ro.observe(top.querySelector('.wrap')); if (N) { draw(); wake(); }
  document.fonts?.ready.then(marks);
};
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
/* 手機切到別的程式，系統可能把畫布的資源收走；還回來時重建，不然會停在最後一格或變空白 */
const back = () => { lost = false; ok = setup(); if (!ok) return; g.viewport(0, 0, cv.width, cv.height); if (N) g.bufferData(g.ARRAY_BUFFER, arr.byteLength, g.DYNAMIC_DRAW); if (N && top) { draw(); wake(); } };
const watch = () => { cv.addEventListener('webglcontextlost', e => { if (e.target !== cv) return; e.preventDefault(); cancelAnimationFrame(raf); raf = 0; lost = true; }); cv.addEventListener('webglcontextrestored', e => { if (e.target === cv) back(); }); };
const renew = () => { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; cv.replaceWith(c); cv = c; g = ctx(); if (g) { watch(); back(); } };
watch();
for (const k of ['pageshow', 'focus', 'touchend', 'scrollend', 'resize']) addEventListener(k, wake, { passive: true });
/* 保險：每半秒看一次。上方看得到卻沒有在畫，就重新啟動；畫布資源被收走一直沒還，就換一塊新的 */
if (!still) setInterval(() => {
  if (!top?.isConnected || !top.offsetHeight || document.hidden || scrollY >= H || !N) return;
  if (g.isContextLost()) { if (++gone > 1) { gone = 0; renew(); } return; } gone = 0;
  if (lost) back();
  if (performance.now() - beat > 450) { cancelAnimationFrame(raf); raf = 0; wake(); }
}, 500);
window.Field = { load, leave, enter: () => { enter(); if (still) { from = null; if (N && top) draw(); } } };
})();
