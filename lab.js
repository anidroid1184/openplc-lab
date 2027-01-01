const Lab = (() => {
const $ = id => document.getElementById(id), KEY0 = 'openplc-lab-';
let KEY = KEY0 + 1;
const TX = {
  lesson: ['Lesson', 'Lección'], sandbox: ['Sandbox', 'Modo libre'], sbgoal: ['Build whatever you like. Choose a machine; your program stays when you switch.', 'Construye lo que quieras. Elige una máquina; tu programa se conserva al cambiar.'],
  machine: ['Machine', 'Máquina'], idea: ['The idea behind it', 'La idea detrás'], inputs: ['Inputs', 'Entradas'], outputs: ['Outputs', 'Salidas'],
  stop: ['Stop PLC', 'Parar PLC'], run: ['Run PLC', 'Arrancar PLC'], live: ['Live', 'En vivo'], slow: ['Slow', 'Lento'], bystep: ['Step', 'Paso'], next: ['Next step', 'Siguiente paso'],
  ph: [['Read inputs', 'Run program', 'Write outputs'], ['Leer entradas', 'Ejecutar programa', 'Escribir salidas']],
  addrung: ['Add rung', 'Agregar peldaño'], undo: ['Undo', 'Deshacer'], redo: ['Redo', 'Rehacer'],
  check: ['Check my program', 'Revisar mi programa'], hint: ['Hint', 'Pista'], sol: ['Show solution', 'Ver solución'], reset: ['Start over', 'Empezar de nuevo'],
  st: ['See it as Structured Text', 'Ver como Texto Estructurado'], stn: ['The same logic in the IEC 61131-3 text language. Read only for now.', 'La misma lógica en el lenguaje de texto de IEC 61131-3. Por ahora solo lectura.'], copy: ['Copy', 'Copiar'], copied: ['Copied', 'Copiado'], nocopy: ['Copy was blocked. Select the text instead.', 'No se pudo copiar. Selecciona el texto.'],
  pass: ['Pass', 'Bien'], fail: ['Not yet', 'Aún no'], done: ['Lesson complete.', 'Lección completada.'], again: ['Some checks did not pass. Each one runs your program on a fresh machine.', 'Algunas pruebas no pasaron. Cada una corre tu programa en una máquina nueva.'], nextl: ['Next lesson', 'Siguiente lección'],
  series: ['Add in series', 'En serie'], par: ['Add in parallel', 'En paralelo'], del: ['Delete', 'Eliminar'], up: ['Move up', 'Subir'], down: ['Move down', 'Bajar'], delr: ['Delete rung', 'Eliminar peldaño'], close: ['Close', 'Cerrar'],
  contact: ['Contact', 'Contacto'], output: ['Output', 'Salida'], tag: ['Signal', 'Señal'], sec: ['Preset (s)', 'Valor (s)'], cnt: ['Preset', 'Valor'],
  NO: ['Normally open', 'Normalmente abierto'], NC: ['Normally closed', 'Normalmente cerrado'], P: ['Rising edge', 'Flanco de subida'],
  COIL: ['Coil', 'Bobina'], S: ['Set', 'Set'], R: ['Reset', 'Reset'], TON: ['On-delay timer', 'Temporizador TON'], TOF: ['Off-delay timer', 'Temporizador TOF'], CTU: ['Up counter', 'Contador CTU'],
  hold: ['Buttons latch in this mode: tap to press, tap again to release.', 'En este modo los botones se enclavan: toca para presionar y otra vez para soltar.'],
  halted: ['PLC stopped: all outputs are off.', 'PLC detenido: todas las salidas están apagadas.'], empty: ['The program is empty. Add a rung to begin.', 'El programa está vacío. Agrega un peldaño para empezar.'],
  dup: ['is written by more than one coil. The last rung wins.', 'se escribe con más de una bobina. Gana el último peldaño.'], water: ['Water', 'Agua']
};
let S, m, open = false, cb = {}, sel = null, hist = [], fut = [], now = null, last = 0, acc = 0;
const t = k => TX[k][S.lang], L = p => p[S.lang];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const lesson = () => LESSONS.find(l => l.id === S.lesson);
const scene = () => SCENES[lesson()?.scene || S.free];
const prog = () => S.progs[S.lesson] ??= structuredClone(lesson()?.start || [rung([no('I0')], 'COIL', 'Q0')]);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const tags = () => [...scene().inputs, ...scene().outputs];
const nameOf = a => tags().find(x => x.a === a)?.n || a;

// ---------- program edits ----------
function edit(fn) { hist.push(JSON.stringify(prog())); if (hist.length > 100) hist.shift(); fut = []; fn(prog()); after(); }
function after() {
  m.prog = prog(); m.edge = {}; m.tr = {}; m.phase = 0; now = null;
  // clear bits nothing writes any more, so an output cannot stay stuck on
  const w = new Set(m.prog.map(r => r.o.a));
  for (const k in m.mem) if (k[0] !== 'I' && !w.has(k)) m.mem[k] = false;
  for (const o of [m.T, m.C]) for (const k in o) if (!w.has(k)) delete o[k];
  $('result').innerHTML = ''; save(); drawLadder(); drawInsp(); paint();
}
function swap(from, to) { if (!from.length) return; to.push(JSON.stringify(prog())); S.progs[S.lesson] = JSON.parse(from.pop()); sel = null; after(); }
const firstIn = () => scene().inputs[0].a;
function tidy(R) { // drop empties; a group with one branch becomes plain series contacts
  R.g = R.g.map(g => g.filter(b => b.length)).filter(g => g.length).flatMap(g => g.length === 1 ? g[0].map(c => [[c]]) : [g]);
}

// ---------- ladder drawing (see ladder.js) ----------
function drawLadder() {
  const P = prog(), box = $('ladder');
  box.innerHTML = P.length ? ladderSVG(P, { width: box.clientWidth || 320, name: nameOf, edit: true }) : `<p style="padding:20px 16px">${t('empty')}</p>`;
  mark();
  const seen = {}, dup = P.filter(R => R.o.k === 'COIL' && (seen[R.o.a] = (seen[R.o.a] || 0) + 1) === 2).map(R => nameOf(R.o.a));
  $('warn').hidden = !dup.length; $('warn').textContent = dup.length ? `${dup.join(', ')} ${t('dup')}` : '';
  drawST();
}
function mark() { document.querySelectorAll('#ladder [data-p]').forEach(e => e.classList.toggle('sel', e.dataset.p === sel)); }

// ---------- inspector ----------
const pick = p => { const a = p.split('.'), r = +a[0], R = prog()[r]; return a[1] === 'out' ? { r, R, out: R?.o } : { r, R, g: +a[1], b: +a[2], n: +a[3], c: R?.g[a[1]]?.[a[2]]?.[a[3]] }; };
const bits = c => Array.from({ length: c === 'M' ? 8 : 4 }, (_, i) => c + (c === 'M' ? i : i + 1));
const opts = (list, v) => list.map(a => `<option value="${a}"${a === v ? ' selected' : ''}>${esc(nameOf(a))}${iec(a) && nameOf(a) !== a ? ' ' + iec(a) : ''}</option>`).join('');
const outTags = k => k === 'CTU' ? bits('C') : k[0] === 'T' ? bits('T') : [...scene().outputs.map(o => o.a), ...bits('M'), ...(k === 'R' ? bits('C') : [])];
function drawInsp() {
  const box = $('insp'), s = sel && pick(sel);
  if (!s || !(s.c || s.out)) { sel = null; box.hidden = true; return; }
  box.hidden = false; const o = s.out, B = (k, d = '') => `<button data-do="${k}"${d}>${t(k)}</button>`;
  const kinds = o ? ['COIL', 'S', 'R', 'TON', 'TOF', 'CTU'] : ['NO', 'NC', 'P'], cur = o || s.c;
  const list = o ? outTags(o.k) : [...tags().map(x => x.a), ...bits('M'), ...bits('T'), ...bits('C')];
  box.innerHTML = `<div class="bar"><select id="ik" aria-label="${t(o ? 'output' : 'contact')}">${kinds.map(k => `<option value="${k}"${k === cur.k ? ' selected' : ''}>${t(k)}</option>`).join('')}</select>
  <select id="ia" aria-label="${t('tag')}">${opts(list.includes(cur.a) ? list : [cur.a, ...list], cur.a)}</select>
  ${o?.p ? `<label>${t(o.k === 'CTU' ? 'cnt' : 'sec')}<input id="ip" type="number" inputmode="decimal" style="width:90px" min="${o.k === 'CTU' ? 1 : .1}" max="999" step="${o.k === 'CTU' ? 1 : .1}" value="${o.k === 'CTU' ? o.p : o.p / 1000}"></label>` : ''}</div>
  <div class="bar">${o ? B('up', s.r ? '' : ' disabled') + B('down', s.r < prog().length - 1 ? '' : ' disabled') + B('delr') : B('series') + B('par') + B('del')}${B('close')}</div>`;
}
$('insp').addEventListener('change', e => {
  const s = pick(sel), v = e.target.value, x = s.out || s.c;
  edit(() => {
    if (e.target.id === 'ia') x.a = v;
    if (e.target.id === 'ik') {
      x.k = v;
      if (s.out) {
        if (!outTags(v).includes(x.a)) x.a = outTags(v)[0];
        const timer = v === 'TON' || v === 'TOF';
        if (timer) x.p = x.p >= 100 ? x.p : 2000; else if (v === 'CTU') x.p = x.p < 100 ? x.p : 5; else delete x.p;
      }
    }
    if (e.target.id === 'ip') { const n = Math.min(999, Math.max(0, parseFloat(v) || 0)); x.p = x.k === 'CTU' ? Math.max(1, Math.round(n)) : Math.max(100, Math.round(n * 20) * 50); }
  });
  $(e.target.id)?.focus();
});
$('insp').addEventListener('click', e => {
  const k = e.target.dataset.do; if (!k) return;
  if (k === 'close') { sel = null; drawInsp(); mark(); return; }
  const s = pick(sel), C = { k: 'NO', a: firstIn() }; let to = null;
  edit(P => {
    const G = s.R.g[s.g];
    if (k === 'series') { if (G.length > 1) { G[s.b].splice(s.n + 1, 0, C); to = `${s.r}.${s.g}.${s.b}.${s.n + 1}`; } else { s.R.g.splice(s.g + 1, 0, [[C]]); to = `${s.r}.${s.g + 1}.0.0`; } }
    if (k === 'par') { G.push([C]); to = `${s.r}.${s.g}.${G.length - 1}.0`; }
    if (k === 'del') { G[s.b].splice(s.n, 1); tidy(s.R); }
    if (k === 'delr') P.splice(s.r, 1);
    if (k === 'up' || k === 'down') { const d = k === 'up' ? -1 : 1; P.splice(s.r + d, 0, P.splice(s.r, 1)[0]); to = `${s.r + d}.out`; }
    sel = to;
  });
});
function tapLadder(e) {
  const g = e.target.closest?.('.el'); if (!g) return;
  if (g.dataset.add) { const r = +g.dataset.add; sel = `${r}.${prog()[r].g.length}.0.0`; edit(P => P[r].g.push([[{ k: 'NO', a: firstIn() }]])); return; }
  sel = g.dataset.p; drawInsp(); mark();
}
$('ladder').addEventListener('click', tapLadder);
$('ladder').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapLadder(e); } });

