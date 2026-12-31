/* 首頁：一句話介紹、四個主入口、最新公告、其他問題、活動。後面是漩渦橘點。
   E 是四個主入口：[選單上的名稱, 問句, 一行說明, 網址, 圖示]，名稱要跟主選單一樣 */
(() => {
const $ = id => document.getElementById(id), box = $('home'), { still, esc, dot } = App;
const E = [
  ['會費', '會費一定要繳嗎？', '選方案、看金額', 'fee.html#must', 'payments'],
  ['活動', '最近有什麼活動？', '報名和歷年回顧', 'events.html', 'event'],
  ['畢業門檻', '我離畢業還差多少？', '看自己還差哪幾項', 'graduation.html', 'school'],
  ['加入我們', '我想加入系學會', '什麼時候招募、怎麼報名', 'about.html#join', 'waving_hand']
];
/* 其他問題：[問句, 網址] */
const O = [['系學會在幹嘛？', 'about.html'], ['專題要找哪個老師？', 'labs.html'], ['有什麼比賽可以打？', 'contests.html'], ['我這張證照算不算？', 'certs.html'], ['會費都花去哪？', 'finance.html'], ['系學會的規定在哪看？', 'law.html'], ['系上有哪些球隊？', 'teams.html']];
/* 四個問句的重點字。順序跟 E 一樣，要是譯文裡真的有的字 */
const KEY = {
  zh: ['會費', '活動', '畢業', '加入'], en: ['dues', 'events', 'graduating', 'join'], ja: ['会費', 'イベント', '卒業', '入りたい'], ko: ['회비', '행사', '졸업', '들어가고'],
  vi: ['hội phí', 'hoạt động', 'tốt nghiệp', 'tham gia'], th: ['ค่าสมาชิก', 'กิจกรรม', 'จบ', 'เข้าร่วม'], id: ['iuran', 'kegiatan', 'kelulusan', 'gabung'], es: ['cuota', 'eventos', 'graduarme', 'unirme']
}[I18n.lang] || [];
/* 像素風：圖示全部語言都用，大字只有中文用（字是外框，旁邊留一份真的文字給螢幕閱讀器和搜尋）。要換回來改 assets/pixel.js 的 on */
const PX = window.PIXEL?.on ? PIXEL : null, pz = PX && I18n.lang === 'zh';
const gly = t => [...t].map(c => PX.glyph[c] ? `<svg viewBox="0 -880 ${PX.glyph[c][0]} 1000" style="width:${PX.glyph[c][0] / 1000}em"><path d="${PX.glyph[c][1]}"/></svg>` : esc(c)).join('');
const icon = n => PX?.icon[n] ? `<svg class="pxi" viewBox="0 0 32 32" aria-hidden="true">${PX.icon[n].map((d, i) => `<path${i ? ` class="f" style="--k:${i - 1}"` : ''} d="${d}"/>`).join('')}</svg>` : MARK.svg(n);
const ask = i => {
  const t = pz ? E[i][1] : I18n.t(E[i][1]), k = KEY[i], p = k ? t.indexOf(k) : -1, f = pz ? gly : esc, h = p < 0 ? f(t) : `${f(t.slice(0, p))}<b class="kw">${f(k)}</b>${f(t.slice(p + k.length))}`;
  return pz ? `<span class="sr">${esc(t)}</span><span class="pxt" aria-hidden="true">${h}</span>` : `<span>${h}</span>`;
};
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const mq = matchMedia('(max-width:760px)'); let small = mq.matches;
const nl2 = App.news().slice(0, 2), ndot = App.unread() ? '<i class="nd" role="img" aria-label="有新公告"></i>' : '';

box.className = 'hm';
box.innerHTML = `<div class="wrap">
  <h1 class="hi"><b>南臺資工系學會</b><span>會費、活動、畢業門檻，還有怎麼加入我們，都在這裡。</span></h1>
  <div class="ent">${E.map(([n, , d, u, ic], i) => `<a href="${u}" class="${i === 3 ? 'join' : ''}" draggable="false"><span class="gd" aria-hidden="true">${icon(ic)}</span><span class="tx"><small class="tag">${n}</small><strong class="qh" translate="no">${ask(i)}</strong><span class="ds">${d}</span></span><span class="go2">帶我去${ar}</span></a>`).join('')}</div>
  <section class="hn" aria-labelledby="hnh"><header><h2 id="hnh">最新公告${ndot}</h2><a class="tl" href="news.html">全部公告</a></header><ul>${nl2.map(x => `<li><a href="news.html#${esc(x.id)}"><time datetime="${x.date}">${dot(x.date)}</time><b>${esc(x.title)}</b>${ar}</a></li>`).join('')}</ul></section>
  <section class="oth" aria-labelledby="oth"><h2 id="oth">其他問題</h2><div class="qs">${O.map(([t, u]) => `<a href="${u}">${t}</a>`).join('')}</div></section>
</div>`;

/* ── WebGL 小工具 ── */
function gl(cv, vs, fs) {
  const g = cv.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true }); if (!g) return null;
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, 'precision mediump float;' + fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) { console.warn(g.getShaderInfoLog(o)); return null; } g.attachShader(p, o); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null; g.useProgram(p);
  const u = {}, U = n => u[n] ??= g.getUniformLocation(p, n);
  const buf = (n, k, d) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), g.STATIC_DRAW); const l = g.getAttribLocation(p, n); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, k, g.FLOAT, false, 0, 0); };
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  return { g, U, buf };
}

