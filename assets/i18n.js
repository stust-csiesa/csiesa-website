/* 語言選單與翻譯。網頁和 data/ 只寫中文，這裡把畫面上的中文換成 i18n/ 裡的對照；
   對照表沒有的句子會維持中文，並顯示「還沒有翻譯」的提示。 */
(() => {
const LANGS = [['zh', '繁體中文', 'Traditional Chinese', 'zh-Hant-TW'], ['en', 'English', 'English'], ['ja', '日本語', 'Japanese'], ['ko', '한국어', 'Korean'], ['vi', 'Tiếng Việt', 'Vietnamese'], ['th', 'ไทย', 'Thai'], ['id', 'Indonesia', 'Indonesian'], ['es', 'Español', 'Spanish']];
const KEY = 'csiesa-language', root = document.documentElement;
const ok = l => LANGS.some(x => x[0] === l);
const saved = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const asked = new URLSearchParams(location.search).get('lang');
/* 只有自己在語言選單選的才會記住；網址上的 ?lang= 只管那一頁 */
const temp = ok(asked) && asked !== (ok(saved()) ? saved() : 'zh');
const lang = ok(asked) ? asked : ok(saved()) ? saved() : 'zh';

/* 換語言：內容先淡出，重新載入後再淡入，捲動位置不變 */
const FADE = 'csiesa-fade';
function pick(l) {
  let kept = true;
  try { localStorage.setItem(KEY, l); sessionStorage.setItem(FADE, '1'); } catch { kept = false; }
  const u = new URL(location.href);
  if (kept) u.searchParams.delete('lang'); else u.searchParams.set('lang', l);
  root.classList.add('l-out');
  setTimeout(() => { if (kept) { history.replaceState(null, '', u); location.reload(); } else location.replace(u); }, 220);
}
try { if (sessionStorage.getItem(FADE)) { sessionStorage.removeItem(FADE); root.classList.add('l-in'); addEventListener('load', () => setTimeout(() => root.classList.remove('l-in'), 900)); } } catch {}
/* 按上一頁回到舊語言的快取頁時，換成現在的語言 */
addEventListener('pageshow', e => { root.classList.remove('l-out'); if (e.persisted && !temp && ok(saved()) && saved() !== lang) location.reload(); });

const I = window.I18n = { LANGS, lang, temp, pick, t: s => s, miss: new Set() };
if (lang === 'zh') return;

root.lang = lang;
document.write(`<script src="i18n/${lang}.js"><\/script>` + (lang === 'en' || lang === 'id' ? '' : `<link rel="stylesheet" href="assets/fonts/i18n/${lang}.css">`));

const zh = /[\u3400-\u9fff]/, SKIP = 'script,style,.ltx,.gone,.lgm,[data-t],.qh,.nm', ATTR = ['placeholder', 'aria-label', 'alt', 'title'];
const done = new Set(), cjk = lang === 'ja';
let dict, pats;
function init() {
  dict = window.I18N || {};
  pats = Object.keys(dict).filter(k => k.includes('{0}')).sort((a, b) => b.length - a.length)
    .map(k => [new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\d\}/g, '(.+?)') + '$'), dict[k]]);
}
/* 找不到就回傳 null */
function look(s) {
  if (Object.hasOwn(dict, s)) return dict[s];
  for (const [r, to] of pats) { const m = s.match(r); if (m) return to.replace(/\{(\d)\}/g, (_, i) => look(m[+i + 1]) ?? m[+i + 1]); }
  for (const [cut, glue] of [['｜', ' | '], ['　', '　'], ['，', cjk ? '、' : ', ']]) {
    if (!s.includes(cut)) continue;
    const p = s.split(cut).map(x => zh.test(x) ? look(x.trim()) : x);
    if (p.every(x => x !== null)) return p.join(glue);
  }
  return null;
}
function t(s) {
  if (!dict) init();
  const k = s.trim();
  if (!zh.test(k) || done.has(k)) return s;
  const r = look(k);
  if (r === null) return s;
  done.add(r.trim());
  return s.replace(k, () => r);
}
I.t = t;

let ready = false, late = null;
const lost = (s, el) => { if (ready && zh.test(s) && !done.has(s.trim())) { I.miss.add(s.trim()); if (el?.closest('main')) late = el; } };
function text(n) {
  const el = n.parentElement;
  if (!el || !zh.test(n.data) || el.closest(SKIP)) return;
  const r = t(n.data);
  if (r !== n.data) n.data = r; else lost(n.data, el);
}
function attrs(el) {
  if (el.closest('.ltx,.gone,.lgm')) return;
  for (const a of ATTR) { const v = el.getAttribute(a); if (v && zh.test(v)) { const r = t(v); if (r !== v) el.setAttribute(a, r); else lost(v); } }
}
/* 句子裡夾著連結的段落（data-t）整段換，連結照原本的順序套回去 */
function block(el) {
  if (!ready || el.dataset.t) return;
  const tags = [];
  const key = el.innerHTML.trim().replace(/<a [^>]*>/g, m => `<${tags.push(m)}>`).replace(/<\/a>/g, () => `</${tags.length}>`);
  /* 一個一個連結依序出現，收尾編號重算 */
  let n = 0;
  const k = key.replace(/<\/\d+>/g, () => `</${++n}>`);
  el.dataset.t = 'done';
  if (!dict) init();
  if (dict[k]) el.innerHTML = dict[k].replace(/<(\d)>/g, (_, i) => tags[i - 1]).replace(/<\/\d>/g, '</a>');
  else lost(el.textContent, el);
}
function walk(n) {
  if (n.nodeType === 3) return text(n);
  if (n.nodeType !== 1 || n.matches('script,style,.gone')) return;
  attrs(n);
  if (n.matches('[data-t]')) return block(n);
  if (n.matches('.ltx')) { if (!n.matches('.tr')) n.lang = 'zh-Hant-TW'; return; }
  for (let c = n.firstChild; c;) { const next = c.nextSibling; walk(c); c = next; }
}
/* 有中文沒翻到時，在內容最上面說明 */
function note() {
  const main = document.querySelector('main');
  if (!main || !late || main.querySelector('.trn')) { late = null; return; }
  const p = document.createElement('p');
  p.className = 'trn';
  p.textContent = t('這一則還沒有翻譯。');
  (main.querySelector('#view') || late.closest('.wrap') || main).prepend(p);
  late = null;
}
new MutationObserver(ms => {
  for (const m of ms) {
    if (m.type === 'attributes') attrs(m.target);
    else if (m.type === 'characterData') text(m.target);
    else m.addedNodes.forEach(walk);
  }
  if (ready) note();
}).observe(document, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
document.addEventListener('DOMContentLoaded', () => { ready = true; walk(root); note(); });
})();
