/* 每一頁上方的顆粒：全站共用一塊畫布、同一批點。
   換頁時同一批點從上一頁的排列慢慢走到下一頁的排列；往下捲時散開、變淡；捲過去就停下來不畫。
   F 裡一頁一種排列：吃第 i 顆點和時間 t，回傳 [x, y, 大小, 深淺]，座標以右側那塊的高度為 1、中心為原點 */
(() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, mq = matchMedia('(max-width:760px)');
const box = document.createElement('div'), cv = document.createElement('canvas');
box.className = 'fd'; box.setAttribute('aria-hidden', 'true'); box.append(cv); document.getElementById('main').before(box);
const g = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, floor = Math.floor, sm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let N = 0, W = 0, H = 0, DPR = 1, small = false, u, buf, arr, cur, from, to = '', T = 3, t0 = -9, raf = 0, last = 0, top = null, rect = [], cx = 0, cy = 0, sc = 1, asp = 1.6, jy = 0, cap = 2, slow = 0, cnt = 0, half = false;
/* 小工具：把 i 排成 c 欄的方陣；波的深淺 */
const wv = x => .5 + .5 * sin(x);
const rings = (i, n, r0, dr, k) => { /* 同心圓：第 k 圈放 k 比例的點 */ let a = 0, q = 0; for (;; q++) { const m = Math.round(TAU * (r0 + q * dr) / k); if (i < a + m) return [r0 + q * dr, (i - a) / m * TAU, q]; a += m; } };
const F = {
  /* 畢業：一階一階往上的樓梯，亮的那道往上爬 */
  graduation(i, t) { const s = 7, c = i % 44, r = floor(i / 44), x = c / 43, k = floor(x * s) / (s - 1), h = .16 + k * .8, y = r / (N / 44); const p = y * h; return [(x - .5) * asp * .96, .5 - p, .5 + .5 * wv(x * 6 + y * 1.5 - t * 1.3) * (y > .86 ? 1.25 : .8), y > .86 ? 1 : .5]; },
  /* 證照：好幾枚圓章，一圈一圈，慢慢各轉各的 */
  certs(i, t) { const m = 3, j = i % m, [q, a, k] = rings(floor(i / m), 0, .035, .034, .034), X = [-.62, 0, .62][j] * asp / 1.7, d = j % 2 ? -1 : 1; const w = 1 + .05 * cos(a * 12 + 0) * (q > .3 ? 1 : 0); return [X * 1.05 + cos(a + t * .08 * d * (k % 2 ? 1 : .6)) * q * w, [.08, -.12, .08][j] + sin(a + t * .08 * d * (k % 2 ? 1 : .6)) * q * w, .45 + .6 * wv(q * 22 - t * 1.4 + j * 2), q > .4 ? 0 : .95 - q]; },
  /* 比賽：一層層往上推的箭頭 */
  contests(i, t) { const c = 58, x = (i % c) / (c - 1) - .5, r = floor(i / c), y = r / (N / c), p = Math.abs(x) * .62; return [x * asp, y * 1.25 - .8 + p, .4 + .75 * wv(y * 15 + t * 1.3), .35 + .65 * (1 - Math.abs(x) * 1.6)]; },
  /* 實驗室：原子，三條軌道繞著核心 */
  labs(i, t) { if (i < N * .16) { const [q, a] = rings(i, 0, .012, .026, .026); return [cos(a + t * .2) * q, sin(a + t * .2) * q, .8 + .4 * wv(q * 30 - t * 2), 1]; } const m = 3, j = i % m, l = floor(i / m) % 5, n = floor(i / m / 5), a = n / (N * .84 / m / 5) * TAU + t * (.16 + l * .012), b = j * Math.PI / 3 + .3, X = cos(a) * (.6 + l * .022) * Math.min(small ? 1.5 : 1.15, asp * .72), Yy = sin(a) * (.19 + l * .02); return [X * cos(b) - Yy * sin(b), (X * sin(b) + Yy * cos(b)) * .78, .4 + .9 * Math.pow(wv(a - t * .9 + j * 2), 3), .5 + .5 * wv(a - t * .9 + j * 2)]; },
  /* 活動：一層層的海浪 */
  events(i, t) { const c = 72, x = (i % c) / (c - 1) - .5, r = floor(i / c), y = r / (N / c) - .5, h = sin(x * 7 + t * .8 + r * .34) * .055 + sin(x * 13 - t * .5 + r * .5) * .018; return [x * asp * 1.05, y * .98 + h, .35 + .9 * wv(x * 7 + t * .8 + r * .34 + 1.2), .55 + .45 * wv(x * 7 + t * .8 + r * .34)]; },
  /* 會費：一枚大硬幣，圈圈往外泛開 */
  fee(i, t) { const [q, a, k] = rings(i, 0, .05, small ? .036 : .03, small ? .037 : .031); return [cos(a + t * .05 * (k % 2 ? 1 : -.7)) * q * 1.05, sin(a + t * .05 * (k % 2 ? 1 : -.7)) * q * 1.05, .35 + .95 * wv(q * 17 - t * 1.5), 1 - sm(.55, .95, q) * .7]; },
  /* 小物：一格一格的織紋，菱形慢慢放大縮小 */
  goods(i, t) { const c = 56, r = floor(i / c), x = (i % c + (r % 2) * .5) / c - .5, y = r / (N / c) - .5, d = Math.abs(((x * asp * 3.2 + 9) % 1) - .5) + Math.abs(((y * 3.2 + 9.5) % 1) - .5); return [x * asp, y, .3 + 1.05 * wv(d * 11 - t * 1.1), .4 + .6 * wv(d * 11 - t * 1.1)]; },
  /* 財報：長條圖，每一根自己慢慢長高變矮 */
  finance(i, t) { const b = 11, w = 5, j = i % b, k = floor(i / b), c = k % w, r = floor(k / w), m = N / b / w, h = .3 + .3 * wv(j * 1.7 + t * .5) + .36 * (j / b), y = r / m; return [((j + (c / (w - 1)) * .66 + .17) / b - .5) * asp, .5 - y * h, y > .9 ? 1.1 : .72, .5 + .5 * y]; },
  /* 法規：一行一行的條文，有長有短，讀到哪亮到哪 */
  law(i, t) { const c = 64, r = floor(i / c), n = N / c, x = (i % c) / (c - 1), L = [1, .93, .97, .52, 1, .9, .6, 1, .95, .98, .44][r % 11], y = r / n - .5, e = Math.pow(wv(x * 2.4 + y * 5 - t * .9), 4); return [(x * L - .5) * asp * .94, y * .98 + (r % 11 > 3 ? .012 : 0), .55 + .6 * e, .45 + .55 * e]; },
  /* 公告：從左下往外擴的廣播 */
  news(i, t) { const c = 46, a = -Math.PI / 2 * ((i % c) / (c - 1)) * 1.06 + .05, r = floor(i / c), q = .1 + r / (N / c) * 1.18; return [cos(a) * q * asp * .8 - asp * .46, sin(a) * q + .52, .35 + .95 * wv(q * 15 - t * 1.7), 1 - sm(.7, 1.3, q) * .6]; },
  /* 關於我們：六個部門各一群，繞著中間 */
  about(i, t) { const j = i % 7, [q, a] = rings(floor(i / 7), 0, .012, .028, .029), b = j * TAU / 6 + t * .07, R = j === 6 ? 0 : 1, k = j === 6 ? 1.15 : .84; return [cos(b) * .5 * R * Math.min(small ? 2.4 : 1.25, asp * .78) + cos(a - t * .12) * q * k, sin(b) * .33 * R + sin(a - t * .12) * q * k, .45 + .8 * wv(q * 26 - t * 1.4 + j), .95 - q * 1.2]; },
  /* 常用連結：兩個扣在一起的環 */
  links(i, t) { const j = i % 2, l = floor(i / 2) % 9, n = floor(i / 18), a = n / (N / 18) * TAU + t * .1 * (j ? 1 : -1) + l * .05, r = .24 + l * .024; const S = small ? 1.7 : 1; return [cos(a) * r * 1.35 * S + (j ? .27 : -.27) * S, sin(a) * r + (j ? .08 : -.08), .4 + .85 * wv(a * 3 + l * .5 - t * 1.2 * (j ? 1 : -1)), .55 + .45 * wv(a * 3 - t * (j ? 1.2 : -1.2))]; },
  /* 從這裡開始：一條往遠處走的路 */
  start(i, t) { const c = 17, l = (i % c) / (c - 1) - .5, r = floor(i / c), p = r / (N / c), y = Math.pow(p, 1.35), w = .62 - .54 * y, X = sin(p * 5.2 + .4) * .42 * (1 - y * .35); return [X * Math.min(1.3, asp * .8) + l * w, .52 - y * 1.02, (.35 + .8 * wv(p * 20 - t * 1.8)) * (1.15 - y * .6), 1 - y * .35]; },
  /* 球隊：一道道拋物線，亮點沿著飛過去 */
  teams(i, t) { const m = 13, j = i % m, n = floor(i / m), x = n / (N / m), h = .34 + j * .055, y = 1 - 4 * (x - .5) * (x - .5), e = Math.pow(wv(x * 6 - t * 1.5 + j * .16), 5); return [(x - .5) * asp * (.62 + j * .03), .5 - y * h * 1.02, .4 + 1.15 * e, .42 + .58 * e]; }
};
const BAND = new Set(['finance', 'graduation', 'certs', 'about', 'law', 'labs', 'links', 'teams']);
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
  /* 排列放在哪：電腦在右半邊，手機要看得出形狀的（BAND）整個放在文字下面，其他的鋪滿下半部 */
  marks();
  if (small) { const y = BAND.has(to) ? Math.min(H - 104, Math.max(...rect.map(b => b[1] + b[3])) + 20) : 150; sc = H - y - 18; cy = y + sc / 2; asp = Math.min(3.6, (W * .92) / sc); cx = W / 2; } else { sc = H - 116; cy = 92 + sc / 2; const x0 = Math.max(W * .5, W - 900); asp = Math.min(2.2, (W - x0 - 24) / sc); cx = W - 34 - asp * sc / 2; }
}
function draw() {
  const f = F[to], y = scrollY, q = Math.max(0, Math.min(1, jy / H)), e = q * q * (3 - 2 * q), n = performance.now(), M = small ? BAND.has(to) ? 1.15 : 1.55 : 2.15, zone = small ? 20 : 38; let done = true;
  for (let i = 0; i < N; i++) {
    const p = f(i, T), k = i * 4; let X = cx + p[0] * sc, Y = cy + p[1] * sc, z = p[2] * M, o = p[3];
    if (from) { const d = (n - t0 - (i * .618034 % 1) * 420) / 1150, m = d <= 0 ? 0 : d >= 1 ? 1 : d * d * d * (d * (6 * d - 15) + 10); if (d < 1) { done = false; const s = 1 - .3 * sin(m * Math.PI); X = from[k] + (X - from[k]) * m; Y = from[k + 1] + (Y - from[k + 1]) * m; z = (from[k + 2] + (z - from[k + 2]) * m) * s; o = from[k + 3] + (o - from[k + 3]) * m; } }
    cur[k] = X; cur[k + 1] = Y; cur[k + 2] = z; cur[k + 3] = o;
    if (e) { const a = i * 2.39996, d = e * (small ? 60 : 120); X += (X - cx) * e * .45 + cos(a) * d * .5; Y += (Y - cy) * e * .3 + sin(a) * d * .5 + e * H * .18; z *= 1 + e * .5; o *= 1 - e; }
    for (const b of rect) { const l = hyp(Math.max(Math.abs(X - b[0]) - b[2], 0), Math.max(Math.abs(Y - b[1]) - b[3], 0)); if (l < zone) { const v = sm(3, zone, l); o *= v; } }
    o *= sm(0, 26, H - Y) * sm(58, 96, Y); /* 上緣讓給選單，下緣淡出 */
    arr[k] = X; arr[k + 1] = Y; arr[k + 2] = z; arr[k + 3] = o;
  }
  if (from && done) from = null;
  g.uniform2f(u.V, W, H); g.uniform1f(u.D, DPR); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.bufferSubData(g.ARRAY_BUFFER, 0, arr); g.drawArrays(g.POINTS, 0, N);
}
const on = () => top?.isConnected && top.offsetHeight > 0 && scrollY < H && !document.hidden;
function frame(n) {
  raf = 0; if (!on()) return; const ms = n - last; if (half && ms < 24) { raf = requestAnimationFrame(frame); return; } last = n; T += Math.min(.05, ms / 1000 || 0);
  if (ms < 200) { slow += ms; if (++cnt === 40) { const a = slow / 40; slow = cnt = 0; if (a > 24 && !half) { if (cap > 1.25) { cap = Math.max(1.25, Math.min(cap, devicePixelRatio) - .4); size(); } else half = true; } } }
  jy += (scrollY - jy) * Math.min(1, ms / 1000 * 10); draw(); if (!still) raf = requestAnimationFrame(frame);
}
const wake = () => { if (N && !raf && on()) { last = performance.now(); raf = requestAnimationFrame(frame); } };
const ro = new ResizeObserver(() => { if (!top?.isConnected) return; box.hidden = !top.offsetHeight; if (box.hidden) return; size(); if (N) { draw(); wake(); } });
/* 換頁後叫一次：找到新的頁首，決定排列 */
let ok = null;
const enter = () => {
  const el = document.querySelector('#main > .top'), k = page(); ro.disconnect();
  top = el && F[k] ? el : null; box.hidden = !top || !top.offsetHeight; if (!top) { to = ''; return; }
  ok ??= setup(); if (!ok) return; const was = to && N && k !== to; if (was) { from = cur.slice(); t0 = performance.now() + 60; }
  to = k; jy = scrollY; size();
  /* 第一次出現：從散開的地方聚過來 */
  if (!was && N && !still) { from = new Float32Array(N * 4); t0 = performance.now(); for (let i = 0; i < N; i++) { const p = F[k](i, T), a = i * 2.39996, d = .16 + (i * .7548 % 1) * .3; from[i * 4] = cx + (p[0] + cos(a) * d) * sc; from[i * 4 + 1] = cy + (p[1] + sin(a) * d) * sc; from[i * 4 + 2] = .6; } } ro.observe(top); ro.observe(top.querySelector('.wrap')); if (N) { draw(); wake(); }
  document.fonts?.ready.then(marks);
};
addEventListener('scroll', wake, { passive: true }); document.addEventListener('visibilitychange', wake);
window.Field = { enter: () => { enter(); if (still) { from = null; if (N && top) draw(); } } };
})();