// ---------- structured text ----------
function drawST() {
  const P = prog(), used = new Set(), trig = []; let body = '';
  const ref = a => { used.add(a); return 'TC'.includes(a[0]) ? a + '.Q' : nameOf(a); };
  const con = c => { const v = ref(c.a); if (c.k === 'P') { trig.push(v); return `Edge${trig.length}.Q`; } return c.k === 'NC' ? 'NOT ' + v : v; };
  const ex = R => R.g.map(g => { const s = g.map(b => b.map(con).join(' AND ')).join(' OR '); return g.length > 1 ? `(${s})` : s; }).join(' AND ') || 'TRUE';
  const blocks = {};
  P.forEach((R, i) => {
    const n0 = trig.length, e = ex(R), o = R.o, v = ref(o.a);
    for (let j = n0; j < trig.length; j++) body += `Edge${j + 1}(CLK := ${trig[j]});\n`;
    if (o.k === 'COIL') body += `${v} := ${e};\n`;
    else if (o.k === 'CTU') { blocks[o.a] = o.k; const rs = P.filter(x => x.o.k === 'R' && x.o.a === o.a).map(x => x.g.some(g => g.some(b => b.some(c => c.k === 'P'))) ? 'FALSE (* edge reset *)' : ex(x)); body += `${o.a}(CU := ${e}, R := ${rs.join(' OR ') || 'FALSE'}, PV := ${o.p});\n`; }
    else if (o.k[0] === 'T') { blocks[o.a] = o.k; body += `${o.a}(IN := ${e}, PT := T#${o.p}ms);\n`; }
    else if (o.a[0] !== 'C') body += `IF ${e} THEN ${v} := ${o.k === 'S' ? 'TRUE' : 'FALSE'}; END_IF;\n`;
    else body += `(* ${o.a} reset: see its R input *)\n`;
  });
  const vars = [...used].sort().map(a => 'TC'.includes(a[0]) ? `  ${a} : ${blocks[a] || (a[0] === 'T' ? 'TON' : 'CTU')};` : nameOf(a) === a ? `  ${a} : BOOL;` : `  ${nameOf(a)} AT ${iec(a)} : BOOL;`);
  trig.forEach((_, i) => vars.push(`  Edge${i + 1} : R_TRIG;`));
  $('st').querySelector('pre').textContent = `VAR\n${vars.join('\n')}\nEND_VAR\n\n${body}`;
}

