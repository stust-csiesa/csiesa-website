/* 首頁：漩渦橘點＋會液化的問句＋固定的公告卡＋擠壓切換的活動卡。
   Q 是問句清單：[問句, 網址, 圖示] */
(() => {
const $ = id => document.getElementById(id), box = $('home'), { still, esc, dot } = App;
const Q = [
  ['會費一定要繳嗎？', 'fee.html#must', 'payments'], ['系學會在幹嘛？', 'about.html', 'waving_hand'],
  ['最近有什麼活動？', 'events.html', 'event'], ['我離畢業還差多少？', 'graduation.html', 'school'],
  ['專題要找哪個老師？', 'labs.html', 'science'], ['有什麼比賽可以打？', 'contests.html', 'trophy'],
  ['我這張證照算不算？', 'certs.html', 'workspace_premium'], ['會費都花去哪？', 'finance.html', 'monitoring'],
  ['Where do I start?', I18n.lang.startsWith('zh') ? 'start.html?lang=en' : 'start.html', 'explore'], ['系學會的規定在哪看？', 'law.html', 'gavel']
];
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const mq = matchMedia('(max-width:760px)'); let small = mq.matches;
/* 電腦版問句散在四周：[x%, y%]；手機是一排，自己慢慢往前走 */
const POS = [[19, 25], [80, 21], [15, 45], [33, 15], [86, 41], [81, 62], [17, 61], [67, 87], [59, 14], [84, 79]];
const pill = (q, i, c) => `<a href="${q[1]}" data-q="${i}" style="--x:${POS[i][0]}%;--y:${POS[i][1]}%;--n:${i}"${c ? ' class="cp2" tabindex="-1" aria-hidden="true"' : ''}>${esc(q[0])}</a>`;

box.className = 'hm';
box.innerHTML = `<h1 class="sr">南臺資工系學會</h1><div class="c"><a href="${Q[0][1]}" data-q="0" class="now" draggable="false"><span class="gd" aria-hidden="true"></span><span class="qh"></span><span class="go2">帶我去${ar}</span></a><canvas class="lq" aria-hidden="true"></canvas></div><div class="pg" aria-hidden="true">${'<i></i>'.repeat(Q.length)}</div><div class="qs"><div class="qr">${Q.map((q, i) => pill(q, i)).join('')}${Q.map((q, i) => pill(q, i, 1)).join('')}</div></div>`;

/* ── WebGL 小工具 ── */
function gl(cv, vs, fs) {
  const g = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, 'precision mediump float;' + fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } g.attachShader(p, o); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
  const u = {}, U = n => u[n] ??= g.getUniformLocation(p, n);
  const buf = (n, k, d) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW); const l = g.getAttribLocation(p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 0, 0); };
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  return { g, U, buf };
}

