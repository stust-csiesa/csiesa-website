/* 後台的畫面。權限在 api/admin.mjs 檢查，這裡只負責顯示和收內容。
   草稿和還沒發布的圖片存在這台裝置的瀏覽器裡（IndexedDB），發布後才會公開。 */
(() => {
const MORE = {
add: 'M450-450H200v-60h250v-250h60v250h250v60H510v250h-60v-250Z',
edit: 'M120-120v-128l575-574q8-8 19-12.5t23-4.5q11 0 22 4.5t20 12.5l44 44q9 9 13 20t4 22q0 11-4.5 22.5T823-694L248-120H120Zm619-577 40-40-41-41-40 40 41 41Z',
delete: 'M261-120q-24 0-42-18t-18-42v-570h-41v-60h188v-30h264v30h188v60h-41v570q0 24-18 42t-42 18H261Zm106-146h60v-399h-60v399Zm166 0h60v-399h-60v399Z',
restore_from_trash: 'M450-339h60v-196l80 85 43-43-153-154-153 154 43 43 80-85v196ZM261-120q-24 0-42-18t-18-42v-570h-41v-60h188v-30h264v30h188v60h-41v570q0 24-18 42t-42 18H261Z',
logout: 'M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h299v60H180v600h299v60H180Zm486-185-43-43 102-102H360v-60h363L621-612l43-43 176 176-174 174Z',
add_photo_alternate: 'M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h409q-22 24-33 54.5T545-723q0 74 52 126t126 52q32 0 62.5-11t54.5-33v409q0 24-18 42t-42 18H180Zm60-162h480L576-474 449-307l-94-124-115 149Zm453-323v-87h-88v-60h88v-88h60v88h87v60h-87v87h-60Z',
publish: 'M450-160v-371L330-411l-43-43 193-193 193 193-43 43-120-120v371h-60ZM160-597v-143q0-24 18-42t42-18h520q24 0 42 18t18 42v143h-60v-143H220v143h-60Z',
close: 'm249-207-42-42 231-231-231-231 42-42 231 231 231-231 42 42-231 231 231 231-42 42-231-231-231 231Z',
open_in_new: 'M180-120q-24 0-42-18t-18-42v-600q0-24 18-42t42-18h279v60H180v600h600v-279h60v279q0 24-18 42t-42 18H180Zm202-219-42-43 398-398H519v-60h321v321h-60v-218L382-339Z',
warning: 'm40-120 440-760 440 760H40Zm465.5-125.68q8.5-8.67 8.5-21.5 0-12.82-8.68-21.32-8.67-8.5-21.5-8.5-12.82 0-21.32 8.68-8.5 8.67-8.5 21.5 0 12.82 8.68 21.32 8.67 8.5 21.5 8.5 12.82 0 21.32-8.68ZM454-348h60v-224h-60v224Z'
};
const ic = n => IC(n) || (MORE[n] ? `<i class="ic"><svg viewBox="0 -960 960 960" aria-hidden="true"><path d="${MORE[n]}"/></svg></i>` : '');
const $ = id => document.getElementById(id), app = $('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, today = () => ymd(new Date());
const dot = d => (d || '').replaceAll('-', '.');
const CAT = { 系務: 'campaign', 活動: 'event', 會費: 'payments', 畢業: 'school', 法規: 'gavel' };
const PAGES = [['news.html', '公告'], ['events.html', '活動'], ['fee.html', '繳會費'], ['graduation.html', '畢業盤點'], ['certs.html', '證照'], ['contests.html', '比賽'], ['labs.html', '實驗室'], ['law.html', '法規'], ['finance.html', '財報'], ['about.html', '關於我們'], ['teams.html', '系上球隊'], ['goods.html', '系學會小物'], ['links.html', '常用連結']];
const RAW = 'https://raw.githubusercontent.com/stust-csiesa/csiesa-website/main/';
const NAME = { news: '公告', events: '活動' };
$('brand').innerHTML = Logo.build('lockup');

let D = { news: [], events: [], trash: [] }, drafts = [], tab = 'news', cur = null;
/* 圖片剛發布、網站還沒更新時，先用手上這張顯示 */
const fresh = new Map();

/* ── 伺服器 ── */
class Oops extends Error { constructor(m, code) { super(m); this.code = code; } }
async function api(body) {
  let r, j;
  try { r = await fetch('/api/admin', body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' }); } catch { throw new Oops('網路斷了，內容還在，連上後再按一次。', 'net'); }
  try { j = await r.json(); } catch { throw new Oops('後台沒有回應，請稍後再試。', 'server'); }
  if (!r.ok || j.error) throw new Oops(j.error || '後台沒有回應，請稍後再試。', j.code);
  return j;
}

/* ── 草稿 ── */
const db = new Promise((ok, no) => { const q = indexedDB.open('csiesa-admin', 1); q.onupgradeneeded = () => q.result.createObjectStore('drafts', { keyPath: 'key' }); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
const store = async (mode, fn) => { const t = (await db).transaction('drafts', mode), q = fn(t.objectStore('drafts')); return new Promise((ok, no) => { t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
const loadDrafts = async () => { try { drafts = (await store('readonly', s => s.getAll())).sort((a, b) => b.at - a.at); } catch { drafts = []; } };
const draftOf = (kind, id) => drafts.find(d => d.kind === kind && d.item.id === id);
const drop = async key => { drafts = drafts.filter(d => d.key !== key); try { await store('readwrite', s => s.delete(key)); } catch {} };

/* ── 提示與確認 ── */
let tt;
function toast(html, ms = 0) { const t = $('toast'); clearTimeout(tt); t.hidden = false; t.innerHTML = html; if (ms) tt = setTimeout(() => { t.hidden = true; }, ms); }
function ask(title, text, yes) {
  const d = $('ask');
  d.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><div class="acts"><button class="btn soft" value="" type="button">取消</button><button class="btn" value="1" type="button">${esc(yes)}</button></div>`;
  d.showModal();
  return new Promise(ok => { d.onclick = e => { const b = e.target.closest('button'); if (b || e.target === d) { d.returnValue = b?.value || ''; d.close(); } }; d.oncancel = () => { d.returnValue = ''; }; d.onclose = () => ok(d.returnValue === '1'); });
}

/* ── 登入 ── */
const gate = (h, p, x = '') => { document.body.classList.remove('editing'); $('tools').innerHTML = ''; app.innerHTML = `<div class="wrap"><section class="agate"><h1>${h}</h1><p>${p}</p>${x}<p class="err" id="ge"></p></section></div>`; };
let gsi;
const google = () => gsi ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = ok; s.onerror = () => { gsi = null; no(new Oops('Google 登入載入不了，請檢查網路或關掉擋廣告的外掛，再重新整理。')); }; document.head.append(s); });
async function signIn(client, why = '') {
  gate('登入後台', '只有系學會的 Google 帳號可以進來。', '<div class="gb" id="gb"></div>');
  $('ge').textContent = why;
  try {
    await google();
    const id = window.google.accounts.id;
    id.initialize({ client_id: client, auto_select: false, callback: async r => {
      $('ge').textContent = '';
      try { await api({ op: 'login', credential: r.credential }); id.disableAutoSelect(); await start(); } catch (e) { $('ge') && ($('ge').textContent = e.message); }
    } });
    id.renderButton($('gb'), { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'zh_TW', width: 260 });
  } catch (e) { $('ge').textContent = e.message; }
}
async function start(why) {
  let s;
  try { s = await api(); } catch (e) { gate('打不開後台', esc(e.message), '<button class="btn" type="button" id="again">再試一次</button>'); $('again').onclick = () => start(); return; }
  if (s.missing) { gate('後台還沒開通', '還差這幾項設定，在 Vercel 填好並重新部署後就能用。', `<p><b>${s.missing.map(esc).join('<br>')}</b></p>`); return; }
  if (s.client) return signIn(s.client, why);
  D = s; await loadDrafts();
  $('tools').innerHTML = `<a class="ib" href="/admin-fee" aria-label="會費對帳">${ic('payments')}<span>會費對帳</span></a><a class="ib" href="/" target="_blank" rel="noopener" aria-label="看官網">${ic('open_in_new')}<span>看官網</span></a><button class="ib" type="button" id="out" aria-label="登出">${ic('logout')}<span>登出</span></button>`;
  $('out').onclick = async () => { try { await flush(); await api({ op: 'logout' }); location.reload(); } catch (e) { toast(esc(e.message), 5000); } };
  list();
}
/* 任何動作遇到登入過期，都回登入畫面 */
const trouble = e => { if (e.code === 'login') { cur = null; start(e.message); return true; } return false; };

/* ── 圖片顯示 ──
   後台上傳的圖一律從 GitHub 讀：剛發布時網站上還沒有，先去讀會讓瀏覽器記住「找不到」 */
const src = (p, imgs) => { if (p?.startsWith('new:')) { const b = imgs?.[p]; return b ? (b.url ||= URL.createObjectURL(b.blob)) : ''; } return fresh.get(p) || (p?.startsWith('img/up/') ? RAW + p : p) || 'img/poster-none.webp'; };

/* ── 清單 ── */
const state = e => (e.end || e.start) < today() ? ['end', '已結束', 'history'] : e.form && (e.formClose || e.start) >= today() ? ['on', '報名中', 'how_to_reg'] : e.start <= today() ? ['on', '進行中', 'event_available'] : ['soon', '即將舉行', 'schedule'];
const when = e => dot(e.start) + (e.end ? ' – ' + dot(e.end).slice(5) : '');
const chip = e => { const [k, t, i] = state(e); return `<span class="st ${k}">${ic(i)}${t}</span>`; };
const catc = c => `<span class="cat">${ic(CAT[c])}${esc(c)}</span>`;
const seg = (el, opts, val, fn) => {
  el.className = 'seg'; el.innerHTML = '<i></i>' + opts.map(([v, t, g]) => `<button type="button" data-v="${v}">${ic(g)}${esc(t)}</button>`).join('');
  const pill = el.firstElementChild, place = () => { const b = el.querySelector('[aria-pressed=true]'); if (b) pill.style.cssText = `width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`; };
  const set = v => { el.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); place(); };
  el.onclick = e => { const b = e.target.closest('button'); if (b && b.getAttribute('aria-pressed') !== 'true') { set(b.dataset.v); fn(b.dataset.v); } };
  set(val); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('rdy'))); new ResizeObserver(place).observe(el);
};
function list() {
  cur = null; document.body.classList.remove('editing');
  app.innerHTML = `<div class="wrap"><div class="abar"><div id="tabs" role="group" aria-label="要管理的內容"></div><button class="btn" id="new" type="button"></button></div><div class="rows" id="rows"></div></div>`;
  seg($('tabs'), [['news', '公告', 'campaign'], ['events', '活動', 'event'], ['trash', '回收區', 'delete']], tab, v => { tab = v; rows(); });
  $('new').onclick = () => edit(tab);
  $('rows').onclick = act;
  rows(); scrollTo(0, 0);
}
function rows() {
  $('new').hidden = tab === 'trash';
  if (tab === 'trash') {
    $('rows').innerHTML = D.trash.map((t, i) => `<div class="row"><div class="main"><span class="m">${NAME[t.kind]}　${dot(ymd(new Date(t.at)))} 刪除</span><b>${esc(t.item.title)}</b></div><div class="do"><button class="ib" type="button" data-a="restore" data-i="${i}" aria-label="救回${esc(t.item.title)}">${ic('restore_from_trash')}<span>救回</span></button></div></div>`).join('') || '<p class="empty">回收區是空的。刪掉的公告和活動會先放在這裡，最多留 50 則。</p>';
    return;
  }
  $('new').innerHTML = `${ic('add')}新增${NAME[tab]}`;
  const ev = tab === 'events', L = [...D[tab]].sort(ev ? (a, b) => b.start.localeCompare(a.start) : (a, b) => (!!b.pin - !!a.pin) || b.date.localeCompare(a.date));
  const row = (o, d, live) => `<div class="row${ev ? ' pic' : ''}">${ev ? `<img src="${esc(src(o.poster, d?.imgs))}" alt="">` : ''}<button class="main" type="button" data-a="edit" data-id="${esc(o.id)}"><span class="m">${ev ? `<span>${o.start ? when(o) : '還沒填日期'}</span>${o.start ? chip(o) : ''}` : `<span>${dot(o.date)}</span>${o.cat ? catc(o.cat) : ''}${o.pin ? `<span class="cat">${ic('keep')}置頂</span>` : ''}`}${d ? `<span class="dr">${ic('edit_note')}${live ? '有未發布的修改' : '草稿'}</span>` : ''}</span><b>${esc(o.title || `還沒有${ev ? '名稱' : '標題'}`)}</b></button><div class="do"><button class="ib" type="button" data-a="edit" data-id="${esc(o.id)}" aria-label="編輯${esc(o.title)}">${ic('edit')}<span>編輯</span></button><button class="ib" type="button" data-a="del" data-id="${esc(o.id)}" aria-label="刪除${esc(o.title)}">${ic('delete')}<span>刪除</span></button></div></div>`;
  $('rows').innerHTML = drafts.filter(d => d.kind === tab && !D[tab].some(x => x.id === d.item.id)).map(d => row(d.item, d, false)).join('') + L.map(o => row(o, draftOf(tab, o.id), true)).join('') || `<p class="empty">還沒有${NAME[tab]}。</p>`;
}
async function act(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const { a, id, i } = b.dataset;
  if (a === 'edit') return edit(tab, id);
  if (busy) return toast('上一個動作還在處理，請等一下。', 3000);
  if (a === 'restore') {
    const t = D.trash[i];
    return run('救回中', () => api({ op: 'restore', kind: t.kind, id: t.item.id, at: t.at }), '已救回');
  }
  const live = D[tab].find(x => x.id === id), d = draftOf(tab, id);
  if (!live) { if (await ask('刪除這份草稿？', '草稿只存在這台裝置，刪掉就救不回來。', '刪除草稿')) { await drop(d.key); rows(); } return; }
  if (!await ask(`刪除「${live.title}」？`, '網站上會看不到這一則。之後可以到回收區救回來。', '刪除')) return;
  if (await run('刪除中', () => api({ op: 'remove', kind: tab, id, was: live }), '已從網站拿掉') && d) { await drop(d.key); if (!cur) rows(); }
}
let busy = false;
/* 送出 → 更新清單 → 等正式網站換成新版 */
async function run(doing, fn, done, link = '') {
  busy = true; toast(`<i class="spin"></i>${doing}`);
  try { const r = await fn(); D = { news: r.news, events: r.events, trash: r.trash }; if (!cur && $('rows')) rows(); watch(r.check, done, link); return true; }
  catch (e) { if (!trouble(e)) toast(ic('warning') + esc(e.message), 9000); else $('toast').hidden = true; return false; }
  finally { busy = false; }
}
let turn = 0;
async function watch(check, done, link) {
  const n = ++turn, t0 = Date.now();
  toast('<i class="spin"></i>已經存好，網站更新中，大約一分鐘。可以先做別的。');
  while (Date.now() - t0 < 24e4) {
    await new Promise(r => setTimeout(r, 8000)); if (n !== turn) return;
    try { const r = await fetch(`${check.path}?t=${Date.now()}`, { cache: 'no-store' }); if (r.ok && await r.text() === check.text) { if (n === turn) toast(`${ic('check')}${done}${link ? `<a href="${esc(link)}" target="_blank" rel="noopener">去看看</a>` : ''}`, 12000); return; } } catch {}
  }
  if (n === turn) toast('內容已經存好，但網站更新比平常久。過幾分鐘再看看官網。', 12000);
}

/* ── 編輯 ── */
const rid = () => `${today().replaceAll('-', '')}-${Math.random().toString(36).slice(2, 6).padEnd(4, '0')}`;
const blank = { news: () => ({ id: rid(), date: today(), cat: '系務', title: '', body: [], links: [] }), events: () => ({ id: rid(), title: '', start: '', place: '', host: '系學會主辦', text: '', photos: [] }) };
const field = (k, t, v, o = {}) => `<label class="f"><span>${t}${o.s ? `<small>${o.s}</small>` : ''}</span>${o.area ? `<textarea data-f="${k}" placeholder="${esc(o.p || '')}" maxlength="${o.max || 9000}">${esc(v)}</textarea>` : `<input data-f="${k}" type="${o.type || 'text'}" value="${esc(v)}" placeholder="${esc(o.p || '')}" ${o.max ? `maxlength="${o.max}"` : ''} ${o.type === 'url' ? 'inputmode="url" autocapitalize="off" spellcheck="false"' : ''}>`}</label>`;
const linkRow = ([t, u] = ['', '']) => `<div class="lk"><input data-l="0" value="${esc(t)}" placeholder="按鈕上的字" maxlength="40" aria-label="按鈕文字"><input data-l="1" value="${esc(u)}" placeholder="貼上網址，或選站內頁面" list="pages" autocapitalize="off" spellcheck="false" aria-label="按鈕網址"><button class="x" type="button" data-x aria-label="拿掉這個按鈕">${ic('close')}</button></div>`;
function edit(kind, id) {
  const live = D[kind].find(x => x.id === id), d = draftOf(kind, id);
  cur = { kind, was: d ? d.was : live ? structuredClone(live) : null, item: structuredClone(d?.item || live || blank[kind]()), imgs: { ...(d?.imgs || {}) }, key: d?.key, dirty: false };
  cur.key ||= `${kind}:${cur.item.id}`;
  const o = cur.item, news = kind === 'news', moved = d && live && JSON.stringify(live) !== JSON.stringify(d.was);
  document.body.classList.add('editing');
  const cats = [...new Set([...Object.keys(CAT), ...D.news.map(x => x.cat), ...(o.cat ? [o.cat] : [])])];
  app.innerHTML = `<div class="wrap" id="ed"><div class="ed-h"><button class="ib" type="button" id="back">${ic('arrow_forward').replace('class="ic', 'style="transform:scaleX(-1)" class="ic')}回清單</button><h1>${cur.was ? '編輯' : '新增'}${NAME[kind]}</h1>${d ? `<button class="ib" type="button" id="undo">${ic('delete')}${cur.was ? '放棄修改' : '丟掉草稿'}</button>` : ''}</div>
  ${moved ? '<p class="err" style="margin-top:14px">這一則在你存草稿之後，又在別的地方改過。要看最新內容，請按「放棄修改」。</p>' : ''}
  <div class="ed"><form class="form" id="form" novalidate>${news ? `
    ${field('title', '標題', o.title, { max: 80, p: '例如：期末系費補繳開放到 1 月 10 日' })}
    <fieldset class="f"><legend>分類</legend><div class="chips" id="cats">${cats.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === o.cat}">${ic(CAT[c])}${esc(c)}</button>`).join('')}</div></fieldset>
    ${field('body', '內文', (o.body || []).join('\n\n'), { area: 1, s: '換行就是新的一段', p: '寫清楚時間、地點、要做什麼。' })}
    <fieldset class="f"><legend>按鈕<small>可以不放</small></legend><div id="links">${(o.links || []).map(linkRow).join('')}</div><button class="ib" type="button" id="addl" style="justify-self:start;background:rgba(63,53,32,.08)">${ic('add')}加一個按鈕</button><datalist id="pages">${PAGES.map(([u, t]) => `<option value="${u}">${t}</option>`).join('')}</datalist></fieldset>
    ${field('date', '發布日期', o.date, { type: 'date', s: '只用來顯示和排序，發布後馬上看得到' })}
    <label class="apin"><input type="checkbox" id="pin" ${o.pin ? 'checked' : ''}><span><b>置頂</b>　排在所有公告最前面</span></label>` : `
    ${field('title', '活動名稱', o.title, { max: 60, p: '例如：冬日交換所' })}
    <fieldset class="f"><legend>海報<small>直式最好看，不放會用預設圖</small></legend><div class="up" id="poster"></div></fieldset>
    <div class="two2">${field('start', '開始日期', o.start, { type: 'date' })}${field('end', '結束日期', o.end, { type: 'date', s: '單日不填' })}</div>
    <div class="two2">${field('time', '時間', o.time, { max: 40, p: '13:00–16:00' })}${field('place', '地點', o.place, { max: 60, p: 'M 棟地下室' })}</div>
    ${field('map', '地圖連結', o.map, { type: 'url', s: '校外地點才需要，校內會自動帶到學校', p: 'https://maps.app.goo.gl/…' })}
    <div class="two2">${field('fee', '費用', o.fee, { max: 60, p: '免費，或社員 50 元' })}${field('quota', '名額', o.quota, { type: 'number', s: '不限就不填', p: '80' })}</div>
    ${field('host', '主辦', o.host, { max: 40 })}
    ${field('text', '活動介紹', o.text, { area: 1, max: 1500, p: '這是什麼活動、適合誰、要帶什麼。' })}
    ${field('flow', '流程', (o.flow || []).map(l => l.filter(Boolean).join(' ')).join('\n'), { area: 1, s: '一行一項，時間寫在最前面', p: '13:00 報到\n13:30 開場' })}
    ${field('contact', '聯絡人', o.contact, { max: 80, s: '會公開，不填就是系學會的 Instagram', p: '活動部 @stust_csie_sa' })}
    ${field('form', '報名表單網址', o.form, { type: 'url', s: '填了才會出現報名按鈕', p: 'https://forms.gle/…' })}
    ${field('formClose', '報名截止日', o.formClose, { type: 'date', s: '不填就開放到活動當天' })}
    <fieldset class="f"><legend>活動照片<small>辦完再補，最多 12 張</small></legend><div class="up wide" id="photos"></div></fieldset>`}
  </form><aside class="pv" aria-label="預覽"><p class="pv-t">發布後會長這樣</p><div id="pv"></div></aside></div></div>
  <div class="apub"><div class="wrap"><span class="sv" id="sv">${d ? '草稿存在這台裝置' : '打字會自動存成草稿'}</span><button class="btn soft see" type="button" id="see">預覽</button><button class="btn" type="button" id="go">${ic('publish')}發布</button></div></div>`;
  const form = $('form');
  form.onsubmit = e => e.preventDefault();
  form.oninput = form.onchange = e => { if (e.target.type !== 'file') { take(); touch(); } };
  form.onclick = e => {
    const c = e.target.closest('[data-c]'), x = e.target.closest('[data-x]');
    if (c) { o.cat = c.dataset.c; $('cats').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === c)); touch(); }
    if (x) { x.closest('.lk').remove(); take(); touch(); }
  };
  if (news) $('addl').onclick = () => { $('links').insertAdjacentHTML('beforeend', linkRow()); $('links').lastElementChild.firstElementChild.focus(); };
  else pics();
  $('back').onclick = async () => { if (busy) return; await flush(); tab = kind; list(); };
  if (d) $('undo').onclick = async () => { if (!await ask(cur.was ? '放棄這些修改？' : '丟掉這份草稿？', cur.was ? '會回到網站上現在的版本。' : '草稿只存在這台裝置，丟掉就救不回來。', cur.was ? '放棄修改' : '丟掉草稿')) return; clearTimeout(st); await drop(cur.key); if (live) edit(kind, id); else { cur = null; list(); } };
  $('see').onclick = () => { const on = $('ed').classList.toggle('show'); $('see').textContent = on ? '回去改' : '預覽'; scrollTo(0, 0); };
  $('go').onclick = publish;
  $('pv').onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); if (/^https?:/.test(a.getAttribute('href'))) window.open(a.href, '_blank', 'noopener'); } };
  preview(); scrollTo(0, 0);
}
/* 表單 → 內容 */
function take() {
  const o = cur.item;
  $('form').querySelectorAll('[data-f]').forEach(x => { const k = x.dataset.f, v = x.value.trim(); if (k === 'body') o.body = v.split(/\n+/).map(s => s.trim()).filter(Boolean); else if (k === 'flow') { o.flow = v.split('\n').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(\d{1,2}[:：]\d{2}(?:\s*[-–~～]\s*\d{1,2}[:：]\d{2})?)\s*(.+)$/); return m ? [m[1], m[2]] : ['', s]; }); if (!o.flow.length) delete o.flow; } else if (v) o[k] = k === 'quota' ? +v : v; else if (['title', 'start', 'place', 'text', 'host', 'date'].includes(k)) o[k] = ''; else delete o[k]; });
  if (cur.kind === 'news') {
    o.links = [...$('links').children].map(r => [...r.querySelectorAll('[data-l]')].map(x => x.value.trim())).filter(l => l[0] || l[1]);
    if ($('pin').checked) o.pin = true; else delete o.pin;
  }
}
let st;
function touch() { cur.dirty = true; preview(); $('sv').textContent = '儲存中'; clearTimeout(st); st = setTimeout(flush, 600); }
/* 存草稿 */
async function flush() {
  clearTimeout(st);
  if (!cur?.dirty) return;
  const c = cur; c.dirty = false;
  const used = new Set([c.item.poster, c.item.share, ...(c.item.photos || [])]);
  const d = { key: c.key, kind: c.kind, was: c.was, item: structuredClone(c.item), imgs: Object.fromEntries(Object.entries(c.imgs).filter(([k]) => used.has(k)).map(([k, v]) => [k, { blob: v.blob }])), at: Date.now() };
  drafts = [d, ...drafts.filter(x => x.key !== d.key)];
  try { await store('readwrite', s => s.put(d)); if (cur === c && $('sv')) $('sv').textContent = '草稿已存在這台裝置'; } catch { if (cur === c && $('sv')) $('sv').textContent = '這台裝置存不了草稿，請直接發布'; }
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

/* 預覽：跟官網用同一套樣式 */
const isExt = u => /^https?:/.test(u);
const btn = (t, u, soft) => `<a class="btn ${soft ? 'soft' : ''}" href="${esc(isExt(u) ? u : '#')}">${esc(t || '按鈕')}</a>`;
function preview() {
  const o = cur.item;
  $('pv').innerHTML = cur.kind === 'news'
    ? `<article class="art"><p class="m"><time>${dot(o.date)}</time>　${o.cat ? catc(o.cat) : ''}</p><h1>${esc(o.title || '標題')}</h1>${(o.body || []).map(p => `<p>${esc(p)}</p>`).join('')}<div class="acts">${(o.links || []).map(([t, u], i) => btn(t, fix(u), i)).join('')}</div></article>`
    : `<article class="evd"><div class="po"><img src="${esc(src(o.poster, cur.imgs))}" alt=""></div><div>${o.start ? chip(o) : ''}<h1>${esc(o.title || '活動名稱')}</h1><dl class="fac"><dt>${ic('calendar_month')}日期</dt><dd>${o.start ? when(o) : ''}</dd>${o.time ? `<dt>${ic('schedule')}時間</dt><dd>${esc(o.time)}</dd>` : ''}<dt>${ic('location_on')}地點</dt><dd>${esc(o.place)}</dd>${o.fee ? `<dt>${ic('payments')}費用</dt><dd>${esc(o.fee)}</dd>` : ''}${o.quota ? `<dt>${ic('group')}名額</dt><dd>限 ${+o.quota} 人</dd>` : ''}<dt>${ic('groups')}主辦</dt><dd>${esc(o.host)}</dd><dt>${ic('forum')}聯絡</dt><dd>${esc(o.contact || '@stust_csie_sa')}</dd></dl><p class="lead">${esc(o.text)}</p>${o.flow ? `<h2 class="fl-h">流程</h2><ol class="fl${o.flow.some(l => l[0]) ? ' t' : ''}">${o.flow.map(([t, v]) => `<li>${t ? `<time>${esc(t)}</time>` : ''}<span>${esc(v)}</span></li>`).join('')}</ol>` : ''}${o.start && state(o)[1] === '報名中' ? `<div class="acts">${btn('填報名表', fix(o.form))}</div>` : ''}</div></article>${o.photos?.length ? `<div class="pics">${o.photos.map(p => `<img src="${esc(src(p, cur.imgs))}" alt="">`).join('')}</div>` : ''}`;
}

/* 圖片：縮小、轉檔，順便去掉拍攝地點等資訊 */
async function shrink(file) {
  let b;
  try { b = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Oops(`讀不到「${file.name}」，請換成 JPG 或 PNG。`); }
  const k = Math.min(1, 1600 / Math.max(b.width, b.height)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(b.width * k)); c.height = Math.max(1, Math.round(b.height * k));
  const x = c.getContext('2d'), to = (t, q) => new Promise(ok => c.toBlob(ok, t, q));
  x.fillStyle = '#FFFAF7'; x.fillRect(0, 0, c.width, c.height); x.drawImage(b, 0, 0, c.width, c.height); b.close();
  let r = await to('image/webp', .84);
  if (r?.type !== 'image/webp') r = await to('image/jpeg', .85);
  if (!r) throw new Oops(`「${file.name}」處理失敗，請換一張。`);
  return r;
}
/* 分享用的橫式圖：完整海報放中間，兩側接海報邊緣的顏色 */
async function wide(blob) {
  const b = await createImageBitmap(blob), c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1200, H = c.height = 630;
  const f = Math.min(W / b.width, H / b.height), w = b.width * f, h = b.height * f, l = (W - w) / 2, e = Math.max(1, Math.round(b.width * .02));
  const s = document.createElement('canvas'), y = s.getContext('2d', { willReadFrequently: true }); s.width = e; s.height = b.height;
  for (const [sx, dx] of [[0, 0], [b.width - e, W / 2]]) {
    y.drawImage(b, sx, 0, e, b.height, 0, 0, e, b.height);
    const g = x.createLinearGradient(0, 0, 0, H), n = 4;
    for (let i = 0; i < n; i++) { const t = Math.floor(b.height * i / n), d = y.getImageData(0, t, e, Math.max(1, Math.floor(b.height / n))).data, m = [0, 0, 0]; for (let j = 0; j < d.length; j += 4) for (let k = 0; k < 3; k++) m[k] += d[j + k]; g.addColorStop((i + .5) / n, `rgb(${m.map(v => Math.round(v * 4 / d.length))})`); }
    x.fillStyle = g; x.fillRect(dx, 0, W / 2, H);
  }
  x.imageSmoothingQuality = 'high'; x.drawImage(b, l, (H - h) / 2, w, h); b.close();
  return new Promise((ok, no) => c.toBlob(r => r ? ok(r) : no(new Oops('海報處理失敗，請換一張。')), 'image/jpeg', .86));
}
function pics() {
  const o = cur.item, c = cur;
  const fig = (p, i, w) => `<figure><img src="${esc(src(p, cur.imgs))}" alt=""><button type="button" data-rm="${w}" data-i="${i}" aria-label="拿掉這張圖">${ic('close')}</button></figure>`;
  const add = (w, t, multi) => `<label class="addp" data-w="${w}">${ic('add_photo_alternate')}<span>${t}</span><input class="sr" type="file" accept="image/*" ${multi ? 'multiple' : ''}></label>`;
  const has = o.poster && o.poster !== 'img/poster-none.webp';
  $('poster').innerHTML = (has ? fig(o.poster, 0, 'poster') : '') + add('poster', has ? '換一張' : '選海報');
  $('photos').innerHTML = (o.photos || []).map((p, i) => fig(p, i, 'photos')).join('') + ((o.photos || []).length < 12 ? add('photos', '加照片', true) : '');
  const got = async (w, files) => {
    files = [...files].filter(f => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name)); if (!files.length) return;
    toast('<i class="spin"></i>處理圖片中');
    let err;
    for (const f of w === 'poster' ? files.slice(0, 1) : files) {
      if (w === 'photos' && (o.photos ||= []).length >= 12) { err = '照片最多 12 張，多的沒有加進去。'; break; }
      try { const blob = await shrink(f), k = `new:${crypto.randomUUID()}`; c.imgs[k] = { blob }; if (w === 'poster') { const s = `new:${crypto.randomUUID()}`; c.imgs[s] = { blob: await wide(blob) }; o.poster = k; o.share = s; } else o.photos.push(k); } catch (e) { err = e.message; }
    }
    if (err) toast(ic('warning') + esc(err), 7000); else $('toast').hidden = true;
    if (cur === c) { pics(); touch(); }
  };
  for (const box of [$('poster'), $('photos')]) {
    box.onchange = e => { e.stopPropagation(); got(e.target.closest('[data-w]').dataset.w, e.target.files); };
    box.onclick = e => { const b = e.target.closest('[data-rm]'); if (!b) return; if (b.dataset.rm === 'poster') { delete o.poster; delete o.share; } else o.photos.splice(+b.dataset.i, 1); pics(); touch(); };
    box.ondragover = e => { e.preventDefault(); box.querySelector('.addp')?.classList.add('over'); };
    box.ondragleave = () => box.querySelector('.addp')?.classList.remove('over');
    box.ondrop = e => { e.preventDefault(); got(box.id, e.dataTransfer.files); };
  }
}

/* ── 發布 ── */
/* 少打 https:// 就補上 */
const fix = u => !u || isExt(u) || /^[a-z0-9-]+\.html(#[\w-]*)?$/i.test(u) ? u || '' : /^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(u) ? 'https://' + u : u;
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
function lack(o, kind) {
  const need = kind === 'news' ? [['title', '標題'], ['date', '發布日期']] : [['title', '活動名稱'], ['start', '開始日期'], ['place', '地點'], ['host', '主辦'], ['text', '活動介紹']];
  for (const [k, t] of need) if (!o[k]) return [`還沒填${t}`, k];
  if (kind === 'news') { if (!o.body.length) return ['還沒寫內文', 'body']; const i = o.links.findIndex(l => !l[0] || !l[1]); if (i >= 0) return [`第 ${i + 1} 個按鈕的文字和網址都要填`]; }
  else if (o.quota !== undefined && !(Number.isInteger(o.quota) && o.quota > 0)) return ['名額要填 1 以上的整數', 'quota'];
  else if (o.end && o.end < o.start) return ['結束日期比開始日期早', 'end'];
}
async function publish() {
  if (busy) return;
  const c = cur, o = c.item, { kind } = c;
  take(); if (kind === 'news') o.links = o.links.map(([t, u]) => [t, fix(u)]); else if (o.form) o.form = fix(o.form);
  const l = lack(o, kind);
  if (l) { $('ed').classList.remove('show'); $('see').textContent = '預覽'; toast(ic('warning') + esc(l[0]), 5000); if (l[1]) $('form').querySelector(`[data-f=${l[1]}]`).focus(); return; }
  c.dirty = true; await flush();
  busy = true; $('go').disabled = true; $('form').inert = true;
  let ok = false;
  try {
    const item = structuredClone(o), all = [...new Set([item.poster, item.share, ...(item.photos || [])])].filter(p => p?.startsWith('new:')), map = {};
    for (const [i, p] of all.entries()) { toast(`<i class="spin"></i>上傳圖片 ${i + 1}／${all.length}`); map[p] = c.imgs[p].ref ||= (await api({ op: 'image', data: await b64(c.imgs[p].blob) })).ref; }
    if (item.poster) item.poster = map[item.poster] || item.poster;
    if (item.share) item.share = map[item.share] || item.share;
    if (item.photos) item.photos = item.photos.map(p => map[p] || p);
    ok = await run('發布中', async () => {
      const r = await api({ op: 'save', kind, item, was: c.was }), done = r[kind].find(x => x.id === item.id);
      for (const p of all) { const h = map[p].slice(5, 15), url = src(p, c.imgs); for (const q of [done?.poster, ...(done?.photos || [])]) if (q?.includes(h)) fresh.set(q, url); }
      return r;
    }, '已經上線', `${kind}.html#${o.id}`);
  } catch (e) { if (!trouble(e)) toast(ic('warning') + esc(e.message), 9000); else $('toast').hidden = true; }
  busy = false;
  if (ok) { await drop(c.key); tab = kind; list(); }
  else if (cur === c && $('go')) { $('go').disabled = false; $('form').inert = false; }
}
start();
})();