// ---------- machine pictures ----------
const lamp = (x, y, c, on, n) => `${on ? `<circle cx="${x}" cy="${y}" r="36" fill="${c}" opacity=".28"/>` : ''}<circle cx="${x}" cy="${y}" r="27" fill="#2b3033"/><circle cx="${x}" cy="${y}" r="21" fill="${on ? c : '#5c6468'}"/><path d="M${x - 12} ${y - 7}a14 14 0 0 1 12-9" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="${on ? .9 : .3}"/>${n ? `<text x="${x}" y="${y + 50}" text-anchor="middle">${n}</text>` : ''}`;
const DRAW = {
  bench: (s, q, c) => `<rect x="24" y="16" width="312" height="158" rx="8" fill="#cfd5d6"/><rect x="24" y="166" width="312" height="8" fill="#a7afb1"/>${[[36, 28], [324, 28], [36, 156], [324, 156]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#8b9497"/>`).join('')}
    ${lamp(90, 84, '#ff5a3c', q.Q0, 'Lampara_1')}${lamp(180, 84, '#ffd23c', q.Q1, 'Lampara_2')}${lamp(270, 84, '#3aa0ff', q.Q2, 'Lampara_3')}`,
  motor: (s, q) => `<rect y="158" width="360" height="32" fill="#e8bd4a"/><rect x="72" y="146" width="170" height="14" fill="#2b3033"/>
    <rect x="66" y="58" width="150" height="90" rx="10" fill="#1f6fb2"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="80" y="${68 + i * 12}" width="122" height="5" fill="#17568b"/>`).join('')}<rect x="106" y="42" width="56" height="20" rx="3" fill="#17568b"/><rect x="48" y="66" width="20" height="74" rx="6" fill="#17568b"/>
    <rect x="216" y="97" width="34" height="12" fill="#8b9497"/><circle cx="272" cy="103" r="36" fill="#2b3033"/><g transform="rotate(${s.ang} 272 103)"><circle cx="272" cy="103" r="29" fill="#cfd5d6"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="272" cy="83" r="7" fill="#2b3033" transform="rotate(${a} 272 103)"/>`).join('')}<circle cx="272" cy="103" r="6" fill="#ff5a3c"/></g>
    <rect x="322" y="70" width="8" height="90" fill="#8b9497"/>${q.Q1 && Math.floor(s.t * 4) % 2 === 0 ? '<circle cx="326" cy="54" r="30" fill="#ff7a1a" opacity=".35"/>' : ''}<path d="M312 70v-16a14 14 0 0 1 28 0v16z" fill="${q.Q1 ? '#ff7a1a' : '#8a5a3a'}"/><text x="326" y="180" text-anchor="middle">Baliza</text><text x="140" y="180" text-anchor="middle">Motor</text>`,
  tank: (s, q) => { const y = 166 - s.lv * 1.4; return `<rect x="110" y="20" width="140" height="150" rx="8" fill="#fff"/><path d="M114 ${y}q16 ${q.Q0 ? 4 * Math.sin(s.t * 8) : 0} 33 0t33 0t33 0t33 0V166H114z" fill="#2f93d8"/><rect x="110" y="20" width="140" height="150" rx="8" fill="none" stroke="#2b3033" stroke-width="5"/>
    <path d="M44 128V34h86" fill="none" stroke="#7d878a" stroke-width="12"/>${q.Q0 ? `<path d="M130 40V${y}" stroke="#2f93d8" stroke-width="9"/>` : ''}<rect x="124" y="28" width="12" height="14" fill="#5c6468"/><circle cx="44" cy="136" r="24" fill="${q.Q0 ? '#1f6fb2' : '#5c6468'}"/><path d="M44 136l0 -16M44 136l14 8M44 136l-14 8" stroke="#fff" stroke-width="5" transform="rotate(${q.Q0 ? s.t * 400 % 360 : 0} 44 136)"/><text x="44" y="180" text-anchor="middle">Bomba</text>
    <path d="M250 158h50v32" fill="none" stroke="#7d878a" stroke-width="10"/>
    ${[['Nivel_Alto', 80], ['Nivel_Bajo', 30]].map(([n, l]) => { const ly = 166 - l * 1.4; return `<rect x="238" y="${ly - 4}" width="24" height="8" fill="${s.lv >= l ? '#17a35a' : '#8b9497'}"/><text x="268" y="${ly + 5}">${n}</text>`; }).join('')}<text x="180" y="${Math.min(158, Math.max(48, y + 22))}" text-anchor="middle" style="fill:${s.lv > 14 ? '#fff' : '#15171a'}">${Math.round(s.lv)}%</text>`; },
  conveyor: (s, q) => { let b = ''; for (let n = 0; n < 400; n++) { const x = 170 + s.x - 80 * n; if (x < -40) break; if (x < 360) b += `<rect x="${x}" y="90" width="36" height="36" fill="#c98f4e"/><rect x="${x + 14}" y="90" width="8" height="36" fill="#e6c08a"/><rect x="${x}" y="120" width="36" height="6" fill="#a8733a"/>`; }
    const eye = SCENES.conveyor.eye(s); return `<rect y="166" width="360" height="24" fill="#e8bd4a"/>${b}<rect x="0" y="126" width="360" height="22" fill="#2b3033"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<g transform="rotate(${s.x * 5 % 360} ${20 + i * 40} 137)"><circle cx="${20 + i * 40}" cy="137" r="8" fill="#8b9497"/><path d="M${14 + i * 40} 137h12" stroke="#2b3033" stroke-width="2"/></g>`).join('')}<rect x="40" y="148" width="10" height="26" fill="#5c6468"/><rect x="300" y="148" width="10" height="26" fill="#5c6468"/>
    <path d="M230 52V122" stroke="${eye ? '#17a35a' : '#e03a26'}" stroke-width="2.5" stroke-dasharray="5 4"/><rect x="216" y="34" width="28" height="20" rx="3" fill="#2b3033"/><circle cx="230" cy="48" r="4" fill="${eye ? '#17c964' : '#ff5a3c'}"/><text x="206" y="48" text-anchor="end">Fotocelda</text>
    <circle cx="320" cy="44" r="15" fill="#2b3033"/>${q.Q1 ? '<circle cx="320" cy="44" r="24" fill="#17c964" opacity=".35"/>' : ''}<circle cx="320" cy="44" r="11" fill="${q.Q1 ? '#17c964' : '#5c6468'}"/><text x="352" y="20" text-anchor="end">Lote_Listo</text>`; },
  traffic: (s, q) => { const l = (y, c, on) => `${on ? `<circle cx="180" cy="${y}" r="24" fill="${c}" opacity=".35"/>` : ''}<circle cx="180" cy="${y}" r="15" fill="${on ? c : '#4a5155'}"/>`; return `<rect y="128" width="360" height="62" fill="#4a5155"/><path d="M0 184H360" stroke="#fff" stroke-width="3" stroke-dasharray="22 16"/><rect x="150" y="128" width="8" height="62" fill="#fff"/>
    <rect x="176" y="112" width="8" height="18" fill="#2b3033"/><rect x="156" y="6" width="48" height="110" rx="8" fill="#23282b"/>${l(25, '#ff3b2f', q.Q0)}${l(61, '#ffc629', q.Q1)}${l(97, '#17c964', q.Q2)}
    <g transform="translate(${s.car} 134)"><path d="M12 12L20 0h26l10 12z" fill="#cfe4f2"/><rect y="11" width="64" height="18" rx="5" fill="#1f6fb2"/><rect y="24" width="64" height="5" fill="#17568b"/><circle cx="14" cy="30" r="7" fill="#15171a"/><circle cx="50" cy="30" r="7" fill="#15171a"/></g>`; }
};
const sceneKey = () => lesson()?.scene || S.free;

