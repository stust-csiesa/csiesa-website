/* 每一頁共用：頁首、頁尾、進場動畫、切換鈕。頁首在 <body> 開頭同步插入，不會閃一下。 */
(() => {
const S = window.SITE;
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!still && 'IntersectionObserver' in window) root.classList.add('mo');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ar = '<svg class="ar" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
const ext = '<svg class="ar ext" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 18L18 6M8 6h10v10"/></svg>';
const isExt = u => /^https?:/.test(u);
const attr = u => `href="${esc(isExt(u) ? encodeURI(decodeURI(u)) : u)}"${isExt(u) ? ' target="_blank" rel="noopener"' : ''}`;
const btn = (t, u, c = '') => `<a class="btn ${c} ${isExt(u) ? 'ext' : ''}" ${attr(u)}>${esc(t)}${isExt(u) ? ext : ar}</a>`;
const dot = d => d.replaceAll('-', '.');

const NAV = [['公告', 'news.html'], ['活動', 'events.html'], ['畢業門檻', 'graduation.html'], ['法規閱讀室', 'law.html'], ['常用連結', 'links.html']];
const here = location.pathname.split('/').pop() || 'index.html';
const cur = u => u === here || u === here + '.html' ? ' aria-current="page"' : '';

document.currentScript.insertAdjacentHTML('beforebegin', `
<a class="skip" href="#main">跳到主要內容</a>
<header class="hd"><div class="wrap">
  <a class="brand" href="index.html" aria-label="南臺資工系學會首頁">${Logo.build('lockup')}</a>
  <button class="mbtn" aria-expanded="false" aria-controls="nav" aria-label="選單"><i></i><i></i></button>
  <nav class="nav" id="nav" aria-label="主選單">${NAV.map(([t, u], i) => `<a href="${u}" style="--i:${i}"${cur(u)}>${t}</a>`).join('')}<a class="pay" href="fee.html" style="--i:5"${cur('fee.html')}>繳會費</a></nav>
</div></header>`);

const brand = document.querySelector('.brand');
if (brand.matches(':hover') === false) brand.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') Logo.draw(brand.firstElementChild, { dur: 900 }); });
const mb = document.querySelector('.mbtn');
const menu = on => { root.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); };
mb.onclick = () => menu(!root.classList.contains('open'));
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
  el.innerHTML = '<i></i>' + opts.map(([v, t]) => `<button type="button" data-v="${esc(v)}">${esc(t)}</button>`).join('');
  const pill = el.firstElementChild;
  const place = () => {
    const b = el.querySelector('[aria-pressed=true]');
    if (b) { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft}px)`; }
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
  new ResizeObserver(place).observe(el);
  document.fonts?.ready.then(place);
  return set;
}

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
  if ((e.end || e.start) < today) return { k: 'end', t: '已結束' };
  if (e.form && (e.formClose || e.start) >= today) return { k: 'on', t: '報名中' };
  return e.start <= today ? { k: 'on', t: '進行中' } : { k: 'soon', t: '即將舉行' };
}
const when = e => dot(e.start) + (e.end ? ' – ' + dot(e.end).slice(5) : '');

const news = () => [...window.NEWS].sort((a, b) => (!!b.pin - !!a.pin) || b.date.localeCompare(a.date));
const newsLi = (n, i = 0) => `<li class="rv" style="--i:${i}"><a href="news.html#${esc(n.id)}"><span class="m"><time datetime="${n.date}">${dot(n.date)}</time><span class="cat">${esc(n.cat)}</span>${n.pin ? '<span class="cat pin">置頂</span>' : ''}</span><b>${esc(n.title)}</b>${ar}</a></li>`;

/* 有列表也有單篇的頁面：網址 # 後面是代號就顯示單篇 */
function route(render) {
  let first = true;
  const go = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const run = () => { render(id); reveal(); if (!first) scrollTo({ top: 0, behavior: 'instant' }); };
    if (!first && document.startViewTransition && !still) document.startViewTransition(run); else run();
    first = false;
  };
  addEventListener('hashchange', go);
  go();
}

window.App = { esc, ar, ext, btn, attr, dot, reveal, seg, who, WHO, state, when, news, newsLi, route, still };

document.addEventListener('DOMContentLoaded', () => {
  /* 最後更新時間取自伺服器給的檔案時間，推上新版就會自動變 */
  const m = new Date(document.lastModified), upd = `${m.getFullYear()}.${pad(m.getMonth() + 1)}.${pad(m.getDate())}`;
  const li = ([t, u]) => `<li><a href="${u}">${t}</a></li>`;
  document.body.insertAdjacentHTML('beforeend', `
<footer class="ft"><div class="wrap">
  <div class="ft-g">
    <div>${Logo.build('lockup', 'mono')}
      <address>${esc(S.address)}<br>${esc(S.office)}<br><a href="${esc(S.map)}" target="_blank" rel="noopener">在地圖上看</a></address></div>
    <nav class="ft-n" aria-label="網站地圖"><ul>${[...NAV.filter(n => n[1] !== 'law.html'), ['繳會費', 'fee.html']].map(li).join('')}</ul>
      <ul>${[['法規閱讀室', 'law.html'], ['組織章程', 'law.html#charter'], ['社團組織法', 'law.html#org'], ['財務管理辦法', 'law.html#fin']].map(li).join('')}</ul></nav>
    <div class="ft-s"><h2>聯絡我們</h2><p>${S.social.map(x => `<a ${attr(x.url)} aria-label="${esc(x.name)}" title="${esc(x.name)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${x.icon}"/></svg></a>`).join('')}</p><small>${esc(S.socialNote)}</small></div>
  </div>
  <div class="big" aria-hidden="true">${Logo.glass()}</div>
  <div class="fine"><p>本站由學生自治組織維護，校務規定以學校公告為準。</p><p>網站內容更新到 ${upd}</p></div>
</div></footer>`);
  /* 內頁標題後方的大標誌，進頁時畫一次 */
  document.querySelectorAll('.top .big').forEach(b => { b.innerHTML = Logo.build('mark', 'mono'); Logo.draw(b.firstElementChild, { dur: 1900 }); });
  reveal();

  /* 頁尾進到畫面才畫標誌、才讓光點動；滑鼠經過時光點跟著偏一點 */
  const ft = document.querySelector('.ft'), gl = ft.querySelector('.glass');
  if (still || !('IntersectionObserver' in window)) return;
  Logo.setPen(gl, 0);
  let drawn = false;
  new IntersectionObserver(([e]) => {
    ft.classList.toggle('live', e.isIntersecting);
    if (e.isIntersecting && !drawn) { drawn = true; Logo.draw(gl, { dur: 2200, delay: 150 }); setTimeout(() => ft.classList.add('lit'), 900); }
  }, { threshold: .15 }).observe(ft);
  ft.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = ft.getBoundingClientRect();
    ft.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 14 + 'px');
    ft.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 9 + 'px');
  });
});
})();
