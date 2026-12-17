/* المختبرات التفاعلية. كل نوع دالة: (العنصر، بيانات المختبر، السياق ctx)
   ctx.done() تُستدعى حين يجرّب المتعلّم ما يكفي لنيل نجمة «جرّب». */
(() => {
  const { MADHHABS } = Fiqh;
  const { C } = Art;
  const $ = (s, e) => e.querySelector(s);
  const $$ = (s, e) => [...e.querySelectorAll(s)];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const focus = () => Fiqh.state.mad;

  const MARK = { ok: 'M5 13l5 5L20 7', mid: 'M5 12h14', no: 'M6 6l12 12M18 6L6 18' };
  /* مذهب المتعلّم أولاً، وعند «مذهبي وحده» تُطوى بقية الأقوال */
  let restOpen = false;
  document.addEventListener('toggle', e => { if (e.target.matches?.('.out .rest')) restOpen = e.target.open; }, true);
  const verdicts = r => {
    const card = m => {
      const [tone, label, text = ''] = r[m.k];
      return `<li class="${tone}${focus() === m.k ? ' mine' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MARK[tone]}"/></svg><div><small>${m.name}</small><b>${label}</b>${text ? `<p>${text}</p>` : ''}</div></li>`;
    };
    const mine = MADHHABS.filter(m => m.k === focus()), rest = MADHHABS.filter(m => m.k !== focus());
    if (mine.length && Fiqh.state.solo) return `<ul class="ver one">${mine.map(card).join('')}</ul><details class="rest"${restOpen ? ' open' : ''}><summary><span>أقوال بقية المذاهب</span></summary><ul class="ver three">${rest.map(card).join('')}</ul></details>`;
    return `<ul class="ver">${[...mine, ...rest].map(card).join('')}</ul>`;
  };
  const madTabs = sel => `<div class="seg" role="group" aria-label="المذهب">${MADHHABS.map(m => `<button type="button" data-mad="${m.k}" aria-pressed="${m.k === sel}">${m.name}</button>`).join('')}</div>`;

  /* ───── المشاهد ───── */
  const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

  const scenes = {
    water(v) {
      const col = v.add === 'saffron' ? (v.chg === 'yes' ? '#f0a72c' : '#a9dcc4') : v.add === 'najas' ? (v.chg === 'yes' ? '#8d8b3a' : '#79cdd3') : v.add === 'algae' ? '#6fbfa0' : v.add === 'used' ? '#b4dbe0' : '#5fd0d8';
      const deep = mix(col, '#0d4f6b', .4);
      const V = {
        jug: ['M170 90H230L236 130C272 156 268 236 238 258H162C132 236 128 156 164 130Z', 150],
        bucket: ['M120 110H280L258 260H142Z', 140],
        tank: ['M70 70H330V262H70Z', 105],
        pool: ['M10 150H390L360 262H40Z', 168],
      }[v.size];
      const top = V[1];
      const small = v.size === 'jug' ? .6 : 1;
      const things = {
        none: '',
        algae: [[-50, 30], [-10, 60], [40, 40], [20, 85], [-35, 80]].map(([x, y]) => `<path d="M${200 + x * small} ${top + y + 12}q-6-12 0-22t0-20" fill="none" stroke="#2f7d55" stroke-width="5" stroke-linecap="round"/>`).join(''),
        saffron: [[-45, 25], [-12, 55], [35, 30], [18, 75], [-30, 85], [48, 62]].map(([x, y]) => `<path d="M${200 + x * small} ${top + y}q8 6 4 16" fill="none" stroke="${C.rd}" stroke-width="3.5" stroke-linecap="round"/>`).join(''),
        najas: `<g class="fall">${Art.drop(200, top - 34, 1.3, '#b9a12b')}</g><ellipse cx="200" cy="${top + 18}" rx="${26 * small}" ry="8" fill="#8d8b3a" opacity=".75"/>`,
        dog: `<g transform="translate(${v.size === 'pool' ? 110 : 200} ${top - 62})"><path d="M-34-20C-34-44 34-44 34-20C38 10 20 22 14 40H-14C-20 22-38 10-34-20Z" fill="#a87a50"/><path d="M-34-26C-56-28-54 16-40 18C-34 4-34-12-30-28Z M34-26C56-28 54 16 40 18C34 4 34-12 30-28Z" fill="#6d4429"/><ellipse cx="0" cy="22" rx="13" ry="9" fill="#2b2a33"/><circle cx="-13" cy="-8" r="4" fill="#2b2a33"/><circle cx="13" cy="-8" r="4" fill="#2b2a33"/><path d="M-6 38H6V62a6 6 0 0 1-12 0Z" fill="#e0705f"/></g>`,
        cat: `<g transform="translate(${v.size === 'pool' ? 110 : 200} ${top - 54})"><path d="M-32-18-28-46-10-34H10L28-46 32-18C36 14 18 34 0 34S-36 14-32-18Z" fill="#7d8aa0"/><path d="M28-46 32-18C36 14 18 34 0 34C18 20 22-10 10-34Z" fill="#5f6c83"/><path d="M-5 8H5L0 14Z" fill="#e9a79b"/><ellipse cx="-12" cy="-6" rx="4" ry="6" fill="#e8d25a"/><ellipse cx="12" cy="-6" rx="4" ry="6" fill="#e8d25a"/><path d="M-14 14-40 10M-14 18-38 22M14 14 40 10M14 18 38 22" stroke="#fff" stroke-width="2"/></g>`,
        used: [[-24, -60], [6, -78], [26, -48]].map(([x, y], i) => `<g class="fall" style="animation-delay:${i * .25}s">${Art.drop(200 + x, top + y, .9, '#b4dbe0')}</g>`).join(''),
      }[v.add];
      const front = ['dog', 'cat'].includes(v.add) ? things : '', inside = front ? '' : things;
      return svg(400, 290, `<defs><clipPath id="ves"><path d="${V[0]}"/></clipPath></defs><ellipse cx="200" cy="268" rx="170" ry="10" fill="#0b1d4a" opacity=".14"/>
        <path d="${V[0]}" fill="#fff" opacity=".55"/>
        <g clip-path="url(#ves)"><rect y="${top}" width="400" height="200" fill="${col}"/><path d="M210 ${top}H400V300H240Q270 220 210 ${top}Z" fill="${deep}" opacity=".35"/><path class="wave" d="M-80 ${top}q20-9 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0V${top + 12}H-80Z" fill="#fff" opacity=".5"/>${inside}</g>
        <path d="${V[0]}" fill="none" stroke="${C.co}" stroke-width="7" stroke-linejoin="round"/>${v.size === 'bucket' ? `<path d="M120 110C120 20 280 20 280 110" fill="none" stroke="${C.gy}" stroke-width="5"/>` : ''}${front}`, 'وعاء ماء بحسب اختيارك');
    },

    time({ t }, lab) {
      const T = lab.T, sky = [[260, '#0c1c4d'], [T.fajr, '#24408f'], [T.rise, '#f2a56b'], [470, '#6cc5e0'], [T.noon, '#4fb8e2'], [T.asr2, '#79c4d8'], [T.set, '#e9794c'], [T.red, '#4a3a80'], [T.third, '#0c1c4d'], [1740, '#24408f']];
      let i = sky.findIndex(s => s[0] >= t); i = Math.max(1, i);
      const col = mix(sky[i - 1][1], sky[i][1], Math.min(1, Math.max(0, (t - sky[i - 1][0]) / (sky[i][0] - sky[i - 1][0]))));
      const day = t >= T.rise && t <= T.set, f = (t - T.rise) / (T.set - T.rise);
      /* الشرق يميناً */
      const a = Math.PI * f, x = 300 + Math.cos(a) * 250, y = 232 - Math.sin(a) * 190;
      const pts = [[T.rise, -6], [T.rise + 60, -2.2], [T.noon, 0], [T.asr1, 1], [T.asr2, 2], [T.set, 6]];
      let k = Math.max(1, pts.findIndex(q => q[0] >= t)), sh = 0;
      if (day) sh = pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * (t - pts[k - 1][0]) / (pts[k][0] - pts[k - 1][0]);
      const base = 300, H = 56, zawal = 10, len = (Math.abs(sh) * H + zawal) * (sh < 0 ? -1 : 1);
      const ticks = day ? [1, 2].map(n => `<path d="M${base + n * H + zawal} 246v12" stroke="#fff" stroke-width="3"/><text x="${base + n * H + zawal}" y="278" text-anchor="middle" fill="#fff" font-size="15">${n === 1 ? 'مثل' : 'مثلان'}</text>`).join('') : '';
      const stars = !day ? [[60, 40], [130, 90], [220, 30], [370, 60], [450, 110], [540, 50]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="2.5" fill="#fff"/>`).join('') + `<path d="M470 40a26 26 0 1 0 24 36a21 21 0 1 1-24-36Z" fill="#fff3cf"/>` : '';
      return svg(600, 290, `<rect width="600" height="290" fill="${col}"/>${stars}<path d="M50 232A250 190 0 0 1 550 232" fill="none" stroke="#fff" opacity=".35" stroke-width="2" stroke-dasharray="4 8"/>${day ? `<circle cx="${x}" cy="${y}" r="30" fill="#ffdf7e" opacity=".35"/><circle cx="${x}" cy="${y}" r="19" fill="#ffd35c"/>` : ''}
        <path d="M0 232H600V290H0Z" fill="${mix('#c99a57', '#1b2450', day ? 0 : .7)}"/>${day ? `<path d="M${base - 4} 240H${base + 4}L${base + Math.max(-300, Math.min(300, len))} 250 ${base} 250Z" fill="#14224f" opacity=".65"/>` : ''}
        <path d="M${base - 4} 246V${246 - H}L${base} ${236 - H} ${base + 4} ${246 - H}V246Z" fill="${C.rd}"/>${ticks}<text x="582" y="222" text-anchor="end" direction="ltr" fill="#fff" font-size="15">المشرق</text><text x="18" y="222" text-anchor="start" direction="ltr" fill="#fff" font-size="15">المغرب</text>`, 'الشمس والشاخص وظله');
    },

    khuff(v) {
      const lim = v.who === 'res' ? 24 : 72, W = 520, x = h => 560 - h / 96 * W;
      return svg(600, 230, `<g transform="translate(225 0) scale(1.35)">${Art.icon('boot').replace(/<\/?svg[^>]*>/g, '')}</g>
        <path d="M40 165H560" stroke="${C.sh}" stroke-width="22" stroke-linecap="round"/><path d="M560 165H${x(Math.min(v.h, lim))}" stroke="${C.tq}" stroke-width="22" stroke-linecap="round"/>${v.h > lim ? `<path d="M${x(lim)} 165H${x(v.h)}" stroke="${C.rd}" stroke-width="22" stroke-linecap="round"/>` : ''}
        ${[0, 24, 48, 72, 96].map(h => `<path d="M${x(h)} 150v30" stroke="${h === lim ? C.rd : C.co}" stroke-width="${h === lim ? 5 : 2}"/><text x="${x(h)}" y="206" text-anchor="middle" font-size="16" fill="${C.cd}">${h === 0 ? 'الحدث' : 'يوم ' + h / 24}</text>`).join('')}<circle cx="${x(v.h)}" cy="165" r="15" fill="#fff" stroke="${C.co}" stroke-width="5"/>`, 'خط زمني لمدة المسح');
    },

    cast(v) {
      const big = v.over === 'yes', arm = v.limb === 'arm';
      const limb = arm
        ? `<path d="M30 110C120 90 220 96 320 108L320 168C220 182 120 186 30 170Z" fill="${C.sk}"/><path d="M316 106C350 92 380 88 400 78C412 74 416 90 404 98L382 112 438 108C452 108 452 124 438 126L450 130C460 134 456 148 444 148L436 150C442 158 436 166 426 164L350 176 316 170Z" fill="${C.sk}"/><path d="M30 170C120 186 220 182 320 168V148C220 160 120 164 30 150Z" fill="#a9714b"/>`
        : `<path d="M60 70C160 84 250 92 350 96V168C250 176 160 190 60 196Z" fill="${C.sk}"/><path d="M346 96C362 92 384 70 398 46C406 34 420 42 418 58L412 160C410 176 396 180 384 176L346 168Z" fill="${C.sk}"/><path d="M60 196C160 190 250 176 350 168V146C250 154 160 166 60 168Z" fill="#a9714b"/>`;
      const [a, b] = big ? [90, 320] : [165, 275];
      return svg(500, 250, `<ellipse cx="250" cy="226" rx="190" ry="10" fill="#0b1d4a" opacity=".13"/>${limb}<rect x="${a}" y="${arm ? 88 : 78}" width="${b - a}" height="${arm ? 98 : 112}" rx="16" fill="${C.wh}" stroke="${C.sh}" stroke-width="4"/>${Array.from({ length: Math.floor((b - a) / 24) }, (_, i) => `<path d="M${a + 18 + i * 24} ${arm ? 91 : 81}l8 ${arm ? 92 : 106}" stroke="${C.sh}" stroke-width="4"/>`).join('')}
        ${big ? `<path d="M165 ${arm ? 80 : 70}V200M275 ${arm ? 80 : 70}V200" stroke="${C.rd}" stroke-width="3" stroke-dasharray="7 7"/><text x="220" y="${arm ? 70 : 60}" text-anchor="middle" font-size="16" fill="${C.rdd || '#a92c1d'}">قدر الحاجة</text>` : ''}${v.pure === 'yes' ? Art.drop(60, 50, 1.2) + Art.drop(86, 40, .8) : `<path d="M44 34l34 34M78 34 44 68" stroke="${C.rd}" stroke-width="7" stroke-linecap="round"/>`}`, 'عضو عليه جبيرة');
    },

    hayd(v) {
      const n = v.kind === 'hayd' ? v.d : v.n, N = v.kind === 'hayd' ? 20 : 70, cols = v.kind === 'hayd' ? 10 : 14, marks = v.kind === 'hayd' ? [10, 15] : [40, 60];
      const s = 560 / cols, rad = s * .34, rows = N / cols;
      return svg(600, rows * s + 40, Array.from({ length: N }, (_, i) => {
        const x = 580 - s / 2 - (i % cols) * s, y = 20 + s / 2 + Math.floor(i / cols) * s, m = marks.includes(i + 1);
        return `<circle cx="${x}" cy="${y}" r="${rad}" fill="${i < n ? C.rd : '#fff'}" stroke="${m ? C.co : C.sh}" stroke-width="${m ? 5 : 2}"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="${cols > 10 ? 13 : 16}" fill="${i < n ? '#fff' : C.cd}">${i + 1}</text>`;
      }).join(''), `${n} من الأيام`);
    },

    qibla({ a }) {
      const R = 120, cx = 200, cy = 150, pt = (d, r = R) => [cx + Math.sin(d * Math.PI / 180) * r, cy - Math.cos(d * Math.PI / 180) * r];
      const [x1, y1] = pt(-45), [x2, y2] = pt(45), ok = Math.abs(a) < 45;
      return svg(400, 290, `<circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="${C.co}"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fff"/><path d="M${cx} ${cy}L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z" fill="${C.tl}"/><path d="M${cx} ${cy}V${cy - R}" stroke="${C.gd}" stroke-width="5"/>
        <g transform="translate(${cx - 22} ${cy - R - 26}) scale(.44)">${Art.icon('kaaba').replace(/<\/?svg[^>]*>/g, '')}</g>
        <g transform="rotate(${a} ${cx} ${cy})"><rect x="${cx - 27}" y="${cy - 46}" width="54" height="92" rx="5" fill="${C.rd}"/><rect x="${cx - 20}" y="${cy - 39}" width="40" height="78" rx="3" fill="none" stroke="${C.wh}" stroke-width="2.5"/><path d="M${cx} ${cy - 84}l13 22H${cx - 13}Z" fill="${ok ? C.tq : C.rd}"/><circle cx="${cx}" cy="${cy}" r="13" fill="${C.sk}"/><circle cx="${cx}" cy="${cy}" r="9" fill="${C.wh}"/></g>`, 'سجادة مصلٍّ واتجاهها من القبلة');
    },

    sahw({ k }) {
      const S = { doubt: ['ok', 'ok', 'ok', '?'], first: ['ok', '!', 'ok', 'ok'], extra: ['ok', 'ok', 'ok', 'ok', '+'], early: ['ok', 'ok', '-', '-'] }[k];
      const cap = { doubt: 'صليت الرابعة أم لا؟', first: 'بلا تشهد أول', extra: 'ركعة زائدة', early: 'لم تُصلَّ بعد' }[k];
      const w = 104, x0 = 300 + S.length * w / 2;
      return svg(600, 190, S.map((s, i) => {
        const x = x0 - (i + 1) * w + 8, f = { ok: C.tq, '?': C.gd, '!': C.gd, '+': C.rd, '-': '#fff' }[s];
        return `<rect x="${x}" y="40" width="${w - 16}" height="96" rx="8" fill="${f}" ${s === '-' ? `stroke="${C.gy}" stroke-width="3" stroke-dasharray="7 7"` : ''}/><text x="${x + w / 2 - 8}" y="101" text-anchor="middle" font-size="38" font-weight="700" fill="${s === '-' ? C.gy : '#fff'}">${s === '?' ? '؟' : i + 1}</text>`;
      }).join('') + `<text x="300" y="172" text-anchor="middle" font-size="19" fill="${C.cd}">${cap}</text>`, 'ركعات الصلاة');
    },

    rows({ g }) {
      const m = (x, y, c = '#fff', cap = C.co) => Art.man(x, y, 1.15, c, cap), w = (x, y) => `<g transform="translate(${x} ${y}) scale(1.15)"><path d="M-14 40C-14 12-12-10 0-10S14 12 14 40Z" fill="${C.rd}"/><circle cx="0" cy="1" r="6" fill="${C.sk}"/></g>`, b = (x, y) => Art.man(x, y + 8, .85, C.gd, C.td);
      const im = (x = 200) => m(x, 50, C.tl, C.cd), L = {
        '1m': im(170) + m(222, 56), '2m': im() + m(172, 130) + m(228, 130), '1w': im() + w(200, 130), 'mw': im(170) + m(222, 56) + w(196, 140),
        'mix': im() + [110, 155, 200, 245, 290].map(x => m(x, 108)).join('') + [132, 177, 223, 268].map(x => b(x, 164)).join('') + [110, 155, 200, 245, 290].map(x => w(x, 226)).join(''),
        'ww': w(200, 110) + [80, 120, 160, 240, 280, 320].map(x => w(x, 118)).join(''),
      }[g];
      return svg(400, 290, `<rect width="400" height="290" fill="${C.td}"/><path d="M0 0H400V22H236C236 8 220 4 200-8C180 4 164 8 164 22H0Z" fill="${C.wh}"/>${[96, 152, 208, 264].map(y => `<path d="M0 ${y}H400" stroke="#fff" opacity=".13" stroke-width="2"/>`).join('')}${L}`, 'مواضع المصلين');
    },

    travel({ km, d }) {
      const x = k => 560 - Math.min(1, k / 300) * 500;
      return svg(600, 210, `<rect width="600" height="210" fill="${C.tl}"/><circle cx="90" cy="46" r="20" fill="${C.gd}"/><path d="M0 130C120 96 220 120 330 112S520 92 600 124V210H0Z" fill="${C.sn}"/><path d="M${x(75)} 108H${x(90)}V184H${x(75)}Z" fill="${C.rd}" opacity=".28"/><path d="M560 160H60" stroke="#8a5a38" stroke-width="16" stroke-linecap="round"/><path d="M560 160H${x(km)}" stroke="${C.co}" stroke-width="16" stroke-linecap="round"/>
        <text x="${x(82)}" y="203" text-anchor="middle" font-size="15" fill="${C.cd}">حدّ القصر</text>
        <g transform="translate(528 94) scale(.6)">${Art.icon('home').replace(/<\/?svg[^>]*>/g, '')}</g><g transform="translate(${x(km) - 36} 78) scale(.72)">${Art.icon('caravan').replace(/<circle.*?\/>/, '').replace(/<path d="M0 72C.*?\/>/, '').replace(/<\/?svg[^>]*>/g, '')}</g>`, `مسافر على بُعد ${km} كيلومتراً`);
    },

    crowd({ n }) {
      const s = 46;
      return svg(600, 290, `<rect width="600" height="290" fill="${C.co}"/><g transform="translate(262 -4) scale(.62)">${Art.icon('minbar').replace(/<\/?svg[^>]*>/g, '')}</g>${Art.man(250, 18, .85, C.tl, C.cd)}${Array.from({ length: 49 }, (_, i) => {
        const x = 576 - (i % 13) * s + 0, y = 78 + Math.floor(i / 13) * 52;
        return i < n - 1 ? Art.man(x, y, .9, '#fff', [3, 12, 39].includes(i + 1) ? C.rd : C.tq) : `<circle cx="${x}" cy="${y + 20}" r="4" fill="#fff" opacity=".2"/>`;
      }).join('')}`, `${n} من المصلين`);
    },
  };

  /* ───── هيئات الصلاة: مفاصل تُحرَّك بسلاسة ───── */
  const POSE = {
    /* رأس، كتف، ورك، ركبة، كاحل، مرفق، كف */
    stand: [[155, 34], [158, 62], [160, 130], [158, 182], [160, 230], [163, 96], [158, 130]],
    takbir: [[155, 34], [158, 62], [160, 130], [158, 182], [160, 230], [138, 84], [136, 46]],
    qiyam: [[155, 34], [158, 62], [160, 130], [158, 182], [160, 230], [168, 98], [138, 100]],
    ruku: [[82, 120], [110, 118], [178, 126], [172, 182], [174, 230], [132, 152], [164, 176]],
    itidal: [[155, 34], [158, 62], [160, 130], [158, 182], [160, 230], [163, 96], [158, 130]],
    sujud: [[92, 216], [120, 196], [186, 168], [178, 226], [232, 228], [138, 218], [108, 231]],
    sit: [[170, 106], [174, 134], [184, 206], [130, 218], [188, 230], [166, 172], [138, 206]],
    tashahhud: [[170, 106], [174, 134], [184, 206], [130, 218], [188, 230], [166, 172], [138, 206]],
    salam: [[170, 106], [174, 134], [184, 206], [130, 218], [188, 230], [166, 172], [138, 206]],
  };
  function prayerFigure(el) {
    let cur = POSE.stand, raf = 0, end = 0;
    const draw = (j, name) => {
      const [h, s, hp, k, an, e, ha] = j, P = a => a.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L');
      const ang = Math.atan2(s[1] - h[1], s[0] - h[0]) * 180 / Math.PI - 90;
      el.innerHTML = `<svg viewBox="0 0 300 260" role="img" aria-label="مصلٍّ في هيئة ${name}">
        <path d="M20 236H280L292 248H8Z" fill="${C.rd}"/><path d="M8 248H292V253H8Z" fill="#a92c1d"/><path d="M34 239H70M90 239H210M230 239H266" stroke="#fff" opacity=".6" stroke-width="2"/>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M${an[0] + 4} ${an[1] + 2}L${an[0] - (name === 'sujud' ? 0 : 14)} ${an[1] + 3}" stroke="${C.sk}" stroke-width="10"/>
        <path d="M${P([s, hp])}" stroke="${C.wh}" stroke-width="42"/><path d="M${P([hp, k, an])}" stroke="${C.wh}" stroke-width="32"/>
        <path d="M${P([[s[0] + 10, s[1] + 2], [hp[0] + 10, hp[1] + 4]])}" stroke="${C.sh}" stroke-width="20"/><path d="M${P([[hp[0] + 8, hp[1] + 2], [k[0] + 7, k[1]], [an[0] + 7, an[1] - 2]])}" stroke="${C.sh}" stroke-width="14"/>
        <path d="M${P([h, s])}" stroke="#b27a52" stroke-width="13"/>
        <path d="M${P([s, e])}" stroke="#c3d6e6" stroke-width="20"/><path d="M${P([e, ha])}" stroke="#c3d6e6" stroke-width="15"/></g>
        <circle cx="${ha[0]}" cy="${ha[1]}" r="8" fill="${C.sk}"/>${name === 'tashahhud' ? `<path d="M${ha[0]} ${ha[1]}l-15-7" stroke="${C.sk}" stroke-width="5" stroke-linecap="round"/>` : ''}
        <g transform="translate(${h[0]} ${h[1]}) rotate(${ang})"><circle r="17" fill="${C.sk}"/><path d="M-17-3A17 17 0 0 1 17-3Z" fill="${C.co}"/></g>
        ${name === 'salam' ? `<path d="M${h[0] - 30} ${h[1] - 6}q30-34 60 0M${h[0] + 30} ${h[1] - 6}l-2-13M${h[0] + 30} ${h[1] - 6}l-13-1" fill="none" stroke="${C.rd}" stroke-width="4" stroke-linecap="round"/>` : ''}</svg>`;
    };
    draw(cur, 'stand');
    return name => {
      const from = cur, to = POSE[name], t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 650;
      cancelAnimationFrame(raf);
      const tick = now => {
        if (!el.isConnected) return;
        const u = Math.min(1, Math.max(0, (now - t0) / ms)), z = u * u * (3 - 2 * u);
        cur = from.map((q, i) => [q[0] + (to[i][0] - q[0]) * z, q[1] + (to[i][1] - q[1]) * z]);
        draw(cur, name);
        if (u < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
      /* قد تتوقف الإطارات إن كانت الصفحة محجوبة: نضمن الهيئة النهائية */
      clearTimeout(end);
      end = setTimeout(() => { if (cur === to || !el.isConnected) return; cancelAnimationFrame(raf); cur = to; draw(cur, name); }, ms + 120);
    };
  }

  function bodyFigure(el, dust) {
    el.innerHTML = Art.body();
    if (dust) el.classList.add('dust');
    const centers = { hands: [[55, 300], [265, 300]], mouth: [[160, 108]], nose: [[160, 90]], face: [[136, 96], [184, 96], [160, 74]], arms: [[68, 262], [252, 262]], hair: [[130, 34], [160, 22], [190, 34]], ears: [[104, 92], [216, 92]], feet: [[134, 374], [186, 374]], waist: [[160, 268]], heart: [], all: [[110, 190], [210, 190], [130, 260], [190, 260], [120, 330], [200, 330], [160, 220]] };
    return p => {
      const on = p.split(' ');
      $$('[data-p]', el).forEach(n => n.classList.toggle('lit', on.includes(n.dataset.p) || (on[0] === 'all' && !['heart', 'waist'].includes(n.dataset.p))));
      $('.drops', el).innerHTML = on.flatMap(k => centers[k] || []).map(([x, y], i) => dust
        ? `<circle class="fall" style="animation-delay:${i * .12}s" cx="${x}" cy="${y}" r="9" fill="#c08a4e"/>`
        : `<g class="fall" style="animation-delay:${i * .12}s">${Art.drop(x, y, .95)}</g>`).join('');
    };
  }

  window.Labs = {
    verdicts, shuffle, scenes, madTabs,
    /* أشكال مختبر الخطوات: كل دالة تأخذ العنصر وتعيد دالة الانتقال إلى موضع */
    figures: { prayer: prayerFigure, body: bodyFigure },

    /* محاكٍ: متغيرات ومشهد وحكم لكل مذهب */
    sim(el, lab, ctx) {
      const v = Object.fromEntries(lab.controls.map(c => [c.id, c.val]));
      el.innerHTML = `<div class="sim"><div class="scene"></div><div class="ctl">${lab.controls.map(c => `<fieldset data-c="${c.id}"><legend>${c.label}</legend>${c.opts
        ? `<div class="chips">${c.opts.map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join('')}</div>`
        : `<output></output><input type="range" id="r-${c.id}" aria-label="${c.label}" min="${c.range[0]}" max="${c.range[1]}" step="${c.range[2]}" value="${c.val}">`}</fieldset>`).join('')}</div></div><div class="out" aria-live="polite"></div>`;
      let moves = 0;
      const draw = () => {
        lab.fix?.(v);
        lab.controls.forEach(c => {
          const f = $(`[data-c="${c.id}"]`, el);
          f.hidden = !!c.when && !c.when(v);
          if (c.opts) $$('button', f).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v[c.id]));
          else {
            const inp = $('input', f);
            $('output', f).textContent = c.fmt(v[c.id]);
            if (+inp.value !== v[c.id]) inp.value = v[c.id]; /* قد تعدّل fix القيمة */
            inp.style.setProperty('--p', `${(v[c.id] - c.range[0]) / (c.range[1] - c.range[0]) * 100}%`);
          }
        });
        $('.scene', el).innerHTML = scenes[lab.scene](v, lab);
        $('.out', el).innerHTML = verdicts(lab.run(v));
      };
      const moved = () => { draw(); if (++moves === 3) ctx.done(); };
      $('.ctl', el).addEventListener('click', e => {
        const b = e.target.closest('[data-v]'); if (!b) return;
        v[b.closest('fieldset').dataset.c] = b.dataset.v; ctx.sound('tap'); moved();
      });
      $('.ctl', el).addEventListener('input', e => { v[e.target.closest('fieldset').dataset.c] = +e.target.value; moved(); });
      draw();
    },

    /* رفّ عناصر */
    pick(el, lab, ctx) {
      const seen = new Set();
      el.innerHTML = `<div class="shelf">${lab.items.map((it, i) => `<button type="button" data-i="${i}">${Art.icon(it.art)}<span>${it.n}</span></button>`).join('')}</div><div class="out" aria-live="polite"></div>`;
      const show = i => {
        $$('.shelf button', el).forEach((b, j) => { b.setAttribute('aria-pressed', j === i); b.classList.toggle('seen', seen.has(j)); });
        $('.out', el).innerHTML = `<h4>${lab.items[i].n}</h4>` + verdicts(lab.items[i].r);
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-i]'); if (!b) return;
        seen.add(+b.dataset.i); show(+b.dataset.i); ctx.sound('tap');
        if (seen.size === Math.min(4, lab.items.length)) ctx.done();
      });
      show(0);
    },

    /* خطوات مصوّرة */
    steps(el, lab, ctx) {
      let i = 0, far = 0;
      el.innerHTML = `<div class="steps"><div class="stage"><div class="fig"></div><p class="say" aria-hidden="true"></p></div><div class="info"><ol class="rail">${lab.steps.map((s, j) => `<li><button type="button" data-j="${j}" aria-label="${s.n}">${j + 1}</button></li>`).join('')}</ol><div class="txt" aria-live="polite"></div><div class="nav"><button type="button" class="btn ghost" data-go="-1">السابق</button><button type="button" class="btn" data-go="1">التالي</button></div></div></div><div class="out"></div>`;
      const fig = $('.fig', el), move = Labs.figures[lab.figure](fig, lab.dust);
      const show = () => {
        const s = lab.steps[i];
        move(s.p);
        $('.say', el).textContent = s.say || ''; $('.say', el).hidden = !s.say;
        $('.txt', el).innerHTML = `<h4>${s.n}</h4><p>${s.t}</p>`;
        $('.out', el).innerHTML = verdicts(s.r);
        $$('.rail button', el).forEach((b, j) => { b.classList.toggle('past', j < i); if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
        $('[data-go="-1"]', el).disabled = i === 0; $('[data-go="1"]', el).disabled = i === lab.steps.length - 1;
        far = Math.max(far, i); if (far === lab.steps.length - 1) ctx.done();
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.go) i += +b.dataset.go; else if (b.dataset.j) i = +b.dataset.j; else return;
        ctx.sound('tap'); show();
      });
      show();
    },

    /* ترتيب */
    order(el, lab, ctx) {
      const start = () => {
        let n = 0, bad = 0;
        el.innerHTML = `<div class="order"><ol class="slots">${lab.items.map((_, i) => `<li><i>${i + 1}</i><span></span></li>`).join('')}</ol><div class="chips big">${shuffle(lab.items.map((t, i) => [t, i])).map(([t, i]) => `<button type="button" data-o="${i}">${t}</button>`).join('')}</div><p class="msg" role="status"></p></div>`;
        $('.chips', el).onclick = e => {
          const b = e.target.closest('[data-o]'); if (!b) return;
          if (+b.dataset.o === n) {
            const li = $$('.slots li', el)[n++]; $('span', li).textContent = b.textContent; li.classList.add('in'); b.remove(); ctx.sound('ok');
            $('.msg', el).textContent = '';
            if (n === lab.items.length) { $('.msg', el).innerHTML = `${bad ? `أتممت الترتيب مع ${bad === 1 ? 'محاولة خاطئة واحدة' : 'محاولات خاطئة عددها ' + bad}.` : 'ترتيب صحيح من أول مرة!'} <button type="button" class="btn ghost">أعد اللعب</button>`; $('.msg button', el).onclick = start; ctx.done(); }
          } else { bad++; ctx.sound('no'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); $('.msg', el).textContent = 'ليس هذا موضعه، جرّب غيره.'; }
        };
      };
      start();
    },

    /* تصنيف في خانتين */
    sort(el, lab, ctx) {
      const start = () => {
        const q = shuffle(lab.items); let i = 0, good = 0;
        const show = () => {
          if (i === q.length) { el.innerHTML = `<div class="sort end"><b>${good} / ${q.length}</b><p>${good === q.length ? 'أصبت في الجميع.' : 'راجع ما فاتك ثم أعد المحاولة.'}</p><button type="button" class="btn">أعد اللعب</button></div>`; $('button', el).onclick = start; ctx.done(); return; }
          el.innerHTML = `<div class="sort"><p class="prog">${i + 1} من ${q.length}</p><div class="card">${q[i][0]}</div><div class="bins n${lab.bins.length}">${lab.bins.map((b, j) => `<button type="button" data-b="${j}">${b}</button>`).join('')}</div><p class="msg" role="status"></p></div>`;
          $('.bins', el).onclick = e => {
            const b = e.target.closest('[data-b]'); if (!b || el.dataset.lock) return;
            const ok = +b.dataset.b === q[i][1]; good += ok; ctx.sound(ok ? 'ok' : 'no');
            b.classList.add(ok ? 'right' : 'wrong'); $('.msg', el).textContent = ok ? 'صحيح.' : `الصواب: ${lab.bins[q[i][1]]}.`;
            el.dataset.lock = 1; setTimeout(() => { delete el.dataset.lock; i++; show(); }, ok ? 650 : 1500);
          };
        };
        show();
      };
      start();
    },

    /* تصنيف يتغيّر جوابه بالمذهب */
    classify(el, lab, ctx) {
      let mad = focus() === 'all' ? 'h' : focus();
      const start = () => {
        const q = shuffle(lab.items), mi = MADHHABS.findIndex(m => m.k === mad); let i = 0, good = 0;
        const show = () => {
          if (i === q.length) { el.innerHTML = madTabs(mad) + `<div class="sort end"><b>${good} / ${q.length}</b><p>جرّب الآن مذهباً آخر ولاحظ ما تغيّر.</p><button type="button" class="btn" data-again>أعد اللعب</button></div>`; ctx.done(); return; }
          el.innerHTML = madTabs(mad) + `<div class="sort"><p class="prog">${i + 1} من ${q.length}، عند ${MADHHABS[mi].name}</p><div class="card">${q[i][0]}</div><div class="bins n${lab.bins.length}">${lab.bins.map((b, j) => `<button type="button" data-b="${j}">${b}</button>`).join('')}</div><div class="msg" role="status"></div></div>`;
        };
        el.onclick = e => {
          const t = e.target.closest('button'); if (!t) return;
          if (t.dataset.mad) { mad = t.dataset.mad; start(); return; }
          if ('again' in t.dataset) { start(); return; }
          if ('next' in t.dataset) { i++; show(); return; }
          if (!t.dataset.b || $('.msg', el).innerHTML) return;
          const ok = +t.dataset.b === q[i][1][mi]; good += ok; ctx.sound(ok ? 'ok' : 'no'); t.classList.add(ok ? 'right' : 'wrong');
          $('.msg', el).innerHTML = `<p>${ok ? 'صحيح.' : `الصواب: ${lab.bins[q[i][1][mi]]}.`}</p><ul class="mini">${MADHHABS.map((m, j) => `<li><small>${m.name}</small>${lab.bins[q[i][1][j]]}</li>`).join('')}</ul><button type="button" class="btn" data-next>التالي</button>`;
        };
        show();
      };
      start();
    },

    /* عدّاد جمل أو تكبيرات */
    counts(el, lab, ctx) {
      let mad = focus() === 'all' ? 'h' : focus(), tab = 0; const seen = new Set();
      const show = () => {
        const mi = MADHHABS.findIndex(m => m.k === mad), rows = lab.rows.map(r => [r[0], r[tab + 1][mi]]), total = rows.reduce((a, r) => a + r[1], 0);
        el.innerHTML = madTabs(mad) + `<div class="seg two">${lab.tabs.map((t, i) => `<button type="button" data-t="${i}" aria-pressed="${i === tab}">${t}</button>`).join('')}</div><div class="counts"><div class="total"><b>${total}</b><span>${Fiqh.num(total, lab.unit).replace(/^\d+ /, '')}</span></div><ol>${rows.filter(r => r[1]).map(([n, k], j) => `<li style="--d:${j * 45}ms"><span>${n}</span><em aria-label="${k} مرات">${'<i></i>'.repeat(k)}</em></li>`).join('')}</ol></div>`;
        seen.add(mad + tab); if (seen.size === 4) ctx.done();
      };
      el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.mad) mad = b.dataset.mad; if (b.dataset.t) tab = +b.dataset.t; ctx.sound('tap'); show(); };
      show();
    },

    /* المغسلة */
    wash(el, lab, ctx) {
      let i = 0, mad = focus() === 'all' ? 'h' : focus(), n = 0; const seen = new Set();
      const show = () => {
        const it = lab.items[i], [need, verb, text] = it.r[mad], clean = n >= need, o = need ? Math.max(0, 1 - n / need) : 1;
        el.innerHTML = madTabs(mad) + `<div class="sim"><div class="scene"><svg viewBox="0 0 400 290" role="img" aria-label="ثوب عليه ${it.n}"><path d="M0 34H400" stroke="${C.gy}" stroke-width="5"/><path d="M130 34H270L350 94 316 140 284 118V268H116V118L84 140 50 94Z" fill="#fff"/><path d="M228 34H270L350 94 316 140 284 118V268H214Q262 150 228 34Z" fill="${C.sh}"/><path d="M164 34Q200 76 236 34Z" fill="${C.sh}"/><path d="M150 168C146 138 182 132 204 144S256 150 248 184 214 232 186 222 152 204 150 168Z" fill="${it.c}" opacity="${need ? o * .9 : .55}"/>${n ? `<g class="fall">${[[150, 90], [200, 110], [250, 90], [175, 130], [225, 134]].map(([x, y]) => Art.drop(x, y, 1.1)).join('')}</g>` : ''}</svg></div>
          <div class="ctl"><fieldset><legend>النجاسة أو الأثر</legend><div class="chips">${lab.items.map((t, j) => `<button type="button" data-i="${j}" aria-pressed="${j === i}">${t.n}</button>`).join('')}</div></fieldset>
          <div class="tub"><div class="pips">${'<i></i>'.repeat(need).split('</i>').slice(0, need).map((_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}</div>${clean ? `<p class="clean"><b>${need ? 'طهر المحل' : 'طاهر أصلاً'}</b></p>` : `<button type="button" class="btn" data-w>${verb} (${n + 1} من ${need})</button>`}<p>${text}</p></div></div></div>`;
        if (clean) { seen.add(i + mad); if (seen.size === 3) ctx.done(); }
      };
      el.onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.mad) { mad = b.dataset.mad; n = 0; } else if (b.dataset.i) { i = +b.dataset.i; n = 0; } else if ('w' in b.dataset) n++; else return;
        ctx.sound('w' in b.dataset ? 'drop' : 'tap'); show();
        if ('w' in b.dataset) $('[data-w]', el)?.focus({ preventScroll: true });
      };
      show();
    },
  };
})();