// ---------- 3D view: the same machine state, drawn by taller3d.js ----------
let on3 = false, seq3 = 0;
const setIn = (a, dn) => { const i = scene().inputs.find(x => x.a === a); if (i.type === 'switch' || S.speed !== 'live') { if (dn) m.ctl[a] = !m.ctl[a]; } else m.ctl[a] = dn; paint(); };
function dim() { // show the machine in 3D, or the flat drawing when the person prefers it or 3D is not available
  const my = ++seq3, want = !S.flat; $('dim').hidden = false; $('dim').textContent = want ? 'Ver en 2D' : 'Ver en 3D';
  const flat = () => { on3 = false; $('scene3').hidden = true; $('scene').style.display = ''; T3.stage?.stop(); paint(); };
  if (!want) return flat();
  T3.load().then(G => { if (my !== seq3 || !open) return; on3 = true; $('scene3').hidden = false; $('scene').style.display = 'none'; G.mount($('scene3'), 0xdbe7ff); view3 = G.machine(sceneKey(), m, { m: () => m, press: setIn, lift: a => setTimeout(() => setIn(a, false), 120) }); }).catch(() => { if (my === seq3) { flat(); $('dim').hidden = true; } });
}
let view3 = null;

// ---------- live view ----------
function paint() {
  if (!on3) $('scene').innerHTML = DRAW[sceneKey()](m.st, m.out, m.ctl);
  ladderLive($('ladder'), m, S.run);
  const sensed = m.scene.sense(m.st);
  document.querySelectorAll('#lab [data-i]').forEach(e => {
    const i = m.scene.inputs.find(x => x.a === e.dataset.i), raw = i.type === 'sensor' ? !!sensed[i.a] : !!m.ctl[i.a];
    e.classList.toggle('on', i.nc ? !raw : raw); e.classList.toggle('dn', raw); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', raw);
  });
  document.querySelectorAll('#lab [data-q]').forEach(e => e.classList.toggle('on', !!m.out[e.dataset.q]));
  [...$('phases').children].forEach((e, i) => e.classList.toggle('now', S.run && S.speed !== 'live' && now !== null && i === (now === 'read' ? 0 : now === 'write' ? 2 : 1)));
  document.querySelectorAll('#ladder .rb').forEach(e => e.classList.toggle('now', S.run && S.speed !== 'live' && now === +e.dataset.r));
  $('meta').textContent = !S.run ? t('halted') : (S.lang ? `Ciclo ${m.scans}, tiempo simulado ${(m.time / 1000).toFixed(1)} s. Cada ciclo dura ${DT} ms.` : `Scan ${m.scans}, simulated time ${(m.time / 1000).toFixed(1)} s. Each scan takes ${DT} ms.`) + (S.speed === 'live' ? '' : ' ' + t('hold'));
}
function frame(ts) {
  if (!open) return;
  const dt = Math.min(300, ts - last); last = ts; acc += dt;
  if (!S.run) { if (acc >= DT) { while (acc >= DT) { acc -= DT; m.world(); } paint(); } }
  else if (S.speed === 'live') { if (acc >= DT) { while (acc >= DT) { acc -= DT; m.scan(); } paint(); } }
  else if (S.speed === 'slow') { if (acc >= 600) { acc = 0; now = m.stepPhase(); paint(); } }
  else acc = 0;
  requestAnimationFrame(frame);
}

