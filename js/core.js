/* مَعين — النواة: سجلّ الأبواب، المذاهب، وحفظ التقدّم.
   لإضافة باب جديد: أنشئ ملفاً في data/ يستدعي Fiqh.door({...}) ثم أضفه إلى index.html. */
(() => {
  const MADHHABS = [
    { k: 'h', name: 'الحنفية', one: 'حنفي', imam: 'الإمام أبو حنيفة النعمان', years: '80–150 هـ' },
    { k: 'm', name: 'المالكية', one: 'مالكي', imam: 'الإمام مالك بن أنس', years: '93–179 هـ' },
    { k: 's', name: 'الشافعية', one: 'شافعي', imam: 'الإمام محمد بن إدريس الشافعي', years: '150–204 هـ' },
    { k: 'b', name: 'الحنابلة', one: 'حنبلي', imam: 'الإمام أحمد بن حنبل', years: '164–241 هـ' },
  ];

  const doors = [];
  const soon = [];

  const KEY = 'maeen.v1';
  const fresh = () => ({ drops: 0, st: {}, badges: [], streak: 0, last: '', mad: 'all', solo: false, sound: true, daily: '' });
  let state = fresh();
  try { state = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* تخزين معطّل: نكمل دون حفظ */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* كذلك */ } };

  const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  /* العدد مع معدوده: مفرد، مثنى، جمع، تمييز منصوب */
  const NOUN = {
    day: ['يوم واحد', 'يومان', 'أيام', 'يوماً'], hour: ['ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'],
    man: ['رجل واحد', 'رجلان', 'رجال', 'رجلاً'], drop: ['قطرة واحدة', 'قطرتان', 'قطرات', 'قطرة'],
    station: ['محطة واحدة', 'محطتان', 'محطات', 'محطة'],
    phrase: ['جملة واحدة', 'جملتان', 'جمل', 'جملة'], takbir: ['تكبيرة واحدة', 'تكبيرتان', 'تكبيرات', 'تكبيرة'],
  };
  const num = (n, k) => { const [a, b, c, d] = NOUN[k]; return n === 1 ? a : n === 2 ? b : `${n} ${n >= 3 && n <= 10 ? c : d}`; };

  window.Fiqh = {
    num,
    MADHHABS, doors, soon,
    door(d) { doors.push(d); d.stations.forEach(s => { s.door = d; }); },
    comingSoon(list) { soon.push(...list); },
    stations: () => doors.flatMap(d => d.stations),
    find: id => doors.flatMap(d => d.stations).find(s => s.id === id),
    /** نتيجة واحدة للمذاهب الأربعة */
    all: (tone, label, text = '') => Object.fromEntries(MADHHABS.map(m => [m.k, [tone, label, text]])),
    get state() { return state; },
    save, today,
    reset() { state = fresh(); save(); },
  };
})();