/* ── 漩渦：一圈一圈的同心圓，每圈點距相同，隔圈轉速不同；大小隨一道慢慢轉的波起伏 ── */
const cv = document.createElement('canvas'); cv.className = 'sw'; cv.setAttribute('aria-hidden', 'true'); box.before(cv);
const S = gl(cv, `
attribute vec4 a; /* 圈的半徑、角度、這一圈的轉速、點的大小 */
uniform vec2 V,C,P,M; uniform vec2 J; uniform float T,D,K,A,Z; uniform vec4 B[5];
varying float s,c,o; varying vec3 h;
void main(){
  /* J 是捲動進度：x 從問句到活動，整片轉開、散開、放平，點變大變淡；y 從活動到頁尾，再慢慢收攏、變細變深 */
  float g=1.+.34*J.x-.2*J.y;
  float th=a.y+T*a.z+J.x*(.55+a.x*.0007)+J.y*(.4+a.x*.0004), w=.5+.5*sin(th*3.+a.x*.0135-T*1.25), q=a.x*(1.+K*1.6)*g;
  vec2 p=C+vec2(cos(th)*1.18,sin(th)*(.86-.16*J.x+.08*J.y))*q+M*a.x*.03;
  vec2 d=p-P; float l=length(d); if(l<150.&&l>0.) p+=d/l*sin(l/150.*3.1416)*7.;
  float f=.45+.55*smoothstep(40.,150.,p.y);
  for(int i=0;i<5;i++){ vec2 k=max(abs(p-B[i].xy)-B[i].zw,0.); float s0=smoothstep(-10.,Z,length(k)); f*=s0*s0; }
  c=a.w*(.42+.58*w*w)*(1.+.75*J.x-.85*J.y); o=f*A*min(1.,c/.6)*(1.-.12*J.x+.12*J.y); c=max(c,.6);
  h=mix(vec3(.965,.686,.416),vec3(.937,.518,.329),clamp((p.x/V.x+p.y/V.y)*.5,0.,1.));
  s=2.*c+3.; gl_PointSize=s*D; gl_Position=o<.012?vec4(3.,3.,0.,1.):vec4(p/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`, `varying float s,c,o; varying vec3 h; void main(){ float d=length(gl_PointCoord-.5)*s, k=o*(1.-smoothstep(c-.5,c+.5,d)); gl_FragColor=vec4(h*k,k); }`);
