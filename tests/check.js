/* فحص المحتوى والحاسبة: node tests/check.js */
const fs = require('fs'), vm = require('vm'), path = require('path');
const root = path.join(__dirname, '..');
const ctx = { localStorage: { getItem: () => null, setItem() {} }, console };
ctx.window = ctx; vm.createContext(ctx);
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/labs|app\.js|live/.test(f));
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });

const { Fiqh: F, Art: A, Estate: E } = ctx;
let bad = 0, runs = 0, rules = 0, quiz = 0;
const fail = (...a) => { bad++; console.log('خطأ:', ...a); };

const ids = [...F.doors.map(d => d.id), ...F.stations().map(s => s.id), 'map', 'compare', 'arena', 'badges', 'about'];
ids.filter((x, i) => ids.indexOf(x) !== i).forEach(x => fail('معرّف مكرر', x));

const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8'), placed = F.quarters.flatMap(q => q.doors);
for (const d of F.doors) {
  if (!A.has(d.art) || !d.short) fail('باب ناقص', d.id);
  if (placed.filter(x => x === d.id).length !== 1) fail('باب خارج الأرباع', d.id);
  if (F.sources[d.id]?.length !== 5) fail('مصادر ناقصة', d.id);
  if (!css.includes(`.d-${d.id}{`)) fail('لون ناقص', d.id);
}
for (const s of F.stations()) {
  if (!A.has(s.art)) fail('رسم مفقود', s.id, s.art);
  for (const lab of s.labs) {
    (lab.items || []).forEach(i => {
      if (i.art && !A.has(i.art)) fail('رسم مفقود', s.id, i.art);
      if (lab.type === 'pick') for (const k of 'hmsb') if (!i.r[k]?.[1] || !['ok', 'mid', 'no'].includes(i.r[k][0])) fail('حكم ناقص', s.id, i.n, k);
      if (lab.type === 'sort' && !lab.bins[i[1]]) fail('خانة خاطئة', s.id, i[0]);
    });
    (lab.steps || []).forEach(q => { for (const k of 'hmsb') if (!q.r[k]?.[1]) fail('خطوة ناقصة', s.id, q.n, k); });
    if (lab.type !== 'sim') continue;
    let combos = [{}];
    for (const c of lab.controls) {
      let vals = c.opts ? c.opts.map(o => o[0]) : Array.from({ length: Math.floor((c.range[1] - c.range[0]) / c.range[2]) + 1 }, (_, i) => c.range[0] + i * c.range[2]);
      if (combos.length * vals.length > 60000) vals = vals.filter((_, i) => i % 7 === 0);
      combos = combos.flatMap(o => vals.map(v => ({ ...o, [c.id]: v })));
    }
    for (const v of combos) {
      lab.fix?.(v); runs++;
      const r = lab.run(v);
      for (const k of 'hmsb') if (!r[k] || !['ok', 'mid', 'no'].includes(r[k][0]) || !r[k][1] || /undefined|NaN/.test(r[k].join())) { fail('نتيجة', s.id, JSON.stringify(v), k, r[k]); break; }
      for (const g of ['show', 'gauge', 'blocks', 'swap']) if (lab[g] && /undefined|NaN/.test(JSON.stringify(lab[g](v)) || 'undefined')) fail(g, s.id, JSON.stringify(v));
      if (lab.show && !A.has(lab.show(v)[0])) fail('رسم مفقود', s.id, lab.show(v)[0]);
    }
  }
  s.rules.forEach(r => { rules++; if (r[2] !== undefined && [1, 2, 3, 4].some(i => !r[i])) fail('حكم ناقص', s.id, r[0]); });
  s.quiz.forEach(q => { quiz++; if (new Set(q[1]).size !== q[1].length || q[1].length < 3 || !q[2]) fail('سؤال', s.id, q[0]); });
}

