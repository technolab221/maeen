/* المسابقات الحيّة — الشاشات: الانضمام، اللاعب، المنظّم، صانع الاختبارات، المجموعات.
   المنظّم هو مرجع اللعبة: متصفحه يبدأ الأسئلة ويغلقها ويحسب النقاط. وكل نصّ كتبه مستخدم يمرّ على esc قبل عرضه. */
(() => {
  const C = LiveCore, { TEAMS, LIMITS } = C;
  const $ = (s, e = root) => e.querySelector(s), $$ = (s, e = root) => [...e.querySelectorAll(s)];
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* بلا تخزين */ } } };
  const ui = () => window.MaeenUI;
  const FACES = ['fish', 'rabbit', 'horse', 'eagle', 'hound', 'grapes', 'lantern', 'minaret', 'key', 'n-camel', 'dove', 'cypress', 'giftbox', 'sundial', 'boot', 'wheat'];
  const SHAPES = ['M12 1 23 12 12 23 1 12Z', 'M12 0 15.500 3.500H20.500V8.500L24 12 20.500 15.500V20.500H15.500L12 24 8.500 20.500H3.500V15.500L0 12 3.500 8.500V3.500H8.500Z', 'M12 1C18 9 21 12 21 15.500A9 8 0 0 1 3 15.500C3 12 6 9 12 1Z', 'M2 23V11C2 5 8 5 12 0C16 5 22 5 22 11V23Z'];
  const shape = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[i]}"/></svg>`;
  const LETTER = ['أ', 'ب', 'ج', 'د'];
  const qn = (n, a, b, c, d) => n === 1 ? a : n === 2 ? b : `${n} ${n >= 3 && n <= 10 ? c : d}`;
  const nQ = n => qn(n, 'سؤال واحد', 'سؤالان', 'أسئلة', 'سؤالاً'), nP = n => qn(n, 'لاعب واحد', 'لاعبان', 'لاعبين', 'لاعباً');
  const num = n => Math.round(n).toLocaleString('en-US');
  const HALF_DAY = 43200000;

  let root, db, offs = [], ticks = [], H = null, P = null, visit = 0;
  const on = (p, f, e) => offs.push(db.on(p, f, e));
  const every = (ms, f) => ticks.push(setInterval(f, ms));
  const stopAll = () => { offs.forEach(f => f()); ticks.forEach(clearInterval); offs = []; ticks = []; };
  const play = on => document.body.classList.toggle('playing', on);
  const html = h => { root.innerHTML = h; scrollTo(0, 0); $('h1[tabindex]')?.focus({ preventScroll: true }); };
  const go = hash => { if (location.hash.slice(1) === hash) (hash === 'host' ? hostPage : mount)(root); else location.hash = hash; };
  const say = t => ui().toast(`<span>${esc(t)}</span>`);

  const ERR = { 'auth/popup-blocked': 'منع المتصفح نافذة الدخول. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.', 'auth/popup-closed-by-user': 'أُغلقت نافذة الدخول قبل إتمامها.', 'auth/cancelled-popup-request': 'أُغلقت نافذة الدخول قبل إتمامها.', 'auth/unauthorized-domain': 'هذا العنوان غير مضاف إلى النطاقات المسموح بها في Firebase.', 'auth/operation-not-allowed': 'طريقة الدخول هذه غير مفعّلة في Firebase.', 'auth/network-request-failed': 'تعذّر الاتصال. تحقّق من الشبكة.', 'auth/web-storage-unsupported': 'يمنع المتصفح حفظ الدخول. افتح الموقع في نافذة عادية لا خاصة، واسمح بملفات تعريف الارتباط.', 'auth/user-disabled': 'هذا الحساب موقوف.' };
  const why = e => ERR[e?.code] || (/permission/i.test(e?.message || e?.code || '') ? 'لا تسمح اللعبة بهذا الآن. ربما أُغلق الانضمام أو انتهت.' : /^auth\//.test(e?.code || '') ? `تعذّر الدخول. جرّب متصفح Chrome أو Edge. رمز الخطأ: ${e.code}` : 'تعذّر الاتصال بالخادم. تحقّق من الشبكة ثم أعد المحاولة.');
  /** يشغّل عملاً شبكياً من زرّ: يعطّله أثناء العمل ويعرض الخطأ بجانبه */
  async function busy(btn, f, box) {
    const t = btn?.innerHTML; if (btn) { btn.disabled = true; btn.innerHTML = 'لحظة…'; } if (box) box.textContent = '';
    try { return await f(); } catch (e) { console.warn(e); if (box) box.textContent = e.say || why(e); else say(e.say || why(e)); } finally { if (btn?.isConnected) { btn.disabled = false; btn.innerHTML = t; } }
  }
  const stop = t => { throw Object.assign(new Error(t), { say: t }); };
  /** زرّ حذف يحتاج ضغطتين */
  const sure = (b, t, f) => { if (b.dataset.sure) { f(); return; } const was = b.innerHTML; b.dataset.sure = 1; b.textContent = t; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.innerHTML = was; } }, 3500); };

  /* ═════════ المدخل ═════════ */
  async function mount(el, code = '') {
    leave(); root = el; const v = ++visit;
    if (LiveStore.mode === 'off') { html(`<section class="page lv-off">${Art.icon('lamps')}<h1 tabindex="-1">المسابقات الحيّة</h1><p class="lead">تُفتح قريباً إن شاء الله. حتى ذلك الحين جرّب تحدي اليوم.</p><a class="btn big" href="#arena">إلى ساحة التحدي</a></section>`); return; }
    html('<section class="page"><h1 tabindex="-1">المسابقات الحيّة</h1><p class="help" role="status">جارٍ الاتصال…</p></section>');
    try { db = await LiveStore.open(); } catch (e) { if (v === visit) { console.warn(e); html(`<section class="page"><h1 tabindex="-1">المسابقات الحيّة</h1><p class="lead">${why(e)}</p><button type="button" class="btn" id="again">أعد المحاولة</button></section>`); $('#again').onclick = () => mount(el, code); } return; }
    if (v !== visit) return;
    hub(code);
  }
  /** يُستدعى عند مغادرة الصفحة. اللعبة تبقى محفوظة ويمكن استئنافها. */
  function leave() { visit++; stopAll(); play(false); H = P = null; }

  function hub(code = '') {
    stopAll(); play(false); H = P = null;
    const me = db.me(), host = me && !me.guest, back = ls.get('maeen.player'), mine = ls.get('maeen.host');
    html(`<section class="lv-hub"><div class="lv-join"><h1 tabindex="-1">انضمّ إلى مسابقة</h1><p>أدخل الرمز الظاهر على شاشة المنظّم.</p>
        <form id="join"><input id="pin" inputmode="numeric" autocomplete="off" maxlength="7" placeholder="000 000" aria-label="رمز المسابقة" value="${esc(code)}"><button class="btn big">دخول</button></form><p class="lv-err" role="alert"></p>
        ${back ? '<button type="button" class="lv-back" id="rejoin">عد إلى مسابقتك الأخيرة</button>' : ''}</div>
      <div class="lv-host">${Art.icon('witness')}<div><h2>نظّم مسابقة</h2><p>لفصلك أو أسرتك أو أصدقائك: اختر الأسئلة أو اكتبها، واعرضها على شاشة، ويجيب الجميع من هواتفهم.</p>
        <p class="acts">${host ? '<a class="btn" href="#host">لوحة المنظّم</a>' : '<button type="button" class="btn" id="signin">ادخل بحساب Google</button>'}${host && mine ? '<button type="button" class="btn ghost" id="resume">استأنف مسابقتك الجارية</button>' : ''}</p><p class="lv-err" role="alert"></p>
        <p class="lv-priv">الدخول بالحساب للمنظّم وحده. المشاركون يدخلون برمز واسم مستعار بلا حساب.</p></div></div></section>
      ${db.mode === 'local' ? '<p class="lv-local">وضع التجربة: يعمل بين نوافذ هذا المتصفح فقط.</p>' : ''}`);
    const f = $('#join'), err = $('.lv-join .lv-err');
    $('#pin').oninput = e => { const d = e.target.value.replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').slice(0, 6); e.target.value = d.length > 3 ? `${d.slice(0, 3)} ${d.slice(3)}` : d; };
    f.onsubmit = e => { e.preventDefault(); busy($('button', f), () => findGame($('#pin').value.replace(/\D/g, '')), err); };
    if (code) f.requestSubmit(); else if (matchMedia('(pointer:fine)').matches) $('#pin').focus({ preventScroll: true });
    if (back) $('#rejoin').onclick = e => busy(e.target, () => rejoin(back), err);
    const hErr = $('.lv-host .lv-err');
    if ($('#signin')) $('#signin').onclick = e => busy(e.target, async () => { await db.signIn(); go('host'); }, hErr);
    if ($('#resume')) $('#resume').onclick = e => busy(e.target, () => resumeHost(mine.g), hErr);
  }

  /* ═════════ اللاعب ═════════ */
  async function findGame(pin) {
    if (pin.length !== 6) stop('الرمز ستة أرقام.');
    const me = await db.guest(), hit = await db.get(`pins/${pin}`);
    if (!hit || db.now() - hit.created > HALF_DAY) stop('لا توجد مسابقة بهذا الرمز. تأكد من الأرقام.');
    const [meta, players] = await Promise.all([db.get(`games/${hit.g}/meta`), db.get(`games/${hit.g}/players`)]);
    if (!meta) stop('انتهت هذه المسابقة.');
    if (players?.[me.uid]) { enter(hit.g, pin); return; }
    if (meta.locked) stop('أغلق المنظّم باب الانضمام.');
    nameForm(hit.g, pin, meta);
  }
  async function rejoin(b) {
    const me = await db.guest(), p = await db.get(`games/${b.g}/players/${me.uid}`);
    if (!p) { ls.set('maeen.player', null); hub(); stop('انتهت مسابقتك السابقة.'); }
    enter(b.g, b.pin);
  }

  function nameForm(g, pin, meta) {
    let art = FACES[Math.floor(Math.random() * FACES.length)], team = null;
    html(`<section class="lv-name"><h1 tabindex="-1">${esc(meta.title)}</h1><form id="nm">
      <label for="nick">اسمك في المسابقة</label><input id="nick" maxlength="${LIMITS.name}" autocomplete="off" required placeholder="اسم مستعار قصير"><p class="lv-hint">يظهر للجميع على الشاشة، فلا تكتب اسمك الكامل.</p>
      <fieldset><legend>رمزك</legend><div class="lv-faces">${FACES.map(f => `<button type="button" data-f="${f}" aria-label="رمز" aria-pressed="${f === art}">${Art.icon(f)}</button>`).join('')}</div></fieldset>
      ${meta.teams ? `<fieldset><legend>فريقك</legend><div class="lv-teams">${TEAMS.slice(0, meta.teams).map((t, i) => `<button type="button" class="t${i}" data-t="${i}" aria-pressed="false">${t}</button>`).join('')}</div></fieldset>` : ''}
      <p class="lv-err" role="alert"></p><button class="btn big">أنا جاهز</button></form></section>`);
    $('#nick').focus({ preventScroll: true });
    $('#nm').onclick = e => {
      const b = e.target.closest('[data-f],[data-t]'); if (!b) return;
      if (b.dataset.f) { art = b.dataset.f; $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); } else { team = +b.dataset.t; $$('[data-t]').forEach(x => x.setAttribute('aria-pressed', x === b)); }
    };
    $('#nm').onsubmit = e => {
      e.preventDefault();
      busy($('#nm .btn'), async () => {
        const name = C.clean($('#nick').value, LIMITS.name), me = db.me();
        if (!name) stop('اكتب اسماً.');
        if (meta.teams && team === null) stop('اختر فريقك أولاً.');
        const players = await db.get(`games/${g}/players`) || {};
        if (Object.entries(players).some(([id, p]) => id !== me.uid && C.nameKey(p.name) === C.nameKey(name))) stop('هذا الاسم مأخوذ. اختر غيره.');
        await db.set(`games/${g}/players/${me.uid}`, { name, art, at: db.stamp, on: true, ...(team === null ? {} : { team }) });
        enter(g, pin);
      }, $('#nm .lv-err'));
    };
  }

  function enter(g, pin) {
    stopAll(); play(true); ls.set('maeen.player', { g, pin });
    const me = db.me().uid; P = { g, me, players: {}, scores: {}, state: null, sent: {} };
    root.innerHTML = '<section class="lv-play"><header class="lv-me"></header><div class="lv-view"></div></section>';
    const mine = () => ({ s: 0, streak: 0, ...(P.scores[me] || {}) });
    function head() { const p = P.players[me]; if (p) $('.lv-me').innerHTML = `${Art.icon(p.art)}<b>${esc(p.name)}</b>${p.team !== undefined && P.meta?.teams ? `<i class="t${p.team}">${TEAMS[p.team]}</i>` : ''}<span>${num(mine().s)}</span>`; }
    const out = t => { stopAll(); play(false); ls.set('maeen.player', null); html(`<section class="page lv-off"><h1 tabindex="-1">${esc(t)}</h1><a class="btn" href="#live" id="bk">عودة</a></section>`); $('#bk').onclick = e => { e.preventDefault(); go('live'); }; };
    /* بعد النتيجة النهائية يبقى اللاعب على شاشته وإن حذف المنظّم اللعبة */
    const over = () => { if (P.state?.phase === 'end') stopAll(); else out('أنهى المنظّم المسابقة.'); };

    let key = '';
    function show() {
      const s = P.state, v = $('.lv-view'); if (!s || !v) return;
      const k = s.phase + s.i + (['reveal', 'board', 'end'].includes(s.phase) ? JSON.stringify(P.scores[me] || 0) + Object.keys(P.scores).length : ''); if (k === key) return; key = k;
      ticks.forEach(clearInterval); ticks = [];
      ({ lobby, question, reveal, board, end })[s.phase]?.(v, s);
    }
    function lobby(v) { v.innerHTML = `<div class="lv-wait">${Art.icon(P.players[me]?.art || 'lantern')}<h1>دخلت بنجاح</h1><p>ابحث عن اسمك على الشاشة. تبدأ المسابقة حين يضغط المنظّم «ابدأ».</p><p class="lv-n">${nP(Object.keys(P.players).length)}</p></div>`; }

    function question(v, s) {
      const sent = k => `<div class="lv-wait"><span class="lv-big c${k}">${shape(k)}</span><h1>وصلت إجابتك</h1><p>انتظر بقية المشاركين.</p></div>`;
      const tiles = () => {
        v.innerHTML = `<div class="lv-q"><p class="lv-i">السؤال ${s.i + 1} من ${s.n}</p><h1>${esc(s.q)}</h1>${s.endAt ? '<div class="lv-bar" role="timer"><i></i><b></b></div>' : ''}<div class="lv-tiles">${s.o.map((o, i) => `<button type="button" class="c${i}" data-c="${i}">${shape(i)}<span>${esc(o)}</span></button>`).join('')}</div><p class="lv-err" role="alert"></p></div>`;
        $('.lv-tiles', v).onclick = async e => {
          const b = e.target.closest('[data-c]'); if (!b || P.sent[s.i] !== undefined) return;
          const c = +b.dataset.c; P.sent[s.i] = c; $$('[data-c]', v).forEach(x => { x.disabled = true; x.classList.toggle('picked', x === b); }); navigator.vibrate?.(30); ui().sound('tap');
          try { await db.set(`games/${g}/answers/q${s.i}/${me}`, { c, at: db.stamp }); if (P?.state === s) v.innerHTML = sent(c); }
          catch (x) { if (P?.state !== s) return; delete P.sent[s.i]; $$('[data-c]', v).forEach(y => { y.disabled = false; y.classList.remove('picked'); }); $('.lv-err', v).textContent = 'لم تصل إجابتك. اضغط مرة أخرى.'; }
        };
        if (s.endAt) { const total = s.endAt - s.startAt, f = () => { const left = Math.max(0, s.endAt - db.now()); const i = $('.lv-bar i', v); if (!i) return; i.style.width = `${left / total * 100}%`; $('.lv-bar b', v).textContent = Math.ceil(left / 1000); $('.lv-bar', v).classList.toggle('hot', left < 5000); if (!left) { $$('[data-c]', v).forEach(x => { x.disabled = true; }); if (P.sent[s.i] === undefined) $('.lv-err', v).textContent = 'انتهى الوقت.'; } }; f(); every(200, f); }
      };
      if (P.sent[s.i] !== undefined) { v.innerHTML = sent(P.sent[s.i]); return; }
      /* إن عاد اللاعب بعد انقطاع فربما أجاب من قبل */
      db.get(`games/${g}/answers/q${s.i}/${me}`).then(a => { if (a && P?.state === s) { P.sent[s.i] = a.c; v.innerHTML = sent(a.c); } }).catch(() => {});
      ready(v, s, tiles, () => P?.state === s);
    }
    function reveal(v, s) {
      const r = mine(), list = C.ranking(P.players, P.scores), p = list.find(x => x.id === me);
      if (P.scores[me]?.q !== s.i) { v.innerHTML = '<div class="lv-wait"><h1>جارٍ حساب النقاط…</h1></div>'; return; }
      ui().sound(r.ok ? 'ok' : 'no');
      v.innerHTML = `<div class="lv-res ${r.ok ? 'good' : 'bad'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${r.ok ? 'M5 13l5 5L20 7' : 'M6 6l12 12M18 6L6 18'}"/></svg><h1>${r.ok ? 'إجابة صحيحة' : r.done ? 'ليست هذه' : 'لم تُجب'}</h1>${r.ok ? `<p class="lv-gain">+${num(r.gain)}</p>` : `<p>الصواب: <b>${esc(s.o[s.correct])}</b></p>`}${r.streak > 1 ? `<p class="lv-streak">${r.streak} إجابات صحيحة متتالية</p>` : ''}${s.why ? `<p class="lv-why">${esc(s.why)}</p>` : ''}${p ? `<p class="lv-pos">مركزك ${p.pos} من ${list.length}</p>` : ''}</div>`;
    }
    function board(v) {
      const list = C.ranking(P.players, P.scores), p = list.find(x => x.id === me), up = p && list.filter(x => x.s > p.s).at(-1);
      v.innerHTML = `<div class="lv-wait"><h1>مركزك ${p?.pos ?? '-'}</h1><p>${up ? `بينك وبين ${esc(up.name)} ${num(up.s - p.s)} نقطة.` : 'أنت في الصدارة!'}</p></div>`;
    }
    function end(v) {
      const list = C.ranking(P.players, P.scores), p = list.find(x => x.id === me), t = P.meta?.teams ? C.teamRanking(list, P.meta.teams) : null, my = t?.find(x => x.i === p?.team);
      ls.set('maeen.player', null); if (p?.pos <= 3 && p.s) { ui().burst(); ui().sound('win'); }
      v.innerHTML = `<div class="lv-wait">${Art.icon(p?.art || 'lantern')}<h1>${p?.pos <= 3 && p.s ? `مبارك! المركز ${p.pos}` : 'أحسنت، انتهت المسابقة'}</h1><p>${num(p?.s || 0)} نقطة، و${qn(p?.right || 0, 'إجابة صحيحة واحدة', 'إجابتان صحيحتان', 'إجابات صحيحة', 'إجابة صحيحة')} من ${P.meta?.n ?? ''}.</p>${my ? `<p>فريق ${my.name} في المركز ${my.pos}.</p>` : ''}<p class="acts"><button type="button" class="btn" id="fin">إنهاء</button></p></div>`;
      $('#fin').onclick = () => go('live');
    }
    /* الاشتراك آخراً، فقد تصل القيم فوراً */
    on(`games/${g}/meta`, m => { if (m) P.meta = m; else if (P.meta) over(); });
    on(`games/${g}/players`, p => { const was = P.players; P.players = p || {}; if (P.state?.phase === 'end' && !p) { P.players = was; return; } if (was[me] && !P.players[me] && P.meta) { out('أخرجك المنظّم من المسابقة.'); return; } head(); if (P.state?.phase === 'lobby') $('.lv-n') && ($('.lv-n').textContent = nP(Object.keys(P.players).length)); });
    on(`games/${g}/scores`, s => { if (!s && P.state?.phase === 'end') return; P.scores = s || {}; head(); if (['reveal', 'board', 'end'].includes(P.state?.phase)) show(); });
    on(`games/${g}/state`, s => { if (!s) return; P.state = s; show(); });
    offs.push(db.net(ok => { $('.lv-play')?.classList.toggle('offline', !ok); if (ok && P?.players[me]) { db.gone(`games/${g}/players/${me}/on`, false); db.set(`games/${g}/players/${me}/on`, true).catch(() => {}); } }));
    db.gone(`games/${g}/players/${me}/on`, false);
  }

  /** عدّ تنازلي حتى بدء السؤال، ليقرأه الجميع قبل ظهور الخيارات */
  function ready(v, s, then, still) {
    const left = () => Math.ceil((s.startAt - db.now()) / 1000);
    if (left() <= 0) { then(); return; }
    v.innerHTML = `<div class="lv-ready"><p class="lv-i">السؤال ${s.i + 1} من ${s.n}</p><h1>${esc(s.q)}</h1><b>${left()}</b></div>`;
    const t = setInterval(() => { if (!still()) { clearInterval(t); return; } const n = left(); if (n <= 0) { clearInterval(t); then(); } else { const b = $('.lv-ready b', v); if (b) b.textContent = n; } }, 100); ticks.push(t);
  }

  /* ═════════ لوحة المنظّم ═════════ */
  async function hostPage(el, sub) {
    leave(); root = el; const v = ++visit;
    if (LiveStore.mode === 'off') { mount(el); return; }
    html('<section class="page"><h1 tabindex="-1">لوحة المنظّم</h1><p class="help">جارٍ التحميل…</p></section>');
    try { db = await LiveStore.open(); if (v !== visit) return; if (!db.me() || db.me().guest) { go('live'); return; } await dash(v); } catch (e) { if (v === visit) { console.warn(e); html(`<section class="page"><h1 tabindex="-1">لوحة المنظّم</h1><p class="lead">${why(e)}</p><button type="button" class="btn" id="again">أعد المحاولة</button></section>`); $('#again').onclick = () => hostPage(el, sub); } }
  }

  async function dash(v = visit) {
    const me = db.me(), open = ls.get('maeen.host')?.g, [quizzes, groups, run0] = await Promise.all([db.get(`quizzes/${me.uid}`), db.get(`groups/${me.uid}`), open ? db.get(`secret/${open}`).catch(() => null) : null]);
    if (v !== visit) return; stopAll(); play(false); H = null; purge();
    const qz = Object.entries(quizzes || {}).sort((a, b) => (b[1].at || 0) - (a[1].at || 0)), gr = Object.entries(groups || {}).sort((a, b) => a[1].name.localeCompare(b[1].name, 'ar'));
    html(`<section class="page lv-dash"><header><div><h1 tabindex="-1">أهلاً ${esc(me.name)}</h1><p class="lead">أنشئ اختباراً أو ابدأ مسابقة سريعة من أسئلة التطبيق.</p></div><button type="button" class="btn ghost" id="so">تسجيل الخروج</button></header>
      ${run0 ? `<div class="lv-live"><b>مسابقتك «${esc(run0.title)}» ما زالت جارية</b><button type="button" class="btn" id="rs">عد إليها</button></div>` : ''}
      <div class="lv-quick"><h2>مسابقة سريعة</h2><div><label>الباب<select id="qd"><option value="all">كل الأبواب</option>${Fiqh.doors.map(d => `<option value="${d.id}">${d.title}</option>`).join('')}</select></label><label>عدد الأسئلة<select id="qc">${[5, 10, 15, 20].map(n => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="btn" id="qk">جهّز المسابقة</button></div></div>
      <div class="lv-h"><h2>اختباراتي</h2><button type="button" class="btn" id="nq">اختبار جديد</button></div>
      ${qz.length ? `<ul class="lv-list">${qz.map(([id, q]) => `<li><div><b>${esc(q.title)}</b><small>${nQ(Object.keys(q.qs).length)}</small></div><button type="button" class="btn" data-play="${id}">ابدأ</button><button type="button" class="btn ghost" data-edit="${id}">تعديل</button><button type="button" class="lv-x" data-del="${id}">حذف</button></li>`).join('')}</ul>` : '<p class="lv-none">لم تنشئ اختباراً بعد. ابدأ باختبار جديد، وأضف إليه من أسئلة التطبيق أو اكتب أسئلتك.</p>'}
      <div class="lv-h"><h2>مجموعاتي</h2></div><p class="help">المجموعة سجلّ نقاط يتراكم عبر المسابقات، كفصل دراسي أو حلقة. يُعرف المشارك فيها باسمه، فليستعمل الاسم نفسه كل مرة.</p>
      <form id="ng" class="lv-row"><input maxlength="${LIMITS.title}" placeholder="اسم المجموعة، مثل: الصف الثامن" aria-label="اسم المجموعة الجديدة" required><button class="btn">أضف مجموعة</button></form>
      ${gr.length ? `<ul class="lv-list">${gr.map(([id, x]) => `<li><div><b>${esc(x.name)}</b><small>${x.games ? `${qn(x.games, 'مسابقة واحدة', 'مسابقتان', 'مسابقات', 'مسابقة')}، ${nP(Object.keys(x.totals || {}).length)}` : 'بلا مسابقات بعد'}</small></div><button type="button" class="btn ghost" data-top="${id}">لوحة الصدارة</button><button type="button" class="lv-x" data-gdel="${id}">حذف</button></li>`).join('')}</ul>` : ''}</section>`);
    if (run0) $('#rs').onclick = e => busy(e.target, () => resumeHost(open));
    $('#so').onclick = async () => { await db.signOut(); go('live'); };
    $('#qk').onclick = () => { const d = $('#qd').value, qs = C.shuffle(library(d)).slice(0, +$('#qc').value); setup({ title: d === 'all' ? 'مسابقة سريعة' : Fiqh.doors.find(x => x.id === d).title, qs }, gr); };
    $('#nq').onclick = () => editor();
    $('#ng').onsubmit = e => { e.preventDefault(); const name = C.clean($('#ng input').value, LIMITS.title); if (name) busy($('#ng .btn'), async () => { await db.set(`groups/${me.uid}/${db.id()}`, { name, games: 0 }); await dash(); }); };
    $('.lv-dash').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.play) setup({ ...quizzes[d.play], qs: Object.values(quizzes[d.play].qs) }, gr);
      else if (d.edit) editor(d.edit, quizzes[d.edit]);
      else if (d.top) groupBoard(d.top, groups[d.top]);
      else if (d.del) sure(b, 'تأكيد الحذف', () => busy(b, async () => { await db.set(`quizzes/${me.uid}/${d.del}`, null); await dash(); }));
      else if (d.gdel) sure(b, 'تأكيد: احذف السجلّ', () => busy(b, async () => { await db.set(`groups/${me.uid}/${d.gdel}`, null); await dash(); }));
    };
  }

  const library = (door = 'all', st = '') => Fiqh.stations().filter(s => (door === 'all' || s.door.id === door) && (!st || s.id === st)).flatMap(s => s.quiz.map(([q, o, w]) => ({ q, o, c: 0, why: w })));

  /** يحذف ألعاب المنظّم التي مضى عليها نصف يوم، فلا تبقى أسماء المشاركين محفوظة */
  async function purge() {
    try { const me = db.me().uid, old = await db.get(`mine/${me}`) || {}; for (const [g, x] of Object.entries(old)) if (db.now() - x.created > HALF_DAY) await wipe(g, x.pin); } catch (e) { console.warn(e); }
  }
  async function wipe(g, pin) {
    const p = await db.get(`pins/${pin}`), me = db.me().uid;
    await db.update({ [`games/${g}`]: null, [`secret/${g}`]: null, [`mine/${me}/${g}`]: null, ...(p?.g === g ? { [`pins/${pin}`]: null } : {}) });
  }

  function groupBoard(id, x) {
    const list = Object.values(x.totals || {}).sort((a, b) => b.s - a.s || b.right - a.right);
    html(`<section class="page lv-gb"><p class="crumb dark"><a href="#host" id="bk">لوحة المنظّم</a></p><h1 tabindex="-1">${esc(x.name)}</h1><p class="lead">${list.length ? `حصيلة ${qn(x.games, 'مسابقة واحدة', 'مسابقتين', 'مسابقات', 'مسابقة')}.` : 'تظهر النتائج هنا بعد أول مسابقة تُحفظ لهذه المجموعة.'}</p>
      ${list.length ? `<ol class="lv-rank">${list.map((p, i) => `<li class="${i < 3 ? 'hi' : ''}"><i>${list.findIndex(y => y.s === p.s) + 1}</i><b>${esc(p.name)}</b><small>${qn(p.games, 'مسابقة', 'مسابقتان', 'مسابقات', 'مسابقة')}${p.wins ? `، ${qn(p.wins, 'فوز واحد', 'فوزان', 'مرات فوز', 'مرة فوز')}` : ''}</small><span>${num(p.s)}</span></li>`).join('')}</ol>` : ''}</section>`);
    $('#bk').onclick = e => { e.preventDefault(); busy(null, () => dash()); };
  }

  /* ═════════ صانع الاختبار ═════════ */
  function editor(id = db.id(), quiz = { title: '', qs: [] }) {
    const me = db.me().uid; let qs = Object.values(quiz.qs || {}).map(q => ({ ...q, o: Object.values(q.o) })), dirty = false, at = -1;
    html(`<section class="page lv-ed"><p class="crumb dark"><a href="#host" id="bk">لوحة المنظّم</a></p><h1 tabindex="-1">${quiz.title ? 'تعديل الاختبار' : 'اختبار جديد'}</h1>
      <div class="lv-row"><input id="ti" maxlength="${LIMITS.title}" placeholder="عنوان الاختبار" aria-label="عنوان الاختبار" value="${esc(quiz.title)}"><button type="button" class="btn" id="sv">احفظ</button></div><p class="lv-err" role="alert"></p>
      <div class="lv-cols"><div><h2 id="cnt"></h2><ol id="qs"></ol></div>
      <div class="lv-add"><div class="seg two"><button type="button" data-a="lib" aria-pressed="true">من أسئلة التطبيق</button><button type="button" data-a="own" aria-pressed="false">اكتب سؤالاً</button></div>
        <div id="lib"><div class="lv-sel"><select id="ld" aria-label="الباب">${Fiqh.doors.map(d => `<option value="${d.id}">${d.title}</option>`).join('')}</select><select id="ls" aria-label="المحطة"></select></div><button type="button" class="lv-all" id="aa"></button><ul id="ll"></ul></div>
        <form id="own" hidden><label for="oq">السؤال</label><textarea id="oq" maxlength="${LIMITS.q}" rows="2"></textarea><fieldset><legend>الخيارات، وعلّم على الصحيح</legend>${[0, 1, 2, 3].map(i => `<div class="lv-opt"><input type="radio" name="ok" value="${i}" aria-label="الخيار ${LETTER[i]} هو الصحيح" ${i ? '' : 'checked'}><input id="o${i}" maxlength="${LIMITS.o}" placeholder="الخيار ${LETTER[i]}${i > 1 ? ' (اختياري)' : ''}" aria-label="الخيار ${LETTER[i]}"></div>`).join('')}</fieldset><label for="ow">الشرح بعد الإجابة (اختياري)</label><textarea id="ow" maxlength="${LIMITS.why}" rows="2"></textarea><p class="lv-err" role="alert"></p><button class="btn" id="ob">أضف السؤال</button></form></div></div></section>`);
    const err = $('.lv-ed > .lv-err');
    const list = () => {
      $('#cnt').textContent = qs.length ? nQ(qs.length) : 'لا أسئلة بعد';
      $('#qs').innerHTML = qs.map((q, i) => `<li><b>${esc(q.q)}</b><ul>${q.o.map((o, j) => `<li class="${j === q.c ? 'ok' : ''}">${esc(o)}</li>`).join('')}</ul><p><button type="button" data-up="${i}" ${i ? '' : 'disabled'}>أعلى</button><button type="button" data-dn="${i}" ${i < qs.length - 1 ? '' : 'disabled'}>أسفل</button><button type="button" data-ed="${i}">تعديل</button><button type="button" data-rm="${i}">حذف</button></p></li>`).join('');
      lib();
    };
    const has = q => qs.some(x => x.q === q.q);
    const lib = () => {
      const L = library($('#ld').value, $('#ls').value), left = L.filter(q => !has(q));
      $('#ll').innerHTML = L.map((q, i) => `<li><span>${esc(q.q)}</span><button type="button" data-l="${i}" ${has(q) ? 'disabled' : ''}>${has(q) ? 'أُضيف' : 'أضف'}</button></li>`).join('');
      $('#aa').hidden = !left.length; $('#aa').textContent = `أضف الكل: ${nQ(left.length)}`;
      $('#aa').onclick = () => add(left); $('#ll').onclick = e => { const b = e.target.closest('[data-l]'); if (b) add([L[b.dataset.l]]); };
    };
    const add = xs => { if (qs.length + xs.length > LIMITS.qs) { err.textContent = `الحد الأقصى ${LIMITS.qs} سؤالاً.`; return; } qs.push(...xs.map(x => ({ ...x }))); dirty = true; err.textContent = ''; list(); };
    const stations = () => { $('#ls').innerHTML = `<option value="">كل المحطات</option>${Fiqh.doors.find(d => d.id === $('#ld').value).stations.map(s => `<option value="${s.id}">${s.title}</option>`).join('')}`; };
    const pane = a => { $$('[data-a]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === a)); $('#lib').hidden = a !== 'lib'; $('#own').hidden = a !== 'own'; };
    const fill = q => { $('#oq').value = q?.q || ''; $('#ow').value = q?.why || ''; [0, 1, 2, 3].forEach(i => { $(`#o${i}`).value = q?.o[i] || ''; }); $(`[name=ok][value="${q?.c || 0}"]`).checked = true; $('#ob').textContent = at >= 0 ? 'احفظ التعديل' : 'أضف السؤال'; };
    stations(); list();
    $('#ld').onchange = () => { stations(); lib(); }; $('#ls').onchange = lib; $('#ti').oninput = () => { dirty = true; };
    $('.lv-add .seg').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { at = -1; fill(); pane(b.dataset.a); } };
    $('#qs').onclick = e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset, sw = (i, j) => { [qs[i], qs[j]] = [qs[j], qs[i]]; };
      if (d.up) sw(+d.up, +d.up - 1); else if (d.dn) sw(+d.dn, +d.dn + 1); else if (d.rm) { qs.splice(+d.rm, 1); at = -1; } else if (d.ed) { at = +d.ed; fill(qs[at]); pane('own'); $('#oq').focus(); return; }
      dirty = true; list();
    };
    $('#own').onsubmit = e => {
      e.preventDefault(); const q = C.cleanQuestion({ q: $('#oq').value, o: [0, 1, 2, 3].map(i => $(`#o${i}`).value), c: +$('[name=ok]:checked').value, why: $('#ow').value }), box = $('#own .lv-err');
      if (!q) { box.textContent = 'اكتب السؤال وخيارين مختلفين على الأقل، وعلّم على خيار صحيح غير فارغ.'; return; }
      box.textContent = ''; if (at >= 0) { qs[at] = q; at = -1; dirty = true; list(); } else add([q]); fill(); $('#oq').focus();
    };
    $('#sv').onclick = e => busy(e.target, async () => {
      const title = C.clean($('#ti').value, LIMITS.title); if (!title) stop('اكتب عنوان الاختبار.'); if (!qs.length) stop('أضف سؤالاً واحداً على الأقل.');
      await db.set(`quizzes/${me}/${id}`, { title, qs, at: db.stamp }); dirty = false; say('حُفظ الاختبار'); await dash();
    }, err);
    $('#bk').onclick = e => { e.preventDefault(); if (dirty && !e.target.dataset.sure) { sure(e.target, 'لم تحفظ تعديلاتك. اضغط ثانية للخروج', () => {}); return; } busy(null, () => dash()); };
  }

  /* ═════════ إعداد اللعبة وتشغيلها ═════════ */
  function setup(quiz, groups) {
    const last = ls.get('maeen.opts') || {}, o = { secs: 20, mode: 'speed', teams: 0, group: '', mix: true, ...last }; if (!groups.some(g => g[0] === o.group)) o.group = '';
    const row = (k, t, opts) => `<fieldset data-k="${k}"><legend>${t}</legend><div class="chips">${opts.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${String(o[k]) === String(v)}">${n}</button>`).join('')}</div></fieldset>`;
    html(`<section class="page lv-set"><p class="crumb dark"><a href="#host" id="bk">لوحة المنظّم</a></p><h1 tabindex="-1">${esc(quiz.title)}</h1><p class="lead">${nQ(quiz.qs.length)}</p>
      ${row('secs', 'المؤقّت لكل سؤال', [[10, '10 ثوانٍ'], [20, '20 ثانية'], [30, '30 ثانية'], [45, '45 ثانية'], [60, 'دقيقة'], [0, 'بلا مؤقّت']])}
      ${row('mode', 'النقاط', [['speed', 'الصواب والسرعة'], ['equal', 'الصواب فقط']])}
      ${row('teams', 'طريقة اللعب', [[0, 'أفراد'], [2, 'فريقان'], [3, '3 فرق'], [4, '4 فرق'], [5, '5 فرق'], [6, '6 فرق']])}
      ${row('mix', 'ترتيب الأسئلة', [[true, 'عشوائي'], [false, 'كما في الاختبار']])}
      ${groups.length ? row('group', 'احفظ النتيجة في مجموعة', [['', 'لا تحفظ'], ...groups.map(([id, g]) => [id, esc(g.name)])]) : ''}
      <p class="lv-err" role="alert"></p><button type="button" class="btn big" id="go">افتح باب الانضمام</button></section>`);
    $('.lv-set').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; const k = b.closest('[data-k]').dataset.k, v = b.dataset.v; o[k] = k === 'secs' || k === 'teams' ? +v : k === 'mix' ? v === 'true' : v; $$(`[data-k="${k}"] button`).forEach(x => x.setAttribute('aria-pressed', x === b)); };
    $('#bk').onclick = e => { e.preventDefault(); busy(null, () => dash()); };
    $('#go').onclick = e => busy(e.target, async () => { ls.set('maeen.opts', o); await create(quiz, o); }, $('.lv-err'));
  }

  async function create(quiz, o) {
    const me = db.me().uid, g = db.id(); let pin;
    for (let k = 0; ; k++) { pin = C.pin(); const x = await db.get(`pins/${pin}`); if (!x || db.now() - x.created > HALF_DAY) break; if (k > 20) stop('تعذّر إنشاء رمز. أعد المحاولة.'); }
    const qs = C.prepare(quiz.qs, o), secret = { host: me, title: quiz.title, pin, o, qs }, state = { phase: 'lobby', i: -1 };
    const meta = { title: quiz.title, n: qs.length, teams: o.teams || null, locked: false };
    await db.update({ [`secret/${g}`]: secret, [`games/${g}/host`]: me, [`games/${g}/meta`]: meta, [`games/${g}/state`]: state, [`pins/${pin}`]: { g, host: me, created: db.stamp }, [`mine/${me}/${g}`]: { pin, created: db.stamp } });
    ls.set('maeen.host', { g }); run(g, secret, state, meta);
  }
  async function resumeHost(g) {
    const s = await db.get(`secret/${g}`).catch(() => null), [state, meta, scores] = s ? await Promise.all([db.get(`games/${g}/state`), db.get(`games/${g}/meta`), db.get(`games/${g}/scores`)]) : [];
    if (!state) { ls.set('maeen.host', null); hub(); stop('انتهت تلك المسابقة.'); }
    run(g, { ...s, qs: Object.values(s.qs) }, state, meta, scores || {});
  }

  function run(g, S, state, meta, scores = {}) {
    stopAll(); play(true);
    H = { g, S, state, meta, scores, players: {}, answers: {}, closing: false, saved: false };
    const link = `${location.origin}${location.pathname}#join-${S.pin}`, pin = `${S.pin.slice(0, 3)} ${S.pin.slice(3)}`;
    root.innerHTML = `<section class="lv-stage"><header><span class="lv-code">الرمز <b dir="ltr">${pin}</b></span><span class="lv-t">${esc(S.title)}</span><button type="button" class="lv-lock"></button><button type="button" class="lv-quit">إنهاء المسابقة</button></header><div class="lv-view"></div></section>`;
    const v = $('.lv-view'), active = () => Object.entries(H.players).filter(([, p]) => p.on !== false), write = ch => db.update(Object.fromEntries(Object.entries(ch).map(([k, x]) => [`games/${g}/${k}`, x])));
    const lock = () => { $('.lv-lock').textContent = H.meta.locked ? 'افتح الانضمام' : 'أغلق الانضمام'; }; lock();
    $('.lv-lock').onclick = e => busy(e.target, async () => { await write({ 'meta/locked': !H.meta.locked }); H.meta.locked = !H.meta.locked; }).then(lock);
    $('.lv-quit').onclick = e => sure(e.target, 'تأكيد: أنهِ للجميع', () => busy(e.target, quit));
    on(`games/${g}/players`, p => { const was = Object.keys(H.players).length; H.players = p || {}; if (H.state.phase === 'lobby') { people(); if (Object.keys(H.players).length > was) ui().sound('drop'); } else if (H.state.phase === 'question') tally(); });
    offs.push(db.net(ok => $('.lv-stage')?.classList.toggle('offline', !ok)));
    const quit = async () => { await wipe(g, S.pin); ls.set('maeen.host', null); go('host'); };
    const set = async (s, more = {}) => { await write({ state: s, ...more }); H.state = s; view(); };

    let offA = null;
    function view() { ticks.forEach(clearInterval); ticks = []; offA?.(); offA = null; ({ lobby, question, reveal, board, end })[H.state.phase](H.state); }

    function lobby() {
      v.innerHTML = `<div class="lv-lobby"><div class="lv-card"><p>افتح الكاميرا على الرمز، أو ادخل إلى</p><b class="lv-url" dir="ltr">${esc(location.host + location.pathname.replace(/\/$/, ''))}</b><p>واختر «المسابقات» ثم أدخل</p><strong dir="ltr">${pin}</strong></div><div class="lv-qr" role="img" aria-label="رمز استجابة سريعة للانضمام"></div></div>
        <div class="lv-go"><h1 class="lv-n" aria-live="polite"></h1><button type="button" class="btn big" id="st">ابدأ المسابقة</button></div><ul class="lv-people"></ul>`;
      qr($('.lv-qr'), link); people();
      $('#st').onclick = e => busy(e.target, next);
      $('.lv-people').onclick = e => { const b = e.target.closest('[data-k]'); if (b) sure(b, 'إبعاد؟', () => busy(null, () => write({ [`players/${b.dataset.k}`]: null, [`banned/${b.dataset.k}`]: true }))); };
    }
    function people() {
      const l = Object.entries(H.players), T = H.meta.teams; if (!$('.lv-people')) return;
      $('.lv-n').textContent = l.length ? `انضمّ ${nP(l.length)}` : 'في انتظار أول مشارك…'; $('#st').disabled = !l.length;
      const one = ([id, p]) => `<li class="${p.on === false ? 'away' : ''}"><button type="button" data-k="${esc(id)}" title="اضغط لإبعاد المشارك">${Art.icon(p.art)}<b>${esc(p.name)}</b></button></li>`;
      $('.lv-people').innerHTML = T ? TEAMS.slice(0, T).map((t, i) => { const m = l.filter(([, p]) => p.team === i); return `<li class="lv-tg"><h2 class="t${i}">${t} <small>${m.length}</small></h2><ul>${m.map(one).join('')}</ul></li>`; }).join('') : l.sort((a, b) => a[1].at - b[1].at).map(one).join('');
    }

    async function next() {
      const i = H.state.i + 1, q = S.qs[i]; if (!q) { await finish(); return; }
      const startAt = db.now() + 3500 + Math.min(q.q.length * 18, 2500);
      H.answers = {}; H.closing = false;
      await set({ phase: 'question', i, n: S.qs.length, q: q.q, o: q.o, secs: q.secs, startAt, endAt: q.secs ? startAt + q.secs * 1000 : null });
    }
    const tiles = (o, c = -1, n = null, top = 1) => `<ul class="lv-tiles big">${o.map((t, i) => `<li class="c${i}${c >= 0 ? i === c ? ' right' : ' dim' : ''}">${shape(i)}<span>${esc(t)}</span>${n ? `<em>${n[i]}</em><i style="--h:${n[i] / top}"></i>` : ''}</li>`).join('')}</ul>`;

    function question(s) {
      const mine = s;
      offA = db.on(`games/${g}/answers/q${s.i}`, a => { H.answers = a || {}; tally(); });
      ready(v, s, () => {
        v.innerHTML = `<div class="lv-q host"><p class="lv-i">السؤال ${s.i + 1} من ${s.n}</p><h1>${esc(s.q)}</h1><div class="lv-mid">${s.endAt ? '<div class="lv-ring" role="timer"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="43"/><circle class="go" cx="50" cy="50" r="43" pathLength="100"/></svg><b></b></div>' : ''}<div class="lv-cnt"><b>0</b><span>أجابوا</span></div><button type="button" class="btn ghost" id="cl">أنهِ السؤال</button></div>${tiles(s.o)}</div>`;
        tally(); $('#cl').onclick = e => busy(e.target, close);
        if (s.endAt) { let beep = 6; const f = () => { const left = Math.max(0, s.endAt - db.now()), n = Math.ceil(left / 1000), c = $('.lv-ring .go'); if (!c) return; c.style.strokeDashoffset = 100 - left / (s.secs * 1000) * 100; $('.lv-ring b').textContent = n; $('.lv-ring').classList.toggle('hot', n <= 5); if (n < beep && n > 0 && n <= 5) { beep = n; ui().sound('tap'); } if (db.now() > s.endAt + 900) close(); }; f(); every(150, f); }
      }, () => H?.state === mine);
    }
    function tally() {
      const b = $('.lv-cnt b'); if (!b || H.state.phase !== 'question') return; const n = Object.keys(H.answers).length, act = active();
      b.textContent = `${n} / ${Math.max(act.length, n)}`;
      if (act.length && act.every(([id]) => H.answers[id])) setTimeout(() => { if (H?.state.phase === 'question' && active().every(([id]) => H.answers[id])) close(); }, 700);
    }
    async function close() {
      if (H.closing || H.state.phase !== 'question') return; H.closing = true;
      try {
        const s = H.state, q = S.qs[s.i], answers = await db.get(`games/${g}/answers/q${s.i}`) || {};
        const sc = C.settle({ players: H.players, scores: H.scores, answers, correct: q.c, startAt: s.startAt, secs: s.secs, mode: S.o.mode });
        for (const id in sc) sc[id].q = s.i; /* ليعرف اللاعب أن النقاط لهذا السؤال */
        const next = { ...H.scores, ...sc };
        await set({ phase: 'reveal', i: s.i, n: s.n, q: s.q, o: s.o, correct: q.c, why: q.why, counts: C.counts(answers, s.o.length) }, { scores: next }); H.scores = next;
      } catch (e) { H && (H.closing = false); console.warn(e); say(why(e)); }
    }
    function reveal(s) {
      const n = Object.values(s.counts || s.o.map(() => 0)), last = s.i + 1 >= s.n; ui().sound('ok');
      v.innerHTML = `<div class="lv-q host"><p class="lv-i">السؤال ${s.i + 1} من ${s.n}</p><h1>${esc(s.q)}</h1>${tiles(s.o, s.correct, n, Math.max(...n, 1))}${s.why ? `<p class="lv-why">${esc(s.why)}</p>` : ''}<p class="lv-nx"><button type="button" class="btn big" id="nx">${last ? 'النتائج النهائية' : 'لوحة الصدارة'}</button></p></div>`;
      $('#nx').onclick = e => busy(e.target, () => last ? finish() : set({ phase: 'board', i: s.i, n: s.n })); $('#nx').focus({ preventScroll: true });
    }
    const bars = (l, name) => { const top = Math.max(l[0]?.s || 0, 1); return `<ol class="lv-board">${l.map((p, k) => `<li style="--w:${Math.max(p.s / top * 100, 2)}%;--d:${k * 70}ms"><i>${p.pos}</i>${name(p)}<span>${num(p.s)}</span></li>`).join('')}</ol>`; };
    const person = p => `${Art.icon(p.art)}<b>${esc(p.name)}</b>${p.gain ? `<em>+${num(p.gain)}</em>` : '<em></em>'}`, team = t => `<b class="tm t${t.i}">${t.name}</b><em>${nP(t.count)}</em>`;

    function board(s) {
      const l = C.ranking(H.players, H.scores), T = H.meta.teams;
      v.innerHTML = `<div class="lv-bd"><h1>لوحة الصدارة</h1><div class="${T ? 'lv-2' : ''}">${T ? `<div><h2>الفرق</h2>${bars(C.teamRanking(l, T), team)}</div>` : ''}<div>${T ? '<h2>الأفراد</h2>' : ''}${bars(l.slice(0, T ? 5 : 8), person)}</div></div><p class="lv-nx"><button type="button" class="btn big" id="nx">السؤال ${s.i + 2}</button></p></div>`;
      $('#nx').onclick = e => busy(e.target, next); $('#nx').focus({ preventScroll: true });
    }
    async function finish() {
      const l = C.ranking(H.players, H.scores), gid = S.o.group, me = db.me().uid; let note = '';
      if (gid && !S.saved) {
        const x = await db.get(`groups/${me}/${gid}`);
        if (x) { await db.update({ [`groups/${me}/${gid}/totals`]: C.addToGroup(x.totals, l), [`groups/${me}/${gid}/games`]: (x.games || 0) + 1, [`secret/${g}/saved`]: true }); S.saved = true; note = x.name; }
      }
      await set({ phase: 'end', i: H.state.i, n: S.qs.length, note: note || null });
    }
    function end(s) {
      const l = C.ranking(H.players, H.scores), T = H.meta.teams, t = T ? C.teamRanking(l, T) : null, top = l.slice(0, 3), place = [1, 0, 2].filter(k => top[k]);
      ui().sound('win'); ui().burst();
      v.innerHTML = `<div class="lv-end"><h1>${t?.length ? `الفريق الفائز: ${t[0].name}` : 'منصّة التتويج'}</h1><div class="lv-pod">${place.map(k => `<div class="p${k + 1}">${Art.icon(top[k].art)}<b>${esc(top[k].name)}</b><span>${num(top[k].s)}</span><i>${top[k].pos}</i></div>`).join('')}</div>
        ${t ? `<h2>الفرق</h2>${bars(t, team)}` : ''}${l.length > 3 ? `<h2>بقية المشاركين</h2>${bars(l.slice(3).map(p => ({ ...p, gain: 0 })), person)}` : ''}
        <p class="lv-note">${s.note ? `حُفظت النتيجة في مجموعة «${esc(s.note)}».` : ''} إنهاء المسابقة يحذف أسماء المشاركين وإجاباتهم من الخادم.</p><p class="lv-nx"><button type="button" class="btn big" id="dn">إنهاء والعودة إلى اللوحة</button></p></div>`;
      $('#dn').onclick = e => busy(e.target, quit);
    }
    view();
  }

  let qrLib;
  async function qr(el, text) {
    try {
      qrLib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
      await qrLib; const q = window.qrcode(0, 'M'); q.addData(text); q.make(); const n = q.getModuleCount(); let d = '';
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
      el.innerHTML = `<svg viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M-2-2h${n + 4}v${n + 4}h-${n + 4}z"/><path fill="#122a66" d="${d}"/></svg>`;
    } catch { qrLib = null; el.remove(); }
  }

  window.Live = { mount, hostPage, leave };
})();
