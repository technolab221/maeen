/* فحص حساب المسابقات الحيّة: node --test tests/ */
const test = require('node:test'), eq = require('node:assert/strict');
const L = require('../js/live-core.js');

test('نقاط السرعة بين 500 و1000', () => {
  const p = (ms, x = {}) => L.points({ ok: true, ms, secs: 20, mode: 'speed', streak: 1, ...x });
  eq.equal(p(0), 1000); eq.equal(p(10000), 750); eq.equal(p(20000), 500);
  eq.equal(p(21400), 500); eq.equal(p(-300), 1000);
  eq.equal(p(0, { ok: false }), 0);
  eq.equal(p(0, { streak: 3 }), 1100); eq.equal(p(0, { streak: 99 }), 1200);
});
test('النقاط المتساوية وبلا مؤقّت لا تتأثر بالسرعة', () => {
  eq.equal(L.points({ ok: true, ms: 19000, secs: 20, mode: 'equal', streak: 5 }), 1000);
  eq.equal(L.points({ ok: true, ms: 900000, secs: 0, mode: 'speed', streak: 2 }), 1000);
});
test('التسوية بعد السؤال', () => {
  const players = { a: { name: 'أ' }, b: { name: 'ب' }, c: { name: 'ج' } };
  const r = L.settle({ players, scores: { a: { s: 1000, streak: 1, right: 1 }, c: { s: 700, streak: 2, right: 2 } }, answers: { a: { c: 2, at: 1000 }, b: { c: 1, at: 1000 } }, correct: 2, startAt: 1000, secs: 20, mode: 'speed' });
  eq.deepEqual(r.a, { s: 2050, streak: 2, right: 2, gain: 1050, ok: true, done: true });
  eq.deepEqual(r.b, { s: 0, streak: 0, right: 0, gain: 0, ok: false, done: true });
  eq.deepEqual(r.c, { s: 700, streak: 0, right: 2, gain: 0, ok: false, done: false });
});
test('عدّ الإجابات يتجاهل القيم الغريبة', () => eq.deepEqual(L.counts({ a: { c: 0 }, b: { c: 2 }, c: { c: 2 }, d: { c: 9 } }, 3), [1, 0, 2]));
test('الترتيب والتعادل', () => {
  const r = L.ranking({ a: { name: 'أ' }, b: { name: 'ب' }, c: { name: 'ج' }, d: { name: 'د' } }, { a: { s: 500, right: 1 }, b: { s: 900, right: 1 }, c: { s: 500, right: 1 } });
  eq.deepEqual(r.map(p => [p.id, p.pos]), [['b', 1], ['a', 2], ['c', 2], ['d', 4]]);
});
test('الفرق بالمتوسط لا بالعدد', () => {
  const t = L.teamRanking([{ s: 900, team: 0 }, { s: 500, team: 1 }, { s: 500, team: 1 }, { s: 500, team: 1 }], 3);
  eq.deepEqual(t.map(x => [x.i, x.s, x.pos]), [[0, 900, 1], [1, 500, 2]]);
});
test('سجلّ المجموعة يجمع الاسم نفسه وإن اختلف رسمه', () => {
  eq.equal(L.nameKey('أحمد '), L.nameKey('احْمد'));
  eq.ok(!/[.#$\[\]\/]/.test(L.nameKey('a.b#c$d[e]/f')));
  let g = L.addToGroup({}, [{ name: 'أحمد', s: 900, right: 2, pos: 1 }, { name: 'سارة', s: 0, right: 0, pos: 2 }]);
  g = L.addToGroup(g, [{ name: 'احمد', s: 100, right: 1, pos: 2 }]);
  eq.deepEqual(g[L.nameKey('أحمد')], { name: 'أحمد', s: 1000, right: 3, games: 2, wins: 1 });
});
test('تجهيز الأسئلة يحفظ الجواب الصحيح بعد الخلط', () => {
  for (let k = 0; k < 200; k++) for (const x of L.prepare([{ q: 'س', o: ['صواب', 'خطأ', 'غلط', 'لا'], c: 0, why: '' }], { secs: 20, mix: true })) { eq.equal(x.o[x.c], 'صواب'); eq.equal(x.o.length, 4); }
});
test('رفض الأسئلة الناقصة', () => {
  eq.equal(L.cleanQuestion({ q: '', o: ['أ', 'ب'], c: 0 }), null);
  eq.equal(L.cleanQuestion({ q: 'س', o: ['أ', ''], c: 0 }), null);
  eq.equal(L.cleanQuestion({ q: 'س', o: ['أ', 'ب', ''], c: 2 }), null);
  eq.equal(L.cleanQuestion({ q: 'س', o: ['أ', 'أ'], c: 0 }), null);
  eq.deepEqual(L.cleanQuestion({ q: ' س ', o: ['', 'أ', 'ب'], c: 2, why: ' ل ' }), { q: 'س', o: ['أ', 'ب'], c: 1, why: 'ل' });
});
test('الرمز ستة أرقام', () => { for (let i = 0; i < 500; i++) eq.match(L.pin(), /^[1-9]\d{5}$/); });
