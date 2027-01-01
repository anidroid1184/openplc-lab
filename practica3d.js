// Pasos de las prácticas 3D y el taller libre. El tablero vive entre un paso y el siguiente.
const P3D = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  let B = null, K = null, seq = 0;
  // dibuja la escena dentro de .v3; si el teléfono no puede con 3D, avisa y deja seguir
  function view(box, u, build, fail) {
    const my = ++seq, v = box.querySelector('.v3'), wait = v.querySelector('.load'); if (wait) wait.hidden = !!T3.stage;
    T3.load().then(S => { if (my !== seq || !v.isConnected) return; if (wait) wait.hidden = true; S.mount(v, u); K = build(S); }).catch(e => { if (my !== seq || !v.isConnected) return; console.error(e); if (wait) { wait.hidden = false; wait.innerHTML = '<b>No se pudo abrir la vista 3D.</b><br>Revisa tu conexión o prueba con otro navegador.'; } fail?.(); });
  }
  const shell = '<div class="v3"><p class="load">Preparando el tablero…</p><div class="cam"><button data-v="top">Vista</button><button data-v="1.3" aria-label="Acercar">+</button><button data-v="0.77" aria-label="Alejar">−</button></div><p class="st3" role="status"></p></div>';
  const cams = b => b.querySelector('.cam').onclick = e => { const k = e.target.dataset.v; if (k) T3.stage?.view(k === 'top' ? k : +k); };
  const ctlHTML = (B, force) => { const k = Object.keys(B.dev).filter(s => KIT[B.dev[s].k].in); return `${k.map(s => `<button class="io ${KIT[B.dev[s].k].hold ? '' : 'sw'}" data-e="${s}"><i></i>${KIT[B.dev[s].k].verb}${B.dev[s].k === 'sen' ? '' : ' ' + esc(B.dev[s].n || KIT[B.dev[s].k].n)}</button>`).join('')}${(force || []).map(q => `<button class="io sw" data-q="${q}" aria-pressed="false"><i></i>Forzar ${q}</button>`).join('')}`; };
  function controls(el, hold) {
    el.querySelectorAll('[data-e]').forEach(b => { const s = b.dataset.e; if (KIT[B.dev[s].k].hold) hold(b, v => K?.press(s, v)); else b.onclick = () => K?.press(s, true); });
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { B.force[b.dataset.q] = !B.force[b.dataset.q]; });
  }
  const lights = (el, B) => { el.querySelectorAll('[data-e]').forEach(b => { const v = !!B.on[b.dataset.e]; b.classList.toggle('on', v); b.classList.toggle('dn', v); b.setAttribute('aria-pressed', v); }); el.querySelectorAll('[data-q]').forEach(b => { const v = !!B.force[b.dataset.q]; b.classList.toggle('on', v); b.setAttribute('aria-pressed', v); }); };
  const status = (el, B) => { const t = B.trip ? 'Cortocircuito: la fuente se protegió. Quita el cable que une + con −.' : ''; if (el.textContent !== t) el.textContent = t; el.hidden = !t; };
  const names = B => { const f = netsOf(B.wires), r = {}; for (const s in B.dev) { const T = KIT[B.dev[s].k].t.map(t => f(s + '.' + t)); for (const a of ['I0', 'I1', 'I2', 'I3', 'Q0', 'Q1', 'Q2']) if (T.includes(f(a))) r[a] = (B.dev[s].n || KIT[B.dev[s].k].n).replace(/ /g, '_'); } return a => r[a] || a; };
  const drawLad = (el, B) => { if (!el) return; const k = names(B), key = B.prog.length + B.wires.join(); if (el.dataset.k === key) return; el.dataset.k = key; el.innerHTML = ladderSVG(B.prog, { width: el.clientWidth || 320, name: a => { const n = k(a); return n.length > 10 ? n.slice(0, 9) + '…' : n; } }); };
  const tools = '<div class="bar t3"><button data-k="hint">Pista</button><button data-k="undo">Deshacer</button><button data-k="cut" hidden>Quitar cable</button></div>';
  // herramientas de cableado: pista, deshacer y quitar
  function toolbar(el, msg, sol, changed) {
    let asked = null; const b = k => el.querySelector(`[data-k=${k}]`);
    const clear = () => { asked = null; if (msg) msg.textContent = ''; };
    if (b('undo')) b('undo').onclick = () => { if (!B.wires.length) return; B.cut(B.wires.length - 1); clear(); K.targets(); K.wires(); changed(); };
    b('cut').onclick = () => { if (K.sel < 0) return; B.cut(K.sel); clear(); K.targets(); K.wires(); changed(); };
    if (b('hint')) b('hint').onclick = () => {
      const h = hint(B, sol); if (!h || !K) return; const key = JSON.stringify(h);
      if (asked === key) { h.add ? B.connect(...h.add) : B.cut(h.bad); clear(); K.targets(); K.wires(); return changed(); }
      asked = key; if (h.add) { K.targets(h.add); msg.innerHTML = `Une <b>${esc(termName(B, h.add[0]))}</b> con <b>${esc(termName(B, h.add[1]))}</b>. Toca Pista otra vez y lo pongo por ti.`; }
      else { const [x, y] = B.wires[h.bad]; K.pickWire(h.bad); msg.innerHTML = `Este cable sobra: une <b>${esc(termName(B, x))}</b> con <b>${esc(termName(B, y))}</b>. Quítalo.`; }
    };
    return { pick: i => { b('cut').hidden = i < 0; if (b('hint')) b('hint').hidden = i >= 0; }, clear };
  }

  // un paso de una práctica. ui: { right, wait, cont, hold, color, first, bit, miss }
  function step(s, st, ui) {
    if (!st.querySelector('.v3')) { st.innerHTML = shell + '<div class="tx"></div>'; cams(st); B = null; }
    if (s.b) B = new Board(s.b); B ||= new Board(); B.force = {}; for (const k in B.on) if (!s.b) { if (KIT[B.dev[k]?.k]?.hold) B.on[k] = false; }
    const tx = st.querySelector('.tx'), S3 = st.querySelector('.st3'), mem = {}; let done = false, armed = false, ready = false; S3.hidden = true; K = null;
    const run = s.t === 'use' || s.t === 'wire', ctl = run ? ctlHTML(B, s.force) : '';
    tx.innerHTML = `<h2 tabindex="-1">${s.h}</h2>${s.p ? `<p>${s.p}</p>` : ''}${s.t === 'ask' ? `<div class="opts">${ui.shuffle(s.o.map((x, i) => [x, i])).map(([x, i]) => `<button data-i="${i}">${x}</button>`).join('')}</div>` : ''}${s.t === 'see' ? '<p class="spotx" role="status"></p>' : ''}${s.t === 'wire' || s.wire ? tools : ''}<p class="hmsg" role="status"></p>${ctl ? `<div class="ios">${ctl}</div>` : ''}${s.lad ? '<details class="prg" open><summary>Programa del PLC</summary><div class="lad"></div></details>' : ''}`;
    tx.scrollTop = 0; tx.firstElementChild.focus({ preventScroll: true });
    const msg = tx.querySelector('.hmsg'), lad = tx.querySelector('.lad'); ui.wait(); let tb = null;
    const ok = () => { if (done) return; done = true; if (K) { K.targets?.(); } msg.textContent = ''; ui.right(s.ok || s.why); };
    const o = { onLive: b => { lights(tx, b); status(S3, b); if (lad) { drawLad(lad, b); ladderLive(lad, b.m, b.s.run); } if (s.t === 'use' && !done && s.goal(b, mem)) ok(); } };
    const changed = () => { if (s.t === 'wire' && !done && prove(B, s.cases)) { tb.clear(); ok(); } };
    if (s.t === 'see') { const seen = new Set(), box = tx.querySelector('.spotx'); box.textContent = `Te faltan ${s.spots.length}.`; Object.assign(o, { spots: s.spots, onSpot: (i, e) => { e.classList.add('ok'); seen.add(i); box.innerHTML = s.spots[i][1]; if (seen.size === s.spots.length) ok(); } }); }
    if (s.t === 'mount') Object.assign(o, { mount: 1, onMount: end => { if (end) ok(); } });
    if (s.t === 'wire' || s.wire) { tb = toolbar(tx, msg, s.sol, changed); if (!s.sol) tx.querySelectorAll('[data-k=hint],[data-k=undo]').forEach(x => x.remove()); Object.assign(o, { wire: 1, onPick: i => tb.pick(i), onWire: n => { tb.clear(); if (!n) msg.textContent = 'Esos dos bornes ya están unidos.'; changed(); }, onFrom: id => { if (id) msg.innerHTML = `Ahora toca el otro extremo. Empezaste en <b>${esc(termName(B, id))}</b>.`; else if (msg.textContent.startsWith('Ahora')) msg.textContent = ''; } }); }
    if (ctl) controls(tx, ui.hold);
    if (s.t === 'ask') tx.querySelectorAll('.opts button').forEach(b => b.onclick = () => { if (b.dataset.i === '0') { tx.querySelectorAll('.opts button').forEach(x => x.disabled = true); b.classList.add('good'); ok(); } else { b.disabled = true; b.classList.add('bad'); ui.miss(); msg.textContent = 'Esa no es. Prueba con otra.'; } });
    view(st, ui.color, S => S.board(B, o), s.t === 'ask' ? null : () => ui.cont());
    if (s.tip) msg.textContent = s.tip;
  }

  // ---------- taller libre ----------
  const INS = ['na', 'nc', 'sel', 'sen'], OUTS = ['lam', 'mot', 'val'], CO = { S1: 'rojo', S2: 'amarillo', S3: 'verde' };
  const START = { dev: { E1: 'na', E2: 'nc', E3: 'sen', S1: 'mot', S2: 'lam', S3: 'lam' }, wires: PW, prog: 'marcha' };
  let KEY = '';
  function free(box, ui) {
    KEY = 'openplc-3d-' + ui.user; let F = null; try { F = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    const good = F && F.dev && ALL.every(s => !F.dev[s] || (s[0] === 'E' ? INS : OUTS).includes(F.dev[s])) && PROG[F.prog] && Array.isArray(F.wires); F = structuredClone(good ? F : START);
    const save = () => { F.wires = B.wires; try { localStorage.setItem(KEY, JSON.stringify(F)); } catch (e) {} };
    const sel = (s, L) => `<label>${s[0] === 'E' ? 'Entrada' : 'Salida'} ${s[1]}<select data-s="${s}"><option value="">Vacío</option>${L.map(k => `<option value="${k}"${F.dev[s] === k ? ' selected' : ''}>${KIT[k].n}</option>`).join('')}</select></label>`;
    box.innerHTML = shell + `<div class="tx"><h2 tabindex="-1">Taller 3D libre</h2><p>Elige las piezas, une dos bornes y mira qué pasa. Aquí no puedes dañar nada.</p>${tools}<p class="hmsg" role="status"></p><div class="ios"></div><div class="pick">${['E1', 'E2', 'E3'].map(s => sel(s, INS)).join('')}${['S1', 'S2', 'S3'].map(s => sel(s, OUTS)).join('')}</div><label>Programa<select data-p>${Object.entries(PROG).map(([k, p]) => `<option value="${k}"${k === F.prog ? ' selected' : ''}>${p.n}</option>`).join('')}</select></label><div class="lad"></div><div class="bar"><button data-k="all">Quitar todos los cables</button></div></div>`;
    cams(box); const tx = box.querySelector('.tx'), msg = tx.querySelector('.hmsg'), lad = tx.querySelector('.lad'), ios = tx.querySelector('.ios'), S3 = box.querySelector('.st3'); tx.querySelector('[data-k=hint]').remove();
    function open() { // arma el tablero con lo elegido y descarta cables que ya no tienen borne
      const dev = {}; for (const s of ALL) if (F.dev[s]) dev[s] = { k: F.dev[s], n: KIT[F.dev[s]].n, c: F.dev[s] === 'lam' ? CO[s] : undefined };
      B = new Board({ dev, prog: PROG[F.prog].p }); const ids = new Set(terms(B).map(t => t.id)); B.wires = F.wires.filter(w => Array.isArray(w) && ids.has(w[0]) && ids.has(w[1])).map(w => [...w]); save(); lad.dataset.k = '';
      ios.innerHTML = ctlHTML(B, ['Q0', 'Q1', 'Q2']); controls(ios, ui.hold); const tb = toolbar(tx, msg, null, save);
      view(box, ui.color, S => S.board(B, { wire: 1, onPick: tb.pick, onWire: n => { msg.textContent = n ? '' : 'Esos dos bornes ya están unidos.'; save(); }, onFrom: id => { msg.innerHTML = id ? `Ahora toca el otro extremo. Empezaste en <b>${esc(termName(B, id))}</b>.` : ''; }, onLive: b => { lights(ios, b); status(S3, b); drawLad(lad, b); ladderLive(lad, b.m, b.s.run); } }));
    }
    tx.onchange = e => { const t = e.target; if (t.dataset.s) F.dev[t.dataset.s] = t.value; else if (t.dataset.p !== undefined) F.prog = t.value; else return; F.wires = B.wires; open(); };
    tx.querySelector('[data-k=all]').onclick = () => { B.wires = []; B.trip = false; K?.wires(); msg.textContent = ''; save(); }; open(); tx.firstElementChild.focus({ preventScroll: true });
  }
  return { step, free, view, close() { seq++; T3.stage?.stop(); K = null; }, drop(id) { try { localStorage.removeItem('openplc-3d-' + id); } catch (e) {} }, get B() { return B; }, get K() { return K; } };
})();
