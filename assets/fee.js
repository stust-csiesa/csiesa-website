/* 會費頁：選身分和方案時金額馬上變，選完直接登記，登記後在同一頁看進度。
   金額規則在 data/fee.js，伺服器會用同一份再算一次。 */
{ const $ = id => document.getElementById(id), { esc, say, seg, swap, still } = App, IG = SITE.social[0].url;
  const KEY = 'csiesa-fee', DOTS = '－';
  const PLAN = [['term', '一學期'], ['year', '一年'], ['life', '永久']], PPL = [['0', '個人', 'person'], ['1', '雙人', 'group'], ['2', '團購', 'groups']];
  const name = (l, k) => l.find(x => x[0] === k)[1];
  const st = { who: App.who.get(), cut: '', plan: 'year', size: 0, step: 0, far: 0 };
  let S = { ready: false, wait: true }, mine = [], busy = false, sendKey = crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now() + 'xxxxxxxx';
  try { mine = (JSON.parse(localStorage.getItem(KEY)) || []).filter(x => x.sid && x.code); } catch {}
  const keep = o => { mine = [{ sid: o.sid, code: o.code }, ...mine.filter(x => x.code !== o.code)].slice(0, 5); try { localStorage.setItem(KEY, JSON.stringify(mine)); } catch {} };
  const cut = () => FEE.cuts.find(c => c[0] === st.cut), off = () => cut() ? cut()[2] : 0;
  const quote = () => FEE.quote(st.who, st.plan, st.size, off());
  const day = d => d ? App.dot(d) : '';

  async function api(body) {
    let r, j;
    try { r = await fetch('/api/fee', body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' }); j = await r.json(); } catch { throw Object.assign(new Error('網路斷了，請連上後再試一次。'), { code: 'net' }); }
    if (!r.ok || j.error) throw Object.assign(new Error(j.error || '系統沒有回應，請稍後再試。'), { code: j.code });
    return j;
  }

  /* ── 票券 ── */
  const strip = '0123456789'.split('').map(n => `<em>${n}</em>`).join('');
  function roll(v) {
    const box = $('num'), s = String(v);
    if (box.querySelector('.t')) box.textContent = '';
    while (box.children.length < s.length) box.insertAdjacentHTML('afterbegin', `<span class="dig"><span>${strip}</span></span>`);
    while (box.children.length > s.length) box.firstElementChild.remove();
    box.offsetWidth;
    [...box.children].forEach((d, i) => { const c = d.firstElementChild; c.style.setProperty('--d', i); c.style.transform = `translateY(-${s[i]}em)`; });
  }
  let last;
  function ticket() {
    const q = quote(), c = cut(), P = FEE.price[st.who], ask = c && c[2] === null, saved = q.full - q.due;
    say($('sum'), `${name(App.WHO, st.who)}，${name(PLAN, st.plan)}，${name(PPL, String(st.size))}`);
    $('old').hidden = !c || ask; $('old').textContent = c && !ask ? q.full : '';
    const unit = $('tk').querySelector('.amt small'); unit.hidden = ask;
    if (ask) $('num').innerHTML = '<span class="t">先聊再決定</span>'; else roll(q.due);
    $('say').textContent = ask ? '' : `${q.due} 元`;
    const half = P.term[0] * 2 - P.year[0];
    say($('why'), ask ? '財務部會看你的狀況個別核定，核定前不用付錢。' : c ? (q.due ? `${c[1]}減 ${c[2]}%，少繳 ${saved} 元。` : `${c[1]}免繳，權利跟繳費的社員一樣。`)
      : st.size === 1 ? `平均一人 ${q.due / 2} 元，比個人方案少 ${P[st.plan][0] - q.due / 2} 元。`
      : st.size === 2 ? `${FEE.group[0]} 到 ${FEE.group[1]} 人同價，湊滿 ${FEE.group[1]} 人平均一人 ${q.due / FEE.group[1]} 元。`
      : st.plan === 'year' ? `比分兩學期繳省 ${half} 元。` : st.plan === 'life' ? '繳一次就好，之後每學期辦返社登記。' : '只繳這一學期。');
    const get = [['event', '參加收費活動有折扣'], ['local_mall', '買系學會商品有折扣'], ...(st.plan === 'term' ? [] : [['apparel', '第二學期起送一件系服']])];
    swap($('get'), () => $('get').innerHTML = get.map(([i, t]) => `<li data-k="${i}">${IC(i)}<span>${t}</span></li>`).join(''));
    const now = ask ? 'ask' : q.due;
    if (last !== undefined && last !== now && c && !still) { $('old').classList.remove('pop'); $('why').classList.remove('pop'); $('why').offsetWidth; $('why').classList.add('pop'); $('old').classList.add('pop'); }
    last = now;
    requestAnimationFrame(tear);
  }
  /* 撕線的缺角對齊虛線 */
  const tear = () => { if ($('tk')) $('tk').style.setProperty('--cy', $('get').offsetTop + 1 + 'px'); };
  const ro = new ResizeObserver(tear); ro.observe($('tk'));

  /* ── 步驟 ── */
  const TITLE = ['你的身分', '方案', '你的資料', '確認登記'];
  $('fs').innerHTML = TITLE.map((t, i) => `<li hidden><button type="button" class="fh" data-s="${i}">${IC('check')}<b>${t}</b><span></span><em>修改</em></button><div class="fb"><div class="nth"><div aria-hidden="true">${TITLE.map((_, j) => `<i${j <= i ? ' class="y"' : ''}></i>`).join('')}</div><p>第 ${i + 1} 步，共 ${TITLE.length} 步</p></div><h2 tabindex="-1">${t}</h2><div class="in2" id="b${i}"></div></div></li>`).join('');
  $('b0').innerHTML = `<div><div id="who" role="group" aria-label="學制"></div></div><div><h3>符合的話可以少繳</h3><div class="cuts" id="cuts" role="group" aria-label="減免">${FEE.cuts.map(([k, t, o, i]) => `<button type="button" data-c="${k}" aria-pressed="false">${IC(i)}<span>${t}</span><em>${o === null ? '個別核定' : o === 100 ? '免繳' : `減 ${o}%`}</em></button>`).join('')}</div></div><div id="proof"></div>`;
  $('b1').innerHTML = `<div class="plans" id="plans" role="group" aria-label="方案"></div><div id="ppl" role="group" aria-label="幾個人一起"></div><p class="hint" id="tip"></p>`;
  $('b2').innerHTML = `<div class="fis"><label class="fi"><span>姓名</span><input id="fn" autocomplete="name" maxlength="60"></label><label class="fi"><span>學號</span><input id="fi" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12"></label></div><div id="mates"></div><input class="hp" id="web" tabindex="-1" autocomplete="off" aria-hidden="true"><p class="fe" id="e2" role="alert"></p><p class="fine2">姓名和學號只用來核對會費、開繳費證明，由系學會財務部保管，不會公開。想查看、更正或刪除，私訊系學會就可以。</p>`;

  const brief = i => i === 0 ? name(App.WHO, st.who) + (cut() ? `，${cut()[1]}` : '') : i === 1 ? `${name(PLAN, st.plan)}，${name(PPL, String(st.size))}${off() === null ? '' : `，${quote().due} 元`}` : i === 2 ? $('fi').value.trim().toUpperCase() : '';
  const can = () => S.ready && S.open;
  /* 畫面上只有做完的（收成一行）和現在這一步，後面的先不顯示 */
  function steps(go) {
    const fs = $('fs'), h0 = fs.offsetHeight, moved = go !== undefined && go !== st.step;
    if (go !== undefined) { st.step = go; st.far = Math.max(st.far, go); }
    [...fs.children].forEach((li, i) => {
      li.className = i === st.step ? 'on' : 'ok'; li.hidden = i > st.step;
      say(li.querySelector('.fh span'), i < st.step ? brief(i) : '');
    });
    gate(); act();
    if (moved && !still) {
      const ease = 'cubic-bezier(.16,1,.3,1)', on = fs.children[st.step];
      fs.animate([{ height: h0 + 'px', overflow: 'clip' }, { height: fs.offsetHeight + 'px', overflow: 'clip' }], { duration: 560, easing: ease });
      on.animate([{ opacity: 0, transform: 'translateY(28px)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: ease });
    }
  }
  /* 唯一的主要按鈕：寫清楚按了會去哪，還不能走的時候寫缺什麼。電腦放在卡片最下面，手機放在底部金額那一條 */
  const phone = matchMedia('(max-width:980px)'), dock = document.createElement('div'); dock.className = 'dock';
  const TO = ['下一步：選方案', '下一步：填資料', '下一步：確認登記'];
  const lack = () => !$('fn').value.trim() ? '先填姓名' : !$('fi').value.trim() ? '先填學號' : [...$('mates').querySelectorAll('input')].slice(0, st.size === 2 ? FEE.group[0] - 1 : 1).some(x => !x.value.trim()) ? '先填同學的學號' : '';
  function act() {
    const home = phone.matches ? $('tk') : $('fs').children[st.step].lastElementChild;
    if (dock.parentElement !== home) home.append(dock);
    const q = quote(), miss = st.step === 2 && can() ? lack() : '', shut = st.step === 2 && !can();
    const h = shut && !S.wait ? App.btn('用 Instagram 私訊', IG)
      : `<button type="button" class="btn${miss ? ' soft' : ''}" id="go"${shut || busy ? ' disabled' : ''}><span>${shut ? '讀取中…' : busy ? '登記中…' : miss || TO[st.step] || (q.due === 0 ? '登記免繳' : q.due === null ? '登記，再跟財務部聊' : `登記，應繳 ${q.due} 元`)}</span>${miss || shut || busy || st.step > 2 ? '' : IC('arrow_forward')}</button>`;
    if (dock.dataset.h !== h) { dock.innerHTML = h; dock.dataset.h = h; }
  }
  const flip = () => { if ($('fs')) act(); else phone.removeEventListener('change', flip); }; phone.addEventListener('change', flip);
  dock.onclick = e => {
    if (!e.target.closest('#go')) return;
    if (st.step === 3) return send();
    if (st.step === 2 && !check()) return;
    steps(st.step + 1); focusStep(st.step);
  };
  /* 不能線上登記的時候，在要填資料的地方直接說原因 */
  function gate() {
    let g = $('gate2');
    const why = can() ? '' : S.wait ? '讀取中…' : S.fail ? S.fail : !S.ready || (S.ready && !S.start) ? '線上登記還沒開放。先私訊系學會，會有人幫你登記。' : S.today < S.start ? `${day(S.start)} 開始登記，到時候再回來。` : '這學期的繳費期限過了，下學期開學後四週內再來。';
    [...$('b2').children].forEach(x => { if (x.id !== 'gate2') x.hidden = !!why || (x.id === 'mates' && !x.childElementCount); });
    if (!g) { $('b2').insertAdjacentHTML('afterbegin', '<div id="gate2"></div>'); g = $('gate2'); }
    g.hidden = !why;
    g.innerHTML = why ? `<p class="hint">${IC('info')}<span>${why}</span></p>` : '';
  }
  function show() {
    const c = cut();
    if (c) st.size = 0;
    document.querySelectorAll('#cuts button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === st.cut));
    say($('proof'), c ? `<p class="hint">${IC(c[2] === null ? 'handshake' : 'description')}<span>${c[2] === null ? '登記後到 C103 或私訊聊聊，不用在網路上寫原因。' : '帶證明正本到 C103 給財務部看一眼就好，不用上傳。我們只記減多少，不記原因。'}</span></p>` : `<p class="fine2" data-t>都不符合就直接下一步。依據是<a href="law.html#fin-13">財務管理辦法第十三條</a>。</p>`);
    const P = FEE.price[st.who];
    $('plans').innerHTML = PLAN.map(([k, t]) => `<button type="button" data-p="${k}" aria-pressed="${k === st.plan}"><span>${t}</span><b>${c && c[2] !== null ? FEE.quote(st.who, k, 0, c[2]).due : P[k][st.size]}</b><small>元</small></button>`).join('');
    setPpl(String(st.size)); $('ppl').hidden = !!c;
    const yrs = st.who === 'five' ? 5 : 4, all = P.year[0] * yrs, more = P.year[0] - P.term[0];
    const [ti, tt] = c ? ['volunteer_activism', '減免用在個人方案，一學期、一年、永久都可以選。'] : st.size === 2 ? ['groups', '一個人登記、一次付清，填好同行同學的學號就行。'] : st.size === 1 ? ['group', '找一個同學一起，兩個人都會是社員。']
      : st.plan === 'term' ? ['apparel', `再加 ${more} 元就是一年，第二學期還會送一件系服。`] : st.plan === 'year' ? (st.who === 'five' ? ['lightbulb', `還會讀三年以上的話，永久 ${P.life[0]} 元比較划算。`] : ['lightbulb', `大一可以考慮永久：跟每年繳、繳四年同樣是 ${P.life[0]} 元，但不用每年記得。`])
      : all > P.life[0] ? ['savings', `讀滿${yrs === 5 ? '五' : '四'}年分開繳要 ${all} 元，永久省 ${all - P.life[0]} 元。`] : ['info', `讀滿四年分開繳也是 ${all} 元。已經不是大一的話，一年一年繳比較省。`];
    say($('tip'), `${IC(ti)}<span>${tt}</span>`);
    mates(); pay(); ticket(); steps(); scene();
  }
  function mates() {
    const n = st.size === 1 ? 1 : st.size === 2 ? FEE.group[1] - 1 : 0, box = $('mates');
    if (box.childElementCount && box.dataset.n === String(n)) return;
    const old = [...box.querySelectorAll('input')].map(x => x.value);
    box.dataset.n = n; box.hidden = !n;
    box.innerHTML = n ? `<h3>一起繳的同學</h3><div class="fis">${Array.from({ length: n }, (_, i) => `<label class="fi"><span>第 ${i + 2} 位的學號${st.size === 2 && i + 2 > FEE.group[0] ? '（選填）' : ''}</span><input data-m autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" value="${esc(old[i] || '')}"></label>`).join('')}</div>` : '';
  }
  function pay() {
    const q = quote(), free = q.due === 0, ask = q.due === null;
    $('b3').innerHTML = `<p class="hint">${IC(free || ask ? 'badge' : 'payments')}<span>${free ? '登記後帶證明到 C103，核對完就完成。' : ask ? '登記後財務部會跟你確認金額。' : '只收現金。登記後帶到 C103 繳，去之前先私訊約時間。'}</span></p>
      <ul class="agree"><li>${IC('verified')}<span data-t>收款後就是社員，權利見<a href="law.html#charter-9">章程第九條</a>。</span></li><li>${IC('currency_exchange')}<span data-t>繳了原則上不退，休學或離校可以依<a href="law.html#fin-15">財務管理辦法第十五、十六條</a>申請。</span></li><li>${IC('forum')}<span data-t>對審核結果有意見，十四天內可以書面申訴，見<a href="law.html#fin-26">第二十六條</a>。</span></li></ul>
      <p class="fe" id="e3" role="alert"></p>`;
  }
  const SID = /^[0-9A-Z]{8,12}$/, up = x => x.value.trim().toUpperCase();
  function check() {
    const must = st.size === 2 ? FEE.group[0] + 1 : 3, all = [$('fn'), $('fi'), ...$('mates').querySelectorAll('input')].filter((x, i) => i < must || x.value.trim()), bad = all.map((x, i) => i ? !SID.test(up(x)) : !x.value.trim());
    all.forEach((x, i) => x.setAttribute('aria-invalid', bad[i]));
    const ids = all.slice(1).map(up), dup = new Set(ids).size !== ids.length;
    $('e2').textContent = bad[0] ? '請填姓名。' : bad.some(Boolean) ? '學號不對，請檢查一次。' : dup ? '學號重複了，每個人只能填一次。' : '';
    const i = bad.indexOf(true); if (i >= 0) all[i].focus();
    return !$('e2').textContent;
  }
  const go = y => scrollTo({ top: scrollY + y - 96, behavior: still ? 'instant' : 'smooth' });
  /* 捲到做完的幾行加上這一步都看得到的位置，焦點放在這一步的標題 */
  const focusStep = i => { $('fs').children[i].querySelector('h2').focus({ preventScroll: true }); go($('fs').getBoundingClientRect().top); };
  $('fs').onclick = e => {
    const h = e.target.closest('.fh'), c = e.target.closest('[data-c]'), p = e.target.closest('[data-p]');
    if (c) { if (!st.cut) st.was = st.size; st.cut = st.cut === c.dataset.c ? '' : c.dataset.c; if (!st.cut) st.size = st.was; show(); }
    else if (p) { st.plan = p.dataset.p; show(); $('plans').querySelector(`[data-p=${st.plan}]`).focus({ preventScroll: true }); }
    else if (h) { steps(+h.dataset.s); focusStep(st.step); }
  };
  $('b2').addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); $('e2').textContent = ''; act(); });
  $('b2').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); $('go')?.click(); } });
  seg($('who'), App.WHO, st.who, v => { st.who = v; App.who.set(v); show(); });
  const setPpl = (() => { const set = seg($('ppl'), PPL, '0', v => { st.size = +v; show(); }); let cur = '0'; return v => { if (v !== cur || $('ppl').querySelector('[aria-pressed=true]')?.dataset.v !== v) set(v, true); cur = v; }; })();

  async function send() {
    if (busy) return;
    if (!can() || !check()) { steps(2); focusStep(2); return; }
    busy = true; act(); $('e3').textContent = '';
    try {
      const r = await api({ op: 'join', key: sendKey, who: st.who, plan: st.plan, size: st.size, off: off(), due: quote().due, name: $('fn').value, sid: up($('fi')), mates: [...$('mates').querySelectorAll('input')].map(up).filter(Boolean), web: $('web').value });
      sendKey = crypto.randomUUID?.() || String(Math.random()).slice(2) + Date.now() + 'xxxxxxxx';
      if (!$('done')) { keep(r.order); return; }
      card(r, true);
    } catch (e) { busy = false; if ($('e3')) { act(); $('e3').textContent = e.message; $('e3').scrollIntoView({ block: 'center', behavior: still ? 'instant' : 'smooth' }); } }
    busy = false;
  }

  /* ── 登記完的進度 ── */
  const row = (a, b, copy) => b ? `<li><span>${a}</span><b><span data-t="done">${esc(b)}</span>${copy ? App.cpb('複製') : ''}</b></li>` : '';
  const code8 = c => c.slice(0, 4) + '-' + c.slice(4);
  function card(r, jump) {
    const o = r.order, el = $('done'), ask = o.due === null, need = o.off !== 0, paid = o.status === 'paid', live = o.status === 'new';
    keep(o); busy = false;
    const head = paid ? (o.paid ? '繳費完成' : '免繳核准了') : o.status === 'void' ? '這筆已經取消' : o.status === 'refunded' ? '已經退費' : ask ? '登記好了，來跟財務部聊聊' : o.due === 0 ? '登記好了，帶證明來核對' : '登記好了，來 C103 付現';
    const n = paid ? 3 : live ? 1 : 0;
    const flow = ['登記', o.due === 0 || ask ? '核對' : '付現', '完成'];
    const todo = !live ? '' : `<p class="hint">${IC('meeting_room')}<span>${ask ? '帶學生證到 C103，或先私訊約時間。核定前不用付錢。' : o.due === 0 ? '帶證明正本和學生證到 C103。財務部看過就完成，不用付錢。' : need ? `帶減免證明正本、學生證和 ${o.due} 元到 C103。` : `帶學生證和 ${o.due} 元到 C103。`}</span></p>`;
    el.innerHTML = `<div class="my"><div class="my-h"><div><h2>${head}</h2></div><p class="my-c"><span>登記碼</span><br><b data-t="done">${code8(o.code)}</b>${App.cpb('複製登記碼')}</p></div>
      ${n ? `<ol class="trk">${flow.map((t, i) => `<li class="${i < n ? 'y' : ''}" style="--i:${i}">${t}</li>`).join('')}</ol>` : ''}${todo}
      ${live && r.cash ? `<p class="hint">${IC('schedule')}<span data-t="done">${esc(r.cash)}</span></p>` : ''}
      <ul class="kv">${paid || o.status === 'refunded' ? row('繳費證明編號', o.receipt) + row('收款單位', '南臺科技大學資訊工程系學會') : ''}${row('姓名', o.name)}${row('學號', [o.sid, ...o.mates].join('、'))}<li><span>方案</span><b>${name(App.WHO, o.who)}，${name(PLAN, o.plan)}，${name(PPL, String(o.size))}</b></li>${row('學期', o.term)}${row(paid || o.status === 'refunded' ? '實收' : '應繳', paid || o.status === 'refunded' ? String(o.paid) : ask ? DOTS : String(o.due))}${row('收款日期', day(o.paid_at))}${row('退費', o.refund ? `${o.refund}（${day(o.refund_at)}）` : '')}</ul>
      <p class="fe" id="e4" role="alert"></p>
      <div class="acts">${paid ? `<button class="btn" type="button" id="prt">${IC('print')}列印或存成 PDF</button>` : live ? App.btn('用 Instagram 約時間', IG) : ''}<button class="btn soft" type="button" id="more">再登記一筆</button>${live ? '<button class="tl" type="button" id="drop">取消這筆</button>' : ''}</div>
      ${paid && o.plan !== 'term' ? `<p class="hint">${IC('event_available')}<span data-t>下學期開學四週內記得辦返社登記，社員的權利才會繼續。見<a href="law.html#charter-10">章程第十條</a>。</span></p>` : ''}
      ${live ? '<p class="fine2">登記碼已經記在這台裝置。換裝置查詢要用到，建議截圖。</p>' : ''}</div>`;
    el.hidden = false; $('pay').hidden = true;
    if (jump) { scrollTo({ top: scrollY + el.getBoundingClientRect().top - 100, behavior: still ? 'instant' : 'smooth' }); el.focus({ preventScroll: true }); if (!still) el.firstElementChild.animate([{ opacity: 0, transform: 'translateY(40px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 900, easing: 'cubic-bezier(.16,1,.3,1)' }); }
    const act = async (f, b) => { if (busy) return; busy = true; b.disabled = true; $('e4').textContent = ''; try { const x = await f(); if ($('done')) card(x); } catch (e) { if ($('e4')) { $('e4').textContent = e.message; b.disabled = false; } } busy = false; };
    const me = { sid: o.sid, code: o.code };
    if ($('drop')) { let sure = false; $('drop').onclick = e => { if (!sure) { sure = true; e.target.textContent = '再按一次確定取消'; return; } act(() => api({ op: 'drop', ...me }), e.target); }; }
    if ($('prt')) $('prt').onclick = () => print();
    $('more').onclick = () => { el.hidden = true; el.innerHTML = ''; $('pay').hidden = false; $('fn').value = $('fi').value = ''; $('mates').querySelectorAll('input').forEach(x => x.value = ''); st.step = st.far = 0; steps(); pay(); tear(); focusStep(0); };
  }
  $('find').onsubmit = async e => {
    e.preventDefault(); if (busy) return;
    const f = e.target, a = { sid: up(f.sid), code: f.code.value.toUpperCase().replace(/[^0-9A-Z]/g, '') };
    if (!SID.test(a.sid) || a.code.length !== 8) { $('fer').textContent = '請填學號和 8 碼登記碼。'; return; }
    if (!S.ready) { $('fer').textContent = '線上查詢還沒開放，請先私訊系學會。'; return; }
    busy = true; $('fer').textContent = '';
    try { const r = await api({ op: 'find', ...a }); if ($('done')) card(r, true); } catch (x) { if ($('fer')) $('fer').textContent = x.message; }
    busy = false;
  };

  /* ── 遇到這些事 ── */
  let sc = 'must'; const part = { leave: 0, bye: 0 };
  const SC = [['must', 'help', '不想繳可以嗎'], ['late', 'timer', '錯過繳費期限'], ['leave', 'hourglass_top', '中途休學'], ['bye', 'school', '畢業或退學'], ['after', 'volunteer_activism', '繳完才發現能減免'], ['spend', 'monitoring', '想知道錢花去哪']];
  const BACK = { leave: [['學期未過一半', 1, '退全額'], ['過一半，未到三分之二', .5, '退一半'], ['超過三分之二', 0, '不退']], bye: [['開學四週內', 1, '退全額'], ['四週後到期中考前', 2 / 3, '退三分之二'], ['期中考後到學期結束', .5, '退一半'], ['學期結束後', 0, '不退']] };
  $('ifl').innerHTML = SC.map(([k, i, t]) => `<button type="button" data-k="${k}">${IC(i)}<span>${t}</span></button>`).join('');
  function scene(k) {
    const same = k === undefined; if (!same) sc = k;
    if (same && !BACK[sc]) { if ($('ifr').childElementCount) return; }
    $('ifl').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === sc));
    const r = $('ifr');
    if (BACK[sc]) {
      const L = BACK[sc];
      r.innerHTML = `<div id="bk" role="group" aria-label="時間"></div><p class="n" id="bn"></p><p id="bt"></p><p class="fine2" data-t>${sc === 'leave' ? '依據是<a href="law.html#fin-15">財務管理辦法第十五條</a>。申請後三十天內退，寒暑假從開學日算起。' : '要帶證明文件申請，依據是<a href="law.html#fin-16">財務管理辦法第十六條</a>。申請後三十天內退，寒暑假從開學日算起。'}</p>`;
      const put = () => { const [, f, t] = L[part[sc]], q = quote(), one = FEE.quote(st.who, 'term', 0, off()).due; say($('bn'), t); say($('bt'), !f ? '這個時間點沒辦法退費。' : st.plan === 'term' && !st.size && q.due ? `照你選的一學期方案，可以拿回 ${Math.ceil(q.due * f - 1e-9)} 元。` : q.due === null ? '財務部會看你的狀況個別核定，核定前不用付錢。' : q.due === 0 ? '你選的是免繳，沒有會費要退。' : `一學期方案可以拿回 ${Math.ceil(one * f - 1e-9)} 元，其他方案由財務部核定。`); };
      seg($('bk'), L.map((x, i) => [String(i), x[0]]), String(part[sc]), v => { part[sc] = +v; put(); }); put();
    } else {
      const X = {
        must: ['可以，看你自己', '入社是自願的。沒繳不影響修課和畢業，只是沒有社員的折扣和福利。見<a href="law.html#charter-5">章程第五條</a>。'],
        late: ['下學期再來', '每學期開學後四週內收，截止後不再受理。先前累積的福利期數會保留。見<a href="law.html#charter-10">章程第十條</a>。'],
        after: ['學期結束前都能申請', '帶證明找財務部，可以退全額或差額。見<a href="law.html#fin-13">財務管理辦法第十三條</a>。'],
        spend: ['每個月都公開', '收入和支出都整理在<a href="finance.html">財報</a>，每學期結束後也會公告會費收支。']
      }[sc];
      r.innerHTML = `<p class="n">${X[0]}</p><p data-t>${X[1]}</p>${sc === 'must' ? '' : sc === 'spend' ? `<div class="acts">${App.btn('看財報', 'finance.html')}</div>` : `<div class="acts">${App.btn('用 Instagram 私訊', IG)}</div>`}`;
    }
    if (!same && !still) [...r.children].forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: i * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }
  $('ifl').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.k !== sc) { scene(b.dataset.k); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: still ? 'instant' : 'smooth' }); } };

  steps(0); show(); scene('must');

  /* ── 期限與自己的紀錄 ── */
  (async () => {
    try { S = await api(); } catch (e) { S = { ready: false, fail: e.code === 'net' || location.hostname === 'localhost' ? '' : e.message }; }
    if (!$('fs')) return;
    if (S.ready && S.start) {
      const left = Math.round((Date.parse(S.until) - Date.parse(S.today)) / 864e5), w = $('when');
      w.innerHTML = IC(S.open ? 'timer' : 'event_busy') + `<span>${S.open ? (left ? `還有 ${left} 天，${day(S.until)} 截止` : '今天是最後一天') : S.today < S.start ? `${day(S.start)} 開始登記` : '這學期已經截止'}</span>`;
      w.hidden = false;
    }
    show();
    if (S.ready && mine[0]) { try { const r = await api({ op: 'find', ...mine[0] }); if ($('done') && $('pay') && !$('pay').hidden && st.far === 0 && r.order.term === S.term && r.order.status !== 'void') card(r); } catch {} }
  })();
}
