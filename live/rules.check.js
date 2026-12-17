/* فحص قواعد الحماية دون اتصال. يحتاج حزمة targaryen في أي مجلد:
     npm install targaryen@3.1.0 && NODE_PATH=./node_modules node "<المشروع>/live/rules.check.js" */
const path = require('path'), fs = require('fs');
const targaryen = require('targaryen');
const rules = JSON.parse(fs.readFileSync(path.join(__dirname, 'database.rules.json'), 'utf8'));

const NOW = Date.now(), H = { uid: 'host', provider: 'google' }, H2 = { uid: 'other', provider: 'google' }, A = { uid: 'ali', provider: 'anonymous' }, B = { uid: 'sara', provider: 'anonymous' };
const game = (state, x = {}) => ({
  quizzes: { host: { z: { title: 'ت', qs: [1] } } }, groups: { host: { k: { name: 'ف' } } },
  pins: { 123456: { g: 'g1', host: 'host', created: NOW - 1000 }, 222222: { g: 'old', host: 'host', created: NOW - 50000000 } },
  secret: { g1: { host: 'host', qs: [{ c: 1 }] } },
  games: { g1: { host: 'host', meta: { title: 'ت', locked: false, ...x.meta }, state, players: { ali: { name: 'علي', at: NOW - 5000 } }, scores: { ali: { s: 10 } }, ...x.more } },
});
const Q = { phase: 'question', i: 0, startAt: NOW - 3000, endAt: NOW + 9000 };
let bad = 0, n = 0;
const ok = (want, name, r) => { n++; if (r.allowed !== want) { bad++; console.log('خطأ:', name, want ? '(كان يجب السماح)' : '(كان يجب المنع)', '\n', r.info); } };
const db = d => targaryen.database(rules, d, NOW);
const W = (d, u, p, v) => db(d).as(u).write(p, v), R = (d, u, p) => db(d).as(u).read(p), U = (d, u, v) => db(d).as(u).update('/', v);
const g = game(Q), lobby = game({ phase: 'lobby', i: -1 }), ans = c => ({ c, at: { '.sv': 'timestamp' } }), me = (x = {}) => ({ name: 'سارة', at: NOW, art: 'fish', on: true, ...x });

