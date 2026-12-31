/* 每一頁共用：頁首、頁尾、進場動畫、切換鈕。頁首在 <body> 開頭同步插入，不會閃一下。 */
(() => {
const S = window.SITE;
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still && 'IntersectionObserver' in window) root.classList.add('mo');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ar = '<svg class="ar" viewBox="0 -960 960 960" aria-hidden="true"><path d="M686-450H160v-60h526L438-758l42-42 320 320-320 320-42-42 248-248Z"/></svg>';
const ext = '<svg class="ar ext" viewBox="0 -960 960 960" aria-hidden="true"><path d="m242-246-42-42 412-412H234v-60h480v480h-60v-378L242-246Z"/></svg>';
const isExt = u => /^https?:/.test(u);
const attr = u => `href="${esc(isExt(u) ? encodeURI(decodeURI(u)) : u)}"${isExt(u) ? ' target="_blank" rel="noopener"' : ''}`;
const btn = (t, u, c = '') => `<a class="btn ${c} ${isExt(u) ? 'ext' : ''}" ${attr(u)}>${esc(t)}${isExt(u) ? ext : ar}</a>`;
/* 寄信給系學會 */
const mail = c => `<a class="btn ${c ?? 'soft'}" href="mailto:${esc(S.mail)}" title="${esc(S.mail)}">${IC('mail')}寄信給我們</a>`;
/* 複製鈕：data-copy 是要複製的字，沒寫就複製旁邊那段 */
const cpb = t => `<button class="cp" type="button" aria-label="${esc(I18n.t(t))}" title="${esc(I18n.t(t))}">${IC('content_copy')}</button>`;
document.addEventListener('click', async e => {
  const b = e.target.closest('.cp'); if (!b) return;
  const la = b.closest('.la'), s = la ? [la.querySelector('.no').textContent, ...[...la.querySelectorAll(':scope > div')].map(x => x.innerText.trim())].join('\n') : b.previousElementSibling.textContent.trim();
  try { await navigator.clipboard.writeText(s); } catch { return; }
  b.classList.add('ok'); b.innerHTML = IC('check'); if (!still) b.firstElementChild.animate([{ transform: 'scale(.3)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'none' }], 420);
  setTimeout(() => { b.classList.remove('ok'); b.innerHTML = IC('content_copy'); }, 1600);
});
const dot = d => d.replaceAll('-', '.');

const CAT = { 全部: 'apps', 系務: 'campaign', 會費: 'payments', 活動: 'event', 畢業: 'school', 法規: 'gavel', 程式: 'code', AI: 'smart_toy', 硬體: 'memory', 創意: 'lightbulb' };
const cat = c => `<span class="cat">${IC(CAT[c])}${esc(c)}</span>`;

/* 主選單：[分類, 圖示, [[名稱, 網址, 圖示, 一句說明], …]]。只有一頁的分類直接連過去，不展開 */
const NAV = [
  ['公開資訊', 'folder_open', [['法規', 'law.html', 'gavel', '章程、組織法、財務辦法'], ['財報', 'finance.html', 'monitoring', '錢從哪來、花去哪']]],
  ['關於我們', 'diversity_3', [['認識系學會', 'about.html', 'waving_hand', '在做什麼、怎麼分工'], ['團隊名單', 'about.html#team', 'badge', '這一屆的幹部'], ['加入我們', 'about.html#join', 'person_add', '什麼時候招募、怎麼報名'], ['常用連結', 'links.html', 'link', '選課、請假、報修的入口']]],
  ['活動資訊', 'event', [['活動', 'events.html', 'event', '報名和歷年回顧'], ['公告', 'news.html', 'campaign', '系學會的最新消息']]],
  ['系上球隊', 'sports_basketball', [['籃球', 'teams.html#basketball', 'sports_basketball', '練球時間和聯絡方式'], ['排球', 'teams.html#volleyball', 'sports_volleyball', '練球時間和聯絡方式']]],
  ['畢業門檻', 'school', [['畢業盤點', 'graduation.html', 'checklist', '看自己還差哪幾項'], ['證照', 'certs.html', 'workspace_premium', '哪些算數、幾點'], ['實驗室', 'labs.html', 'science', '找專題老師'], ['比賽', 'contests.html', 'trophy', '專題要有參賽證明']]],
  ['支持我們', 'favorite', [['繳會費', 'fee.html', 'payments', '選方案、看金額'], ['系學會小物', 'goods.html', 'local_mall', '系服和周邊']]]
];
let here, mine;
const is = u => u === here || u === here + '.html', cur = u => is(u) ? ' aria-current="page"' : '';
const locate = () => { here = location.pathname.split('/').pop() || 'index.html'; mine = NAV.find(g => g[2].some(x => is(x[1].split('#')[0]))); };
locate();

document.currentScript.insertAdjacentHTML('beforebegin', `
<a class="skip" href="#main">跳到主要內容</a>
<header class="hd"><div class="wrap">
  <a class="brand" href="index.html" aria-label="南臺資工系學會首頁">${Logo.build('lockup')}</a>
  <button class="mbtn" aria-expanded="false" aria-controls="nav" aria-label="選單"><i></i><i></i></button>
  <nav class="nav" id="nav" aria-label="主選單">${NAV.map((g, i) => { const [t, ic, L] = g, one = L.length === 1; return `<div class="ng" style="--i:${i}"><a class="nt" href="${L[0][1].split('#')[0]}"${g === mine ? ` aria-current="${one ? 'page' : 'true'}"` : ''}>${IC(ic, 'ni')}<span>${t}</span></a>${one ? '' : `<button class="nx" type="button" aria-expanded="false" aria-label="展開${t}">${IC('keyboard_arrow_down')}</button><div class="sub"><ul>${L.map(([n, u, k, d], j) => `<li style="--j:${j}"><a href="${u}"${cur(u)}>${IC(k)}<span><b>${n}</b><small>${d}</small></span></a></li>`).join('')}</ul></div>`}</div>`; }).join('')}</nav>
  <div class="lang"><button class="lgb" type="button" aria-expanded="false" aria-controls="lgm">${IC('language')}<span class="sr">語言</span></button>
    <div class="lgm" id="lgm"><ul>${I18n.LANGS.map(([k, n, en, code], i) => `<li style="--i:${i}"><button type="button" data-l="${k}"${k === I18n.lang ? ' aria-current="true"' : ''}><b lang="${code || k}">${n}</b>${n === en ? '' : `<small>${en}</small>`}${IC('check')}</button></li>`).join('')}</ul>
      <p>內容以中文原文為準。<br>The Chinese text prevails.</p></div></div>
</div></header>`);

const mb = document.querySelector('.mbtn');
const menu = on => { root.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); };
mb.onclick = () => menu(!root.classList.contains('open'));

/* 主選單：滑到哪個，反白和圖示就跑到哪個，子選單跟著打開；離開選單回到目前這一頁 */
const nav = document.getElementById('nav');
{ const G = [...nav.children], wide = matchMedia('(min-width:981px)');
  const lit = g => G.forEach(x => x.firstElementChild.classList.toggle('on', x === g));
  const open = g => G.forEach(x => { x.classList.toggle('op', x === g); x.querySelector('.nx')?.setAttribute('aria-expanded', x === g); });
  const home = () => { lit(nav.querySelector('.nt[aria-current]')?.parentElement); if (wide.matches) open(null); };
  const of = e => e.target.closest('.ng');
  let t;
  home(); nav.home = home;
  nav.addEventListener('pointerover', e => { const g = of(e); if (g && e.pointerType === 'mouse' && wide.matches) { clearTimeout(t); lit(g); open(g); } });
  nav.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && wide.matches) t = setTimeout(home, 140); });
  nav.addEventListener('focusin', e => { if (wide.matches && e.target.matches(':focus-visible')) { lit(of(e)); if (!of(e).matches('.op')) open(null); } });
  nav.addEventListener('focusout', e => { if (wide.matches && !nav.contains(e.relatedTarget) && !nav.matches(':hover')) home(); });
  nav.addEventListener('click', e => {
    const g = of(e), x = e.target.closest('.nx'), top = e.target.closest('.nt'); if (!g) return;
    /* 手機：整列都是展開鈕。平板大螢幕用手指點：第一下先展開 */
    if (x || (top && g.querySelector('.sub') && (!wide.matches || (e.pointerType === 'touch' && !g.matches('.op'))))) { e.preventDefault(); lit(g); open(g.matches('.op') ? null : g); return; }
    if (e.target.closest('a') && !e.metaKey && !e.ctrlKey && !e.shiftKey) { lit(g); menu(false); if (wide.matches) open(null); }
  });
  document.addEventListener('pointerdown', e => { if (wide.matches && !nav.contains(e.target)) home(); });
  nav.addEventListener('keydown', e => { const g = of(e); if (e.key === 'Escape' && g?.matches('.op') && wide.matches) { open(null); g.querySelector('.nx').focus(); } });
  wide.addEventListener('change', () => open(null));
  addEventListener('pageshow', e => { if (e.persisted) home(); });
  /* 手機選單打開時，先展開目前所在的分類 */
  mb.addEventListener('click', () => { if (root.classList.contains('open')) open(nav.querySelector('.nt[aria-current]')?.parentElement); });
}
/* 按下去的當下圖示就動：法槌敲、燒瓶搖、獎盃跳、學士帽拋起來，其他的彈一下 */
const POP = [{ transform: 'none' }, { transform: 'scale(.62) rotate(-14deg)', offset: .22 }, { transform: 'scale(1.32) rotate(9deg)', offset: .55 }, { transform: 'scale(.95) rotate(-3deg)', offset: .78 }, { transform: 'none' }];
const MOVE = {
  gavel: [{ transform: 'none' }, { transform: 'rotate(38deg)', offset: .28 }, { transform: 'rotate(-26deg) translateY(2px)', offset: .5 }, { transform: 'rotate(8deg)', offset: .7 }, { transform: 'rotate(-8deg)', offset: .84 }, { transform: 'none' }],
  science: [0, -24, 20, -14, 9, 0].map(d => ({ transform: `rotate(${d}deg)` })),
  trophy: [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.12,.78)', offset: .2 }, { transform: 'translateY(-7px) scale(.94,1.1) rotate(-8deg)', offset: .5 }, { transform: 'translateY(1px) scale(1.1,.88)', offset: .78 }, { transform: 'none' }],
  school: [{ transform: 'none' }, { transform: 'translateY(2px) scale(1.1,.8)', offset: .18 }, { transform: 'translateY(-9px) rotate(-22deg)', offset: .5 }, { transform: 'translateY(1px) rotate(5deg) scale(1.06,.92)', offset: .8 }, { transform: 'none' }],
  workspace_premium: [{ transform: 'none' }, { transform: 'scale(.8) rotateY(90deg)', offset: .3 }, { transform: 'scale(1.25) rotateY(200deg)', offset: .65 }, { transform: 'rotateY(360deg)' }],
  payments: [{ transform: 'none' }, { transform: 'translateX(-5px) rotate(-10deg)', offset: .25 }, { transform: 'translateX(5px) rotate(8deg)', offset: .55 }, { transform: 'translateX(-1px)', offset: .8 }, { transform: 'none' }],
  event: [{ transform: 'none' }, { transform: 'perspective(60px) rotateX(-70deg)', offset: .32 }, { transform: 'perspective(60px) rotateX(24deg) scale(1.15)', offset: .66 }, { transform: 'none' }]
};
MOVE.sports_basketball = MOVE.sports_volleyball = MOVE.trophy;
const kick = i => { if (i && !still) i.firstElementChild.animate(MOVE[i.dataset.n] || POP, { duration: 620, easing: 'ease-out' }); };
document.addEventListener('pointerdown', e => kick(e.target.closest?.('a,button,summary')?.querySelector('.ic')));