// ---------- page ----------
function shell() { // static text and controls for the current lesson and language
  const l = lesson();
  $('title').textContent = l ? L(l.t) : t('sandbox'); $('goal').textContent = l ? L(l.goal) : t('sbgoal');
  $('idea').hidden = !l; $('idea').querySelector('summary').textContent = t('idea'); $('idea').querySelector('p').textContent = l ? L(l.idea) : '';
  $('freebox').hidden = !!l; $('freelbl').textContent = t('machine');
  $('free').innerHTML = Object.entries(SCENES).map(([k, s]) => `<option value="${k}">${L(s.name)}</option>`).join(''); $('free').value = S.free;
  $('scene').setAttribute('aria-label', L(scene().name));
  $('ins').innerHTML = `<span>${t('inputs')}</span>` + scene().inputs.map(i => `<${i.type === 'sensor' ? 'span' : 'button'} class="io${i.type === 'switch' ? ' sw' : ''}" data-i="${i.a}"><i></i>${i.n}<small>${i.a}</small></${i.type === 'sensor' ? 'span' : 'button'}>`).join('');
  $('outs').innerHTML = `<span>${t('outputs')}</span>` + scene().outputs.map(o => `<span class="io" data-q="${o.a}"><i></i>${o.n}<small>${o.a}</small></span>`).join('');
  $('run').textContent = t(S.run ? 'stop' : 'run');
  $('speed').innerHTML = [['live', 'live'], ['slow', 'slow'], ['step', 'bystep']].map(([v, k]) => `<button data-s="${v}" aria-pressed="${S.speed === v}">${t(k)}</button>`).join('');
  $('step').textContent = t('next'); $('step').hidden = S.speed !== 'step' || !S.run;
  [...$('phases').children].forEach((e, i) => e.textContent = TX.ph[S.lang][i]);
  for (const [id, k] of [['addr', 'addrung'], ['undo', 'undo'], ['redo', 'redo'], ['check', 'check'], ['hint', 'hint'], ['sol', 'sol'], ['reset', 'reset'], ['copy', 'copy'], ['stnote', 'stn']]) $(id).textContent = t(k);
  for (const id of ['check', 'hint', 'sol']) $(id).hidden = !l;
  $('st').querySelector('summary').textContent = t('st');
}
function load() { m = new Machine(scene(), prog()); sel = null; hist = []; fut = []; now = null; acc = 0; $('result').innerHTML = ''; shell(); drawLadder(); drawInsp(); paint(); save(); dim(); }