/* ── 漩渦：幾千顆細點分成遠、中、近三層。遠近兩層是事先畫成柔邊的，不靠即時模糊 ── */
const cv = document.createElement('canvas'); cv.className = 'sw'; cv.setAttribute('aria-hidden', 'true'); box.before(cv);
const S = gl(cv, `
attribute vec4 a; /* 半徑 0..1、角度、層 (-1 遠 0 中 1 近)、亂數 */
uniform vec2 V,C,E,P,M; uniform vec4 G; uniform float T,D,K,A; uniform vec4 B[2];
varying float s,c,b,o; varying vec3 h;
void main(){
  float r0=G.x, rm=G.y, r=sqrt(mix(r0*r0,rm*rm,a.x)), L=log(r/r0+.25);
  float th=a.y+T*(.035+.022*a.z), w=.5+.5*cos(G.w*th-5.4*L+T*.5), arm=w*w*w*(1.2-.2*w);
  vec2 q=C+vec2(cos(th),sin(th))*r*E*(1.+K*1.7)+M*(6.+a.z*10.)*(.4+r/rm);
  vec2 d=q-P; float l=length(d); if(l<130.&&l>0.) q+=d/l*(1.-l/130.)*(1.-l/130.)*34.;
  float f=.25+.75*smoothstep(46.,140.,q.y);
  for(int i=0;i<2;i++){ vec2 k=max(abs(q-B[i].xy)-B[i].zw,0.); f*=smoothstep(2.,70.,length(k)); }
  float out_=smoothstep(.42,1.,r/rm);
  if(a.z>.5){ c=mix(2.5,7.,a.w)*G.z; b=mix(5.,10.,a.w)*G.z; o=.30*arm; }
  else if(a.z<-.5){ c=mix(.5,1.5,arm); b=1.8; o=.10+.42*arm; }
  else { c=mix(.4,1.95,arm)*(.75+.5*a.w)*mix(.8,1.,G.z); b=.55+out_*2.6; o=.2+.8*arm; }
  o*=f*A*(1.-.45*out_); h=mix(vec3(.976,.72,.51),vec3(.925,.49,.28),clamp(arm*.8+a.w*.35,0.,1.));
  s=2.*(c+b)+2.; gl_PointSize=s*D; gl_Position=vec4(q/V*vec2(2.,-2.)+vec2(-1.,1.),0.,o<.012?2.:0.); if(o<.012)gl_Position=vec4(3.,3.,0.,1.); else gl_Position.w=1.;
}`, `varying float s,c,b,o; varying vec3 h; void main(){ float d=length(gl_PointCoord-.5)*s, k=o*(1.-smoothstep(max(0.,c-b),c+b,d)); gl_FragColor=vec4(h*k,k); }`);
let W, H, DPR, N = 0, full = 0, B0 = [0, 0, 0, 0], B1 = [0, 0, 0, 0], hero = 0, footY = 1e6;
if (S) {
  const n = small ? 9000 : 22000, G = Math.PI * (3 - Math.sqrt(5)), far = Math.round(n * .42), near = small ? 70 : 150, P = [];
  const layer = (m, z) => { for (let i = 0; i < m; i++) P.push([(i + .5) / m, i * G % (Math.PI * 2), z, Math.random()]); };
  layer(far, -1); layer(n - far - near, 0); layer(near, 1);
  for (let i = P.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[P[i], P[j]] = [P[j], P[i]]; } /* 打散：手機跑不動時少畫一些也還是均勻 */
  S.buf('a', 4, P.flat()); N = full = P.length;
}
const cbox = box.querySelector('.c'), now = box.querySelector('.now'), gd = box.querySelector('.gd'), qh = box.querySelector('.qh'), go2 = box.querySelector('.go2'), row = box.querySelector('.qr');
const doc = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + scrollY + r.height / 2, r.width / 2, r.height / 2]; };
function size() {
  small = mq.matches; W = cv.clientWidth; H = cv.clientHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  cv.width = W * DPR; cv.height = H * DPR; S?.g.viewport(0, 0, cv.width, cv.height);
  hero = box.offsetHeight; B0 = doc(cbox); B0[1] = box.offsetTop + cbox.offsetTop; B0[2] = small ? Math.min(W * .33, 150) : B0[2] * .7; B0[3] *= .74;
  B1 = doc($('evt')); B1[2] += 10; B1[3] += 4;
  const ft = document.querySelector('.ft'); footY = ft ? ft.getBoundingClientRect().top + scrollY : 1e6;
}
/* 離開首頁就把繪圖資源還回去 */
const bye = () => { for (const x of [S, F]) x?.g.getExtension('WEBGL_lose_context')?.loseContext(); };
let mx = 0, my = 0, tx = 0, ty = 0, px = -999, py = -999, raf = 0, T = 4, last = 0, rush = 0, slow = 0, cnt = 0;
function frame(n) {
  raf = 0; if (!cv.isConnected) { bye(); return; } const ms = n - last, dt = Math.min(.05, ms / 1000 || 0); last = n; T += dt;
  /* 連續 40 格平均太慢就少畫三成，最少留三分之一 */
  if (ms < 200) { slow += ms; if (++cnt === 40) { if (slow / 40 > 24 && N > full / 3) N = N * .7 | 0; slow = cnt = 0; } }
  mx += (tx - mx) * .05; my += (ty - my) * .05;
  const { g, U } = S, y = scrollY, k = rush ? Math.min(1, (n - rush) / 260) ** 2 : 0, cy = B0[1] - y * .12, e = Math.max(0, Math.min(1, (footY - y - H * .45) / (H * .5)));
  g.uniform2f(U('V'), W, H); g.uniform2f(U('C'), W / 2, cy); g.uniform2f(U('E'), small ? .9 : 1.14, small ? 1.1 : .92); g.uniform2f(U('P'), px, py); g.uniform2f(U('M'), mx, my);
  g.uniform4f(U('G'), small ? 84 : 170, Math.hypot(W / 2, H * .6) * (small ? 1.02 : 1.04), small ? .72 : 1, small ? 2 : 3);
  g.uniform1f(U('T'), T); g.uniform1f(U('D'), DPR); g.uniform1f(U('K'), k); g.uniform1f(U('A'), e * (1 - .3 * Math.min(1, y / hero)));
  g.uniform4fv(U('B'), [B0[0], B0[1] - y, B0[2], B0[3], B1[0], B1[1] - y, B1[2], B1[3]]);
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N);
  if (!document.hidden && !still && e > 0) raf = requestAnimationFrame(frame);
}
const wake = () => { if (S && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
if (matchMedia('(hover:hover)').matches) { document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; tx = px / W * 2 - 1; ty = py / H * 2 - 1; }, { passive: true }); document.addEventListener('pointerleave', () => { px = py = -999; tx = ty = 0; }); }