/* 頁首：在最上面透明，往下捲才有底 */
{ const hd = document.querySelector('.hd'), sc = () => hd.classList.toggle('sc', scrollY > 20); sc(); addEventListener('scroll', sc, { passive: true }); }

/* 語言選單 */
const lg = document.querySelector(".lang"), lgb = lg.firstElementChild;
const langs = on => { lg.classList.toggle('on', on); lgb.setAttribute('aria-expanded', on); };
lgb.onclick = () => { menu(false); langs(!lg.classList.contains('on')); };
lg.lastElementChild.onclick = e => { const b = e.target.closest('button'); if (!b) return; langs(false); if (b.dataset.l !== I18n.lang || I18n.temp) I18n.pick(b.dataset.l); };
document.addEventListener('pointerdown', e => { if (!lg.contains(e.target)) langs(false); });
lg.addEventListener('focusout', e => { if (e.relatedTarget && !lg.contains(e.relatedTarget)) langs(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && lg.classList.contains('on')) { langs(false); lgb.focus(); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) { menu(false); mb.focus(); } });
matchMedia('(min-width:981px)').addEventListener('change', () => menu(false));

/* 進場 */
const io = root.classList.contains('mo') ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { rootMargin: '0px 0px -7% 0px' }) : null;
const reveal = (el = document) => el.querySelectorAll('.rv:not(.in)').forEach(x => io ? io.observe(x) : x.classList.add('in'));