const release = () => { if (S.speed === 'live') scene().inputs.forEach(i => { if (i.type === 'push') m.ctl[i.a] = false; }); };
const press = (e, dn) => {
  const b = e.target.closest?.('button[data-i]'); if (!b) return;
  setIn(b.dataset.i, dn);
};
// a very short tap still has to last long enough to be read by one scan
const lift = e => { const b = e.target.closest?.('button[data-i]'); if (b) setTimeout(() => press({ target: b }, false), 120); };
$('ins').addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b) return; try { b.setPointerCapture(e.pointerId); } catch (x) {} press(e, true); });
$('ins').addEventListener('pointerup', lift); $('ins').addEventListener('pointercancel', lift);
$('ins').addEventListener('contextmenu', e => e.preventDefault());
$('ins').addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e, true); } });
$('ins').addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); lift(e); } });
addEventListener('blur', () => m && release());

$('dim').onclick = () => { S.flat = !S.flat; save(); dim(); };
$('free').onchange = e => { S.free = e.target.value; load(); };
$('run').onclick = () => { S.run = !S.run; if (S.run) m.reset(); else m.halt(); now = null; shell(); paint(); save(); };
$('speed').onclick = e => { const v = e.target.dataset.s; if (!v) return; S.speed = v; m.phase = 0; now = null; acc = 0; release(); shell(); paint(); save(); };
$('step').onclick = () => { now = m.stepPhase(); paint(); };
$('addr').onclick = () => { sel = `${prog().length}.0.0.0`; edit(P => P.push(rung([no(firstIn())], 'COIL', scene().outputs.find(o => !P.some(r => r.o.a === o.a))?.a || 'M0'))); };
$('undo').onclick = () => swap(hist, fut); $('redo').onclick = () => swap(fut, hist);
$('reset').onclick = () => { sel = null; edit(() => { S.progs[S.lesson] = structuredClone(lesson()?.start || [rung([no('I0')], 'COIL', 'Q0')]); }); };
$('sol').onclick = () => { sel = null; edit(() => { S.progs[S.lesson] = structuredClone(lesson().sol); }); };
$('hint').onclick = () => { $('result').innerHTML = `<p class="msg">${esc(L(lesson().hint))}</p>`; };
$('check').onclick = () => {
  const l = lesson(), rs = checkLesson(l, prog()), ok = rs.every(r => r.ok);
  if (ok) { S.done[l.id] = 1; save(); }
  $('result').innerHTML = `<p class="msg">${t(ok ? 'done' : 'again')}</p><ul class="res">${rs.map(r => `<li class="${r.ok ? 'ok' : ''}"><b>${t(r.ok ? 'pass' : 'fail')}</b><span>${esc(L(r.d))}</span></li>`).join('')}</ul>${ok ? '<p style="margin-top:14px"><button class="go" id="nx">Continuar</button></p>' : ''}`;
  if (ok) $('nx').onclick = () => cb.done();
  $('result').scrollIntoView({ block: 'nearest' });
};
$('copy').onclick = () => navigator.clipboard.writeText($('st').querySelector('pre').textContent).then(() => { $('copy').textContent = t('copied'); }, () => { $('copy').textContent = t('nocopy'); });
let wide = 0;
const ro = new ResizeObserver(es => { const w = Math.round(es[0].contentRect.width); if (m && w !== wide) { wide = w; drawLadder(); paint(); } });