/* ── 液化：把舊的和新的「圖示＋問句」各畫成一張圖，切換的 0.9 秒內融化、流動、再凝成新的。
   平常顯示的是網頁上真正的字，所以停留時一樣清楚 ── */
const lq = box.querySelector('.lq'), F = still ? null : gl(lq, 'attribute vec2 a; varying vec2 v; void main(){ v=a*.5+.5; v.y=1.-v.y; gl_Position=vec4(a,0.,1.); }', `
varying vec2 v; uniform sampler2D X,Y; uniform vec2 Z; uniform float e,m,t,q;
float n1(vec2 p){ return sin(p.x*1.7+t*2.1+sin(p.y*1.3-t*1.4)*1.6)*.6+sin(p.y*2.3-t*1.7+sin(p.x*2.1+t)*1.2)*.4; }
vec4 at(sampler2D S,vec2 p,float r){ vec4 a=texture2D(S,p/Z); if(r<.4) return a; float w=1.;
  for(int i=0;i<14;i++){ float k=float(i)+.5, d=sqrt(k/14.)*r, h=k*2.39996; float g=1.-d/r*.55; a+=texture2D(S,(p+vec2(cos(h),sin(h))*d)/Z)*g; w+=g; } return a/w; }
void main(){ vec2 p=v*Z, c=p/(84.*q); vec2 d=vec2(n1(c),n1(c.yx+4.))*m*15.*q; float drip=(.55+.45*sin(p.x/(23.*q)+sin(p.x/(41.*q))*2.))*30.*q;
  float r=m*4.5*q; vec4 F=at(X,p+d-vec2(0.,drip*e*e),r)*(1.-e)+at(Y,p+d*.8+vec2(0.,drip*(1.-e)*(1.-e)*.8),r)*e; float f=F.a;
  float h=mix(.5,.27,m), w=mix(.5,.17,sqrt(m)); float k=clamp((f-h)/(2.*w)+.5,0.,1.); gl_FragColor=mix(F,vec4(F.rgb/max(f,.004)*k,k),min(1.,m*3.)); }`);