/* 切換鈕，底色帶彈性滑過去 */
function seg(el, opts, val, fn) {
  el.classList.add('seg');
  el.innerHTML = '<i></i>' + opts.map(([v, t, g]) => `<button type="button" data-v="${esc(v)}">${g ? IC(g) : ''}${esc(t)}</button>`).join('');
  const pill = el.firstElementChild;
  const place = () => {
    const b = el.querySelector('[aria-pressed=true]');
    pill.style.opacity = b ? 1 : 0;
    if (b) { pill.style.width = b.offsetWidth + 'px'; pill.style.height = b.offsetHeight + 'px'; pill.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`; }
  };
  const set = (v, quiet) => {
    val = v;
    el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    place();
    if (!quiet) fn(v);
  };
  el.onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.v !== val) set(b.dataset.v); };
  set(val, true);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('rdy')));
  const ro = new ResizeObserver(place); ro.observe(el); el.querySelectorAll('button').forEach(b => ro.observe(b));
  document.fonts?.ready.then(place);
  return set;
}

/* 會越來越多的年次、屆數：一顆欄位，左右箭頭一次換一個，數字像滾輪一樣滑過去；點開是可以捲的清單（手機從底部出來）。
   list 由新到舊，unit 是數字後面的字。頁面捲動不會被攔，只有清單打開時才在清單裡捲 */
function pick(el, { list, val, unit = '', label = '' }, fn) {
  el.classList.add('pk');
  const id = 'pk' + (pick.n = (pick.n || 0) + 1), arr = (d, t) => `<button type="button" class="pa" data-d="${d}" aria-label="${t}">${IC('chevron_left')}</button>`;
  el.innerHTML = `${arr(1, '前一年')}<button type="button" class="pv" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span class="sr">${esc(label)}</span><span class="pn"><b></b></span><span>${esc(unit)}</span>${IC('keyboard_arrow_down')}</button>${arr(-1, '後一年')}<div class="pl" hidden><div class="ps" id="${id}" role="listbox" aria-label="${esc(label)}">${list.map(v => `<button type="button" role="option" tabindex="-1" data-v="${esc(v)}"><b>${esc(v)}</b><span>${esc(unit)}</span>${IC('check')}</button>`).join('')}</div></div>`;
  const pv = el.querySelector('.pv'), pn = el.querySelector('.pn'), pl = el.querySelector('.pl'), ps = pl.firstElementChild, op = [...ps.children], arrs = [...el.querySelectorAll('.pa')], at = () => list.indexOf(val);
  const edge = () => { ps.classList.toggle('up', ps.scrollTop > 4); ps.classList.toggle('dn', ps.scrollTop < ps.scrollHeight - ps.clientHeight - 4); };
  const paint = () => { op.forEach(o => o.setAttribute('aria-selected', o.dataset.v === val)); arrs[0].disabled = at() >= list.length - 1; arrs[1].disabled = at() <= 0; };
  const set = (v, quiet) => {
    if (v === val && pn.textContent) return; const d = list.indexOf(v) < at() ? 1 : -1, a = pn.lastElementChild, first = !a.textContent; val = v; paint();
    if (first || still) a.textContent = v; else {
      const b = document.createElement('b'), o = { duration: 380, easing: OUT, fill: 'both' }; b.textContent = v; [...pn.children].slice(0, -1).forEach(x => x.remove()); pn.append(b);
      b.animate([{ transform: `translateY(${d * 100}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], o); a.setAttribute('aria-hidden', 'true'); a.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${d * -100}%)`, opacity: 0 }], o).finished.then(() => a.remove(), () => a.remove());
    }
    if (!quiet) fn(v);
  };
  const away = e => { if (!el.contains(e.target)) shut(); };
  const shut = back => { if (pl.hidden) return; pv.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', away); if (back) pv.focus({ preventScroll: true }); if (still) { pl.hidden = true; return; } const s = matchMedia('(max-width:760px)').matches; ps.animate([{ opacity: 1, transform: 'none' }, { opacity: s ? 1 : 0, transform: s ? 'translateY(100%)' : 'translateY(-6px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished.then(a => { if (pv.getAttribute('aria-expanded') === 'false') pl.hidden = true; a.cancel(); }, () => {}); };
  const open = () => { pl.hidden = false; pv.setAttribute('aria-expanded', 'true'); const c = op[at()]; ps.scrollTop = c.offsetTop - (ps.clientHeight - c.offsetHeight) / 2; edge(); c.focus({ preventScroll: true }); document.addEventListener('pointerdown', away); };
  pv.onclick = () => pl.hidden || pv.getAttribute('aria-expanded') === 'false' ? open() : shut();
  arrs.forEach(b => { b.onclick = () => set(list[at() + +b.dataset.d]); });
  ps.onclick = e => { const o = e.target.closest('[data-v]'); if (o) { set(o.dataset.v); shut(true); } };
  pl.addEventListener('click', e => { if (e.target === pl) shut(); });
  ps.addEventListener('scroll', edge, { passive: true });
  el.addEventListener('keydown', e => {
    const k = e.key, i = op.indexOf(document.activeElement);
    if (k === 'Escape') { if (!pl.hidden) { e.stopPropagation(); shut(true); } } else if (k === 'Tab' && !pl.hidden) shut();
    else if (i < 0) { if (document.activeElement === pv && (k === 'ArrowDown' || k === 'ArrowUp')) { e.preventDefault(); open(); } }
    else { const n = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: op.length - 1 }[k]; if (n != null) { e.preventDefault(); op[Math.max(0, Math.min(op.length - 1, n))].focus(); } }
  });
  set(val, true); return set;
}

/* 換內容：留下來的項目滑到新位置，離開的淡出，新來的浮上來。項目用 data-k 認 */
const OUT = 'cubic-bezier(.16,1,.3,1)';
const near = r => r.bottom > -200 && r.top < innerHeight + 300;
function swap(el, fn, sel = ':scope > *') {
  if (!el.isConnected || !el.childElementCount || !el.animate) { fn(); return; }
  const key = x => x.dataset.k || x.className + x.textContent.slice(0, 40);
  const old = new Map(), box = el.getBoundingClientRect();
  if (near(box)) el.querySelectorAll(sel).forEach(x => { if (x.classList.contains('gone')) return; const r = x.getBoundingClientRect(); if (r.width && near(r)) old.set(key(x), [r, x]); });
  fn();
  el.querySelectorAll('.rv').forEach(x => x.classList.add('in'));
  /* 翻譯也是在這一輪結束時換上去，所以等一下再量 */
  queueMicrotask(() => {
    const now = [...el.querySelectorAll(sel)].map(x => [x, x.getBoundingClientRect()]), base = el.getBoundingClientRect();
    let i = 0;
    for (const [x, r] of now) {
      const k = key(x), was = old.get(k);
      old.delete(k);
      if (!near(r)) continue;
      if (was) {
        const dy = was[0].top - r.top, dx = was[0].left - r.left;
        if (!still && (Math.abs(dy) > 1 || Math.abs(dx) > 1)) x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 620, easing: OUT });
      } else x.animate([{ opacity: 0, transform: still ? 'none' : 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: still ? 220 : 620, delay: still ? 0 : 140 + Math.min(i++, 9) * 38, easing: OUT, fill: 'backwards' });
    }
    if (still) return;
    el.style.position = 'relative';
    for (const [r, x] of [...old.values()].slice(0, 14)) {
      const g = x.cloneNode(true);
      g.removeAttribute('id'); g.classList.add('gone', 'in'); g.setAttribute('aria-hidden', 'true'); g.inert = true;
      g.style.cssText += `;position:absolute;margin:0;left:${r.left - base.left - el.clientLeft}px;top:${r.top - base.top - el.clientTop}px;width:${r.width}px;height:${r.height}px;pointer-events:none;transition:none`;
      el.append(g);
      g.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-10px)' }], { duration: 170, easing: 'cubic-bezier(.5,0,1,.6)', fill: 'forwards' }).finished.then(() => g.remove(), () => g.remove());
    }
  });
}
/* 最後一行不要只剩一兩個字：先請瀏覽器把各行排平均，還不行就把右邊收一點點。
   在畫面畫出來之前量好，內容、語言、寬度變了會重新量 */
const tidied = new Set(), INL = /^(inline|contents|ruby)$/;
const short = el => {
  const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()].filter(b => b.width > 1); if (q.length < 2) return false;
  const top = Math.min(...q.map(b => b.top)), bot = Math.max(...q.map(b => b.bottom)), fs = parseFloat(getComputedStyle(el).fontSize), end = q.filter(b => b.bottom > bot - fs * .7), l = Math.min(...end.map(b => b.left)), w = Math.max(...end.map(b => b.right)) - l;
  return bot - top > fs * 2.1 && w < fs * 3.3;
};
let tq = 0;
const tidy = () => {
  tq = 0; tidied.forEach(x => { x.style.textWrap = x.style.paddingInlineEnd = ''; }); tidied.clear();
  const seen = new Set(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; const bad = [];
  while (n = w.nextNode()) {
    if (n.data.trim().length < 2) continue; let b = n.parentElement; if (b.closest('script,style,svg,.gone,.hgh,.fc,.nb,.sr,.qh,textarea,option')) continue;
    while (b && INL.test(getComputedStyle(b).display)) b = b.parentElement;
    if (!b || seen.has(b)) continue; seen.add(b); if (b.offsetHeight > 30 && short(b)) bad.push(b);
  }
  for (const b of bad) {
    tidied.add(b); b.style.textWrap = 'balance'; if (!short(b)) continue; b.style.textWrap = '';
    const p = parseFloat(getComputedStyle(b).paddingRight) || 0, fs = parseFloat(getComputedStyle(b).fontSize), lim = Math.min(b.clientWidth * .42, fs * 8); let ok = false;
    for (let d = fs * .5; d <= lim; d += fs * .5) { b.style.paddingInlineEnd = p + d + 'px'; if (!short(b)) { ok = true; break; } } if (!ok) b.style.paddingInlineEnd = '';
  }
};
const tidySoon = () => { if (!tq) tq = requestAnimationFrame(tidy); };
new MutationObserver(tidySoon).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
{ let ww = innerWidth; addEventListener('resize', () => { if (innerWidth !== ww) { ww = innerWidth; tidySoon(); } }); document.fonts?.ready.then(tidySoon); document.addEventListener('toggle', tidySoon, true); }

/* 換一句話 */
function say(el, html) {
  if (el._say === html) return;
  const first = el._say === undefined;
  el._say = html; el.innerHTML = html;
  if (!first) el.animate?.([{ opacity: 0, transform: still ? 'none' : 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: still ? 200 : 480, easing: OUT });
}

/* 還沒有資料的地方 */
const soon = t => `<p class="soon">${IC('hourglass_top')}<span>${t}</span></p>`;

/* 記住學生選的學制，會費和畢業門檻兩頁共用 */
const who = {
  get() { try { return localStorage.getItem('csiesa-who') === 'five' ? 'five' : 'uni'; } catch { return 'uni'; } },
  set(v) { try { localStorage.setItem('csiesa-who', v); } catch {} }
};
const WHO = [['uni', '大學部'], ['five', '五專部']];

/* 活動狀態照今天的日期算 */
const pad = n => String(n).padStart(2, '0');
const now = new Date(), today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
function state(e) {
  if ((e.end || e.start) < today) return { k: 'end', t: '已結束', i: 'history' };
  if (e.form && (e.formClose || e.start) >= today) return { k: 'on', t: '報名中', i: 'how_to_reg' };
  return e.start <= today ? { k: 'on', t: '進行中', i: 'event_available' } : { k: 'soon', t: '即將舉行', i: 'schedule' };
}
const when = e => dot(e.start) + (e.end ? ' – ' + dot(e.end).slice(5) : '');

const news = () => [...window.NEWS].sort((a, b) => (!!b.pin - !!a.pin) || b.date.localeCompare(a.date));
const newsLi = (n, i = 0) => `<li class="rv" data-k="${esc(n.id)}" style="--i:${i}"><a href="news.html#${esc(n.id)}"><span class="m"><time datetime="${n.date}">${dot(n.date)}</time>${cat(n.cat)}${n.pin ? `<span class="cat pin">${IC('keep')}置頂</span>` : ''}</span><b>${esc(n.title)}</b>${ar}</a></li>`;

/* 有列表也有單篇的頁面：網址 # 後面是代號就顯示單篇 */
function route(render) {
  const id = () => decodeURIComponent(location.hash.slice(1));
  const go = async () => {
    if (history.state?.i == null) { ix++; keep(0); }
    const y = history.state?.y || 0, n = ++turn, dir = id() ? 1 : -1;
    await depart(dir); if (n !== turn) return;
    render(id()); scrollTo({ top: y, behavior: 'instant' }); settle(); window.Field?.enter(); arrive(dir);
  };
  routed = true; bag.push(() => { routed = false; });
  addEventListener('hashchange', go);
  render(id()); reveal();
}

/* 公告看過沒有，只記在這台裝置 */
const NK = 'csiesa-news-seen';
const unread = () => { let a = []; try { a = JSON.parse(localStorage.getItem(NK)) || []; } catch {} return window.NEWS.some(x => !a.includes(x.id)); };
const seenNews = () => { try { localStorage.setItem(NK, JSON.stringify(window.NEWS.map(x => x.id))); } catch {} };

window.App = { mail, unread, seenNews, today, soon, cpb, esc, ar, ext, btn, attr, dot, reveal, seg, pick, swap, say, cat, CAT, who, WHO, state, when, news, newsLi, route, still, whip: u => visit(u) };

/* 每一頁的內容放上去之後要補的：圖示、同類連結、上方的顆粒 */
function dress() {
  document.querySelectorAll('i[data-ic]').forEach(x => { x.outerHTML = IC(x.dataset.ic, x.className.replace(/\bic\b/, '')); });
  const sib = mine?.[2].filter(x => !x[1].includes('#'));
  if (sib?.length > 1) document.querySelector('.top .wrap')?.insertAdjacentHTML('afterbegin', `<nav class="sib" aria-label="${mine[0]}">${sib.map(([n, u, k]) => `<a href="${u}"${cur(u)}>${IC(k)}<span>${n}</span></a>`).join('')}</nav>`);
  const sb = document.querySelector('.sib'), sn = sb?.querySelector('[aria-current]'); if (sn) sb.scrollLeft = sn.offsetLeft - (sb.clientWidth - sn.offsetWidth) / 2;
  window.Field?.enter();
}

/* ── 換頁：只換中間的內容，頁首、頁尾、字型和共用程式都留著，所以點了馬上動 ──
   網頁本身還是一頁一檔，直接開網址或重新整理都照常。 */
const pages = new Map(), files = new Map(), ran = new Set([...document.querySelectorAll('script[src]')].map(x => x.getAttribute('src')));
const text = u => fetch(u).then(r => { if (!r.ok) throw r.status; return r.text(); });
const once = (m, k) => { if (!m.has(k)) { const p = text(k); m.set(k, p); p.catch(() => m.delete(k)); } return m.get(k); };
const SHARED = /assets\/(i18n|icons|logo|tilt|field|shell)\.js|data\/site\.js/;
const key = u => u.pathname.replace(/\/(index\.html)?$/, '/index.html');
/* 先把網頁和它要的資料抓好 */
async function load(path) {
  const doc = new DOMParser().parseFromString(await once(pages, path), 'text/html');
  const list = [...doc.querySelectorAll('body script')].filter(x => !SHARED.test(x.src)).map(x => [x.getAttribute('src'), x.textContent]).filter(x => x[0] || !x[1].includes('document.write'));
  if (path.endsWith('/law.html') && I18n.lang !== 'zh') list.unshift([`i18n/law/${I18n.lang}.js`, '']);
  return { doc, list: await Promise.all(list.map(async ([src, code]) => [src, src ? (ran.has(src) && !src.startsWith('assets/') ? '' : await once(files, src)) : code])) };
}
const ours = u => u.origin === location.origin && /(\/|\.html)$/.test(u.pathname) && !u.search, inner = a => a && !a.target && !a.hasAttribute('download') && ours(a);
/* 網站更新了，但這個分頁還開著舊的樣式和程式：下一次換頁就改成完整載入，免得新內容配到舊樣式。
   只問檔頭、最多 20 秒一次；滑到連結或切回分頁時先問好，點下去不用等 */
const CORE = ['assets/style.css', 'assets/home.css', 'assets/shell.js', 'assets/field.js', 'assets/home.js', 'data/site.js', 'data/news.js', 'data/events.js', ...(I18n.lang === 'zh' ? [] : [`i18n/${I18n.lang}.js`])];
let mark = null, old = false, asked = 0, asking = null;
const fresh = () => {
  if (old || Date.now() - asked < 20000) return asking; asked = Date.now();
  return asking = Promise.all(CORE.map(f => fetch(f, { method: 'HEAD', cache: 'no-cache' }).then(r => r.ok ? r.headers.get('etag')?.replace(/^W\//, '') || r.headers.get('last-modified') : null))).then(v => { if (v.includes(null)) return; const s = v.join(); if (mark && s !== mark) old = true; mark ??= s; }).catch(() => {});
};
addEventListener('load', () => setTimeout(fresh, 300)); document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); });
const warm = e => { const a = e.target.closest?.('a[href]'); if (inner(a) && key(a) !== key(location)) { fresh(); load(key(a)).catch(() => {}); } };
for (const ev of ['pointerover', 'touchstart', 'focusin']) document.addEventListener(ev, warm, { passive: true });
addEventListener('load', () => { if (!navigator.connection?.saveData) setTimeout(() => (window.requestIdleCallback || setTimeout)(async () => { for (const [u] of NAV.flatMap(g => g[2].map(x => [x[1]]))) await load(key(new URL(u, location))).catch(() => {}); }), 1200); });

/* 每頁自己加在視窗上的監聽和計時器，離開時一起收掉 */
let bag = [], routed = false;
const own = { add: window.addEventListener, dadd: document.addEventListener, int: window.setInterval };
const track = () => {
  /* 共用程式（顆粒、傾斜）也在這段時間執行，它們的監聽要一直留著，不能跟著第一頁收掉 */
  const shared = () => SHARED.test(document.currentScript?.src || '');
  window.addEventListener = (t, f, o) => { own.add.call(window, t, f, o); if (!shared()) bag.push(() => window.removeEventListener(t, f, o)); };
  document.addEventListener = (t, f, o) => { own.dadd.call(document, t, f, o); if (!shared()) bag.push(() => document.removeEventListener(t, f, o)); };
  window.setInterval = (...a) => { const n = own.int.apply(window, a); if (!shared()) bag.push(() => clearInterval(n)); return n; };
};
const untrack = () => { window.addEventListener = own.add; delete document.addEventListener; window.setInterval = own.int; };

let turn = 0, at = key(location);
history.scrollRestoration = 'manual';
let ix = history.state?.i ?? 0, moving = false; /* ix 是第幾步，用來分辨上一頁還是下一頁 */
const keep = y => { if (moving) return; try { history.replaceState({ ...history.state, y: y ?? scrollY, i: history.state?.i ?? ix }, ''); } catch {} };
let kt; addEventListener('scroll', () => { clearTimeout(kt); kt = setTimeout(() => keep(), 120); }, { passive: true });
/* ── 過場 ── 舊內容往一邊退場、新內容從另一邊接進來；上方的底色和顆粒一直都在，顆粒直接變成下一頁的圖形。
   方向照選單順序：往後面的頁面走向左，往前面的走向右；瀏覽器的上一頁、下一頁照先後。進出首頁是往裡、往外。 */
const ORDER = NAV.flatMap(g => g[2].map(x => x[1].split('#')[0])), nth = p => ORDER.indexOf(p.split('/').pop());
const LEAVE = 'cubic-bezier(.5,0,.85,.5)', ENTER = 'cubic-bezier(.16,1,.3,1)';
/* 要動的是看得到的一塊一塊，固定在畫面上的（首頁漩渦、公告）只淡入淡出 */
const blocks = () => { const a = []; for (const x of document.getElementById('main').children) { if (/^(SCRIPT|STYLE)$/.test(x.tagName) || x.matches('.sw,.nw')) continue; if (x.matches('.top')) a.push(...x.querySelectorAll(':scope>.wrap>*')); else a.push(x); } return a.filter(x => { const r = x.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; }); };
const fixed = () => [...document.querySelectorAll('#main>.sw,#main>.nw,.ft')];
let gone = [];
/* 退場：0.2 秒，點下去馬上開始，不等資料 */
function depart(dir) {
  if (gone.length) return wait(still ? 0 : 120); /* 還在退場又點了別的：接著退，不重來 */
  const home = !!document.getElementById('home'), t = still ? 160 : home ? 300 : 200, o = { duration: t, easing: LEAVE, fill: 'forwards' }; if (home) App.rush?.();
  gone = [...blocks().map(x => x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: still ? 'none' : x.id === 'home' ? 'scale(1.07)' : `translateX(${dir * -30}px)` }], o)), ...fixed().map(x => x.animate([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { ...o, easing: 'linear' }))];
  return new Promise(r => setTimeout(r, t));
}
/* 進場：標題先到，下面一塊接一塊 */
function arrive(dir) {
  gone.forEach(a => a.cancel()); gone = []; const f = fixed().map(x => x.animate([{ opacity: 0 }, { opacity: getComputedStyle(x).opacity }], { duration: 520, delay: x.matches('.sw') ? 0 : 160, easing: 'ease-out', fill: 'backwards' }));
  blocks().forEach((x, i) => x.animate([{ opacity: 0, transform: still ? 'none' : x.id === 'home' ? 'scale(.95)' : `translateX(${dir * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: still ? 200 : 680, delay: still ? 0 : Math.min(i, 5) * 60, easing: ENTER, fill: 'backwards' }));
  return f;
}
/* 整頁重新載入時也要接得起來：先淡出，新的一頁開場時淡入 */
const hard = (href, back) => { try { sessionStorage.setItem('csiesa-fade', back ? ix : ix + 1); } catch {} if (href === location.href) location.reload(); else location.href = href; };
let faded = null; try { faded = sessionStorage.getItem('csiesa-fade'); sessionStorage.removeItem('csiesa-fade'); } catch {}
if (faded != null) { ix = history.state?.i ?? +faded; keep(); root.classList.add('cm'); }
let tip = null;
const waiting = on => {
  if (!on) { tip?.remove(); tip = null; root.classList.remove('wt'); return; }
  scrollTo({ top: 0, behavior: 'instant' }); window.Field?.load?.(); root.classList.add('wt');
  tip ??= document.createElement('p'); tip.className = 'ldt'; tip.setAttribute('role', 'status'); tip.textContent = '載入中'; document.body.append(tip);
};
const wait = ms => new Promise(r => setTimeout(r, ms));
/* 看得到的直接就位，下面的捲到再進場 */
const settle = () => {
  document.querySelectorAll('#main .rv:not(.in)').forEach(x => { if (x.getBoundingClientRect().top < innerHeight) { x.style.transition = 'none'; x.classList.add('in'); requestAnimationFrame(() => requestAnimationFrame(() => { x.style.transition = ''; })); } });
  reveal();
};
async function visit(href, step = 0) {
  const u = new URL(href, location), path = key(u), n = ++turn, back = !!step;
  if (!ours(u) || I18n.temp) { location.href = href; return; }
  const y = back ? history.state?.y || 0 : 0, main = document.getElementById('main'), dir = step || Math.sign(nth(path) - nth(at)) || 1;
  if (!back) { clearTimeout(kt); keep(); } moving = true; menu(false);
  let pg, bad = false; const got = Promise.all([load(path), Promise.race([fresh(), wait(350)])]).then(r => { pg = r[0]; }, () => { bad = true; });
  if (path.endsWith('/index.html')) window.Field?.leave?.(still ? 160 : 200);
  await depart(dir); if (n !== turn) return;
  /* 退完場資料還沒到：顆粒聚成一圈轉，至少轉一下再散開，不會閃一下就沒了 */
  if (!pg && !bad) { await Promise.race([got, wait(120)]); if (n !== turn) return; }
  if (!pg && !bad) { waiting(true); const t = performance.now(); await Promise.race([got, wait(15000)]); if (n !== turn) return; await wait(Math.max(0, 700 - performance.now() + t)); if (n !== turn) return; }
  if (!pg || old) { hard(u.href, back); return; }
  waiting(false);
  const put = () => {
    bag.splice(0).forEach(f => f());
    if (!back) history.pushState({ y: 0, i: ++ix }, '', u);
    at = path; locate();
    document.title = pg.doc.title;
    const d = document.querySelector('meta[name=description]'), d2 = pg.doc.querySelector('meta[name=description]'); if (d && d2) d.content = d2.content;
    nav.querySelectorAll('[aria-current]').forEach(x => x.removeAttribute('aria-current'));
    if (mine) { nav.children[NAV.indexOf(mine)].firstElementChild.setAttribute('aria-current', mine[2].length === 1 ? 'page' : 'true'); nav.querySelectorAll('.sub a').forEach(x => { if (is(x.getAttribute('href'))) x.setAttribute('aria-current', 'page'); }); }
    menu(false); nav.home();
    main.replaceChildren(...pg.doc.getElementById('main').childNodes);
    track();
    try {
      for (const [src, code] of pg.list) { if (!code || (src && ran.has(src) && !src.startsWith('assets/'))) continue; if (src) ran.add(src); const x = document.createElement('script'); x.textContent = code + (src ? `\n//# sourceURL=${src}` : ''); main.append(x); x.remove(); }
    } finally { untrack(); }
    dress();
    const to = !back && u.hash && document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (to) to.scrollIntoView({ behavior: 'instant' }); else if (back || !u.hash) scrollTo({ top: y, behavior: 'instant' });
    settle();
    main.tabIndex = -1; main.focus({ preventScroll: true });
  };
  try { put(); } finally { moving = false; }
  arrive(dir);
}
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !inner(a)) return;
  if (key(a) === at && a.hash) { keep(); return; } /* 同一頁的 # 交給瀏覽器 */
  e.preventDefault(); if (key(a) === at && !a.hash && !location.hash) { scrollTo({ top: 0, behavior: still ? 'instant' : 'smooth' }); menu(false); return; } visit(a.href);
});
/* 從瀏覽器的快取回來時，把退場的樣子還原 */
own.add.call(window, 'pageshow', e => { if (e.persisted) { gone.forEach(a => a.cancel()); gone = []; moving = false; waiting(false); } });
own.add.call(window, 'popstate', () => { if (key(location) !== at) { const i = history.state?.i ?? 0, d = i < ix ? -1 : 1; ix = i; visit(location.href, d); } else { if (moving) { turn++; moving = false; ix = history.state?.i ?? ix; waiting(false); window.Field?.enter(); arrive(1); } ix = history.state?.i ?? ix; const y = history.state?.y; if (y != null && !routed) setTimeout(() => scrollTo({ top: y, behavior: 'instant' }), 60); } });
if (history.state?.y && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') own.add.call(window, 'load', () => scrollTo({ top: history.state.y, behavior: 'instant' }));

document.addEventListener('DOMContentLoaded', () => {
  untrack();
  /* 最後更新時間取自伺服器給的檔案時間，推上新版就會自動變 */
  const m = new Date(document.lastModified), upd = `${m.getFullYear()}.${pad(m.getMonth() + 1)}.${pad(m.getDate())}`;
  document.body.insertAdjacentHTML('beforeend', `
<footer class="ft"><div class="wrap">
  <div class="ft-t">${Logo.build('lockup', 'mono')}<p class="ft-s">${S.social.map(x => `<a ${attr(x.url)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${x.icon}"/></svg>${esc(x.name)}</a>`).join('')}</p></div>
  <address><span>${IC('location_on')}${esc(S.address)}　${esc(S.office)}</span>${cpb('複製地址')}<a href="${esc(S.map)}" target="_blank" rel="noopener">在地圖上看</a></address>
  <p class="ml">${IC('mail')}<a href="mailto:${esc(S.mail)}" translate="no">${esc(S.mail)}</a>${cpb('複製信箱')}</p>
  <div class="fine"><p class="col" translate="no">@Southern Taiwan University of Science and Technology. CSIE Student Association <span>${S.social.map((x, i) => `<a ${attr(x.url)}>${'①②③④⑤'[i]}${esc(x.name)}</a>`).join(" ")}</span></p><p>校務規定以學校公告為準｜網站內容更新到 ${upd}</p></div>
</div></footer>`);
  dress();
  reveal();
  if (faded != null) { root.classList.remove('cm'); arrive(1); }
});
track(); /* 從這裡到載入完成，是這一頁自己的程式 */
})();
