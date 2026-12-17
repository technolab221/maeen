/* الواجهة: التنقّل، خريطة النهر، صفحة المحطة، المقارنة، التحدي، الأوسمة */
(() => {
  const { MADHHABS } = Fiqh;
  const S = () => Fiqh.state;
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const view = $('#view');

  /* ───── التقدّم والمكافآت ───── */
  const RANKS = [[0, 'زائر النبع'], [60, 'وارد الماء'], [180, 'سالك النهر'], [400, 'طالب الفقه'], [700, 'ملازم الحلقة'], [1000, 'متفقّه'], [1500, 'جليس العلماء'], [2100, 'حامل الفانوس'], [2800, 'رفيق الأئمة'], [3500, 'منارة المدينة']];
  const rank = () => { const i = RANKS.findLastIndex(r => S().drops >= r[0]); return { name: RANKS[i][1], i, from: RANKS[i][0], to: RANKS[i + 1]?.[0], next: RANKS[i + 1]?.[1] }; };
  const st = id => S().st[id] || {};
  const stars = id => ['lab', 'read', 'quiz'].filter(k => st(id)[k]).length;
  const countBy = k => Object.values(S().st).filter(s => s[k]).length;
  const doorDone = id => { const d = Fiqh.doors.find(x => x.id === id); return !!d && d.stations.every(s => stars(s.id) === 3); };
  const BADGES = [
    ['first', 'أول قطرة', 'نل نجمتك الأولى', 'jug', () => Object.keys(S().st).some(i => stars(i) > 0)],
    ['water', 'خبير المياه', 'أتقن محطة المياه بثلاث نجوم', 'spring', () => stars('miyah') === 3],
    ['wudu', 'صاحب الوضوء', 'أتقن محطة الوضوء بثلاث نجوم', 'tap', () => stars('wudu') === 3],
    ['time', 'حارس المواقيت', 'أتقن محطة المواقيت بثلاث نجوم', 'sundial', () => stars('mawaqit') === 3],
    ['labs', 'المجرّب', 'جرّب مختبرات 10 محطات', 'vessel', () => countBy('lab') >= 10],
    ['cmp', 'المقارن', 'اقرأ مقارنات 10 محطات', 'scales', () => countBy('read') >= 10],
    ['perfect', 'إجابة تامّة', 'أجب عن أسئلة محطة كاملة بلا خطأ', 'lantern', () => Object.values(S().st).some(s => s.full)],
    ['s3', 'ثلاثة أيام', 'تعلّم ثلاثة أيام متتالية', 'moonphase', () => S().streak >= 3],
    ['s7', 'أسبوع كامل', 'تعلّم سبعة أيام متتالية', 'crescent', () => S().streak >= 7],
    ['estate', 'القاسم العدل', 'أتقن محطة قسمة التركة بثلاث نجوم', 'pie', () => stars('qismah') === 3],
    /* وسام لكل باب يُضاف تلقائياً */
    ...Fiqh.doors.map(d => [d.id, d.title, 'أتمم محطات الباب كلها بثلاث نجوم', d.art, () => doorDone(d.id)]),
  ];

  function gain(n, why) {
    const s = S(), before = rank().i, t = Fiqh.today();
    if (s.last !== t) { const y = new Date(); y.setDate(y.getDate() - 1); s.streak = s.last === Fiqh.today(y) ? s.streak + 1 : 1; s.last = t; }
    s.drops += n;
    const news = BADGES.filter(b => !s.badges.includes(b[0]) && b[4]());
    s.badges.push(...news.map(b => b[0]));
    Fiqh.save(); hud();
    toast(`${Art.dropIcon}<span><b>+${n}</b> ${why}</span>`); sound('win'); burst();
    if (rank().i > before) toast(`${Art.icon('lantern')}<span>ارتقيت إلى رتبة <b>${rank().name}</b></span>`);
    news.forEach(b => toast(`${Art.icon(b[3])}<span>وسام جديد: <b>${b[1]}</b></span>`));
  }
  function earn(id, key, n, why) {
    const s = S().st[id] ||= {};
    if (s[key]) return;
    s[key] = 1; gain(n, why); paintStars();
  }

  const toast = html => {
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = html;
    $('#toasts').append(t); setTimeout(() => t.remove(), 4200);
  };
  const burst = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const b = document.createElement('div'); b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
    b.innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="--x:${Math.round(Math.cos(i / 16 * 6.28) * (90 + i % 3 * 50))}px;--y:${Math.round(Math.sin(i / 16 * 6.28) * (90 + i % 4 * 30))}px">${Art.dropIcon}</i>`).join('');
    document.body.append(b); setTimeout(() => b.remove(), 1100);
  };
  let ac;
  const sound = k => {
    if (!S().sound) return;
    try {
      ac ||= new AudioContext();
      const notes = { tap: [[520, 0, .05]], ok: [[660, 0, .09], [880, .08, .12]], no: [[220, 0, .16]], drop: [[900, 0, .05], [500, .05, .1]], win: [[523, 0, .12], [659, .1, .12], [784, .2, .25]] }[k];
      notes.forEach(([f, at, len]) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len); });
    } catch { /* الصوت غير متاح */ }
  };

  function hud() {
    const r = rank();
    $('#hud').innerHTML = `<a href="#badges" class="drops" title="رتبتك: ${r.name}">${Art.dropIcon}<b>${S().drops}</b><span>${r.name}</span></a>`;
    const m = MADHHABS.find(x => x.k === S().mad);
    $('#madb').innerHTML = `<i class="dot ${m ? `k-${m.k}` : 'k-all'}"></i><span>${m ? m.name : 'كل المذاهب'}</span>`;
    $('#madb').setAttribute('aria-label', `اختيار المذهب. الحالي: ${m ? m.name : 'كل المذاهب'}`);
  }

  /* ───── قائمة المذاهب ───── */
  const dlg = $('#madd');
  function madPicker() {
    const s = S(), opts = [{ k: 'all', name: 'كل المذاهب', imam: 'قارن الأقوال الأربعة جنباً إلى جنب', years: '' }, ...MADHHABS];
    dlg.innerHTML = `<form method="dialog"><h2 id="mad-h">على أي مذهب تتعلّم؟</h2><p>يظهر قول مذهبك أولاً ومميّزاً في كل المسائل.</p>
      <div class="mo" role="radiogroup" aria-labelledby="mad-h">${opts.map(o => `<label class="k-${o.k}"><input type="radio" name="mad" value="${o.k}" ${s.mad === o.k ? 'checked' : ''}><i class="dot"></i><span><b>${o.name}</b><small>${o.imam}${o.years ? `<em>${o.years}</em>` : ''}</small></span></label>`).join('')}</div>
      <label class="solo"><input type="checkbox" id="solo" ${s.solo ? 'checked' : ''} ${s.mad === 'all' ? 'disabled' : ''}><span><b>اعرض مذهبي وحده</b><small>وتبقى بقية الأقوال مطويّة تحته</small></span></label>
      <button class="btn" value="ok">تمّ</button></form>`;
    dlg.showModal();
  }
  function madChanged() {
    Fiqh.save(); hud();
    if (current) { if (!$('.quiz')) station.redraw(); } else if ($('.res')) compare.redraw();
  }
  $('#madb').onclick = madPicker;
  dlg.addEventListener('change', e => {
    if (e.target.name === 'mad') { S().mad = e.target.value; $('#solo').disabled = S().mad === 'all'; } else S().solo = e.target.checked;
    sound('tap'); madChanged();
  });
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

  /* ───── الأحكام ───── */
  const agreed = r => r[2] === undefined;
  const ruleBody = r => {
    const note = r[5] ? `<p class="tip">${r[5]}</p>` : '';
    if (agreed(r)) return `<div class="grp all"><small>اتفاق المذاهب الأربعة</small><p>${r[1]}</p></div>${note}`;
    const g = new Map(), has = ms => ms.some(m => m.k === S().mad);
    MADHHABS.forEach((m, i) => { const t = r[i + 1]; g.set(t, [...(g.get(t) || []), m]); });
    const card = ([t, ms]) => `<div class="grp${has(ms) ? ' mine' : ''}"><small>${ms.map(m => `<i class="k-${m.k}">${m.name}</i>`).join('')}</small><p>${t}</p></div>`;
    const all = [...g].sort((a, b) => has(b[1]) - has(a[1]));
    if (S().mad !== 'all' && S().solo) return `<div class="grps">${card(all[0])}</div>${all.length > 1 ? `<details class="rest"><summary><span>أقوال بقية المذاهب</span></summary><div class="grps">${all.slice(1).map(card).join('')}</div></details>` : ''}${note}`;
    return `<div class="grps">${all.map(card).join('')}</div>${note}`;
  };

  /* ───── الاختبار: محرّك واحد للمحطة والتحدي ───── */
  function quiz(el, qs, onEnd) {
    let i = 0, good = 0;
    const show = () => {
      const [q, opts, why, from] = qs[i], order = Labs.shuffle(opts.map((o, j) => [o, j]));
      el.innerHTML = `<div class="quiz"><div class="bar" aria-hidden="true">${qs.map((_, j) => `<i class="${j < i ? 'on' : j === i ? 'now' : ''}"></i>`).join('')}</div>${from ? `<p class="from">${from}</p>` : ''}<h3 tabindex="-1">${q}</h3><div class="opts">${order.map(([o, j]) => `<button type="button" data-j="${j}">${o}</button>`).join('')}</div><div class="why" role="status"></div></div>`;
      if (i) $('h3', el).focus({ preventScroll: true });
      $('.opts', el).onclick = e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        const ok = b.dataset.j === '0'; good += ok; sound(ok ? 'ok' : 'no');
        $$('.opts button', el).forEach(x => { x.disabled = true; if (x.dataset.j === '0') x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        $('.why', el).innerHTML = `<p><b>${ok ? 'إجابة صحيحة.' : 'ليست هذه.'}</b> ${why}</p><button type="button" class="btn">${i + 1 < qs.length ? 'السؤال التالي' : 'النتيجة'}</button>`;
        $('.why button', el).onclick = () => { if (++i < qs.length) show(); else onEnd(good, qs.length); };
        $('.why button', el).focus({ preventScroll: true });
      };
    };
    show();
  }

  /* ───── الصفحة الأولى ───── */
  const nextIn = list => list.find(s => stars(s.id) < 3) || list[0];
  const arch = art => `<span class="arch"><span>${Art.icon(art)}</span></span>`;
  const tally = d => [d.stations.reduce((a, s) => a + stars(s.id), 0), d.stations.length * 3];

  function home() {
    const last = Fiqh.find(S().at), nx = last && stars(last.id) < 3 ? last : nextIn(Fiqh.stations()), begun = S().drops > 0 || last;
    view.innerHTML = `
      <p class="trial"><span><b>نسخة تجريبية</b> لم يراجع أحكامها متخصّص بعد. للعمل بمسألة، اسأل أهل العلم.</span> <a href="#about">التفاصيل</a></p>
      <section class="hero"><div class="hero-in">${Art.hero()}<div class="hero-t"><h1>الفقه ببساطة</h1><p>تعلّم أحكام دينك بطريقة سلسة ومبسّطة: جرّب المسائل بيدك، وقارن أقوال المذاهب الأربعة، وتدرّج باباً بعد باب.</p><a class="btn big" href="#${nx.id}">${!begun ? 'ابدأ التعلّم' : stars(nx.id) === 3 ? 'راجع من البداية' : `أكمل: ${nx.title}`}</a></div></div></section>
      ${Fiqh.quarters.map(q => { const ds = q.doors.map(id => Fiqh.doors.find(d => d.id === id)).filter(Boolean); return `<section class="quarter q-${q.id}"><header><h2>${q.title}</h2><p>${q.text}</p></header><div class="wall"><ul class="arcade" style="--n:${ds.length};--m:${ds.length === 4 ? 4 : 3}">${ds.map(d => { const [n, all] = tally(d); return `<li><a class="gate d-${d.id}" href="#${d.id}">${arch(d.art)}<b>${d.title}</b><small>${d.short}</small><span class="lv" aria-hidden="true"><i style="width:${n / all * 100}%"></i></span><em>${n ? `${n} من ${all} نجمة` : Fiqh.num(d.stations.length, 'station')}</em></a></li>`; }).join('')}</ul></div></section>`; }).join('')}
      ${Fiqh.soon.length ? `<section class="soon"><h2>أبواب قادمة</h2><ul>${Fiqh.soon.map(s => `<li>${Art.icon(s.art)}<div><h3>${s.title}</h3><p>${s.text}</p></div></li>`).join('')}</ul></section>` : ''}`;
  }

  function doorPage(d) {
    const [n, all] = tally(d), i = Fiqh.doors.indexOf(d), next = Fiqh.doors[i + 1];
    const src = Fiqh.sources[d.id];
    view.innerHTML = `<section class="door d-${d.id}"><header>${arch(d.art)}<div><p class="crumb"><a href="#map">الأبواب</a></p><h1 tabindex="-1">${d.title}</h1><p>${d.intro}</p></div><div class="meter"><b>${n}</b><span>من ${all} نجمة</span></div></header><div class="river" data-door="${d.id}"></div>${next ? `<p class="to-next"><a href="#${next.id}">الباب التالي: ${next.title}</a></p>` : ''}</section>
      ${src ? `<section class="shelf-b"><div><h2>مصادر هذا الباب</h2><p>ارجع إلى موضع الباب في الكتب المعتمدة لتتوسّع وتتوثّق.</p><p class="dal"><b>من الكتاب والسنّة</b>${src[0]}</p></div><ul class="books">${MADHHABS.map((m, j) => `<li class="k-${m.k}" style="--x:${[18, 0, 34, 8][j]}px"><span><b>${j === 0 && d.id === 'mawarith' ? src[1] : Fiqh.books[m.k]}</b><small>${j === 0 && d.id === 'mawarith' ? 'متن الفرائض المعتمد عندهم' : src[j + 1]}</small></span><em>${m.name}</em></li>`).join('')}</ul></section>` : ''}`;
    rivers();
  }

  /* نهر متعرّج يمرّ بالمحطات، يجري الماء فيه بعد كل اختبار ناجح */
  function rivers() {
    $$('.river').forEach(el => {
      const d = Fiqh.doors.find(x => x.id === el.dataset.door), W = el.clientWidth; if (!W) return;
      const cols = W > 980 ? 5 : W > 720 ? 4 : W > 500 ? 3 : 2, RH = 216, pad = W < 500 ? 8 : 40, cw = (W - pad * 2) / cols;
      const pos = d.stations.map((_, i) => { const row = Math.floor(i / cols), c = i % cols, k = row % 2 ? cols - 1 - c : c; return [W - pad - cw * (k + .5), 84 + row * RH + (c % 2 ? 18 : 0), row]; });
      const H = pos.at(-1)[1] + 130;
      const seg = (a, b) => {
        if (a[2] === b[2]) { const m = (a[0] + b[0]) / 2; return `M${a[0]} ${a[1]}C${m} ${a[1] + 34} ${m} ${b[1] - 34} ${b[0]} ${b[1]}`; }
        const out = a[0] < W / 2 ? -1 : 1, bulge = Math.min(cw * .72, 120) * out;
        return `M${a[0]} ${a[1]}C${a[0] + bulge} ${a[1] + 30} ${b[0] + bulge} ${b[1] - 40} ${b[0]} ${b[1]}`;
      };
      const paths = pos.map((b, i) => i ? [seg(pos[i - 1], b), !!st(d.stations[i - 1].id).quiz] : [`M${b[0]} -2V${b[1]}`, true]);
      const nx = nextIn(d.stations).id;
      el.style.height = H + 'px';
      el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${paths.map(([p]) => `<path d="${p}" class="bed"/>`).join('')}${paths.filter(x => x[1]).map(([p]) => `<path d="${p}" class="wet"/><path d="${p}" class="shine"/>`).join('')}</svg>` +
        d.stations.map((s, i) => `<a href="#${s.id}" class="node${s.id === nx ? ' next' : ''}${st(s.id).quiz ? ' done' : ''}" style="left:${pos[i][0]}px;top:${pos[i][1]}px"><span class="med">${Art.icon(s.art)}</span><b>${s.title}</b><small>${s.place}</small><span class="stars" aria-label="${stars(s.id)} من 3 نجوم">${[0, 1, 2].map(k => Art.star(k < stars(s.id))).join('')}</span></a>`).join('');
    });
  }

  /* ───── صفحة المحطة ───── */
  let current = null;
  const paintStars = () => {
    if (!current) return;
    $$('[data-star]').forEach(n => { n.innerHTML = Art.star(!!st(current.id)[n.dataset.star]); });
  };

  function station(id, tab = 'lab') {
    const s = Fiqh.find(id); if (!s) { location.hash = '#map'; return; }
    current = s; S().at = s.id; Fiqh.save();
    const list = Fiqh.stations(), i = list.indexOf(s), prev = list[i - 1], next = list[i + 1];
    const TABS = [['lab', 'جرّب', 'lab'], ['read', 'قارن', 'read'], ['notes', 'انتبه', ''], ['quiz', 'اختبر', 'quiz']];
    view.innerHTML = `<article class="st d-${s.door.id}"><header class="top"><div class="in">${arch(s.art)}<div><p class="crumb"><a href="#map">الأبواب</a><a href="#${s.door.id}">${s.door.title}</a><span>${s.place}</span></p><h1 tabindex="-1">${s.title}</h1><p class="hook">${s.hook}</p></div></div></header>
      <p class="trial slim"><span><b>نسخة تجريبية</b> لم يراجعها متخصّص بعد.</span> <a href="#about">التفاصيل</a></p>
      <nav class="tabs" aria-label="أقسام المحطة"><div>${TABS.map(([k, n, star]) => `<button type="button" data-tab="${k}">${n}${star ? `<span data-star="${star}"></span>` : ''}</button>`).join('')}</div></nav>
      <div class="pane"></div>
      <nav class="pn" aria-label="المحطات المجاورة">${prev ? `<a href="#${prev.id}"><small>المحطة السابقة</small><b>${prev.title}</b></a>` : '<span></span>'}${next ? `<a href="#${next.id}" class="nx"><small>المحطة التالية</small><b>${next.title}</b></a>` : ''}</nav></article>`;
    const pane = $('.pane');
    const open = k => {
      $$('[data-tab]').forEach(b => { if (b.dataset.tab === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      pane.innerHTML = ''; panes[k](pane, s, open); paintStars();
    };
    $('.tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { open(b.dataset.tab); sound('tap'); const y = $('.tabs').offsetTop - 64; if (scrollY > y) scrollTo({ top: y }); } };
    station.redraw = () => open($('[data-tab][aria-current]')?.dataset.tab || 'lab');
    open(tab);
  }

  const go = (k, t) => `<p class="cont"><button type="button" class="btn big" data-next="${k}">${t}</button></p>`;
  const panes = {
    lab(el, s, open) {
      s.labs.forEach(lab => {
        const box = document.createElement('section'); box.className = 'lab';
        box.innerHTML = `<h2>${lab.title}</h2><p class="help">${lab.help}</p><div class="play"></div>`; el.append(box);
        Labs[lab.type]($('.play', box), lab, { done: () => earn(s.id, 'lab', 10, 'لأنك جرّبت بيدك'), sound });
      });
      el.insertAdjacentHTML('beforeend', go('read', 'قارن بين المذاهب')); $('[data-next]', el).onclick = () => { open('read'); scrollTo({ top: $('.tabs').offsetTop - 64 }); };
    },
    read(el, s, open) {
      const seen = new Set();
      el.innerHTML = `<section class="read"><h2>أحكام ${s.title}</h2><p class="help" role="status"></p>${s.rules.map((r, i) => `<details data-i="${i}"><summary><span>${r[0]}</span><em class="${agreed(r) ? 'a' : 'x'}">${agreed(r) ? 'اتفاق' : 'خلاف'}</em></summary>${ruleBody(r)}</details>`).join('')}</section>${go('notes', 'تنبيهات مهمّة')}`;
      const msg = () => { $('.help', el).textContent = st(s.id).read ? 'قرأت هذه المقارنات. افتح أي مسألة للمراجعة.' : `افتح كل المسائل لتنال نجمة المقارنة: ${seen.size} من ${s.rules.length}`; };
      $$('details', el).forEach(d => d.addEventListener('toggle', () => { if (!d.open || !d.isConnected) return; seen.add(d.dataset.i); if (seen.size === s.rules.length) earn(s.id, 'read', 10, 'لأنك قارنت الأقوال'); msg(); }));
      $('details', el).open = true; msg();
      $('[data-next]', el).onclick = () => { open('notes'); scrollTo({ top: $('.tabs').offsetTop - 64 }); };
    },
    notes(el, s, open) {
      el.innerHTML = `<section class="notes"><h2>ملاحظات واستدراكات</h2><ul>${s.notes.map(([k, t]) => `<li class="n-${{ 'استدراك': 'a', 'تنبيه': 'b', 'إرشاد': 'c' }[k]}"><b>${k}</b><p>${t}</p></li>`).join('')}</ul><h2>من الأدلة</h2>${s.evidence.map(([t, src]) => `<blockquote><p>${t}</p><cite>${src}</cite></blockquote>`).join('')}</section>${go('quiz', 'اختبر فهمك')}`;
      $('[data-next]', el).onclick = () => { open('quiz'); scrollTo({ top: $('.tabs').offsetTop - 64 }); };
    },
    quiz(el, s) {
      const box = document.createElement('section'); box.className = 'qz'; el.append(box);
      quiz(box, s.quiz, (good, n) => {
        const pass = good / n >= .75, rec = S().st[s.id] ||= {}, more = Math.max(0, good - (rec.best || 0));
        rec.best = Math.max(rec.best || 0, good); if (good === n) rec.full = 1;
        const first = pass && !rec.quiz; if (pass) rec.quiz = 1;
        if (more) gain(more * 5, 'على إجاباتك'); else Fiqh.save();
        paintStars();
        const list = s.door.stations, nx = list[list.indexOf(s) + 1];
        box.innerHTML = `<div class="end ${pass ? 'pass' : ''}">${Art.icon(pass ? s.art : 'n-doubt')}<div><h2>${good} من ${n}</h2><p>${pass ? (first ? 'أحسنت! جرى الماء من هذه المحطة إلى التي تليها.' : 'ما زلت متقناً لهذه المحطة.') : 'تحتاج ثلاثة أرباع الإجابات ليجري الماء. راجع المقارنة ثم أعد.'}</p><p class="acts"><button type="button" class="btn ${pass ? 'ghost' : ''}" data-r>أعد الاختبار</button>${pass ? `<a class="btn" href="#${nx ? nx.id : s.door.id}">${nx ? `التالي: ${nx.title}` : 'أتممت آخر محطة، عد إلى الباب'}</a>` : ''}</p></div></div>`;
        $('[data-r]', box).onclick = station.redraw;
      });
    },
  };

  /* ───── المقارن ───── */
  const norm = t => t.replace(/[ً-ْٰ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
  const cmp = { q: '', door: 'all', diff: false };
  function compare() {
    view.innerHTML = `<section class="page"><h1 tabindex="-1">مقارن المذاهب</h1><p class="lead">ابحث في كل المسائل، أو اعرض مواضع الخلاف وحدها.</p><div class="find"><input id="q" type="search" placeholder="مثال: النية، الدم، التشهد" aria-label="ابحث في المسائل"><div class="chips" id="cf">${[['all', 'كل الأبواب'], ...Fiqh.doors.map(d => [d.id, d.title.replace('باب ', '')])].map(([k, n]) => `<button type="button" data-d="${k}">${n}</button>`).join('')}<button type="button" data-x>الخلاف فقط</button></div></div><p class="help" role="status"></p><div class="res"></div></section>`;
    const draw = () => {
      $$('#cf [data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === cmp.door)); $('#cf [data-x]').setAttribute('aria-pressed', cmp.diff);
      const words = norm(cmp.q).split(/\s+/).filter(Boolean); let n = 0;
      $('.res').innerHTML = Fiqh.stations().filter(s => cmp.door === 'all' || s.door.id === cmp.door).map(s => {
        const rs = s.rules.filter(r => (!cmp.diff || !agreed(r)) && words.every(w => norm([s.title, ...r].join(' ')).includes(w))); n += rs.length;
        return rs.length ? `<section><h2>${Art.icon(s.art)}<a href="#${s.id}">${s.title}</a></h2>${rs.map(r => `<div class="rc"><h3>${r[0]}</h3>${ruleBody(r)}</div>`).join('')}</section>` : '';
      }).join('');
      $('.help').textContent = n ? `عدد المسائل: ${n}` : 'لا توجد مسألة بهذا اللفظ. جرّب كلمة أقصر.';
    };
    $('#q').value = cmp.q; $('#q').oninput = e => { cmp.q = e.target.value; draw(); };
    $('#cf').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) cmp.door = b.dataset.d; else cmp.diff = !cmp.diff; draw(); };
    compare.redraw = draw; draw();
  }

  /* ───── التحدي ───── */
  const pool = door => Fiqh.stations().filter(s => door === 'all' || s.door.id === door).flatMap(s => s.quiz.map(q => [...q, s.title]));
  const seeded = (a, key) => { let h = 2166136261; for (const c of key) h = Math.imul(h ^ c.charCodeAt(0), 16777619); a = [...a]; for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 1540483477) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function arena() {
    const done = S().daily === Fiqh.today();
    view.innerHTML = `<section class="page arena"><h1 tabindex="-1">ساحة التحدي</h1><div class="duo"><div class="ch day">${Art.icon('sundial')}<h2>تحدي اليوم</h2><p>${done ? 'أنجزت تحدي اليوم. يتجدّد غداً بأسئلة أخرى.' : 'سبعة أسئلة مختارة تتجدّد كل يوم، ولكل إجابة صحيحة أربع قطرات.'}</p><button type="button" class="btn big" data-m="day">${done ? 'راجع أسئلة اليوم' : 'ابدأ التحدي'}</button></div><div class="ch free">${Art.icon('lantern')}<h2>تدريب حرّ</h2><p>عشرة أسئلة عشوائية للمراجعة، بلا قطرات.</p><div class="acts">${[['all', 'كل الأبواب'], ...Fiqh.doors.map(d => [d.id, d.title.replace('باب ', '')])].map(([k, n]) => `<button type="button" class="btn ghost" data-m="${k}">${n}</button>`).join('')}</div></div></div></section>`;
    $('.duo').onclick = e => {
      const m = e.target.closest('[data-m]')?.dataset.m; if (!m) return;
      const day = m === 'day', qs = day ? seeded(pool('all'), Fiqh.today()).slice(0, 7) : Labs.shuffle(pool(m)).slice(0, 10), box = document.createElement('div');
      box.className = 'qz'; $('.duo').replaceWith(box);
      quiz(box, qs, (good, n) => {
        if (day && S().daily !== Fiqh.today()) { S().daily = Fiqh.today(); if (good) gain(good * 4, 'من تحدي اليوم'); else Fiqh.save(); }
        box.innerHTML = `<div class="end pass">${Art.icon('lantern')}<div><h2>${good} من ${n}</h2><p>${good === n ? 'إجابات تامّة، بارك الله في علمك.' : 'كل خطأ باب إلى مسألة تستحق المراجعة.'}</p><p class="acts"><button type="button" class="btn">عودة إلى الساحة</button></p></div></div>`;
        $('button', box).onclick = arena;
      });
    };
  }

  /* ───── الأوسمة ───── */
  function badges() {
    const r = rank(), pc = r.to ? Math.round((S().drops - r.from) / (r.to - r.from) * 100) : 100;
    view.innerHTML = `<section class="page"><h1 tabindex="-1">${r.name}</h1><div class="lvl"><div class="tank" role="img" aria-label="${pc} بالمئة نحو الرتبة التالية"><i style="width:${pc}%"></i></div><p>${r.to ? `جمعت ${Fiqh.num(S().drops, 'drop')}، وبقي ${Fiqh.num(r.to - S().drops, 'drop')} إلى رتبة «${r.next}».` : `جمعت ${Fiqh.num(S().drops, 'drop')}، وبلغت أعلى رتبة.`}${S().streak ? ` أيام التعلّم المتتالية: ${S().streak}.` : ''}</p></div>
      <h2>الأوسمة</h2><ul class="bad">${BADGES.map(b => { const on = S().badges.includes(b[0]); return `<li class="${on ? 'on' : ''}"><span class="med">${Art.icon(b[3])}</span><b>${b[1]}</b><p>${b[2]}</p><small>${on ? 'نلته' : 'لم يُنل بعد'}</small></li>`; }).join('')}</ul>
      <h2>الإعدادات</h2><p class="acts"><button type="button" class="btn ghost" id="snd"></button><button type="button" class="btn ghost" id="rst">ابدأ من جديد</button></p></section>`;
    const label = () => { $('#snd').textContent = S().sound ? 'إيقاف الأصوات' : 'تشغيل الأصوات'; }; label();
    $('#snd').onclick = () => { S().sound = !S().sound; Fiqh.save(); label(); };
    $('#rst').onclick = () => { const b = $('#rst'); if (b.dataset.sure) { Fiqh.reset(); hud(); badges(); } else { b.dataset.sure = 1; b.textContent = 'تأكيد: امسح تقدّمي كله'; } };
  }

  /* ───── عن المحتوى ───── */
  function about() {
    view.innerHTML = `<section class="page prose"><h1 tabindex="-1">عن المحتوى</h1>
      <p>هذا تطبيق تعليمي يقرّب الفقه، وليس بديلاً عن سؤال أهل العلم. أُعدّ المحتوى بمساعدة الذكاء الاصطناعي، ولم يعتمده بعدُ متخصّص في الفقه. للعمل بمسألة، ارجع إلى عالم أو إلى كتب مذهبك.</p>
      <h2>كيف تقرأ المقارنات؟</h2><p>يُذكر لكل مذهب قوله المعتمد أو المشهور باختصار، وقد توجد في المذهب أقوال وتفاصيل لم تُذكر. اللون في المختبرات يصف الحكم، ولا يعني ترجيح مذهب على آخر.</p>
      <h2>كتب للتوسّع والتوثيق</h2><ul><li><b>مقارن:</b> الموسوعة الفقهية الكويتية، والفقه على المذاهب الأربعة للجزيري، والفقه الإسلامي وأدلته للزحيلي</li><li><b>الحنفية:</b> الهداية للمرغيناني، وردّ المحتار لابن عابدين</li><li><b>المالكية:</b> مختصر خليل مع الشرح الكبير للدردير</li><li><b>الشافعية:</b> منهاج الطالبين للنووي مع مغني المحتاج للشربيني</li><li><b>الحنابلة:</b> الروض المربع، وكشّاف القناع للبهوتي</li></ul>
      <h2>ما لم يُدرج</h2><p>تُركت أبواب العتق والرقّ لزوال محلّها اليوم. وأبواب الجنايات والحدود والقضاء والسِّيَر هنا للتعريف بما قرّره الفقهاء، وتطبيقها للدولة وقضائها وحدهما.</p>
      <h2>خصوصيتك</h2><p>يُحفظ تقدّمك في التعلّم في متصفحك على هذا الجهاز فقط.</p><p>أما المسابقات الحيّة فتعمل عبر خدمة Firebase من Google: يُحفظ فيها اسمك المستعار وإجاباتك ونقاطك أثناء المسابقة، وتُحذف حين ينهيها المنظّم. وإن حفظ المنظّم النتيجة في مجموعة بقي اسمك المستعار ومجموع نقاطك فيها حتى يحذفها. ويدخل المنظّم بحسابه في Google، وتُحفظ اختباراته ومجموعاته باسمه.</p></section>`;
  }

  /* ───── التنقّل ───── */
  let booted = false;
  function route() {
    /* الرابط اسم بسيط: #map أو #compare أو معرّف المحطة مثل #wudu */
    const p = location.hash.slice(1), code = p.match(/^join-(\d{6})$/)?.[1], pages = { compare, arena, badges, about, live: () => Live.mount(view), host: () => Live.hostPage(view) }, isSt = !!Fiqh.find(p), door = Fiqh.doors.find(d => d.id === p), nav = code || p === 'host' ? 'live' : pages[p] ? p : 'map';
    current = null; if (dlg.open) dlg.close();
    Live.leave();
    if (code) Live.mount(view, code); else if (isSt) station(p); else if (door) doorPage(door); else (pages[p] || home)();
    $$('[data-nav]').forEach(a => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    const h = $('h1', view); document.title = code || p === 'live' || p === 'host' ? 'المسابقات الحيّة | مَعين' : isSt || door || pages[p] ? `${h?.textContent || ''} | مَعين` : 'مَعين';
    scrollTo(0, 0); if (booted) $('h1[tabindex]', view)?.focus({ preventScroll: true }); booted = true;
  }
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; rivers(); } });
  window.MaeenUI = { toast, burst, sound };
  addEventListener('hashchange', route);
  hud(); route();
})();
