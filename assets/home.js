/* 首頁：漩渦橘點＋輪流出現的問句＋固定的公告卡＋全景的活動海報。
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
/* 每一句的重點：這幾個字用粗體標出。順序跟 Q 一樣，要是譯文裡真的有的字 */
const KEY = {
  zh: ['會費', '系學會', '活動', '畢業', '專題', '比賽', '證照', '會費', 'start', '規定'],
  en: ['dues', 'association', 'events', 'graduating', 'professor', 'contests', 'certificate', 'dues', 'start', 'rules'],
  ja: ['会費', '学生会', 'イベント', '卒業', '卒業制作', '大会', '資格', '会費', 'start', 'ルール'],
  ko: ['회비', '학생회', '행사', '졸업', '프로젝트', '대회', '자격증', '회비', 'start', '규정'],
  vi: ['hội phí', 'Hội sinh viên', 'hoạt động', 'tốt nghiệp', 'Đồ án', 'cuộc thi', 'Chứng chỉ', 'Hội phí', 'start', 'quy định'],
  th: ['ค่าสมาชิก', 'สโมสร', 'กิจกรรม', 'จบ', 'โครงงาน', 'การแข่งขัน', 'ใบรับรอง', 'ค่าสมาชิก', 'start', 'กฎ'],
  id: ['iuran', 'Himpunan', 'kegiatan', 'kelulusan', 'Proyek', 'lomba', 'Sertifikat', 'Iuran', 'start', 'Aturan'],
  es: ['cuota', 'asociación', 'eventos', 'graduarme', 'proyecto', 'concursos', 'certificado', 'cuotas', 'start', 'reglas']
}[I18n.lang] || [];
/* 日文沒有空格，這裡標出可以換行的地方 */
const CUT = I18n.lang === 'ja' ? /(会費は|学生会って|近いうちの|卒業まで|卒業制作は|どの先生に|出られる|大会は|この|資格は|対象に|何に|何を|学生会の|ルールは|あと|必ず)/g : null;
const wb = t => CUT ? esc(t).replace(CUT, '$1<wbr>') : esc(t);
/* 像素風：圖示全部語言都用，大字只有中文用（字是外框，旁邊留一份真的文字給螢幕閱讀器和搜尋）。要換回來改 assets/pixel.js 的 on */
const PX = window.PIXEL?.on ? PIXEL : null, pz = PX && I18n.lang === 'zh';
const gly = t => [...t].map(c => c === ' ' ? '<i class="ps2"></i>' : PX.glyph[c] ? `<svg viewBox="0 -880 ${PX.glyph[c][0]} 1000" style="width:${PX.glyph[c][0] / 1000}em"><path d="${PX.glyph[c][1]}"/></svg>` : esc(c)).join('');
const pask = i => { const t = Q[i][0], k = KEY[i], p = t.indexOf(k), w = t.includes(' ') ? s => s.split(/(?<= )/).map(x => `<span class="nb2">${gly(x)}</span>`).join('') : gly; return `<span class="sr">${esc(t)}</span><span class="pxt" aria-hidden="true">${w(t.slice(0, p))}<b class="kw">${gly(k)}</b>${w(t.slice(p + k.length))}</span>`; };
const icon = n => PX?.icon[n] ? `<svg class="pxi" viewBox="0 0 32 32">${PX.icon[n].map((d, i) => `<path${i ? ` class="f" style="--k:${i - 1}"` : ''} d="${d}"/>`).join('')}</svg>` : MARK.svg(n);
const ask = i => { if (pz) return pask(i); const t = I18n.t(Q[i][0]), k = KEY[i], p = k ? t.indexOf(k) : -1; if (p < 0) return `<b class="kw">${esc(t)}</b>`; const z = t.slice(p + k.length), n = CUT && z.match(/^(は|って|の|まで)/)?.[0] || ''; return `<span>${wb(t.slice(0, p))}</span>${CUT && p ? '<wbr>' : ''}<b class="kw">${esc(k)}</b><span>${n}${n ? '<wbr>' : ''}${wb(z.slice(n.length))}</span>`; };
/* 手機大字：十句共用一個字級。全部放得進一行就一行，不行才讓長的分成差不多長的兩行 */
let fw = 0, fc;
const fit = () => {
  if (!small) { if (fw) qh.style.fontSize = ''; fw = 0; return; } if (fw === W) return; fw = W;
  fc = document.createElement('div'); fc.className = 'fc'; fc.setAttribute('aria-hidden', 'true'); fc.innerHTML = Q.map((q, i) => `<span class="qh" translate="no">${ask(i)}</span>`).join(''); cbox.append(fc);
  const a = [...fc.children], set = v => a.forEach(x => { x.style.fontSize = v + 'px'; }), av = qh.clientWidth - 2; let v = 38;
  fc.classList.add('one'); set(40); v = Math.min(38, Math.floor(av / Math.max(...a.map(x => x.offsetWidth)) * 80) / 2);
  if (v < 27) { fc.classList.remove('one'); for (v = 36; v > 22; v--) { set(v); if (a.every(x => x.offsetHeight < v * 2.7 && x.scrollWidth <= av + 2)) break; } }
  fc.remove(); qh.style.fontSize = v + 'px';
};
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const mq = matchMedia('(max-width:760px)'); let small = mq.matches;
/* 電腦版問句散在四周：[x%, y%]；手機是一排，自己慢慢往前走 */
const POS = [[19, 25], [80, 21], [15, 45], [33, 15], [86, 41], [81, 62], [17, 61], [67, 87], [59, 14], [84, 79]];
const pill = (q, i, c) => `<a href="${q[1]}" data-q="${i}" style="--x:${POS[i][0]}%;--y:${POS[i][1]}%;--n:${i}"${c ? ' class="cp2" tabindex="-1" aria-hidden="true"' : ''}>${esc(q[0])}</a>`;

