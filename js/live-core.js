/* المسابقات الحيّة — الحساب الخالص بلا شبكة ولا واجهة. تختبره tests/live.test.js */
(() => {
  const LIMITS = { name: 20, title: 60, q: 240, o: 120, why: 300, qs: 60 };
  const TEAMS = ['الفرات', 'النيل', 'دجلة', 'بردى', 'العاصي', 'سيحون'];

  const shuffle = (a, rnd = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pin = (rnd = Math.random) => String(100000 + Math.floor(rnd() * 900000));
  const clean = (t, n) => String(t ?? '').replace(/[\u0000-\u001f‎‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

  /** نقاط الإجابة. speed: من 500 إلى 1000 بحسب السرعة مع مكافأة التتابع. equal: 1000 لكل صواب. */
  function points({ ok, ms, secs, mode, streak }) {
    if (!ok) return 0;
    if (mode === 'equal' || !secs) return 1000;
    const part = Math.min(1, Math.max(0, ms / (secs * 1000)));
    return Math.round(1000 - 500 * part) + Math.min(Math.max(streak - 1, 0), 4) * 50;
  }

  /** يحسب مجموع كل لاعب بعد سؤال. من لم يُجب ينقطع تتابعه ولا يخسر نقاطه. */
  function settle({ players, scores = {}, answers = {}, correct, startAt, secs, mode }) {
    const out = {};
    for (const id of Object.keys(players || {})) {
      const was = scores?.[id] || { s: 0, streak: 0, right: 0 }, a = answers?.[id], ok = !!a && a.c === correct;
      const streak = ok ? was.streak + 1 : 0, gain = points({ ok, ms: a ? a.at - startAt : 0, secs, mode, streak });
      out[id] = { s: was.s + gain, streak, right: was.right + (ok ? 1 : 0), gain, ok, done: !!a };
    }
    return out;
  }

  const counts = (answers, n) => { const c = Array(n).fill(0); for (const a of Object.values(answers || {})) if (a && c[a.c] !== undefined) c[a.c]++; return c; };

  /** ترتيب اللاعبين. المتساوون في النقاط يأخذون المركز نفسه. */
  function ranking(players, scores) {
    const list = Object.entries(players || {}).map(([id, p]) => ({ id, name: p.name, team: p.team ?? null, art: p.art, s: 0, right: 0, gain: 0, ...(scores?.[id] || {}) }));
    list.sort((a, b) => b.s - a.s || b.right - a.right || a.name.localeCompare(b.name, 'ar'));
    list.forEach((p, i) => { p.pos = i && p.s === list[i - 1].s ? list[i - 1].pos : i + 1; });
    return list;
  }

  /** ترتيب الفرق بمتوسط نقاط أعضائها، فلا يفوز الفريق لكثرة عدده. */
  function teamRanking(list, n) {
    const t = Array.from({ length: n }, (_, i) => ({ i, name: TEAMS[i], sum: 0, count: 0 }));
    list.forEach(p => { if (t[p.team]) { t[p.team].sum += p.s; t[p.team].count++; } });
    return t.filter(x => x.count).map(x => ({ ...x, s: Math.round(x.sum / x.count) })).sort((a, b) => b.s - a.s).map((x, i, all) => ({ ...x, pos: all.findIndex(y => y.s === x.s) + 1 }));
  }

  /** مفتاح ثابت للاسم في سجلّ المجموعة: «أحمد» و«احمد» شخص واحد */
  const nameKey = name => encodeURIComponent(clean(name, LIMITS.name).toLowerCase().replace(/[ً-ْٰـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')).replace(/\./g, '%2E');

  /** يضيف نتيجة لعبة إلى سجلّ المجموعة التراكمي */
  function addToGroup(totals = {}, list) {
    const out = { ...(totals || {}) };
    for (const p of list) {
      const k = nameKey(p.name), was = out[k] || { name: p.name, s: 0, right: 0, games: 0, wins: 0 };
      out[k] = { name: was.name, s: was.s + p.s, right: was.right + p.right, games: was.games + 1, wins: was.wins + (p.pos === 1 && p.s > 0 ? 1 : 0) };
    }
    return out;
  }

  /** يجهّز أسئلة المسابقة: يخلط الخيارات ويحدّد موضع الصواب */
  const prepare = (qs, { secs, mix }, rnd = Math.random) => (mix ? shuffle(qs, rnd) : qs).map(x => {
    const o = shuffle(x.o.map((t, i) => ({ t, ok: i === x.c })), rnd);
    return { q: x.q, o: o.map(y => y.t), c: o.findIndex(y => y.ok), why: x.why || '', secs: secs || 0 };
  });

  /** ينظّف سؤالاً كتبه المستخدم، ويعيد null إن كان ناقصاً */
  function cleanQuestion({ q, o, c, why }) {
    const opts = o.map((t, i) => ({ t: clean(t, LIMITS.o), ok: i === c })).filter(x => x.t), right = opts.findIndex(x => x.ok);
    q = clean(q, LIMITS.q);
    return !q || opts.length < 2 || right < 0 || new Set(opts.map(x => x.t)).size !== opts.length ? null : { q, o: opts.map(x => x.t), c: right, why: clean(why, LIMITS.why) };
  }

  const api = { LIMITS, TEAMS, shuffle, pin, clean, points, settle, counts, ranking, teamRanking, nameKey, addToGroup, prepare, cleanQuestion };
  if (typeof module !== 'undefined') module.exports = api; else window.LiveCore = api;
})();