/* الأسرار */
ok(false, 'لاعب يقرأ الأجوبة الصحيحة', R(g, A, '/secret/g1'));
ok(false, 'منظّم آخر يقرأ الأجوبة', R(g, H2, '/secret/g1'));
ok(true, 'المنظّم يقرأ أجوبته', R(g, H, '/secret/g1'));
ok(false, 'لاعب يقرأ اختبارات المنظّم', R(g, A, '/quizzes/host'));
ok(false, 'لاعب يقرأ مجموعات المنظّم', R(g, A, '/groups/host'));
ok(false, 'لاعب يتصفّح كل الألعاب', R(g, A, '/games'));
ok(false, 'لاعب يتصفّح كل الرموز', R(g, A, '/pins'));
ok(false, 'زائر بلا هوية', R(g, null, '/games/g1/state'));
/* الإنشاء */
const make = u => ({ 'secret/g2': { host: u.uid, qs: [1] }, 'games/g2/host': u.uid, 'games/g2/meta': { title: 'ت' }, 'games/g2/state': { phase: 'lobby' }, 'pins/333333': { g: 'g2', host: u.uid, created: { '.sv': 'timestamp' } }, [`mine/${u.uid}/g2`]: { pin: '333333', created: NOW } });
ok(true, 'منظّم ينشئ لعبة', U(g, H2, make(H2)));
ok(false, 'ضيف ينشئ لعبة', U(g, A, make(A)));
ok(false, 'اختطاف رمز مستعمل', W(g, H2, '/pins/123456', { g: 'x', host: 'other', created: NOW }));
ok(true, 'إعادة استعمال رمز قديم', W(g, H2, '/pins/222222', { g: 'x', host: 'other', created: NOW }));
ok(true, 'المنظّم يحذف لعبته', U(g, H, { 'games/g1': null, 'secret/g1': null, 'pins/123456': null, 'mine/host/g1': null }));
ok(false, 'منظّم آخر يحذفها', W(g, H2, '/games/g1', null));
ok(true, 'حفظ اختبار', W(g, H, '/quizzes/host/y', { title: 'اختبار', qs: [1] }));
ok(false, 'ضيف يحفظ اختباراً', W(g, A, '/quizzes/ali/y', { title: 'اختبار', qs: [1] }));
/* الانضمام */
ok(true, 'انضمام', W(lobby, B, '/games/g1/players/sara', me()));
ok(true, 'انضمام متأخر', W(g, B, '/games/g1/players/sara', me({ team: 2 })));
ok(false, 'انضمام بعد القفل', W(game(Q, { meta: { locked: true } }), B, '/games/g1/players/sara', me()));
ok(true, 'عودة لاعب بعد القفل', W(game(Q, { meta: { locked: true } }), A, '/games/g1/players/ali', me()));
ok(false, 'عودة مُبعَد', W(game(Q, { more: { banned: { sara: true } } }), B, '/games/g1/players/sara', me()));
ok(false, 'انتحال لاعب آخر', W(g, B, '/games/g1/players/ali', me()));
ok(false, 'اسم طويل', W(g, B, '/games/g1/players/sara', me({ name: 'س'.repeat(21) })));
ok(false, 'حقل دخيل', W(g, B, '/games/g1/players/sara', me({ s: 9999 })));
ok(false, 'لعبة غير موجودة', W(g, B, '/games/zz/players/sara', me()));
ok(true, 'تحديث الحضور', W(g, A, '/games/g1/players/ali/on', false));
/* الإجابة والنقاط */
ok(true, 'إجابة في وقتها', W(g, A, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'إجابة ثانية', W(game(Q, { more: { answers: { q0: { ali: { c: 0, at: NOW - 10 } } } } }), A, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'تزوير وقت الإجابة', W(g, A, '/games/g1/answers/q0/ali', { c: 1, at: NOW - 2900 }));
ok(false, 'إجابة عن غيره', W(g, B, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'إجابة غير مشارك', W(g, B, '/games/g1/answers/q0/sara', ans(1)));
ok(false, 'إجابة سؤال آخر', W(g, A, '/games/g1/answers/q1/ali', ans(1)));
ok(false, 'إجابة بعد الوقت', W(game({ ...Q, endAt: NOW - 2000 }), A, '/games/g1/answers/q0/ali', ans(1)));
ok(true, 'إجابة بلا مؤقّت', W(game({ phase: 'question', i: 0, startAt: NOW - 900000 }), A, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'إجابة قبل البدء', W(game({ ...Q, startAt: NOW + 2500 }), A, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'إجابة بعد كشف الجواب', W(game({ ...Q, phase: 'reveal' }), A, '/games/g1/answers/q0/ali', ans(1)));
ok(false, 'خيار خارج الحدود', W(g, A, '/games/g1/answers/q0/ali', ans(7)));
ok(false, 'لاعب يرى إجابة غيره', R(game(Q, { more: { answers: { q0: { ali: { c: 1, at: NOW } } } } }), B, '/games/g1/answers/q0/ali'));
ok(true, 'المنظّم يرى الإجابات', R(g, H, '/games/g1/answers/q0'));
ok(false, 'لاعب يرفع نقاطه', W(g, A, '/games/g1/scores/ali/s', 99999));
ok(false, 'لاعب يغيّر حال اللعبة', W(g, A, '/games/g1/state/phase', 'end'));
ok(true, 'المنظّم يكتب النقاط والحال', U(g, H, { 'games/g1/scores': { ali: { s: 900 } }, 'games/g1/state': { phase: 'reveal', i: 0, correct: 1 } }));
ok(true, 'المنظّم يُبعد لاعباً', U(g, H, { 'games/g1/players/ali': null, 'games/g1/banned/ali': true }));
console.log(`قواعد الحماية: ${n} حالة، أخطاء: ${bad}`);
process.exit(bad ? 1 : 0);