let tex = [], LD = 1, lraf = 0, heavy = 0;
if (F) {
  F.buf('a', 2, [-1, -1, 1, -1, -1, 1, 1, 1]);
  tex = [0, 1].map(i => { const { g } = F, t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); return document.createElement('canvas'); });
  F.g.uniform1i(F.U('X'), 0); F.g.uniform1i(F.U('Y'), 1);
}
/* 量出目前畫面上圖示和每一行字的位置（以中心為原點） */
function shot() {
  const b = cbox.getBoundingClientRect(), ox = b.left + b.width / 2, oy = b.top + b.height / 2, r = gd.getBoundingClientRect(), st = getComputedStyle(qh), lines = [], n = qh.firstChild, R = document.createRange();
  if (n) for (let i = 0; i < n.length; i++) { R.setStart(n, i); R.setEnd(n, i + 1); const c = R.getClientRects()[0]; if (!c) continue; const l = lines[lines.length - 1]; if (l && Math.abs(l.y - (c.top - oy)) < 4) l.s += n.data[i]; else lines.push({ s: n.data[i], x: c.left - ox, y: c.top - oy, h: c.height }); }
  return { icon: Q[cur][2], g: [r.left - ox, r.top - oy, r.width], lines, font: `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`, ls: st.letterSpacing, w: b.width, h: b.height };
}
function paint(c, s, w, h) {
  c.width = w * LD; c.height = h * LD; const x = c.getContext('2d'); x.setTransform(LD, 0, 0, LD, w / 2 * LD, h / 2 * LD);
  x.save(); x.translate(s.g[0], s.g[1]); x.scale(s.g[2] / 120, s.g[2] / 120); MARK.draw(x, s.icon); x.restore(); x.fillStyle = '#3F3520';
  x.font = s.font; if ('letterSpacing' in x) x.letterSpacing = s.ls; x.textBaseline = 'alphabetic';
  for (const l of s.lines) { const m = x.measureText(l.s), a = m.fontBoundingBoxAscent ?? l.h * .8, d = m.fontBoundingBoxDescent ?? l.h * .2; x.fillText(l.s.trimEnd(), l.x, l.y + (l.h - a - d) / 2 + a); }
}
function melt(A, Z) {
  cancelAnimationFrame(lraf);
  const pad = small ? 44 : 60, w = Math.ceil(Math.min(Math.max(A.w, Z.w) + pad * 2, small ? W : 1100)), h = Math.ceil(Math.max(A.h, Z.h) + pad * 2), { g, U } = F;
  LD = Math.min(devicePixelRatio || 1, small ? 2 : 1.5);
  lq.width = w * LD; lq.height = h * LD; lq.style.width = w + 'px'; lq.style.height = h + 'px'; g.viewport(0, 0, lq.width, lq.height);
  [A, Z].forEach((s, i) => { paint(tex[i], s, w, h); g.activeTexture(g.TEXTURE0 + i); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tex[i]); });
  g.uniform2f(U('Z'), w, h); g.uniform1f(U('q'), small ? .72 : 1);
  const t0 = performance.now(), D = 950; let k = 0;
  cbox.classList.add('mel');
  const f = n => {
    const p = Math.max(0, Math.min(1, (n - t0) / D)), e = p * p * (3 - 2 * p); k++;
    g.uniform1f(U('e'), e); g.uniform1f(U('m'), Math.sin(Math.PI * p) ** .9); g.uniform1f(U('t'), n / 1000 % 600); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    if (p < 1) lraf = requestAnimationFrame(f); else { cbox.classList.remove('mel'); if (D / k > 42) heavy++; }
  };
  f(t0);
}

