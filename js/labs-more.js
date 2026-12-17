/* مشاهد ومختبرات الأبواب المضافة */
(() => {
  const { C } = Art;
  const { MADHHABS } = Fiqh;
  const $ = (s, e) => e.querySelector(s);
  const inner = n => Art.icon(n).replace(/<\/?svg[^>]*>/g, '');
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const COL = { co: C.co, tq: C.tq, rd: C.rd, gd: C.gd, sh: '#a9bbd0' };
  const ink = k => k === 'gd' || k === 'sh' ? C.cd : '#fff';

  Object.assign(Labs.scenes, {
    /* رسم كبير مع تعليق */
    show(v, lab) {
      const [icon, cap] = lab.show(v);
      return svg(400, 290, `<circle cx="200" cy="128" r="112" fill="${C.tl}" opacity=".55"/><g transform="translate(104 34) scale(1.92)">${inner(icon)}</g><text x="200" y="272" text-anchor="middle" font-size="20" font-weight="700" fill="${C.cd}">${cap}</text>`, cap);
    },
    /* مقياس له عتبات */
    gauge(v, lab) {
      const g = lab.gauge(v), W = 500, x = n => 550 - Math.min(1, n / g.max) * W, over = g.marks.length && g.val >= g.marks[0][0];
      let last = 999, row = 0;
      return svg(600, 270, `<g transform="translate(232 6) scale(1.36)">${inner(g.icon)}</g>
        <path d="M50 184H550" stroke="#d5e3ee" stroke-width="26" stroke-linecap="round"/><path d="M550 184H${x(g.val)}" stroke="${over ? C.tq : C.gd}" stroke-width="26" stroke-linecap="round"/>
        ${g.marks.map(([n, t]) => { const px = x(n); row = last - px < 74 && !row ? 1 : 0; last = px; return `<path d="M${px} 166v36" stroke="${C.rd}" stroke-width="4"/><text x="${px}" y="${226 + row * 24}" text-anchor="middle" font-size="17" fill="${C.cd}">${t}</text>`; }).join('')}
        <circle cx="${x(g.val)}" cy="184" r="17" fill="#fff" stroke="${C.co}" stroke-width="5"/>`, `${g.val} ${g.unit}`);
    },
    /* شرائح متناسبة */
    blocks(v, lab) {
      const b = lab.blocks(v), sum = b.reduce((a, q) => a + q[1], 0);
      return `<div class="blocks">${b.map(([t, n, k]) => `<div style="flex:${Math.max(n / sum, .12)};background:${COL[k]};color:${ink(k)}">${t}</div>`).join('')}</div>`;
    },
    /* تبادل سلعتين */
    swap(v, lab) {
      const s = lab.swap(v), side = (x, g, big) => `<circle cx="${x}" cy="118" r="84" fill="#fff"/><g transform="translate(${x - (big ? 62 : 50)} ${118 - (big ? 62 : 50)}) scale(${big ? 1.24 : 1})">${inner(g[1])}</g><text x="${x}" y="236" text-anchor="middle" font-size="22" font-weight="700" fill="${C.cd}">${g[0]}</text>`;
      return svg(600, 270, side(470, s.a, s.more) + side(130, s.b, false) + `<path d="M352 96H250M250 96l16-14M250 96l16 14" fill="none" stroke="${C.co}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M250 146H352M352 146l-16-14M352 146l-16 14" fill="none" stroke="${s.late ? C.rd : C.co}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" ${s.late ? 'stroke-dasharray="4 13"' : ''}/><text x="301" y="190" text-anchor="middle" font-size="18" fill="${s.late ? C.rd : C.cd}">${s.late ? 'مؤجّل' : 'يداً بيد'}</text>`, `${s.a[0]} مقابل ${s.b[0]}`);
    },
    tawaf({ n }) {
      const cx = 200, cy = 140, pts = [];
      for (let a = 0; a <= n * 360; a += 6) { const t = -a * Math.PI / 180 + Math.PI * .25, R = 62 + a / 360 * 9.5; pts.push(`${(cx + Math.cos(t) * R * 1.35).toFixed(1)} ${(cy + Math.sin(t) * R).toFixed(1)}`); }
      const [ex, ey] = pts.at(-1).split(' ');
      return svg(400, 290, `<ellipse cx="${cx}" cy="${cy}" rx="192" ry="138" fill="#fff"/><path d="M${pts.join('L')}" fill="none" stroke="${C.tq}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(${cx - 52} ${cy - 58}) scale(1.04)">${inner('kaaba')}</g><circle cx="${ex}" cy="${ey}" r="9" fill="${C.rd}"/><text x="384" y="278" text-anchor="start" font-size="20" font-weight="700" fill="${C.cd}">${n} من 7</text>`, `${n} أشواط حول الكعبة`);
    },
  });

  /* خريطة المشاعر: الموضع الحالي والمسار إليه */
  const PLACE = { makkah: [66, 92, 'مكة', 'kaaba'], mina: [190, 130, 'منى', 'tent'], jamarat: [134, 206, 'الجمرات', 'columns'], muzdalifah: [270, 196, 'مزدلفة', 'hilal'], arafah: [338, 100, 'عرفة', 'arafah'], miqat: [66, 282, 'الميقات', 'compassmap'] };
  Labs.figures.map = el => {
    let from = null;
    return p => {
      const [x, y] = PLACE[p], a = from && from !== p ? PLACE[from] : null;
      from = p;
      el.innerHTML = `<svg viewBox="0 0 400 340" role="img" aria-label="خريطة المشاعر، الموضع الحالي ${PLACE[p][2]}"><path d="M-300 260C-200 220-80 270 0 250C60 226 120 262 200 244S340 270 400 236C480 210 600 270 700 240V400H-300Z" fill="${C.sn}" opacity=".75"/><path d="M66 282C20 220 24 140 66 92S150 100 190 130 290 60 338 100 300 170 270 196 180 230 134 206 80 150 66 92" fill="none" stroke="#fff" stroke-width="7" opacity=".5" stroke-dasharray="1 13" stroke-linecap="round"/>
        ${a ? `<path class="trip" d="M${a[0]} ${a[1]}Q${(a[0] + x) / 2} ${Math.min(a[1], y) - 44} ${x} ${y}" fill="none" stroke="${C.rd}" stroke-width="6" stroke-linecap="round"/>` : ''}
        ${Object.entries(PLACE).map(([k, [px, py, t, ic]]) => { const on = k === p, s = on ? .7 : .42; return `<g><circle cx="${px}" cy="${py}" r="${on ? 45 : 28}" fill="#fff" ${on ? `stroke="${C.rd}" stroke-width="5"` : ''}/><g transform="translate(${px - 50 * s} ${py - 50 * s}) scale(${s})">${inner(ic)}</g><text x="${px}" y="${py + (on ? 66 : 46)}" text-anchor="middle" font-size="${on ? 20 : 16}" font-weight="700" fill="${C.cd}">${t}</text></g>`; }).join('')}</svg>`;
    };
  };

  /* ───── شجرة التركة ───── */
  const HEIR = {
    husband: ['الزوج', 1, 'm'], wife: ['الزوجة', 4, 'f', 'الزوجات'], father: ['الأب', 1, 'm'], mother: ['الأم', 1, 'f'], nana: ['أم الأم', 1, 'f'],
    son: ['ابن', 9, 'm', 'الأبناء'], daughter: ['بنت', 9, 'f', 'البنات'], brother: ['أخ شقيق', 9, 'm', 'الإخوة الأشقاء'], sister: ['أخت شقيقة', 9, 'f', 'الأخوات الشقيقات'], maternal: ['أخ أو أخت لأم', 9, 'n', 'الإخوة لأم'],
  };
  const HC = { husband: '#1c3f94', wife: '#b5301e', father: '#0d7481', mother: '#a35a00', nana: '#7d5a9b', son: '#2c6b4a', daughter: '#c2466b', brother: '#4a67b8', sister: '#8a5a38', maternal: '#5c6b80' };
  const SPOT = { nana: [330, 50], father: [140, 92], mother: [255, 92], husband: [330, 178], wife: [330, 178], brother: [66, 148], sister: [66, 228], maternal: [66, 68], son: [150, 292], daughter: [260, 292] };
  const PRE = {
    family: ['أسرة', { wife: 1, mother: 1, son: 2, daughter: 1 }], umariyyah: ['العُمريّة', { husband: 1, father: 1, mother: 1 }], daughters: ['بنات وأخ', { wife: 1, daughter: 2, brother: 1 }], kalalah: ['بلا والد ولا ولد', { wife: 1, brother: 1, sister: 2, maternal: 1 }],
    awl: ['العَوْل', { husband: 1, sister: 2 }], minbariyyah: ['المنبرية', { wife: 1, father: 1, mother: 1, daughter: 2 }], radd: ['الردّ', { mother: 1, daughter: 1 }], mushtarakah: ['المشتركة', { husband: 1, mother: 1, maternal: 2, brother: 1 }],
  };
  const money = n => Math.round(n).toLocaleString('en-US');

  Labs.estate = (el, lab, ctx) => {
    let h = { ...lab.heirs }, sum = 120000, mad = Fiqh.state.mad === 'all' ? 'h' : Fiqh.state.mad, moves = 0;
    el.innerHTML = `<div class="estate"><div class="es-top"><div class="chips">${lab.presets.map(k => `<button type="button" data-p="${k}">${PRE[k][0]}</button>`).join('')}<button type="button" data-p="">ابدأ فارغاً</button></div><label class="sum">صافي التركة<input type="number" inputmode="numeric" min="0" step="1000" value="${sum}" id="estate-${lab.presets[0]}"></label></div>${Labs.madTabs(mad)}<div class="es"><div class="picks"></div><div class="fam"></div></div><div class="res-e" aria-live="polite"></div></div>`;
    const draw = () => {
      const x = Estate.solve(h, mad), share = Object.fromEntries(x.shares.map(s => [s.k, s]));
      $('.picks', el).innerHTML = Estate.ORDER.map(k => `<div class="pk${h[k] ? ' on' : ''}"><span><i style="background:${HC[k]}"></i>${HEIR[k][0]}</span><button type="button" data-h="${k}" data-d="-1" aria-label="أنقص ${HEIR[k][0]}" ${h[k] ? '' : 'disabled'}>−</button><b>${h[k] || 0}</b><button type="button" data-h="${k}" data-d="1" aria-label="أضف ${HEIR[k][0]}" ${(h[k] || 0) >= HEIR[k][1] ? 'disabled' : ''}>+</button></div>`).join('');
      const cx = 198, cy = 186;
      $('.fam', el).innerHTML = `<svg viewBox="0 0 396 350" role="img" aria-label="شجرة الورثة">${Object.keys(SPOT).filter(k => h[k]).map(k => { const [a, b] = SPOT[k]; return `<path d="M${cx} ${cy}Q${(cx + a) / 2} ${cy} ${a} ${b}" fill="none" stroke="${share[k] && share[k].f[0] ? HC[k] : '#b9c6d6'}" stroke-width="${share[k] ? 4 + 22 * share[k].f[0] / share[k].f[1] : 3}" stroke-linecap="round" ${share[k] && share[k].f[0] ? '' : 'stroke-dasharray="3 9"'}/>`; }).join('')}
        <circle cx="${cx}" cy="${cy}" r="35" fill="${C.cd}"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#fff" font-size="16" font-weight="700">المتوفّى</text>
        ${Object.keys(SPOT).filter(k => h[k]).map(k => { const [a, b] = SPOT[k], s = share[k], live = s && s.f[0]; return `<g><circle cx="${a}" cy="${b}" r="31" fill="${live ? HC[k] : '#fff'}" stroke="${live ? '#fff' : '#b9c6d6'}" stroke-width="3"/><text x="${a}" y="${b + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${live ? '#fff' : '#5c6b80'}">${live ? `${s.f[0]}/${s.f[1]}` : s ? '0' : 'حُجب'}</text><text x="${a}" y="${b + 49}" text-anchor="middle" font-size="14" fill="${C.cd}">${h[k] > 1 ? `${HEIR[k][3]} ${h[k]}` : HEIR[k][0]}</text></g>`; }).join('')}</svg>`;
      const paid = x.shares.filter(s => s.f[0]), rest = x.rest[0] / x.rest[1];
      $('.res-e', el).innerHTML = x.shares.length || x.blocked.length ? `<div class="stack-bar">${paid.map(s => `<i style="flex:${s.f[0] / s.f[1]};background:${HC[s.k]}"></i>`).join('')}${rest > 0 ? `<i style="flex:${rest};background:#d3deea"></i>` : ''}</div>
        <ul class="sh">${x.shares.map(s => { const v = sum * s.f[0] / s.f[1]; return `<li style="--k:${HC[s.k]}"><b>${s.n > 1 ? `${HEIR[s.k][3]} (${s.n})` : HEIR[s.k][0]}</b><em>${s.f[0] ? `${s.f[0]}/${s.f[1]}` : 'لا شيء'}</em><span>${money(v)}${s.n > 1 && v ? `<small>لكل واحد ${money(v / s.n)}</small>` : ''}</span><p>${s.why}</p></li>`; }).join('')}${rest > 0 ? `<li style="--k:#8c9db3"><b>الباقي</b><em>${x.rest.join('/')}</em><span>${money(sum * rest)}</span><p>لا صاحب له من الورثة المذكورين</p></li>` : ''}${x.blocked.map(([k, by]) => `<li class="off"><b>${HEIR[k][0]}</b><em>محجوب</em><span></span><p>حجبه وجود ${by}</p></li>`).join('')}</ul>${x.notes.map(n => `<p class="tip"><b>${MADHHABS.find(m => m.k === mad).name}:</b> ${n}</p>`).join('')}` : '<p class="tip">أضف أول وارث لتبدأ القسمة.</p>';
      el.querySelectorAll('[data-mad]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mad === mad));
    };
    const moved = () => { draw(); ctx.sound('tap'); if (++moves === 3) ctx.done(); };
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mad) mad = b.dataset.mad;
      else if ('p' in b.dataset) h = b.dataset.p ? { ...PRE[b.dataset.p][1] } : {};
      else if (b.dataset.h) {
        const k = b.dataset.h, key = `[data-h="${k}"][data-d="${b.dataset.d}"]`;
        h[k] = (h[k] || 0) + +b.dataset.d;
        if (k === 'husband' && h[k]) h.wife = 0; if (k === 'wife' && h[k]) h.husband = 0;
        moved(); $(key, el)?.focus({ preventScroll: true }); return;
      } else return;
      moved();
    });
    $('.sum input', el).addEventListener('input', e => { sum = Math.max(0, +e.target.value || 0); draw(); });
    draw();
  };
})();