let W, H, DPR, cap = 2, N = 0, B = [], cy0 = 0, hero = 0, footY = 1e6;
let gap = 0, key = '';
function build() {
  const r0 = small ? 40 : 90, cy = cy0, R = Math.hypot(W / 2 / 1.18, Math.max(cy, H + 90 - cy + hero * .12) / .86) + 20, k = [small, r0 | 0, R / 60 | 0].join(); if (k === key) return; key = k;
  gap = small ? 9.5 : 12.5; const P = [];
  for (let q = r0, i = 0; q < R; q += gap * (1 + (q - r0) / 2600), i++) { const n = Math.round(Math.PI * 2 * q / (gap * 1.1)), big = Math.min(1, .5 + (q - r0) / (R - r0) * .75) * gap * .3; for (let j = 0; j < n; j++) P.push(q, j / n * Math.PI * 2 + i * .13, .05 * (i % 2 ? 1 : .6), big); }
  N = P.length / 4; S.buf('a', 4, new Float32Array(P));
}
const doc = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + scrollY + r.height / 2, r.width / 2, r.height / 2]; };
function size() {
  small = mq.matches; const w = cv.clientWidth, h = cv.clientHeight; DPR = Math.min(devicePixelRatio || 1, cap);
  /* 手機往下滑時網址列收放只會改高度：高度只增不減，畫布就不會一直重設（重設會清空，看起來就是消失一下） */
  H = small && w === W ? Math.max(H, h) : h; W = w; cv.style.height = small ? H + 'px' : '';
  const cw = Math.round(W * DPR), ch = Math.round(H * DPR), re = cv.width !== cw || cv.height !== ch;
  if (re) { cv.width = cw; cv.height = ch; S?.g.viewport(0, 0, cw, ch); }
  /* 沒有卡片蓋住的字，周圍的點要讓開 */
  const c4 = doc(box.querySelector('.ent')); hero = c4[1] + c4[3]; cy0 = c4[1];
  B = [box.querySelector('.hi'), box.querySelector('.oth'), $('evh'), $('evno').hidden ? $('evh') : $('evno')].map(x => { const q = doc(x); return [q[0], q[1], q[2] * .96, q[3] * .8]; }); const st = $('strip'); if (st.offsetHeight) { const q = doc(st); B.push([q[0], q[1] + q[3] - 34, 120, 26]); } else { const q = doc($('evl')); B.push([q[0], q[1] + q[3] - 28, q[2], 30]); }
  const ft = document.querySelector('.ft'); footY = ft ? ft.getBoundingClientRect().top + scrollY : 1e6;
  if (S) build();
  if (re && T > 4) draw(performance.now()); /* 同一格內補畫，不留空白 */
}
/* 離開首頁就把繪圖資源還回去 */
const bye = () => { S?.g.getExtension('WEBGL_lose_context')?.loseContext(); };
let mx = 0, my = 0, tx = 0, ty = 0, px = -999, py = -999, raf = 0, T = 4, last = 0, half = false, rush = 0, jy = scrollY, slow = 0, cnt = 0;
function frame(n) {
  raf = 0; if (!cv.isConnected) { bye(); return; } const ms = n - last;
  if (half && ms < 24) { raf = requestAnimationFrame(frame); return; }
  last = n; const dt = Math.min(.05, ms / 1000 || 0); T += dt;
  /* 連續 40 格平均太慢：先降解析度（當場重畫），還是慢就隔格畫。不改點的數量和位置，才不會跳 */
  if (ms < 200) { slow += ms; if (++cnt === 40) { const a = slow / 40; slow = cnt = 0; if (a > 24 && !half) { if (cap > 1.25) { cap = Math.max(1.25, Math.min(cap, devicePixelRatio) - .4); size(); } else half = true; } } }
  jy = still ? scrollY : jy + (scrollY - jy) * Math.min(1, dt * 8); mx += (tx - mx) * .05; my += (ty - my) * .05;
  const e = draw(n); if (!document.hidden && !still && e > 0) raf = requestAnimationFrame(frame);
}
function draw(n) {
  const ea = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, e0 = Math.max(200, B[2][1] - 110), e1 = Math.max(e0 + 120, Math.min(footY - H * .55, document.documentElement.scrollHeight - H));
  const { g, U } = S, y = scrollY, k = rush ? Math.min(1, (n - rush) / 260) ** 2 : 0, cy = cy0 - y * .12, e = Math.max(0, Math.min(1, (footY - y - H * .45) / (H * .5)));
  g.uniform2f(U('V'), W, H); g.uniform2f(U('C'), W / 2, cy); g.uniform2f(U('P'), px, py); g.uniform2f(U('M'), mx, my);
  g.uniform2f(U('J'), ea(jy / e0), ea((jy - e0) / (e1 - e0)));
  g.uniform1f(U('Z'), small ? 46 : 90);
  g.uniform1f(U('T'), T); g.uniform1f(U('D'), DPR); g.uniform1f(U('K'), k); g.uniform1f(U('A'), e * .62);
  g.uniform4fv(U('B'), B.flatMap(b => [b[0], b[1] - y, b[2], b[3]]));
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N);
  return e;
}
const wake = () => { if (S && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
if (matchMedia('(hover:hover)').matches) { document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; tx = px / W * 2 - 1; ty = py / H * 2 - 1; }, { passive: true }); document.addEventListener('pointerleave', () => { px = py = -999; tx = ty = 0; }); }