ro.observe($('ladder').parentElement);
// rebuild a pasted program field by field, so nothing unexpected gets into the page
function safe(p) {
  const A = /^([IQ][0-7]|M[0-7]|[TC][1-4])$/, okA = a => { if (typeof a !== 'string' || !A.test(a)) throw 0; return a; }, one = (k, set) => { if (!set.includes(k)) throw 0; return k; };
  try {
    return p.slice(0, 60).map(R => {
      const o = { k: one(R.o.k, ['COIL', 'S', 'R', 'TON', 'TOF', 'CTU']), a: okA(R.o.a) };
      if (['TON', 'TOF', 'CTU'].includes(o.k)) o.p = Math.min(999000, Math.max(1, Math.round(+R.o.p) || 1));
      return { g: R.g.map(g => { if (!g.length) throw 0; return g.map(b => { if (!b.length) throw 0; return b.map(c => ({ k: one(c.k, ['NO', 'NC', 'P']), a: okA(c.a) })); }); }), o };
    });
  } catch (e) { return null; }
}
function use(id) { // load one user's programs
  KEY = KEY0 + id; let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  S = Object.assign({ free: 'bench', progs: {}, done: {}, speed: 'live' }, s, { lang: 1, run: true });
  if (!SCENES[S.free]) S.free = 'bench';
}
use(1);
return {
  show(id, done) { S.lesson = id; S.run = true; cb.done = done; open = true; load(); requestAnimationFrame(x => { last = x; frame(x); }); },
  hide() { if (open) { open = false; seq3++; on3 = false; T3.stage?.stop(); } }, use, get view3() { return view3; },
  drop(id) { try { localStorage.removeItem(KEY0 + id); } catch (e) {} },
  isDone: id => !!S.done[id],
  state: () => S, merge(l) { // add practices from a backup, keeping what is already here
    for (const x of LESSONS) { if (l?.done?.[x.id]) S.done[x.id] = 1; const p = !S.progs[x.id] && safe(l?.progs?.[x.id]); if (p) S.progs[x.id] = p; } save(); },
};
})();
