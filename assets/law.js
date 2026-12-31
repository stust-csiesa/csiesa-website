{
const $ = id => document.getElementById(id), { esc } = App;
const K = ['一','二','三','四','五','六','七','八','九','十'];
const cn = i => i < 10 ? K[i] : '十' + K[i - 10];
const TOPICS = [['社費', '社費|會費', 'payments'], ['退費', '退費|退還', 'currency_exchange'], ['減免', '減免|免繳', 'volunteer_activism'], ['選舉', '選舉|選拔|投票|改選', 'how_to_vote'], ['罷免', '罷免', 'person_remove'], ['社員大會', '社員大會', 'groups'], ['經費', '經費', 'account_balance_wallet'], ['除名', '除名', 'group_remove']];
let doc = LAWS[0], rx = null, fs = 1, spy;
try { fs = +localStorage.getItem('csiesa-fs') || 1; } catch {}

/* 條文裡提到的「第幾條」做成連結；講章程的連到章程 */
const numOf = {};
LAWS.forEach(d => d.chapters.forEach(c => c.articles.forEach(a => { numOf[d.id + a.no] = a.n; })));
function fmt(text, d) {
  let h = esc(text);
  if (rx) return h.replace(rx, m => `<mark>${m}</mark>`);
  return h.replace(/((?:組織)?章程)?(刑法(?:第 \d+ 條)?)?第([一二三四五六七八九十]+)條/g, (m, ch, cr, no) => {
    if (cr) return m;
    const id = ch ? 'charter' : d.id, n = numOf[id + no];
    return n ? `<a class="tl" href="#${id}-${n}">${m}</a>` : m;
  });
}

/* 譯文：i18n/law/<語言>.js；raw 是切換成看中文原文 */
const TR = I18n.lang !== 'zh' && window.LAW_TR, DOC = { charter: 'c', org: 'o', fin: 'f' }, ID = { c: 'charter', o: 'org', f: 'fin' };
const NO = { en: 'Article #', ja: '第#条', ko: '제#조', vi: 'Điều #', th: 'ข้อ #', id: 'Pasal #', es: 'Artículo #' }[I18n.lang];
let raw = !TR;
function trOf(a, d) {
  const s = TR && TR[DOC[d.id] + a.n];
  if (!s) return null;
  const [main, tail = ''] = s.split('¦¦'), [lead, ...items] = main.split('¦');
  return { lead, items, tail, no: NO.replace('#', a.n) };
}
const REF = /\{([cof])(\d+):([^}]+)\}/g;
const fmtTr = s => rx ? esc(s.replace(REF, '$3')).replace(rx, m => `<mark>${m}</mark>`) : esc(s).replace(REF, (_, k, n, t) => `<a class="tl" href="#${ID[k]}-${n}">${t}</a>`);
const plain = (a, no) => [no, a.lead, ...a.items, a.tail].join('\n');
const art = (a, d) => {
  const t = raw ? null : trOf(a, d), x = t || a, f = t ? fmtTr : s => fmt(s, d), id = `${d.id}-${a.n}`;
  return `<div class="la" id="${id}" data-k="${id}${t ? 't' : ''}"${TR && !t ? ' lang="zh-Hant-TW"' : ''}><a class="no" href="#${id}" title="${esc(I18n.t('這一條的連結'))}">${t ? t.no : `第${a.no}條`}</a><div>${x.lead ? `<p>${f(x.lead)}</p>` : ''}${x.items.length ? `<ol>${x.items.map((s, i) => `<li data-k="${t ? i + 1 + '.' : cn(i) + '、'}"><span>${f(s)}</span></li>`).join('')}</ol>` : ''}${x.tail ? `<p>${f(x.tail)}</p>` : ''}</div>${App.cpb('複製這一條')}</div>`;
};
const head = s => esc(raw ? s : I18n.t(s)), cls = () => raw ? 'ltx' : 'ltx tr';
const flip = () => TR ? `<button class="btn soft" type="button" id="raw">${IC('language')}${raw ? '看譯文' : '看中文原文'}</button>` : '';
const memo = () => TR && !raw ? '<p class="trn">譯文由系學會整理，以中文原文為準。</p>' : '';