/* 點四個主入口：橘點先衝出去，鏡頭跟著掃到那一頁 */
box.querySelector('.ent').addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); rush = performance.now(); wake(); setTimeout(() => App.whip(a.href), still ? 0 : 150);
});
addEventListener('pageshow', e => { if (e.persisted) rush = 0; });

/* ── 最新公告：手機固定在畫面左下角，同一塊在「公告條／小鈕／卡片」之間變形；電腦不放，直接看頁面中間那一區。
   只有兩個進度值：fp 是收合（0 整條、1 小鈕），手機上直接綁捲動位置；kp 是展開成卡片。
   大小每一格自己算，不用 CSS transition：tilt.js 會改 transition-property，手機一動就會讓過場消失 ── */
const dotn = App.unread() ? '<i class="nd" role="img" aria-label="有新公告"></i>' : '', top2 = App.news().slice(0, 2), nw = $('nw'), FK = 'csiesa-news-fold', nid = top2[0]?.id || '';
nw.innerHTML = `<button class="nb" type="button" aria-expanded="false" aria-label="最新公告">${IC('campaign')}<b>${esc(top2[0]?.title || '最新公告')}</b>${dotn}</button><div class="nc"><header><h2>最新公告${dotn}</h2><a class="tl" href="news.html">全部公告</a><button class="nf" type="button" aria-label="收合公告">${IC('chevron_left')}</button></header><ul>${top2.map(x => `<li><a href="news.html#${esc(x.id)}"><time datetime="${x.date}">${dot(x.date)}</time><b>${esc(x.title)}</b></a></li>`).join('')}</ul></div>`;
/* 手動收合會記住，直到有新的一則公告 */
const nb = nw.firstElementChild, nc = nw.lastElementChild; let fold = false, nopen = false; try { fold = localStorage.getItem(FK) === nid; } catch {}
const keep = v => { fold = v; try { v ? localStorage.setItem(FK, nid) : localStorage.removeItem(FK); } catch {} };
const REACH = 220; let fp = 0, fv = 0, kp = 0, kv = 0, nraf = 0, nl = 0, idle = 0, rest = null, finger = false, intro = small && scrollY > 0, bw = 0, ch = 0;
const nmeas = () => { bw = W - 2 * nw.offsetLeft; const cw = small ? bw : Math.min(330, bw); nw.style.setProperty('--nw', cw + 'px'); ch = nc.offsetHeight; bw = cw; };
/* 頁尾不能被擋：每次都看頁尾現在的實際位置，停在它上面；上面放不下整張卡就先收成小鈕 */
let tight = false, ftEl = null; /* 頁尾比這支程式晚放上去，用到時才找 */
const dock = () => { if (!ftEl && (ftEl = document.querySelector('.ft'))) { const fo = new ResizeObserver(() => nw.isConnected ? refit() : fo.disconnect()); fo.observe(ftEl); fo.observe(document.body); } const up = ftEl ? Math.max(0, innerHeight - ftEl.getBoundingClientRect().top) : 0, b = parseFloat(getComputedStyle(nw).bottom) || 28, v = `0 ${-up.toFixed(1)}px`; if (nw.style.translate !== v) nw.style.translate = v; const t = up > 0 && innerHeight - b - up - ch < 84; if (t !== tight) { tight = t; if (t) nopen = false; return true; } };
const card = () => !tight && (nopen || (!small && !fold));
/* 收合的目標：手機看捲了多少（停住放手後靠到近的一端），手動收過就一直是小鈕 */
const aim = () => !small || (fold && !intro) ? 1 : intro ? 0 : rest ?? Math.min(1, Math.max(0, scrollY / REACH));
const ndraw = () => {
  const e = 1 - (1 - fp) ** 1.5, k = kp, w = bw + (52 - bw) * e, S = nw.style, c = v => Math.max(0, Math.min(1, v)).toFixed(3);
  S.width = (w + (bw - w) * k).toFixed(1) + 'px'; S.height = (52 + (ch - 52) * k).toFixed(1) + 'px'; S.borderRadius = (26 - 2 * k).toFixed(1) + 'px';
  nb.style.opacity = c(1 - k * 2.2); nc.style.opacity = c(k * 1.8 - .8); nb.children[1].style.opacity = c(1 - fp * 1.7);
  const d = nb.querySelector('.nd'); if (d) { d.style.right = (18 - 7 * e).toFixed(1) + 'px'; d.style.top = (22 - 11 * e).toFixed(1) + 'px'; }
};
/* 臨界阻尼：跟得上手指，也不會過頭 */
const ease = (x, v, to, w, dt) => { const z = x - to, b = v + w * z, e = Math.exp(-w * dt); return [to + (z + b * dt) * e, (v - w * b * dt) * e]; };
const nstep = t => {
  nraf = 0; if (!nw.isConnected) return; const dt = Math.min(.034, Math.max(.001, (t - nl) / 1000)); nl = t;
  if (small && !finger && rest == null && t - idle > 180) { const p = scrollY / REACH; if (p > 0 && p < 1) rest = Math.round(p); }
  const a = aim(), b = +card(); [fp, fv] = ease(fp, fv, a, rest == null && small && !fold ? 13 : 7, dt); [kp, kv] = ease(kp, kv, b, 9, dt);
  const done = Math.abs(fp - a) + Math.abs(kp - b) + Math.abs(fv) + Math.abs(kv) < .004; if (done) { fp = a; kp = b; fv = kv = 0; }
  ndraw(); if (!done || (small && rest == null && a > 0 && a < 1 && !finger)) nraf = requestAnimationFrame(nstep);
};
const shape = () => { const c = card(); nw.dataset.m = c ? 'card' : aim() < .5 ? 'bar' : 'btn'; nb.inert = c; nc.inert = !c; nb.setAttribute('aria-expanded', c); if (!nraf) { nl = performance.now(); nraf = requestAnimationFrame(nstep); } };
const refit = () => { nmeas(); dock(); ndraw(); shape(); };
addEventListener('touchstart', () => { finger = true; }, { passive: true }); for (const k of ['touchend', 'touchcancel']) addEventListener(k, () => { finger = false; idle = performance.now(); if (nw.isConnected) shape(); }, { passive: true });
nb.onclick = () => { if (nw.dataset.s) return; if (tight) { App.whip('news.html'); return; } nopen = small; keep(false); shape(); };
nc.querySelector('.nf').onclick = () => { nopen = false; keep(true); shape(); };
const nshut = () => { if (nopen) { nopen = false; shape(); } };
document.addEventListener('pointerdown', e => { if (!nw.contains(e.target)) nshut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') nshut(); });
/* 手指往左撥也能收 */
{ let x0 = 0, y0 = 0; nw.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; delete nw.dataset.s; }, { passive: true });
  nw.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (dx < -36 && Math.abs(e.changedTouches[0].clientY - y0) < 40 && nw.dataset.m !== 'btn') { nw.dataset.s = 1; setTimeout(() => delete nw.dataset.s, 400); nopen = false; keep(true); shape(); } }); }