/* ── 換一句 ── */
let cur = -1, hold = 0;
const all = [...box.querySelectorAll('.qr [data-q]')], pg = [...box.querySelector('.pg').children];
const tabs = Q.map(q => { const f = q[1].split(/[?#]/)[0]; return [...document.querySelectorAll('.ng')].find(g => [...g.querySelectorAll('a')].some(a => a.getAttribute('href').split('#')[0] === f))?.querySelector('.nt'); });
const glow = el => { if (!el || still) return; el.classList.remove('lit'); void el.offsetWidth; el.classList.add('lit'); };
function pick(i) {
  i = (i + Q.length) % Q.length; if (i === cur) return;
  const first = cur < 0, liquid = F && !first && heavy < 2 && scrollY < hero * .6, A = liquid && shot(), y0 = go2.offsetTop - cbox.offsetHeight / 2;
  cur = i; now.href = Q[i][1]; now.dataset.q = i;
  gd.innerHTML = MARK.svg(Q[i][2]); qh.textContent = I18n.t ? I18n.t(Q[i][0]) : Q[i][0];
  all.forEach(a => a.classList.toggle('on', +a.dataset.q === i)); pg.forEach((x, j) => x.classList.toggle('on', j === i));
  if (first) return;
  if (liquid) melt(A, shot()); else [gd, qh].forEach(x => x.animate([{ opacity: 0 }, { opacity: 1 }], 380));
  const dy = y0 - (go2.offsetTop - cbox.offsetHeight / 2); if (dy && !still) go2.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  all.forEach(a => { if (+a.dataset.q === i) glow(a); else a.classList.remove('lit'); }); tabs.forEach(x => x?.classList.remove('lit')); glow(tabs[i]);
  slide();
}
/* 手機那一排：慢慢移到現在這一句，走到底接回開頭 */
let rx = 0, rgo = 0, rraf = 0;
function slide(snap) {
  if (!small) { row.style.transform = ''; return; }
  const n = Q.length, half = all[n].offsetLeft - all[0].offsetLeft, mid = a => W / 2 - a.offsetLeft - a.offsetWidth / 2;
  const c = [mid(all[cur]), mid(all[cur + n]), mid(all[cur]) + half]; while (rx < -half * 1.5) rx += half;
  rgo = c.reduce((a, b) => Math.abs(b - rx) < Math.abs(a - rx) ? b : a); if (snap || still) rx = rgo;
  /* 前後各要有字可看：一律停在中間那段 */
  if (rgo > -half * .5) { rgo -= half; rx -= half; } if (rgo < -half * 1.5) { rgo += half; rx += half; }
  cancelAnimationFrame(rraf); const f = () => { rx += (rgo - rx) * .045; row.style.transform = `translate3d(${rx.toFixed(2)}px,0,0)`; if (Math.abs(rgo - rx) > .2) rraf = requestAnimationFrame(f); }; f();
}
const auto = () => { if (!document.hidden && performance.now() > hold && scrollY < innerHeight * .6 && !document.documentElement.classList.contains('open')) pick(cur + 1); };
pick(0);
document.fonts?.load(`700 40px ${getComputedStyle(qh).fontFamily}`, Q.map(q => q[0]).join('')).catch(() => {});
if (!still) setInterval(auto, 4200);
box.addEventListener('pointerover', e => { const a = e.target.closest('[data-q]'); if (!a || e.pointerType !== 'mouse') return; hold = performance.now() + 4000; pick(+a.dataset.q); });
box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && e.target.closest('[data-q]')) hold = performance.now() + 4000; }, { passive: true });
box.addEventListener('focusin', e => { const a = e.target.closest('[data-q]'); if (a && a.matches(':focus-visible')) { hold = performance.now() + 9000; pick(+a.dataset.q); } });
/* 手指左右滑：換上一句、下一句 */
{ let x0 = null, y0, moved = false;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; hold = performance.now() + 7000; }, { passive: true });
  box.addEventListener('touchmove', e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!moved && Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 10) x0 = null; return; } if (Math.abs(dx) > 10) moved = true; now.style.transform = `translateX(${dx * .35}px)`; }, { passive: true });
  const end = e => { const dx = x0 == null ? 0 : e.changedTouches[0].clientX - x0; x0 = null; if (now.style.transform) { const f = now.style.transform; now.style.transform = ''; now.animate([{ transform: f }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,1.4,.4,1)' }); } if (Math.abs(dx) > 44) { pick(cur + (dx < 0 ? 1 : -1)); } };
  box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
}
/* 點下去：橘點先衝出去，鏡頭跟著掃到那一頁 */
box.addEventListener('click', e => {
  const a = e.target.closest('[data-q]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); pick(+a.dataset.q); rush = performance.now(); wake();
  setTimeout(() => App.whip(a.href), still ? 0 : 150);
});
addEventListener('pageshow', e => { if (e.persisted) rush = 0; });

/* ── 最新公告：固定在畫面左下角。手機一開始是一行，往下捲縮成一顆鈕，點了展開 ── */
const top2 = App.news().slice(0, 2), nw = $('nw');
nw.innerHTML = `<button class="nb" type="button" aria-expanded="false" aria-label="最新公告">${IC('campaign')}<b>${esc(top2[0]?.title || '最新公告')}</b></button><div class="nc"><header><h2>最新公告</h2><a class="tl" href="news.html">全部公告</a></header><ul>${top2.map(x => `<li><a href="news.html#${esc(x.id)}"><time datetime="${x.date}">${dot(x.date)}</time><b>${esc(x.title)}</b></a></li>`).join('')}</ul></div>`;
if (App.unread()) nw.insertAdjacentHTML('beforeend', '<i class="nd" role="img" aria-label="有新公告"></i>');
const nopen = v => { nw.classList.toggle('open', v); nw.firstElementChild.setAttribute('aria-expanded', v); };
nw.firstElementChild.onclick = () => nopen(true);
document.addEventListener('pointerdown', e => { if (!nw.contains(e.target)) nopen(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') nopen(false); });
const scr = () => { const y = scrollY; nw.classList.toggle('mini', y > 90); nw.style.translate = `0 ${-Math.max(0, y + innerHeight - footY)}px`; if (y < 90 !== small) nw.classList.toggle('mini', y > 90); wake(); };
let sy = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - sy) > 60) { nopen(false); sy = scrollY; } scr(); }, { passive: true });

/* ── 活動卡：拖曳、點旁邊那張、按箭頭都會換；換的時候被擠扁再彈回來，隨時可以打斷 ── */
{ const lv = EVENTS.filter(e => App.state(e).k !== 'end'), list = [...lv.sort((a, b) => a.start.localeCompare(b.start)), ...EVENTS.filter(e => App.state(e).k === 'end')].slice(0, 9), n = list.length, st = $('strip');
  if (lv.length) $('evt').textContent = '近期活動';
  st.innerHTML = list.map((e, i) => { const s = App.state(e); return `<a href="events.html#${e.id}" data-i="${i}" draggable="false"><span class="ph"><img src="${e.poster}" alt="${esc(e.title)}海報" loading="lazy" draggable="false"></span><b>${esc(e.title)}</b><small>${App.when(e)}　${s.t}</small></a>`; }).join('');
  $('evn').innerHTML = `<button type="button" aria-label="上一個活動">${IC('arrow_forward')}</button><span aria-hidden="true">${'<i></i>'.repeat(n)}</span><button type="button" aria-label="下一個活動">${IC('arrow_forward')}</button>`;
  const card = [...st.children], pt = [...$('evn').children[1].children]; let x = 0, v = 0, to = 0, drag = null, r = 0, lt = 0, cw = 0, on = -1;
  const wrap = d => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const lay = () => {
    cw = card[0].offsetWidth; const q = Math.min(.3, Math.abs(v) * .05), gap = small ? 14 : 24, near = Math.round(x);
    /* 從正中間往兩邊一張一張排，扁掉的寬度會讓旁邊的靠過來 */
    const m = card.map((el, i) => { const d = wrap(i - x), a = Math.abs(d), up = .86 + .14 * Math.max(0, 1 - a), sq = 1 - q * Math.max(.35, 1 - Math.abs(a - .5) * .9); return { el, d, up, sx: up * sq, sy: up * (1 + (1 - sq) * .16), w: cw * up * sq + gap * (1 - q) }; }).sort((a, b) => a.d - b.d);
    const c = m.findIndex(k => k.d >= 0), L = m[(c - 1 + n) % n], R0 = m[c], f = c > 0 ? R0.d : 0; let p = (L.w + R0.w) / 2 * f;
    for (let i = c, z = p; i < n; i++) { if (i > c) z += (m[i - 1].w + m[i].w) / 2; m[i].x = z; } for (let i = c - 1, z = p; i >= 0; i--) { z -= (m[i + 1].w + m[i].w) / 2; m[i].x = z; }
    for (const k of m) { k.el.style.transform = `translate3d(${k.x.toFixed(1)}px,0,0) scale(${k.sx.toFixed(4)},${k.sy.toFixed(4)})`; k.el.style.opacity = Math.abs(k.d) > n / 2 - .6 ? 0 : 1; k.el.style.zIndex = 20 - Math.round(Math.abs(k.d) * 2); }
    const o = ((near % n) + n) % n; if (o !== on) { on = o; card.forEach((k, i) => { k.classList.toggle('on', i === o); }); pt.forEach((k, i) => k.classList.toggle('on', i === o)); }
  };
  const tick = t => { r = 0; const dt = Math.min(.032, (t - lt) / 1000 || .016); lt = t; if (!drag) { for (let i = 0; i < 2; i++) { v += ((to - x) * 150 - v * 14) * dt / 2; x += v * dt / 2; } if (Math.abs(to - x) < .0008 && Math.abs(v) < .01) { x = to; v = 0; lay(); return; } } else v *= .86; lay(); r = requestAnimationFrame(tick); };
  const run = () => { if (!r) { lt = performance.now(); r = requestAnimationFrame(tick); } };
  const go = k => { to = k; if (still) { x = to; v = 0; lay(); } else run(); };
  let mv = 0;
  st.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, s: x, t: e.timeStamp, l: e.clientX, u: 0 }; mv = 0; v = 0; e.target.closest('a')?.classList.add('dn'); });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6 && !mv) { mv = 1; try { st.setPointerCapture(e.pointerId); } catch {} } if (!mv) return; const dt = Math.max(1, e.timeStamp - drag.t), s = cw * .93; drag.u = drag.u * .6 + (drag.l - e.clientX) / s / dt * 1000 * .4; drag.l = e.clientX; drag.t = e.timeStamp; x = drag.s - dx / s; v = drag.u; run(); }, { passive: true });
  const up = () => { if (!drag) return; const u = drag.u; drag = null; card.forEach(k => k.classList.remove('dn')); if (mv) { v = Math.max(-9, Math.min(9, u)); go(Math.round(x + Math.max(-1.2, Math.min(1.2, u * .22)))); } else run(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  st.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (mv) { e.preventDefault(); mv = 0; return; } const d = wrap(+a.dataset.i - Math.round(x)); if (d && e.detail) { e.preventDefault(); v += Math.sign(d) * 4; go(Math.round(x) + d); } });
  st.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a?.matches(':focus-visible')) { st.scrollLeft = 0; go(Math.round(x) + wrap(+a.dataset.i - Math.round(x))); } });
  let wh = 0; st.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (performance.now() < wh) return; if (Math.abs(e.deltaX) > 12) { wh = performance.now() + 380; const s = Math.sign(e.deltaX); v += s * 4; go(Math.round(to) + s); } }, { passive: false });
  const [L, , R] = $('evn').children; L.onclick = () => { v -= 4; go(Math.round(to) - 1); }; R.onclick = () => { v += 4; go(Math.round(to) + 1); };
  lay(); const so = new ResizeObserver(() => st.isConnected ? lay() : so.disconnect()); so.observe(st);
}

size(); slide(true); scr();
const ro = new ResizeObserver(() => { if (!cv.isConnected) { ro.disconnect(); wake(); return; } size(); slide(true); scr(); wake(); }); ro.observe(cv); ro.observe($('main'));
setTimeout(() => { if (cv.isConnected) { size(); scr(); } }, 0);
document.fonts?.ready.then(() => { if (!cv.isConnected) return; size(); slide(true); });
wake();
})();