box.className = 'hm';
box.innerHTML = `<h1 class="sr">南臺資工系學會</h1><div class="c"><a href="${Q[0][1]}" data-q="0" class="now" draggable="false"><span class="gd" aria-hidden="true"></span><span class="qh" translate="no"></span><span class="go2">帶我去${ar}</span></a></div><div class="pg" aria-hidden="true">${'<i></i>'.repeat(Q.length)}</div><div class="qs"><div class="qr">${Q.map((q, i) => pill(q, i)).join('')}${Q.map((q, i) => pill(q, i, 1)).join('')}</div></div>`;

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
uniform vec2 V,C,P,M; uniform vec2 J; uniform float T,D,K,A,Z; uniform vec4 B[3];
varying float s,c,o; varying vec3 h;
void main(){
  /* J 是捲動進度：x 從問句到活動，整片轉開、散開、放平，點變大變淡；y 從活動到頁尾，再慢慢收攏、變細變深 */
  float g=1.+.34*J.x-.2*J.y;
  float th=a.y+T*a.z+J.x*(.55+a.x*.0007)+J.y*(.4+a.x*.0004), w=.5+.5*sin(th*3.+a.x*.0135-T*1.25), q=a.x*(1.+K*1.6)*g;
  vec2 p=C+vec2(cos(th)*1.18,sin(th)*(.86-.16*J.x+.08*J.y))*q+M*a.x*.03;
  vec2 d=p-P; float l=length(d); if(l<150.&&l>0.) p+=d/l*sin(l/150.*3.1416)*7.;
  float f=.45+.55*smoothstep(40.,150.,p.y);
  for(int i=0;i<3;i++){ vec2 k=max(abs(p-B[i].xy)-B[i].zw,0.); float s0=smoothstep(-10.,Z,length(k)); f*=s0*s0; }
  c=a.w*(.42+.58*w*w)*(1.+.75*J.x-.85*J.y); o=f*A*min(1.,c/.6)*(1.-.12*J.x+.12*J.y); c=max(c,.6);
  h=mix(vec3(.965,.686,.416),vec3(.937,.518,.329),clamp((p.x/V.x+p.y/V.y)*.5,0.,1.));
  s=2.*c+3.; gl_PointSize=s*D; gl_Position=o<.012?vec4(3.,3.,0.,1.):vec4(p/V*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`, `varying float s,c,o; varying vec3 h; void main(){ float d=length(gl_PointCoord-.5)*s, k=o*(1.-smoothstep(c-.5,c+.5,d)); gl_FragColor=vec4(h*k,k); }`);
let W, H, DPR, cap = 2, N = 0, B0 = [0, 0, 0, 0], B1 = [0, 0, 0, 0], B2 = B1, hero = 0, footY = 1e6;
let gap = 0, key = '';
function build() {
  const r0 = small ? 122 : Math.min(330, W * .25), cy = B0[1], R = Math.hypot(W / 2 / 1.18, Math.max(cy, H + 90 - cy + hero * .12) / .86) + 20, k = [small, r0 | 0, R / 60 | 0].join(); if (k === key) return; key = k;
  gap = small ? 9.5 : 12.5; const P = [];
  for (let q = r0, i = 0; q < R; q += gap * (1 + (q - r0) / 2600), i++) { const n = Math.round(Math.PI * 2 * q / (gap * 1.1)), big = Math.min(1, .5 + (q - r0) / (R - r0) * .75) * gap * .3; for (let j = 0; j < n; j++) P.push(q, j / n * Math.PI * 2 + i * .13, .05 * (i % 2 ? 1 : .6), big); }
  N = P.length / 4; S.buf('a', 4, new Float32Array(P));
}
const cbox = box.querySelector('.c'), now = box.querySelector('.now'), gd = box.querySelector('.gd'), qh = box.querySelector('.qh'), go2 = box.querySelector('.go2'), row = box.querySelector('.qr');
const doc = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + scrollY + r.height / 2, r.width / 2, r.height / 2]; };
function size() {
  small = mq.matches; const w = cv.clientWidth, h = cv.clientHeight; DPR = Math.min(devicePixelRatio || 1, cap);
  /* 手機往下滑時網址列收放只會改高度：高度只增不減，畫布就不會一直重設（重設會清空，看起來就是消失一下） */
  H = small && w === W ? Math.max(H, h) : h; W = w; cv.style.height = small ? H + 'px' : '';
  const cw = Math.round(W * DPR), ch = Math.round(H * DPR), re = cv.width !== cw || cv.height !== ch;
  if (re) { cv.width = cw; cv.height = ch; S?.g.viewport(0, 0, cw, ch); }
  hero = box.offsetHeight; B0 = doc(cbox); B0[1] = box.offsetTop + cbox.offsetTop; B0[2] = small ? Math.min(W * .27, 120) : B0[2] * .55; B0[3] *= .6;
  B1 = doc($('evt').parentNode); B1[3] *= .5;
  B2 = doc($('strip')); B2[1] += B2[3] - 34; B2[2] = 120; B2[3] = 26;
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
  const ea = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, e0 = Math.max(200, B1[1] - 110), e1 = Math.max(e0 + 120, Math.min(footY - H * .55, document.documentElement.scrollHeight - H));
  const { g, U } = S, y = scrollY, k = rush ? Math.min(1, (n - rush) / 260) ** 2 : 0, cy = B0[1] - y * .12, e = Math.max(0, Math.min(1, (footY - y - H * .45) / (H * .5)));
  g.uniform2f(U('V'), W, H); g.uniform2f(U('C'), W / 2, cy); g.uniform2f(U('P'), px, py); g.uniform2f(U('M'), mx, my);
  g.uniform2f(U('J'), ea(jy / e0), ea((jy - e0) / (e1 - e0)));
  g.uniform1f(U('Z'), small ? 90 : 150);
  g.uniform1f(U('T'), T); g.uniform1f(U('D'), DPR); g.uniform1f(U('K'), k); g.uniform1f(U('A'), e * (1 - .1 * Math.min(1, y / hero)));
  g.uniform4fv(U('B'), [B0[0], B0[1] - y, B0[2], B0[3], B1[0], B1[1] - y, B1[2], B1[3], B2[0], B2[1] - y, B2[2], B2[3]]);
  g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.POINTS, 0, N);
  return e;
}
const wake = () => { if (S && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
if (matchMedia('(hover:hover)').matches) { document.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; tx = px / W * 2 - 1; ty = py / H * 2 - 1; }, { passive: true }); document.addEventListener('pointerleave', () => { px = py = -999; tx = ty = 0; }); }

/* ── 換一句 ── */
const BEAT = 2000; let cur = -1, hold = 0;
const all = [...box.querySelectorAll('.qr [data-q]')], pg = [...box.querySelector('.pg').children];
const tabs = Q.map(q => { const f = q[1].split(/[?#]/)[0]; return [...document.querySelectorAll('.ng')].find(g => [...g.querySelectorAll('a')].some(a => a.getAttribute('href').split('#')[0] === f))?.querySelector('.nt'); });
const glow = el => { if (!el || still) return; el.classList.remove('lit'); void el.offsetWidth; el.classList.add('lit'); };
function pick(i) {
  i = (i + Q.length) % Q.length; if (i === cur) return;
  const first = cur < 0, y0 = go2.offsetTop - cbox.offsetHeight / 2, oy = qh.offsetTop - cbox.offsetHeight / 2, og = gd.offsetTop - cbox.offsetHeight / 2;
  cbox.querySelectorAll('.hgh').forEach(x => x.remove());
  const old = first || still ? [] : [gd, qh].map((x, k) => { const c = x.cloneNode(true); c.classList.add('hgh'); if (!k) c.t = x.getAnimations({ subtree: true })[0]?.currentTime; c.style.top = `calc(50% + ${k ? oy : og}px)`; return c; });
  cur = i; now.href = Q[i][1]; now.dataset.q = i; gd.innerHTML = icon(Q[i][2]); qh.innerHTML = ask(i);
  all.forEach(a => a.classList.toggle('on', +a.dataset.q === i)); pg.forEach((x, j) => x.classList.toggle('on', j === i));
  due = performance.now() + (first ? 2600 : BEAT); if (first) return;
  /* 圖示轉一下交棒，舊句往上退、新句從下面上來 */
  if (old.length) {
    cbox.append(...old); /* 退場的圖示停在剛剛的姿勢，不跳回起點 */ if (old[0].t) old[0].getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = old[0].t; }); const E = 'cubic-bezier(.16,1,.3,1)', out = (x, k, d) => { x.animate(k, { duration: d, easing: 'ease-in', fill: 'forwards' }).onfinish = () => x.remove(); };
    out(old[0], [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: PX ? 'translateY(-8px)' : 'rotate(10deg) scale(.88)' }], 140); out(old[1], [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], 120);
    gd.animate([{ opacity: 0, transform: PX ? 'translateY(10px)' : 'rotate(-10deg) scale(.88)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 50, easing: E, fill: 'backwards' });
    qh.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 290, delay: 60, easing: E, fill: 'backwards' });
  }
  const dy = y0 - (go2.offsetTop - cbox.offsetHeight / 2); if (dy && !still) go2.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 350, easing: 'cubic-bezier(.22,.8,.24,1)' });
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
  cancelAnimationFrame(rraf); let rt = performance.now() - 16; const f = () => { const n = performance.now(); rx += (rgo - rx) * (1 - Math.exp(-6.5 * Math.min(.05, (n - rt) / 1000))); rt = n; row.style.transform = `translate3d(${rx.toFixed(2)}px,0,0)`; if (Math.abs(rgo - rx) > .2) rraf = requestAnimationFrame(f); }; f();
}
/* 每兩秒換一句（BEAT）；滑鼠停在問句上、手指按著的時候不換 */
let due = performance.now() + 2600, press = false;
const auto = () => { const n = performance.now(); if (box.querySelector('[data-q]:hover') && !small) hold = n + 2500; if (n > due && !press && !document.hidden && n > hold && scrollY < innerHeight * .6 && !document.documentElement.classList.contains('open')) pick(cur + 1); };
pick(0);
document.fonts?.load(`700 40px ${getComputedStyle(qh).fontFamily}`, Q.map(q => q[0]).join('')).catch(() => {});
if (!still) setInterval(auto, 100);
box.addEventListener('pointerover', e => { const a = e.target.closest('[data-q]'); if (!a || e.pointerType !== 'mouse') return; hold = performance.now() + 4000; pick(+a.dataset.q); });
box.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && e.target.closest('[data-q]')) hold = performance.now() + 4000; }, { passive: true });
box.addEventListener('focusin', e => { const a = e.target.closest('[data-q]'); if (a && a.matches(':focus-visible')) { hold = performance.now() + 9000; pick(+a.dataset.q); } });
/* 手指左右滑：換上一句、下一句 */
{ let x0 = null, y0, moved = false;
  box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; moved = false; press = true; }, { passive: true });
  box.addEventListener('touchmove', e => { if (x0 == null) return; const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!moved && Math.abs(dy) > Math.abs(dx)) { if (Math.abs(dy) > 10) x0 = null; return; } if (Math.abs(dx) > 10) moved = true; now.style.transform = `translateX(${dx * .35}px)`; }, { passive: true });
  const end = e => { press = false; hold = performance.now() + 6000; const dx = x0 == null ? 0 : e.changedTouches[0].clientX - x0; x0 = null; if (now.style.transform) { const f = now.style.transform; now.style.transform = ''; now.animate([{ transform: f }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.22,.8,.24,1)' }); } if (Math.abs(dx) > 44) { pick(cur + (dx < 0 ? 1 : -1)); } };
  box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
}
/* 點下去：橘點先衝出去，鏡頭跟著掃到那一頁 */
box.addEventListener('click', e => {
  const a = e.target.closest('[data-q]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  e.preventDefault(); pick(+a.dataset.q); rush = performance.now(); wake();
  setTimeout(() => App.whip(a.href), still ? 0 : 150);
});
addEventListener('pageshow', e => { if (e.persisted) rush = 0; });

/* ── 最新公告：固定在畫面左下角，同一塊在「公告條／小鈕／卡片」之間變形。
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
const scr = () => { const c = dock(); if (c && !small) shape(); if (small) { idle = performance.now(); rest = null; shape(); } wake(); };
let sy = scrollY; addEventListener('scroll', () => { if (Math.abs(scrollY - sy) > 60) { nshut(); sy = scrollY; } scr(); }, { passive: true });

/* ── 活動卡：拖曳、點旁邊那張、按箭頭都會換；平順滑過去、慢慢停下，不過頭也不回彈，隨時可以打斷。
   海報沿著一道圓弧排開，橫跨整個螢幕；張數不夠就接著重複 ── */
{ const lv = EVENTS.filter(e => App.state(e).k !== 'end'), list = [...lv.sort((a, b) => a.start.localeCompare(b.start)), ...EVENTS.filter(e => App.state(e).k === 'end')].slice(0, 9), rn = list.length, n = rn * Math.ceil(9 / rn), st = $('strip');
  if (lv.length) $('evt').textContent = '近期活動';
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

size(); fit(); size(); slide(true); scr(); refit(); if (!small) fp = 1; if (card()) kp = 1; ndraw(); setTimeout(() => { intro = false; if (nw.isConnected) shape(); }, 900);
const ro = new ResizeObserver(() => { if (!cv.isConnected) { ro.disconnect(); wake(); return; } fit(); size(); slide(true); scr(); refit(); wake(); }); ro.observe(cv); ro.observe($('main'));
setTimeout(() => { if (cv.isConnected) { size(); scr(); } }, 0);
document.fonts?.ready.then(() => { if (!cv.isConnected) return; fw = 0; fit(); size(); slide(true); refit(); });
wake();
})();