/* 換一份或搜尋時，條文區捲回開頭再換內容 */
const SEL = ':scope > *, .ltx > section > h3, .la';
function turn(fn) {
  App.swap($('sheet'), () => { fn(); const y = $('sheet').getBoundingClientRect().top; if (y < 0) scrollBy({ top: y - 92, behavior: 'instant' }); }, SEL);
}
function side() {
  pickDoc(rx ? '' : doc.id, true);
  App.swap($('toc'), () => $('toc').innerHTML = rx ? '' : doc.chapters.filter(c => c.title).map((c, i) => `<a href="#${doc.id}-${c.articles[0].n}" data-c="${i}" data-k="${doc.id}${i}">${esc(c.title)}</a>`).join(''));
}
function read() {
  spy?.disconnect();
  side();
  turn(() => $('sheet').innerHTML = `<h2>${esc(doc.title)}</h2><p class="lead">${esc(doc.intro)}</p>
    <div class="bar">${App.btn('原始 PDF', doc.pdf, 'soft')}<button class="sz" type="button" data-z="-1" aria-label="字縮小" title="字縮小">${IC('text_decrease')}</button><button class="sz" type="button" data-z="1" aria-label="字放大" title="字放大">${IC('text_increase')}</button>${flip()}</div>
    <details class="hist"><summary>${IC('history')}最近修訂 ${esc(doc.hist.at(-1)[0])}，看完整沿革</summary><ul>${doc.hist.map(([a, b]) => `<li><span>${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul></details>
    ${memo()}<div class="${cls()}">${doc.chapters.map((c, i) => `<section data-c="${i}">${c.title ? `<h3>${head(c.title)}</h3>` : ''}${c.articles.map(a => art(a, doc)).join('')}</section>`).join('')}</div>`);
  size(0);
  /* 左側目錄跟著讀到的章節走 */
  spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) $('toc').querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.c === e.target.dataset.c));
  }), { rootMargin: '-20% 0px -75% 0px' });
  $('sheet').querySelectorAll('section').forEach(s => spy.observe(s));
}
function search(label) {
  spy?.disconnect();
  side();
  let n = 0;
  const out = LAWS.map(d => {
    const hits = d.chapters.flatMap(c => c.articles).filter(a => { const t = trOf(a, d); rx.lastIndex = 0; return rx.test(esc(plain(a, `第${a.no}條`) + (t ? '\n' + plain(t, t.no).replace(REF, '$3') : ''))); });
    n += hits.length;
    return hits.length ? `<section><h3>${head(d.title)}</h3>${hits.map(a => art(a, d)).join('')}</section>` : '';
  }).join('');
  turn(() => $('sheet').innerHTML = `<h2>${n ? `找到 ${n} 條` : '沒有找到'}</h2><p class="lead" role="status">${n ? `提到「${esc(label)}」的條文。點條號可以回到原文。` : `三份法規裡都沒有「${esc(label)}」，換個說法試試。`}</p><div class="bar"><button class="btn soft" type="button" id="clr">清除搜尋</button>${n ? flip() : ''}</div>${n ? memo() : ''}<div class="${cls()}">${out}</div>`);
  size(0);
}
function find(label, pattern) {
  $('chips').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === label));
  if (!label) { rx = null; read(); return; }
  rx = new RegExp(pattern || esc(label).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  search(label);
}
function size(d) {
  fs = Math.min(1.4, Math.max(.9, +(fs + d * .1).toFixed(1)));
  $('sheet').style.setProperty('--fs', fs);
  if (d) try { localStorage.setItem('csiesa-fs', fs); } catch {}
}
function go(first) {
  const [id, n] = location.hash.slice(1).split('-');
  const d = LAWS.find(x => x.id === id);
  if (!d) { if (first) read(); return; }
  if (rx || d !== doc || first) { doc = d; $('q').value = ''; find(''); }
  const t = n ? $(`${id}-${n}`) : first ? null : $('sheet');
  if (!t) return;
  t.scrollIntoView({ behavior: first || App.still ? 'instant' : 'smooth', block: 'start' });
  if (n) { t.classList.remove('hit'); t.offsetWidth; t.classList.add('hit'); }
}
const pickDoc = App.seg($('docs'), LAWS.map(d => [d.id, d.title, { charter: 'account_balance', org: 'account_tree', fin: 'savings' }[d.id]]), doc.id, v => {
  doc = LAWS.find(d => d.id === v); $('q').value = '';
  find(''); history.replaceState(null, '', '#' + doc.id);
});
$('chips').innerHTML = TOPICS.map(([t, , g]) => `<button type="button" data-k="${t}" aria-pressed="false">${IC(g)}${t}</button>`).join('');
$('chips').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const on = b.getAttribute('aria-pressed') === 'true', t = TOPICS.find(x => x[0] === b.dataset.k);
  $('q').value = on ? '' : I18n.t(t[0]);
  on ? find('') : find(t[0], t[1]);
};
$('q').addEventListener('input', e => find(e.target.value.trim()));
$('sheet').onclick = e => {
  const z = e.target.closest('.sz'); if (z) size(+z.dataset.z);
  if (e.target.closest('#raw')) { raw = !raw; rx ? search($('q').value.trim()) : read(); }
  if (e.target.closest('#clr')) { $('q').value = ''; find(''); }
  /* 點到目前網址相同的條號時 hashchange 不會觸發，自己跑一次 */
  const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) { e.preventDefault(); go(); }
};
addEventListener('hashchange', () => go());
go(true);
}