/* مسائل ميراث معلومة الجواب */
const eq = (name, heirs, mad, want) => {
  const r = E.solve(heirs, mad), got = Object.fromEntries(r.shares.map(s => [s.k, s.f.join('/')]));
  if (r.rest[0]) got.rest = r.rest.join('/');
  if (JSON.stringify(Object.entries(got).sort()) !== JSON.stringify(Object.entries(want).sort())) fail('ميراث', name, mad, JSON.stringify(got), 'المتوقع', JSON.stringify(want));
};
for (const m of 'hmsb') {
  eq('زوج وابن', { husband: 1, son: 1 }, m, { husband: '1/4', son: '3/4' });
  eq('عمرية الزوج', { husband: 1, father: 1, mother: 1 }, m, { husband: '1/2', mother: '1/6', father: '1/3' });
  eq('عمرية الزوجة', { wife: 1, father: 1, mother: 1 }, m, { wife: '1/4', mother: '1/4', father: '1/2' });
  eq('عول إلى سبعة', { husband: 1, sister: 2 }, m, { husband: '3/7', sister: '4/7' });
  eq('المنبرية', { wife: 1, father: 1, mother: 1, daughter: 2 }, m, { wife: '1/9', father: '4/27', mother: '4/27', daughter: '16/27' });
  eq('أسرة', { wife: 1, mother: 1, son: 2, daughter: 1 }, m, { wife: '1/8', mother: '1/6', son: '17/30', daughter: '17/120' });
  eq('بنت وأب', { daughter: 1, father: 1 }, m, { daughter: '1/2', father: '1/2' });
  eq('بنت وأخت', { daughter: 1, sister: 1 }, m, { daughter: '1/2', sister: '1/2' });
  eq('أم وإخوة محجوبون بالأب', { father: 1, mother: 1, brother: 2 }, m, { father: '5/6', mother: '1/6' });
  eq('المباهلة', { husband: 1, mother: 1, sister: 1 }, m, { husband: '3/8', mother: '1/4', sister: '3/8' });
  eq('أخ وأخت', { brother: 1, sister: 1 }, m, { brother: '2/3', sister: '1/3' });
  eq('بنات وزوجة وأخ', { wife: 1, daughter: 2, brother: 1 }, m, { wife: '1/8', daughter: '2/3', brother: '5/24' });
}
for (const m of 'hb') {
  eq('ردّ', { mother: 1, daughter: 1 }, m, { mother: '1/4', daughter: '3/4' });
  eq('ردّ مع زوجة', { wife: 1, mother: 1, daughter: 1 }, m, { wife: '1/8', mother: '7/32', daughter: '21/32' });
  eq('مشتركة', { husband: 1, mother: 1, maternal: 2, brother: 1 }, m, { husband: '1/2', mother: '1/6', maternal: '1/3', brother: '0/1' });
}
for (const m of 'ms') {
  eq('ردّ', { mother: 1, daughter: 1 }, m, { mother: '1/6', daughter: '1/2', rest: '1/3' });
  eq('مشتركة', { husband: 1, mother: 1, maternal: 2, brother: 1 }, m, { husband: '1/2', mother: '1/6', maternal: '2/9', brother: '1/9' });
}
/* المجموع واحد دائماً */
let sums = 0;
for (let i = 0; i < 6000; i++) {
  const h = Object.fromEntries(E.ORDER.map(k => [k, Math.random() < .4 ? 1 + Math.floor(Math.random() * 4) : 0]));
  ['husband', 'father', 'mother', 'nana'].forEach(k => { h[k] = Math.min(h[k], 1); });
  const r = E.solve(h, 'hmsb'[i % 4]), t = r.shares.reduce((a, s) => E.add(a, s.f), r.rest);
  sums++;
  if ((t[0] !== 1 || t[1] !== 1) && r.shares.length) fail('المجموع', JSON.stringify(h), t.join('/'));
  if (r.shares.some(s => s.f[0] < 0)) fail('سالب', JSON.stringify(h));
}
console.log({ أبواب: F.doors.length, محطات: F.stations().length, أحكام: rules, أسئلة: quiz, محاكاة: runs, تركات: sums, أخطاء: bad });
process.exit(bad ? 1 : 0);
