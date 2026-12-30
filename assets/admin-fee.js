/* 會費對帳的畫面。權限和規則都在 api/fee-admin.mjs 檢查。 */
(() => {
const $ = id => document.getElementById(id), app = $('app'), ic = n => IC(n);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dot = d => (d || '').replaceAll('-', '.');
const WHO = { uni: '大學部', five: '五專部' }, PLAN = { term: '一學期', year: '一年', life: '永久' }, PPL = ['個人', '雙人', '團購'];
const ST = { new: '待收款', paid: '已收款', refunded: '已退費', void: '已取消' };
$('brand').innerHTML = Logo.build('lockup');
let D, tab = 'new', q = '', busy = false;

class Oops extends Error { constructor(m, code) { super(m); this.code = code; } }
async function api(body) {
  let r, j;
  try { r = await fetch('/api/fee-admin', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); } catch { throw new Oops('網路斷了，連上後再試一次。'); }
  try { j = await r.json(); } catch { throw new Oops('後台沒有回應，請稍後再試。'); }
  if (!r.ok || j.error) throw new Oops(j.error || '後台沒有回應，請稍後再試。', j.code);
  return j;
}
let tt;
const toast = (t, ms = 4000) => { const x = $('toast'); clearTimeout(tt); x.hidden = false; x.textContent = t; tt = setTimeout(() => { x.hidden = true; }, ms); };
const gate = (h, p, x = '') => { $('tools').innerHTML = ''; app.innerHTML = `<div class="wrap"><section class="agate"><h1>${h}</h1><p>${p}</p>${x}</section></div>`; };

/* 確認視窗：送出成功才關，失敗把原因留在視窗裡 */
function dialog(title, inner, yes, go) {
  const d = $('ask');
  d.innerHTML = `<form method="dialog" novalidate><h2>${esc(title)}</h2>${inner}<p class="err" id="de" role="alert"></p><div class="acts"><button class="btn soft" type="button" id="dn">${yes ? '取消' : '關閉'}</button>${yes ? `<button class="btn" type="submit">${esc(yes)}</button>` : ''}</div></form>`;
  $('dn').onclick = () => d.close();
  d.firstElementChild.onsubmit = async e => {
    e.preventDefault(); if (!yes || busy) return;
    const b = d.querySelector('[type=submit]'); busy = true; b.disabled = true; $('de').textContent = '';
    try { await go(e.target); d.close(); } catch (x) { if (x.code === 'login') { d.close(); start(); } else { $('de').textContent = x.message; if (x.code === 'moved') load(D.term).catch(() => {}); } }
    busy = false; b.disabled = false;
  };
  if (!d.open) d.showModal();
}
const put = r => { if (r.gone) D.orders = D.orders.filter(o => o.id !== r.gone); else D.orders = D.orders.map(o => o.id === r.order.id ? r.order : o); rows(); };

async function load(term) { D = await api({ op: 'list', term }); if (D.missing) return; if (app.querySelector('#rows')) { sum(); rows(); } }
async function start() {
  try { await load(); } catch (e) {
    if (e.code === 'login') return gate('會費對帳', '先用系學會的 Google 帳號登入後台，再回到這一頁。', '<a class="btn" href="/admin">去登入</a>');
    gate('打不開會費對帳', esc(e.message), '<button class="btn" type="button" id="again">再試一次</button>'); $('again').onclick = start; return;
  }
  if (D.missing) return gate('會費還沒開通', '還差這幾項設定，在 Vercel 弄好並重新部署後就能用。', `<p><b>${D.missing.map(esc).join('<br>')}</b></p>`);
  $('tools').innerHTML = `<a class="ib" href="/admin" aria-label="公告和活動">${ic('campaign')}<span>公告和活動</span></a><a class="ib" href="/fee.html" target="_blank" rel="noopener" aria-label="看會費頁">${ic('visibility')}<span>看會費頁</span></a>`;
  if (!D.settings.start) tab = 'set';
  frame();
}
function frame() {
  app.innerHTML = `<div class="wrap"><div class="abar"><div class="chips" id="tabs" role="group" aria-label="要看的內容">${[['new', '待收款', 'hourglass_top'], ['paid', '已收款', 'check'], ['all', '全部', 'apps'], ['set', '設定', 'settings']].map(([k, t, i]) => `<button type="button" data-t="${k}">${ic(i)}<span>${t}</span></button>`).join('')}</div></div><div id="body"></div></div>`;
  $('tabs').onclick = e => { const b = e.target.closest('button'); if (b) { tab = b.dataset.t; view(); } };
  view();
}
function view() {
  $('tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tab));
  if (tab === 'set') return set();
  $('body').innerHTML = `<ul class="fsum" id="sum"></ul><div class="ftools"><select id="term" aria-label="學期">${D.terms.map(t => `<option${t === D.term ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><input id="q" type="search" placeholder="找姓名、學號、登記碼" aria-label="找姓名、學號、登記碼" value="${esc(q)}"><button class="ib" type="button" id="re">${ic('history')}<span>重新讀取</span></button><button class="ib" type="button" id="csv">${ic('download')}<span>匯出 CSV</span></button></div><div class="rows" id="rows"></div>`;
  $('term').onchange = e => load(e.target.value).catch(x => toast(x.message));
  $('q').oninput = e => { q = e.target.value; rows(); };
  $('re').onclick = () => load(D.term).then(() => toast('已經是最新的。', 2000), x => x.code === 'login' ? start() : toast(x.message));
  $('csv').onclick = csv; $('rows').onclick = act;
  sum(); rows();
}
/* 財務管理辦法第二十五條要公告的數字：預計、實際、退還、餘絀 */
function sum() {
  const L = D.orders, add = f => L.reduce((a, o) => a + (f(o) || 0), 0), got = add(o => o.paid), back = add(o => o.refund);
  if ($('sum')) $('sum').innerHTML = [['預計收取', add(o => o.status === 'void' ? 0 : o.due)], ['實際收取', got], ['退還', back], ['淨收', got - back]].map(([t, n]) => `<li><small>${t}</small><b>${n.toLocaleString()}</b></li>`).join('');
}
const cutOf = o => o.off === null ? '個別核定' : o.off === 100 ? '免繳' : o.off ? `減 ${o.off}%` : '';
function rows() {
  if (!$('rows')) return;
  sum();
  const k = q.trim().toUpperCase().replace(/-/g, ''), dup = {};
  D.orders.forEach(o => { if (o.status !== 'void' && o.sid !== '-') [o.sid, ...o.mates].forEach(s => dup[s] = (dup[s] || 0) + 1); });
  const L = D.orders.filter(o => (tab === 'all' || (tab === 'paid' ? o.status === 'paid' : o.status === 'new')) && (!k || [o.name, o.sid, o.code, o.receipt, ...o.mates].some(x => String(x || '').toUpperCase().replace(/-/g, '').includes(k))));
  $('rows').innerHTML = L.map(o => {
    const twice = [o.sid, ...o.mates].some(s => dup[s] > 1) && o.status !== 'void', cut = cutOf(o);
    return `<div class="ord"><div><span class="m">${tab === 'all' ? `<span class="cat">${ST[o.status]}</span>` : ''}<span>${dot(o.paid_at || o.created_at)}</span><span>${o.code.length === 8 ? esc(o.code.slice(0, 4) + '-' + o.code.slice(4)) : ''}</span>${o.receipt ? `<span>證明 ${esc(o.receipt)}</span>` : ''}</span>
      <b>${esc(o.name)}　${esc(o.sid)}</b><span class="m"><span>${WHO[o.who]}　${PLAN[o.plan]}　${PPL[o.size]}</span>${cut ? `<span class="cat">${ic('volunteer_activism')}${cut}</span>` : ''}${o.mates.length ? `<span>同行 ${o.mates.map(esc).join('、')}</span>` : ''}${twice ? '<span class="warn">學號重複登記</span>' : ''}</span></div>
      <p class="amt2">${o.status === 'new' ? o.due ?? '待定' : o.paid ?? o.due ?? ''}${o.refund ? `<small>退 ${o.refund}</small>` : ''}</p>
      <div class="do">${o.status === 'new' ? `<button class="btn" type="button" data-a="pay" data-id="${o.id}">${o.off === 100 ? '核准' : '收款'}</button>` : ''}<button class="ib" type="button" data-a="more" data-id="${o.id}">更多</button></div>${o.note ? `<p class="nt">${esc(o.note)}</p>` : ''}</div>`;
  }).join('') || `<p class="empty">${q ? '找不到符合的登記。' : tab === 'new' ? '沒有等著收款的登記。' : '還沒有紀錄。'}</p>`;
}
const field = (t, x, small = '') => `<label class="f"><span>${t}${small ? `<small>${small}</small>` : ''}</span>${x}</label>`;
function act(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const o = D.orders.find(x => x.id === +b.dataset.id); if (!o) return;
  if (b.dataset.a === 'pay') {
    const cut = cutOf(o);
    return dialog(o.off === 100 ? `核准 ${o.name} 免繳？` : `收 ${o.name} 的會費`, (o.off === 100 ? '' : field('實收金額', `<input name="n" type="number" inputmode="numeric" min="0" value="${o.due ?? ''}">`, o.due === null ? '個別核定，填談好的金額；免繳填 0' : '')) + (cut ? `<label class="apin"><input type="checkbox" name="p"><span>我看過減免證明正本了</span></label>` : ''), o.off === 100 ? '核准' : '確認收款',
      async f => { put(await api({ op: 'pay', id: o.id, amount: o.off === 100 ? 0 : f.n.value, proof: !!f.p?.checked })); toast('完成，學生那邊看得到繳費證明了。'); });
  }
  const M = { new: [['void', 'event_busy', '取消這筆']], paid: [['refund', 'currency_exchange', '退費'], ['unpay', 'undo', '按錯了，改回待收款']], void: [['reopen', 'undo', '恢復登記']], refunded: [] }[o.status];
  dialog(`${o.name}　${o.sid}`, `<div class="menu">${[...M, ['note', 'edit_note', '備註'], ['forget', 'delete', '刪除個人資料']].map(([k, i, t]) => `<button class="ib" type="button" data-m="${k}">${ic(i)}${t}</button>`).join('')}</div>`);
  $('ask').querySelector('.menu').onclick = x => { const m = x.target.closest('[data-m]')?.dataset.m; if (m) MORE[m](o); };
}
const plain = (op, title, text, yes) => o => dialog(title, `<p>${text}</p>`, yes, async () => put(await api({ op, id: o.id })));
const MORE = {
  void: plain('void', '取消這筆登記？', '之後可以在「全部」裡恢復。', '取消登記'),
  reopen: plain('reopen', '恢復這筆登記？', '會回到待收款。', '恢復'),
  unpay: plain('unpay', '改回待收款？', '原本的繳費證明編號會作廢，並記在備註。', '改回'),
  forget: plain('forget', '刪除個人資料？', '沒付過錢的整筆刪掉；付過的只留金額和證明編號。刪掉就救不回來。', '刪除'),
  note: o => dialog('備註', field('只有財務部看得到', `<input name="n" maxlength="300" value="${esc(o.note)}">`, '不要寫減免的原因或病情'), '儲存', async f => put(await api({ op: 'note', id: o.id, note: f.n.value }))),
  refund: o => {
    const B = [['休學，未過半學期', 1], ['休學，過半未到三分之二', .5], ['離校，開學四週內', 1], ['離校，到期中考前', 2 / 3], ['離校，到學期結束', .5]];
    dialog(`退費給 ${o.name}`, field('原因', `<select name="r"><option value="">自己填金額</option>${B.map(([t], i) => `<option value="${i}">${t}</option>`).join('')}</select>`) + field('退多少', `<input name="n" type="number" inputmode="numeric" min="1" max="${o.paid}">`, `實收 ${o.paid} 元`) + (o.plan === 'term' ? '' : '<p>這筆不是一學期方案，比例是用整筆金額算的，請確認後再送出。</p>'), '確認退費', async f => put(await api({ op: 'refund', id: o.id, amount: f.n.value })));
    const f = $('ask').querySelector('form'); f.r.onchange = () => { if (f.r.value) f.n.value = Math.ceil(o.paid * B[f.r.value][1] - 1e-9); };
  }
};
function set() {
  const s = D.settings;
  $('body').innerHTML = `<form class="fset" id="sf" novalidate><div class="two2">${field('開學日', `<input type="date" name="start" value="${s.start}">`)}${field('最後一天', `<input type="date" name="until" value="${s.until}">`, '開學後四週內')}</div>${field('團購幾個人成團', `<input type="number" inputmode="numeric" name="group" min="3" max="60" value="${s.group ?? ''}">`, '沒填的話，團購不能線上登記')}${field('收款時間', `<input name="cash" maxlength="120" value="${esc(s.cash)}" placeholder="例如：週一到週四 12:00–13:00，C103">`, '會顯示給登記完的學生')}<p class="err" id="se" role="alert"></p><div class="acts"><button class="btn" type="submit">儲存</button></div></form>`;
  const f = $('sf');
  /* 填開學日就自動帶出四週後的最後一天 */
  f.start.onchange = () => { if (f.start.value) f.until.value = new Date(Date.parse(f.start.value) + 27 * 864e5).toISOString().slice(0, 10); };
  f.onsubmit = async e => {
    e.preventDefault(); if (busy) return; busy = true; $('se').textContent = '';
    try { await api({ op: 'settings', s: { start: f.start.value, until: f.until.value, group: f.group.value, cash: f.cash.value } }); await load(); toast('存好了，會費頁馬上照這份顯示。'); } catch (x) { if (x.code === 'login') start(); else $('se').textContent = x.message; }
    busy = false;
  };
}
/* 開頭是 = + - @ 的字，試算表會當成公式，前面補一個引號 */
const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replaceAll('"', '""')}"`; };
function csv() {
  const H = ['學期', '狀態', '證明編號', '姓名', '學號', '同行學號', '學制', '方案', '人數', '減免', '應繳', '實收', '收款日', '退費', '退費日', '備註', '登記日'];
  const L = D.orders.map(o => [o.term, ST[o.status], o.receipt, o.name, o.sid, o.mates.join(' '), WHO[o.who], PLAN[o.plan], PPL[o.size], cutOf(o), o.due, o.paid, o.paid_at, o.refund, o.refund_at, o.note, o.created_at]);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + [H, ...L].map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = `會費-${D.term}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
start();
})();
