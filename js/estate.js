/* حاسبة المواريث: كسور صحيحة بلا تقريب.
   الورثة المدعومون: husband, wife, father, mother, nana (أم الأم), son, daughter, brother, sister (أشقاء), maternal (إخوة لأم).
   Estate.solve(heirs, madhhab) → { shares: [{k, n, f:[بسط, مقام], why}], rest:[..], notes:[..], blocked:[k..] } */
(() => {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const fr = (a, b = 1) => { const g = gcd(a, b) || 1; return [a / g, b / g]; };
  const add = (x, y) => fr(x[0] * y[1] + y[0] * x[1], x[1] * y[1]);
  const sub = (x, y) => fr(x[0] * y[1] - y[0] * x[1], x[1] * y[1]);
  const mul = (x, y) => fr(x[0] * y[0], x[1] * y[1]);
  const div = (x, y) => fr(x[0] * y[1], x[1] * y[0]);
  const ONE = fr(1), ZERO = fr(0);
  const cmp = (x, y) => Math.sign(x[0] * y[1] - y[0] * x[1]);

  const ORDER = ['husband', 'wife', 'father', 'mother', 'nana', 'son', 'daughter', 'brother', 'sister', 'maternal'];

  function solve(h, mad) {
    const n = Object.fromEntries(ORDER.map(k => [k, h[k] || 0]));
    if (n.husband) n.wife = 0;
    const desc = n.son + n.daughter > 0, sibs = n.brother + n.sister + n.maternal;
    const blocked = [], notes = [];
    const block = (k, by) => { if (n[k]) { blocked.push([k, by]); n[k] = 0; } };
    if (n.mother) block('nana', 'الأم');
    if (n.father) ['brother', 'sister', 'maternal'].forEach(k => block(k, 'الأب'));
    else {
      if (n.son) ['brother', 'sister'].forEach(k => block(k, 'الابن'));
      if (desc) block('maternal', 'الفرع الوارث');
    }

    const f = {}, why = {};
    const give = (k, a, b, t) => { f[k] = fr(a, b); why[k] = t; };
    if (n.husband) desc ? give('husband', 1, 4, 'الربع لوجود الفرع الوارث') : give('husband', 1, 2, 'النصف لعدم الفرع الوارث');
    if (n.wife) desc ? give('wife', 1, 8, 'الثمن لوجود الفرع الوارث') : give('wife', 1, 4, 'الربع لعدم الفرع الوارث');
    if (n.daughter && !n.son) n.daughter === 1 ? give('daughter', 1, 2, 'النصف للبنت الواحدة') : give('daughter', 2, 3, 'الثلثان للبنتين فأكثر');
    if (n.father && desc) give('father', 1, 6, 'السدس مع الفرع الوارث');
    if (n.mother) {
      if (desc) give('mother', 1, 6, 'السدس لوجود الفرع الوارث');
      else if (sibs >= 2) give('mother', 1, 6, 'السدس لوجود جمع من الإخوة');
      else if (n.father && (n.husband || n.wife)) {
        f.mother = mul(sub(ONE, f.husband || f.wife), fr(1, 3)); why.mother = 'ثلث الباقي، وهي المسألة العُمريّة';
      } else give('mother', 1, 3, 'الثلث لعدم الفرع والجمع من الإخوة');
    }
    if (n.nana) give('nana', 1, 6, 'السدس للجدة');
    if (n.maternal) n.maternal === 1 ? give('maternal', 1, 6, 'السدس للواحد') : give('maternal', 1, 3, 'الثلث بالتساوي بينهم');
    if (n.sister && !n.brother && !desc) n.sister === 1 ? give('sister', 1, 2, 'النصف للأخت الواحدة') : give('sister', 2, 3, 'الثلثان للأختين فأكثر');

    let sum = Object.values(f).reduce(add, ZERO), rest = sub(ONE, sum);

    if (cmp(sum, ONE) > 0) {
      for (const k in f) f[k] = div(f[k], sum);
      notes.push('عالت المسألة: زادت الفروض على التركة فنقص كل نصيب بنسبته.');
      rest = ZERO;
    }
    /* العصبة */
    const residue = (pairs, t) => {
      const parts = pairs.reduce((a, [k, w]) => a + n[k] * w, 0);
      pairs.forEach(([k, w]) => { if (n[k]) { f[k] = mul(rest, fr(n[k] * w, parts)); why[k] = t; } });
      rest = ZERO;
    };
    if (n.son) residue([['son', 2], ['daughter', 1]], n.daughter ? 'الباقي تعصيباً، للذكر مثل حظ الأنثيين' : 'الباقي تعصيباً');
    else if (n.father) { if (rest[0]) { why.father = f.father ? 'السدس فرضاً والباقي تعصيباً' : 'الباقي تعصيباً'; f.father = add(f.father || ZERO, rest); rest = ZERO; } }
    else if (n.brother) {
      if (!rest[0]) {
        const shared = n.husband && (n.mother || n.nana) && n.maternal >= 2 && (mad === 'm' || mad === 's');
        if (shared) {
          const t = f.maternal, all = n.maternal + n.brother + n.sister;
          ['maternal', 'brother', 'sister'].forEach(k => { if (n[k]) { f[k] = mul(t, fr(n[k], all)); why[k] = 'يشتركون في الثلث بالتساوي، وهي المشتركة'; } });
          notes.push('المسألة المشتركة: شارك الأشقاء الإخوة لأم في الثلث.');
        } else ['brother', 'sister'].forEach(k => { if (n[k]) { f[k] = ZERO; why[k] = 'عصبة لم يبقَ لهم شيء'; } });
      } else residue([['brother', 2], ['sister', 1]], n.sister ? 'الباقي تعصيباً، للذكر مثل حظ الأنثيين' : 'الباقي تعصيباً');
    } else if (n.sister && desc) {
      if (rest[0]) residue([['sister', 1]], 'الباقي تعصيباً مع البنات');
      else { f.sister = ZERO; why.sister = 'عصبة لم يبقَ لها شيء'; }
    }

    if (rest[0]) {
      const owners = Object.keys(f).filter(k => k !== 'husband' && k !== 'wife');
      if ((mad === 'h' || mad === 'b') && owners.length) {
        const base = owners.reduce((a, k) => add(a, f[k]), ZERO);
        owners.forEach(k => { f[k] = add(f[k], mul(rest, div(f[k], base))); why[k] += '، ثم نصيبه من الردّ'; });
        notes.push('رُدّ الباقي على أصحاب الفروض غير الزوجين.');
        rest = ZERO;
      } else if (owners.length) notes.push('الباقي لبيت المال في أصل المذهب، وأفتى المتأخرون بالردّ عند عدم انتظامه.');
      else if (Object.keys(f).length) notes.push('الباقي لبقية الأقارب الذين لم يُذكروا هنا، أو لبيت المال.');
    }
    return { shares: ORDER.filter(k => f[k]).map(k => ({ k, n: n[k], f: f[k], why: why[k] })), rest, notes, blocked };
  }

  window.Estate = { solve, ORDER, fr, add };
})();
