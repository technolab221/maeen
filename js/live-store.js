/* المسابقات الحيّة — التخزين. واجهة واحدة لمحرّكين:
   firebase للموقع الحقيقي، وlocal لتجربة اللعبة على localhost بين نوافذ متصفح واحد. */
(() => {
  const V = '13.5.1', CDN = `https://www.gstatic.com/firebasejs/${V}/firebase-`;
  const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
  const mode = isLocal && (!window.MAEEN_FIREBASE || new URLSearchParams(location.search).has('local')) ? 'local' : window.MAEEN_FIREBASE ? 'firebase' : 'off';

  async function firebase() {
    const [{ initializeApp }, A, D] = await Promise.all(['app.js', 'auth.js', 'database.js'].map(f => import(CDN + f)));
    const app = initializeApp(window.MAEEN_FIREBASE), auth = A.getAuth(app), db = D.getDatabase(app);
    auth.languageCode = 'ar';
    let skew = 0, online = false; const net = new Set();
    D.onValue(D.ref(db, '.info/serverTimeOffset'), s => { skew = s.val() || 0; });
    D.onValue(D.ref(db, '.info/connected'), s => { online = !!s.val(); net.forEach(f => f(online)); });
    await auth.authStateReady();
    const me = () => auth.currentUser && { uid: auth.currentUser.uid, name: auth.currentUser.displayName || 'منظّم', guest: auth.currentUser.isAnonymous };
    return {
      mode, me,
      now: () => Date.now() + skew,
      stamp: D.serverTimestamp(),
      id: () => D.push(D.ref(db, 'games')).key,
      signIn: async () => { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); return me(); },
      guest: async () => { if (!auth.currentUser) await A.signInAnonymously(auth); return me(); },
      signOut: () => A.signOut(auth),
      get: async p => (await D.get(D.ref(db, p))).val(),
      set: (p, v) => D.set(D.ref(db, p), v),
      update: v => D.update(D.ref(db), v),
      on: (p, f, err) => D.onValue(D.ref(db, p), s => f(s.val()), err || (() => {})),
      gone: (p, v) => D.onDisconnect(D.ref(db, p)).set(v),
      net: f => { net.add(f); f(online); return () => net.delete(f); },
    };
  }

  function local() {
    const KEY = 'maeen.live.local', subs = new Set(), chan = new BroadcastChannel(KEY);
    const read = () => JSON.parse(localStorage.getItem(KEY) || '{}');
    const walk = (o, p) => p.split('/').reduce((x, k) => x?.[k], o) ?? null;
    const put = (o, p, v) => {
      const ks = p.split('/'), last = ks.pop(); let x = o;
      for (const k of ks) x = x[k] ??= {};
      if (v === null || v === undefined) delete x[last]; else x[last] = v;
    };
    const stamp = { __now: 1 }, real = v => v === stamp ? Date.now() : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).filter(([, y]) => y !== null && y !== undefined).map(([k, y]) => [k, real(y)])) : v;
    const fire = () => { const d = read(); subs.forEach(s => { const v = walk(d, s.p), j = JSON.stringify(v); if (j !== s.j) { s.j = j; s.f(v); } }); };
    chan.onmessage = fire;
    const update = async ch => { const d = read(); for (const p in ch) put(d, p, real(ch[p])); localStorage.setItem(KEY, JSON.stringify(d)); chan.postMessage(1); fire(); };
    /* اسم النافذة يميّز كل لاعب تجريبي داخل المتصفح نفسه */
    const tag = window.name || 'host'; let user = JSON.parse(sessionStorage.getItem(`${KEY}.${tag}`) || 'null');
    const be = u => { user = u; sessionStorage.setItem(`${KEY}.${tag}`, JSON.stringify(u)); return u; };
    return {
      mode, me: () => user, now: () => Date.now(), stamp,
      id: () => 'g' + Math.random().toString(36).slice(2, 10),
      signIn: async () => be({ uid: `u-${tag}`, name: 'منظّم تجريبي', guest: false }),
      guest: async () => user || be({ uid: `p-${tag}`, name: '', guest: true }),
      signOut: async () => { user = null; sessionStorage.removeItem(`${KEY}.${tag}`); },
      get: async p => walk(read(), p),
      set: (p, v) => update({ [p]: v }), update,
      on: (p, f) => { const s = { p, f, j: undefined }; subs.add(s); const v = walk(read(), p); s.j = JSON.stringify(v); f(v); return () => subs.delete(s); },
      gone: async () => {}, net: f => { f(true); return () => {}; },
    };
  }

  let store;
  window.LiveStore = { mode, open: () => store ||= (mode === 'firebase' ? firebase() : Promise.resolve(local())).catch(e => { store = null; throw e; }) };
})();