/* 會碰到第四張卡片的時候整塊讓開，過了就不用再出現，下面就有完整的公告 */
const e4 = box.querySelector('.ent a:last-child'), clear = () => { const f = small && e4.getBoundingClientRect().top < innerHeight - 84; if (f !== nw.classList.contains('off')) { nw.classList.toggle('off', f); nw.inert = f; if (f) nopen = false; } };
const scr = () => { clear(); const c = dock(); if (c && !small) shape(); if (small) { idle = performance.now(); rest = null; shape(); } wake(); };
let sy = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - sy) > 60) { nshut(); sy = scrollY; } scr(); }, { passive: true });

/* ── 活動：有還沒結束的就只放那些；沒有就說一聲，下面放辦過的。日期跟今天比，不用手動改 ── */
const live = EVENTS.filter(e => App.state(e).k !== 'end').sort((a, b) => a.start.localeCompare(b.start));
if (live.length) {
  $('evt').textContent = '接下來的活動'; $('evw').hidden = true; $('evl').hidden = false;
  $('evl').innerHTML = live.map(e => { const s = App.state(e); return `<li><a href="events.html#${e.id}"><span class="ph"><img src="${e.poster}" alt="${esc(e.title)}海報" loading="lazy" decoding="async" draggable="false"></span><b>${esc(e.title)}</b><small>${App.when(e)}　${s.t}</small></a></li>`; }).join('');
} else { $('evno').hidden = false; $('evno').innerHTML = `<p>目前沒有即將舉辦的活動，最新消息看 IG</p>${App.btn('看 Instagram', SITE.social[0].url)}`; }

/* ── 辦過的活動：拖曳、點旁邊那張、按箭頭都會換；平順滑過去、慢慢停下，不過頭也不回彈，隨時可以打斷。
   海報沿著一道圓弧排開，橫跨整個螢幕；張數不夠就接著重複 ── */
if (!live.length) { const list = EVENTS.slice(0, 9), rn = list.length, n = rn * Math.ceil(9 / rn), st = $('strip');
  st.innerHTML = Array.from({ length: n }, (_, i) => { const e = list[i % rn], s = App.state(e); return `<a href="events.html#${e.id}" data-i="${i}" draggable="false"${i < rn ? '' : ' tabindex="-1" aria-hidden="true"'}><span class="ph"><img src="${e.poster}" alt="${esc(e.title)}海報" loading="lazy" decoding="async" draggable="false"></span><b>${esc(e.title)}</b><small>${App.when(e)}　${s.t}</small></a>`; }).join('');
  $('evn').innerHTML = `<button type="button" aria-label="上一個活動">${IC('arrow_forward')}</button><span aria-hidden="true">${'<i></i>'.repeat(rn)}</span><button type="button" aria-label="下一個活動">${IC('arrow_forward')}</button>`;
  const card = [...st.children], pt = [...$('evn').children[1].children]; let x = 0, v = 0, to = 0, drag = null, r = 0, lt = 0, cw = 0, on = -1;
  const wrap = d => { d = ((d % n) + n) % n; return d > n / 2 ? d - n : d; };
  const lay = () => {
    cw = card[0].offsetWidth; const an = small ? .2 : .17, R = (cw + (small ? 16 : 30)) / an, near = Math.round(x);
    card.forEach((el, i) => {
      const d = wrap(i - x), a = Math.abs(d), h = d * an, f = Math.max(0, 1 - a), up = 1 + .1 * f * f * (3 - 2 * f);
      el.style.visibility = a > 4.2 ? 'hidden' : ''; el.style.zIndex = 20 - Math.round(a * 2);
      el.style.transform = `translate3d(${(R * Math.sin(h) + Math.sign(d) * Math.min(1, a) * cw * .04).toFixed(1)}px,0,${(R * (Math.cos(h) - 1)).toFixed(1)}px) rotateY(${h.toFixed(4)}rad) scale(${up.toFixed(4)})`;
      el.style.setProperty('--o', (1 - .26 * Math.min(1, a)).toFixed(3));
      el.style.setProperty('--c', Math.max(0, 1 - a * 1.8).toFixed(3));
    });
    const o = ((near % n) + n) % n; if (o !== on) { on = o; card.forEach((k, i) => { k.classList.toggle('on', i === o); }); pt.forEach((k, i) => k.classList.toggle('on', i === o % rn)); }
  };
  const tick = t => { r = 0; const dt = Math.min(.032, (t - lt) / 1000 || .016); lt = t; if (!drag) { const w = 6.4, z = x - to, b = v + w * z, e = Math.exp(-w * dt); x = to + (z + b * dt) * e; v = (v - w * b * dt) * e; if (Math.abs(to - x) < .0008 && Math.abs(v) < .01) { x = to; v = 0; lay(); return; } } else v *= .86; lay(); r = requestAnimationFrame(tick); };
  const run = () => { if (!r) { lt = performance.now(); r = requestAnimationFrame(tick); } };
  const go = k => { to = k; const m = 6.4 * (to - x); v = m > 0 ? Math.max(0, Math.min(v, m)) : Math.min(0, Math.max(v, m)); if (still) { x = to; v = 0; lay(); } else run(); };
  let mv = 0;
  st.addEventListener('pointerdown', e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, s: x, t: e.timeStamp, l: e.clientX, u: 0 }; mv = 0; v = 0; e.target.closest('a')?.classList.add('dn'); });
  addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; if (Math.abs(dx) > 6 && !mv) { mv = 1; try { st.setPointerCapture(e.pointerId); } catch {} } if (!mv) return; const dt = Math.max(1, e.timeStamp - drag.t), s = cw + 20; drag.u = drag.u * .6 + (drag.l - e.clientX) / s / dt * 1000 * .4; drag.l = e.clientX; drag.t = e.timeStamp; x = drag.s - dx / s; v = drag.u; run(); }, { passive: true });
  const up = () => { if (!drag) return; const u = drag.u; drag = null; card.forEach(k => k.classList.remove('dn')); if (mv) { v = Math.max(-9, Math.min(9, u)); go(Math.round(x + Math.max(-1.2, Math.min(1.2, u * .22)))); } else run(); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  st.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (mv) { e.preventDefault(); mv = 0; return; } const d = wrap(+a.dataset.i - Math.round(x)); if (d && e.detail) { e.preventDefault(); go(Math.round(x) + d); } });
  st.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a?.matches(':focus-visible')) { st.scrollLeft = 0; go(Math.round(x) + wrap(+a.dataset.i - Math.round(x))); } });
  let wh = 0; st.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); if (performance.now() < wh) return; if (Math.abs(e.deltaX) > 12) { wh = performance.now() + 380; const s = Math.sign(e.deltaX); go(Math.round(to) + s); } }, { passive: false });
  const [L, , R] = $('evn').children; L.onclick = () => { go(Math.round(to) - 1); }; R.onclick = () => { go(Math.round(to) + 1); };
  lay(); const so = new ResizeObserver(() => st.isConnected ? lay() : so.disconnect()); so.observe(st);
}

size(); scr(); refit(); if (!small) fp = 1; if (card()) kp = 1; ndraw(); setTimeout(() => { intro = false; if (nw.isConnected) shape(); }, 900);
const ro = new ResizeObserver(() => { if (!cv.isConnected) { ro.disconnect(); wake(); return; } size(); scr(); refit(); wake(); }); ro.observe(cv); ro.observe($('main'));
setTimeout(() => { if (cv.isConnected) { size(); scr(); } }, 0);
document.fonts?.ready.then(() => { if (cv.isConnected) { size(); refit(); } });
wake();
})();
