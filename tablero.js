// Tablero de control: piezas, cables y corriente. Sin DOM, para poder probarlo solo.
// Arriba van las entradas (E1 a E3), en medio la fuente y el PLC, abajo las salidas (S1 a S3).
const KIT = {
  na: { n: 'Pulsador NA', t: ['3', '4'], in: 1, hold: 1, c: 'verde', verb: 'Presionar' },
  nc: { n: 'Pulsador NC', t: ['1', '2'], in: 1, hold: 1, c: 'rojo', verb: 'Presionar' },
  sel: { n: 'Selector', t: ['3', '4'], in: 1, verb: 'Girar' },
  sen: { n: 'Sensor PNP', t: ['+', '−', 'S'], in: 1, verb: 'Mover la caja' },
  lam: { n: 'Lámpara', t: ['X1', 'X2'], c: 'verde' },
  mot: { n: 'Contactor y motor', t: ['A1', 'A2'] },
  val: { n: 'Válvula y cilindro', t: ['1', '2'] }
};
const SLOT_X = [-6, 0, 6], ALL = ['E1', 'E2', 'E3', 'S1', 'S2', 'S3'];
// bornes: id, letrero, posición y hacia dónde sale el cable (d)
function terms(B) {
  const r = [], add = (id, l, x, z, d, dev) => r.push({ id, l, x, z, d, dev });
  if (B.psu) for (const [s, d] of [['a', -1], ['b', 1]]) { add('F+' + s, '+', -7.6, d * 2.7, d, 'F'); add('F-' + s, '−', -5.4, d * 2.7, d, 'F'); }
  if (B.plc) { ['L+', 'M', 'I0', 'I1', 'I2', 'I3'].forEach((t, i) => add(t, t, -2.1 + i * 1.95, -2.7, -1, 'P')); ['Q0', 'Q1', 'Q2'].forEach((t, i) => add(t, t, -.6 + i * 3, 2.7, 1, 'P')); }
  for (const s of ALL) { const v = B.dev[s]; if (!v) continue; const T = KIT[v.k].t, e = s[0] === 'E'; T.forEach((t, i) => add(s + '.' + t, t, SLOT_X[s[1] - 1] + (i - (T.length - 1) / 2) * 1.7, e ? -5.6 : 5.6, e ? 1 : -1, s)); }
  return r;
}
const termName = (B, id) => {
  if (id[0] === 'F') return id[1] === '+' ? '+24 V de la fuente' : '0 V de la fuente';
  if (id === 'L+') return 'L+ del PLC'; if (id === 'M') return 'M del PLC';
  if (/^[IQ]\d$/.test(id)) return `${id[0] === 'I' ? 'entrada' : 'salida'} ${id}`;
  const [s, t] = id.split('.'); return `${t === 'S' ? 'señal' : t} de ${B.dev[s].n || KIT[B.dev[s].k].n}`;
};

class Board {
  constructor(o = {}) {
    this.psu = o.psu !== false; this.plc = o.plc !== false; this.dev = structuredClone(o.dev || {}); this.wires = (o.wires || []).map(w => [...w]);
    this.on = { ...o.on }; this.force = { ...o.force }; this.setProg(o.prog || []); this.trip = false; this.s = this.solve();
  }
  setProg(p) { this.prog = p; this.m = new Machine({ inputs: [0, 1, 2, 3].map(i => ({ a: 'I' + i })), outputs: ['Q0', 'Q1', 'Q2'].map(a => ({ a })), init: () => ({}), sense: () => ({}), step() {} }, structuredClone(p)); }
  q(a) { return !!(this.m.out[a] || this.force[a]); }
  // une lo que está conectado; repite hasta que nada cambie
  solve() {
    const E = this.wires.map(([a, b], w) => ({ a, b, w })); if (this.psu) E.push({ a: 'F+a', b: 'F+b' }, { a: 'F-a', b: 'F-b' });
    for (const s in this.dev) { const k = this.dev[s].k, on = !!this.on[s]; if ((k === 'na' || k === 'sel') && on) E.push({ a: s + '.3', b: s + '.4' }); if (k === 'nc' && !on) E.push({ a: s + '.1', b: s + '.2' }); }
    const extra = new Set(); let up, f, P, N, run;
    for (;;) {
      up = {}; f = x => { while (up[x] && up[x] !== x) x = up[x]; return x; }; for (const e of E) { const a = f(e.a), b = f(e.b); if (a !== b) up[a] = b; }
      P = this.psu ? f('F+a') : 0; N = this.psu ? f('F-a') : 1; run = this.plc && f('L+') === P && f('M') === N; let n = 0;
      const put = (k, a, b) => { if (!extra.has(k)) { extra.add(k); E.push({ a, b }); n++; } };
      if (P !== N) { if (run) for (const a of ['Q0', 'Q1', 'Q2']) if (this.q(a)) put(a, 'L+', a); for (const s in this.dev) if (this.dev[s].k === 'sen' && this.on[s] && f(s + '.+') === P && f(s + '.−') === N) put(s, s + '.+', s + '.S'); }
      if (!n) break;
    }
    const r = { E, f, P, N, run: run && P !== N, short: P === N, live: {} }, L = []; // L: cargas por las que pasa corriente
    if (r.run) { L.push(['L+', 'M']); for (let i = 0; i < 4; i++) if (f('I' + i) === P) { r.live['I' + i] = 1; L.push(['I' + i, 'M']); } for (const a of ['Q0', 'Q1', 'Q2']) if (this.q(a)) r.live[a] = 1; r.live.run = 1; }
    if (!r.short) for (const s in this.dev) { const d = this.dev[s], [a, b] = KIT[d.k].t.map(t => s + '.' + t), x = f(a), y = f(b); if (d.k === 'sen') { if (x === P && y === N) { r.live[s + 'p'] = 1; L.push([a, b]); } } else if (!KIT[d.k].in && ((x === P && y === N) || (x === N && y === P))) { r.live[s] = 1; L.push(x === P ? [a, b] : [b, a]); } }
    r.loads = L; return r;
  }
  tick() {
    let s = this.solve(); if (s.short) this.trip = true;
    if (this.trip) { s.live = {}; s.loads = []; s.run = false; this.m.halt(); this.s = s; return s; }
    if (s.run) { for (let i = 0; i < 4; i++) this.m.ctl['I' + i] = !!s.live['I' + i]; this.m.scan(); } else this.m.reset(), this.m.out = {};
    s = this.solve(); if (s.short) { this.trip = true; s.live = {}; s.loads = []; s.run = false; } return this.s = s;
  }
  val(k) { return !!this.s.live[k]; }
  // por qué cables va la corriente y en qué sentido
  flow() {
    const r = new Map(), { E, loads } = this.s, adj = {}; E.forEach(e => { (adj[e.a] ||= []).push([e.b, e, 1]); (adj[e.b] ||= []).push([e.a, e, -1]); });
    const walk = (from, to, rev) => { const seen = { [from]: 0 }, Q = [from]; while (Q.length) { const x = Q.shift(); if (to.includes(x)) { for (let c = x; seen[c]; c = seen[c][0]) { const [, e, d] = seen[c]; if (e.w !== undefined) r.set(e.w, rev ? -d : d); } return; } for (const [y, e, d] of adj[x] || []) if (!(y in seen)) { seen[y] = [x, e, d]; Q.push(y); } } };
    for (const [a, b] of loads) { walk(a, ['F+a', 'F+b'], 1); walk(b, ['F-a', 'F-b'], 0); } return r;
  }
  connect(a, b) { if (a === b || this.wires.some(w => w.includes(a) && w.includes(b))) return false; this.wires.push([a, b]); this.trip = false; this.tick(); return true; }
  cut(i) { this.wires.splice(i, 1); this.trip = false; this.tick(); }
}
// prueba un tablero en una copia nueva: cada caso mueve entradas y dice qué debe quedar encendido
function prove(B, cases) {
  const b = new Board({ psu: B.psu, plc: B.plc, dev: B.dev, wires: B.wires, prog: B.prog });
  for (const c of cases) { Object.assign(b.on, c.on); b.force = c.force || {}; for (let i = 0; i < (c.n || 4); i++) b.tick(); if (b.trip) return false; for (const k in c.want || {}) if (b.val(k) !== !!c.want[k]) return false; } return true;
}
const netsOf = W => { const up = {}, f = x => { while (up[x] && up[x] !== x) x = up[x]; return x; }; for (const [a, b] of [['F+a', 'F+b'], ['F-a', 'F-b'], ...W]) { const x = f(a), y = f(b); if (x !== y) up[x] = y; } return f; };
// siguiente pista: un cable que sobra o el par que falta. Un pulsador o una lámpara sirve con los bornes al revés.
function hint(B, sol) {
  const sw = Object.keys(B.dev).filter(s => B.dev[s].k !== 'sen'); let best = null;
  for (let m = 0; m < 1 << sw.length; m++) {
    const flip = id => { const [s, t] = id.split('.'), i = sw.indexOf(s); if (i < 0 || !(m >> i & 1)) return id; const T = KIT[B.dev[s].k].t; return s + '.' + T[1 - T.indexOf(t)]; };
    const W = sol.map(w => w.map(flip)), f = netsOf(W), g = netsOf(B.wires), bad = B.wires.findIndex(([a, b]) => f(a) !== f(b)), n = B.wires.filter(([a, b]) => f(a) !== f(b)).length, miss = W.filter(([a, b]) => g(a) !== g(b));
    const v = n * 10 + miss.length; if (!best || v < best.v) best = { v, bad, miss: miss[0] };
  }
  return best.bad >= 0 ? { bad: best.bad } : best.miss ? { add: best.miss } : null;
}

// ---------- programas ya cargados en el PLC ----------
const PROG = {
  directo: { n: 'I0 enciende Q0, I1 enciende Q1, I2 enciende Q2', p: [rung([no('I0')], 'COIL', 'Q0'), rung([no('I1')], 'COIL', 'Q1'), rung([no('I2')], 'COIL', 'Q2')] },
  marcha: { n: 'Arranque en I0, parada NC en I1, motor en Q0 y piloto en Q1', p: [rung([or('I0', 'Q0'), no('I1')], 'COIL', 'Q0'), rung([no('Q0')], 'COIL', 'Q1')] },
  cuenta: { n: 'Cuenta 3 pulsos en I0, enciende Q0. I1 reinicia', p: [rung([no('I0')], 'CTU', 'C1', 3), rung([no('I1')], 'R', 'C1'), rung([no('C1')], 'COIL', 'Q0')] },
  semaforo: { n: 'Semáforo: Q0, Q1 y Q2 por turnos mientras I0 esté activa', p: [rung([no('I0'), nc('T3')], 'TON', 'T1', 3000), rung([no('T1')], 'TON', 'T2', 3000), rung([no('T2')], 'TON', 'T3', 1500), rung([no('I0'), nc('T1')], 'COIL', 'Q0'), rung([no('T1'), nc('T2')], 'COIL', 'Q2'), rung([no('T2'), nc('T3')], 'COIL', 'Q1')] },
  estacion: { n: 'Arranque en I0, parada NC en I1 y sensor en I2. Banda en Q0, cilindro en Q1 y piloto en Q2', p: [rung([or('I0', 'M0'), no('I1')], 'COIL', 'M0'), rung([no('M0'), nc('I2')], 'COIL', 'Q0'), rung([no('M0'), no('I2')], 'COIL', 'Q1'), rung([no('M0')], 'COIL', 'Q2')] }
};

// ---------- prácticas 3D ----------
const PW = [['F+a', 'L+'], ['F-a', 'M']];
const inW = (s, i, t = ['3', '4']) => [['F+a', `${s}.${t[0]}`], [`${s}.${t[1]}`, i]], outW = (q, s, t = ['X1', 'X2']) => [[q, `${s}.${t[0]}`], [`${s}.${t[1]}`, 'F-b']], senW = (s, i) => [['F+a', s + '.+'], ['F-a', s + '.−'], [s + '.S', i]];
const NC_ = ['1', '2'], MO = ['A1', 'A2'];
const WIRE = (h, p, b, sol, cases, ok, x = {}) => ({ t: 'wire', h, p, b, sol, cases, ok, ...x }), USE = (h, p, goal, ok, x = {}) => ({ t: 'use', h, p, goal, ok, ...x }), ASK = (h, o, why) => ({ t: 'ask', h, o, why });
const P3 = (id, name, sub, d3) => ({ id, name, sub, d3 });
const full = { E1: { k: 'na', n: 'Botón' }, E2: { k: 'sen', n: 'Sensor' }, S1: { k: 'lam', n: 'Lámpara', c: 'verde' }, S2: { k: 'mot', n: 'Motor' } };
const TALLER = {
u1b: P3('d-tablero', 'Práctica 3D: arma el tablero', 'Monta la fuente y el PLC, y dales energía.', [
  { t: 'see', h: 'Así se ve un tablero', p: 'Arriba está lo que <b>siente</b>, en medio lo que <b>decide</b> y abajo lo que <b>actúa</b>. Gíralo con el dedo y toca los cuatro números.', b: { dev: full, wires: [...PW, ...inW('E1', 'I0'), ...senW('E2', 'I1'), ...outW('Q0', 'S1'), ...outW('Q1', 'S2', MO)], prog: PROG.directo.p }, spots: [['F', 'La <b>fuente</b> baja los 110 o 220 V de la pared a 24 V, un voltaje seguro para los botones.'], ['P', 'El <b>PLC</b> mira sus entradas, sigue el programa y manda por sus salidas.'], ['E1', 'Un <b>botón</b>: le avisa al PLC que alguien lo presionó.'], ['S1', 'Una <b>lámpara</b>: obedece lo que mande el PLC.']], ok: 'Ya conoces el tablero. Ahora ármalo tú.' },
  { t: 'mount', h: 'Encaja las piezas', p: 'La barra de metal se llama <b>riel DIN</b>. Las piezas se enganchan en ella sin tornillos. Toca cada lugar que brilla.', b: { psu: false, plc: false }, ok: 'Así se monta un tablero real: se encaja y queda firme.' },
  WIRE('Dale energía al PLC', 'El PLC necesita dos cables. Toca <b>+</b> en la fuente y luego <b>L+</b> en el PLC. Después une <b>−</b> con <b>M</b>.', {}, PW, [{ want: { run: 1 } }], 'La luz RUN se encendió: el PLC está vivo. Las bolitas amarillas son la corriente.', { free: 1 }),
  USE('Haz un cortocircuito', 'Aquí puedes equivocarte sin peligro. Une el <b>+</b> y el <b>−</b> de la fuente con un cable y mira qué pasa.', B => B.trip, 'La corriente se fue directo de + a −, sin pasar por nada. La fuente se protegió y todo se apagó. En un tablero real nunca lo hagas.', { wire: 1, tip: 'Toca + y después − en la fuente.' }),
  { b: { wires: PW }, ...ASK('¿Qué hace la luz RUN?', ['Avisa que el PLC tiene energía y ejecuta el programa', 'Avisa que hay un botón presionado', 'Da luz dentro del tablero'], 'Cuando algo no funciona, lo primero es mirar si el PLC está en RUN.') }]),
u2d: P3('d-boton', 'Práctica 3D: conecta un botón', 'Un pulsador NA y uno NC, cable por cable.', [
  WIRE('Conecta el arranque', 'Un pulsador es una puerta para la corriente. Lleva <b>+</b> de la fuente al borne <b>3</b>, y el borne <b>4</b> a la entrada <b>I0</b>.', { dev: { E1: { k: 'na', n: 'Arranque' } }, wires: PW }, [...PW, ...inW('E1', 'I0')], [{ want: { I0: 0 } }, { on: { E1: 1 }, want: { I0: 1 } }], 'El camino está listo. Solo falta cerrarlo con el dedo.'),
  USE('Presiónalo', 'Mantén el dedo sobre el botón verde del tablero y mira la luz <b>I0</b> del PLC.', B => B.val('I0'), 'El botón cerró el camino, llegaron 24 V a I0 y el PLC leyó un <b>1</b>.'),
  WIRE('Ahora uno de parada', 'El botón rojo es <b>NC</b>: deja pasar la corriente cuando nadie lo toca. Conéctalo entre <b>+</b> y la entrada <b>I1</b>.', { dev: { E1: { k: 'na', n: 'Arranque' }, E2: { k: 'nc', n: 'Parada' } }, wires: [...PW, ...inW('E1', 'I0')] }, [...PW, ...inW('E1', 'I0'), ...inW('E2', 'I1', NC_)], [{ want: { I0: 0, I1: 1 } }, { on: { E1: 1, E2: 1 }, want: { I0: 1, I1: 0 } }], 'I1 ya está encendida, y eso que nadie toca el botón.'),
  USE('Compara los dos', 'Presiona el rojo y mira <b>I1</b>.', B => B.on.E2 && B.s.run && !B.val('I1'), 'Al presionar, el NC <b>abre</b> el camino y la entrada se apaga.'),
  ASK('Se rompe el cable del botón NC. ¿Qué lee el PLC?', ['Un 0, igual que si alguien presionara la parada', 'Un 1, como siempre', 'Nada cambia hasta reiniciar'], 'Por eso las paradas se cablean con NC: si el cable falla, la máquina se detiene.')]),
u2e: P3('d-sensor', 'Práctica 3D: conecta un sensor', 'Tres cables: energía, retorno y señal.', [
  { t: 'see', h: 'Tres cables, tres trabajos', p: 'Un sensor necesita energía para funcionar. Toca cada número.', b: { dev: { E2: { k: 'sen', n: 'Fotocelda' } }, wires: PW }, spots: [['E2.+', '<b>Marrón</b>: recibe los 24 V.'], ['E2.−', '<b>Azul</b>: regresa a 0 V.'], ['E2.S', '<b>Negro</b>: la señal que va al PLC.']], ok: 'Marrón, azul y negro: casi todos los sensores de tres hilos usan estos colores.' },
  WIRE('Conéctalo a I0', 'Lleva <b>+</b> y <b>−</b> de la fuente al sensor. Luego une la señal <b>S</b> con <b>I0</b>.', null, [...PW, ...senW('E2', 'I0')], [{ want: { I0: 0, E2p: 1 } }, { on: { E2: 1 }, want: { I0: 1 } }], 'El sensor ya tiene energía y puede avisar.'),
  USE('Pásale una caja', 'Toca la caja para ponerla frente al sensor.', B => B.val('I0'), 'La caja cortó la luz, el sensor mandó 24 V por el cable negro y el PLC leyó un <b>1</b>.'),
  WIRE('Repara: no detecta', 'Otra persona cableó este sensor y el PLC nunca se entera. Encuentra el error y corrígelo. Toca un cable para quitarlo.', { dev: { E2: { k: 'sen', n: 'Fotocelda' } }, wires: [...PW, ['F+a', 'E2.+'], ['E2.−', 'I0'], ['E2.S', 'F-a']] }, [...PW, ...senW('E2', 'I0')], [{ want: { I0: 0 } }, { on: { E2: 1 }, want: { I0: 1 } }], 'El azul y el negro estaban cambiados. Es uno de los errores más comunes al cablear.'),
  ASK('Un sensor está encendido, pero I0 no cambia. ¿Qué revisas primero?', ['El cable negro, de la señal', 'El motor', 'El color de la caja'], 'Si tiene energía y aun así no avisa, el problema suele estar en la señal.')]),
u3b: P3('d-lampara', 'Práctica 3D: enciende una lámpara', 'Conecta tus primeras salidas.', [
  WIRE('De la salida a la lámpara', 'La salida <b>Q0</b> da los 24 V. Únela con <b>X1</b> y devuelve <b>X2</b> al <b>−</b> de la fuente.', { dev: { S1: { k: 'lam', n: 'Lámpara', c: 'verde' } }, wires: PW }, [...PW, ...outW('Q0', 'S1')], [{ want: { S1: 0 } }, { force: { Q0: 1 }, want: { S1: 1 } }], 'El circuito está completo. La lámpara espera la orden.', { force: ['Q0'] }),
  USE('Da la orden', 'Un técnico puede <b>forzar</b> una salida para probarla. Enciende Q0 con el interruptor de abajo.', B => B.val('S1'), 'Q0 entregó 24 V, la corriente pasó por la lámpara y volvió a 0 V.', { force: ['Q0'] }),
  WIRE('Agrega una roja', 'Conecta la lámpara roja a <b>Q1</b>. Todas las cargas comparten el mismo regreso: el <b>−</b>.', { dev: { S1: { k: 'lam', n: 'Verde', c: 'verde' }, S2: { k: 'lam', n: 'Roja', c: 'rojo' } }, wires: [...PW, ...outW('Q0', 'S1')] }, [...PW, ...outW('Q0', 'S1'), ...outW('Q1', 'S2')], [{ force: { Q0: 1 }, want: { S1: 1, S2: 0 } }, { force: { Q1: 1 }, want: { S1: 0, S2: 1 } }], 'Dos salidas, dos lámparas, un solo regreso.', { force: ['Q0', 'Q1'] }),
  USE('Solo la roja', 'Enciende la roja y deja apagada la verde.', B => B.val('S2') && !B.val('S1'), 'Cada salida manda sobre lo suyo.', { force: ['Q0', 'Q1'] }),
  ASK('Conectas la lámpara directo a la fuente, sin pasar por Q0. ¿Qué pasa?', ['Se queda encendida y el PLC no puede apagarla', 'El PLC la controla igual', 'No enciende nunca'], 'Para que el PLC mande, la corriente tiene que pasar por su salida.')]),
u3d: P3('d-motor', 'Práctica 3D: mueve un motor', 'Un contactor, una válvula y mucha fuerza.', [
  { t: 'see', h: 'Un intermediario fuerte', p: 'El PLC no alimenta el motor directamente: no tiene tanta fuerza. Toca los números.', b: { dev: { S1: { k: 'mot', n: 'Motor' } }, wires: PW }, spots: [['S1.A1', '<b>A1 y A2</b> son la bobina. Con 24 V se vuelve un imán.'], ['S1c', 'El <b>contactor</b>: el imán junta unos contactos grandes.'], ['S1m', 'El <b>motor</b> recibe su energía por esos contactos, no por el PLC.']], ok: 'Una señal pequeña controla una fuerza grande.' },
  WIRE('Conecta la bobina', 'Une <b>Q0</b> con <b>A1</b>, y <b>A2</b> con el <b>−</b> de la fuente.', null, [...PW, ...outW('Q0', 'S1', MO)], [{ force: { Q0: 1 }, want: { S1: 1 } }], 'La bobina está lista.', { force: ['Q0'] }),
  USE('Arráncalo', 'Enciende <b>Q0</b> y mira girar el ventilador.', B => B.val('S1'), 'Q0 activó la bobina, el contactor cerró y el motor arrancó.', { force: ['Q0'] }),
  WIRE('Ahora un cilindro', 'La electroválvula deja pasar aire y el cilindro empuja. Conéctala a <b>Q1</b>.', { dev: { S1: { k: 'mot', n: 'Motor' }, S3: { k: 'val', n: 'Cilindro' } }, wires: [...PW, ...outW('Q0', 'S1', MO)] }, [...PW, ...outW('Q0', 'S1', MO), ...outW('Q1', 'S3', NC_)], [{ force: { Q1: 1 }, want: { S1: 0, S3: 1 } }, { force: { Q0: 1 }, want: { S1: 1, S3: 0 } }], 'Mismo cableado, otra forma de mover.', { force: ['Q0', 'Q1'] }),
  USE('Empuja', 'Con el motor apagado, haz salir el cilindro.', B => B.val('S3') && !B.val('S1'), 'El aire entró y el vástago salió.', { force: ['Q0', 'Q1'] })]),
u4c: P3('d-fallas', 'Práctica 3D: encuentra la falla', 'Un tablero completo y tres averías.', [
  WIRE('Del botón a la lámpara', 'Conecta todo desde cero: el PLC, el botón en <b>I0</b> y la lámpara en <b>Q0</b>. El programa ya está cargado.', { dev: { E1: { k: 'na', n: 'Botón' }, S1: { k: 'lam', n: 'Lámpara', c: 'amarillo' } }, wires: [], prog: PROG.directo.p.slice(0, 1) }, [...PW, ...inW('E1', 'I0'), ...outW('Q0', 'S1')], [{ want: { S1: 0 } }, { on: { E1: 1 }, want: { S1: 1, Q0: 1 } }], 'Seis cables y ya tienes un sistema de control completo.', { lad: 1 }),
  USE('Pruébalo', 'Presiona el botón y sigue la corriente.', B => B.val('S1'), 'Entrada, programa, salida: el mismo ciclo que usa una fábrica.', { lad: 1 }),
  WIRE('Falla 1: el PLC está muerto', 'Nada enciende, ni la luz RUN. Encuentra la causa.', { dev: { E1: { k: 'na', n: 'Botón' }, S1: { k: 'lam', n: 'Lámpara', c: 'amarillo' } }, wires: [['F-a', 'L+'], ['F+a', 'M'], ...inW('E1', 'I0'), ...outW('Q0', 'S1')], prog: PROG.directo.p.slice(0, 1) }, [...PW, ...inW('E1', 'I0'), ...outW('Q0', 'S1')], [{ on: { E1: 1 }, want: { S1: 1 } }, { on: { E1: 0 }, want: { S1: 0 } }], 'L+ y M estaban al revés. Muchos PLC se protegen de ese error, pero no todos.', { lad: 1 }),
  WIRE('Falla 2: el botón no hace nada', 'El PLC está en RUN y la lámpara sirve. Presiona el botón y mira qué luz se enciende en el PLC.', { dev: { E1: { k: 'na', n: 'Botón' }, S1: { k: 'lam', n: 'Lámpara', c: 'amarillo' } }, wires: [...PW, ...inW('E1', 'I2'), ...outW('Q0', 'S1')], prog: PROG.directo.p.slice(0, 1) }, [...PW, ...inW('E1', 'I0'), ...outW('Q0', 'S1')], [{ on: { E1: 1 }, want: { S1: 1 } }, { on: { E1: 0 }, want: { S1: 0 } }], 'El botón llegaba a I2, pero el programa mira I0. La dirección importa.', { lad: 1 }),
  WIRE('Falla 3: Q0 enciende, la lámpara no', 'El programa hace lo suyo: la luz Q0 se enciende al presionar. ¿Qué le falta a la lámpara?', { dev: { E1: { k: 'na', n: 'Botón' }, S1: { k: 'lam', n: 'Lámpara', c: 'amarillo' } }, wires: [...PW, ...inW('E1', 'I0'), ['Q0', 'S1.X1']], prog: PROG.directo.p.slice(0, 1) }, [...PW, ...inW('E1', 'I0'), ...outW('Q0', 'S1')], [{ on: { E1: 1 }, want: { S1: 1 } }, { on: { E1: 0 }, want: { S1: 0 } }], 'Faltaba el regreso a 0 V. Sin camino de vuelta no hay corriente.', { lad: 1 })]),
'lab-l3': P3('d-arranque', 'Práctica 3D: arranque y parada', 'Cablea el circuito más usado de la industria.', [
  WIRE('Cablea la máquina', 'Arranque en <b>I0</b>, parada en <b>I1</b>, motor en <b>Q0</b> y piloto en <b>Q1</b>.', { dev: { E1: { k: 'na', n: 'Arranque' }, E2: { k: 'nc', n: 'Parada' }, S1: { k: 'mot', n: 'Motor' }, S2: { k: 'lam', n: 'Piloto', c: 'verde' } }, wires: PW, prog: PROG.marcha.p }, [...PW, ...inW('E1', 'I0'), ...inW('E2', 'I1', NC_), ...outW('Q0', 'S1', MO), ...outW('Q1', 'S2')], [{ want: { S1: 0, S2: 0 } }, { on: { E1: 1 }, want: { S1: 1 } }, { on: { E1: 0 }, want: { S1: 1, S2: 1 } }, { on: { E2: 1 }, want: { S1: 0, S2: 0 } }], 'Todo en su sitio. Ahora a probar.', { lad: 1 }),
  USE('Arranca y suelta', 'Da un toque al botón verde. El motor tiene que seguir solo.', B => B.val('S1') && !B.on.E1, 'Q0 se sostiene a sí misma: es el <b>enclavamiento</b>, ahora con cables de verdad.', { lad: 1 }),
  USE('Detenlo', 'Presiona la parada.', B => B.s.run && B.on.E2 && !B.val('S1'), 'La parada abrió el camino y el enclavamiento se soltó.', { lad: 1 }),
  USE('Corta el cable de la parada', 'Arranca el motor otra vez. Luego toca uno de los cables del botón rojo y quítalo.', (B, m) => { if (B.val('S1')) m.ran = 1; return m.ran && B.s.run && !B.on.E2 && !B.val('I1') && !B.val('S1'); }, 'El motor se detuvo solo. Una parada con NC falla hacia el lado seguro.', { wire: 1, lad: 1, tip: 'Al tocar un cable aparece el botón Quitar cable.' }),
  ASK('¿Y si la parada fuera NA y se cortara su cable?', ['El motor seguiría y el botón ya no podría pararlo', 'El motor se detendría igual', 'El PLC cambiaría el botón a NC'], 'Nadie notaría la avería hasta necesitar la parada. Por eso se usa NC. La parada de emergencia, además, lleva su propio circuito de seguridad.')]),
'lab-l6': P3('d-contador', 'Práctica 3D: cuenta cajas', 'Un sensor, un contador y un aviso.', [
  WIRE('Cablea el contador', 'Sensor en <b>I0</b>, botón de reinicio en <b>I1</b> y lámpara en <b>Q0</b>.', { dev: { E1: { k: 'sen', n: 'Cajas' }, E3: { k: 'na', n: 'Reinicio', c: 'azul' }, S1: { k: 'lam', n: 'Lote listo', c: 'amarillo' } }, wires: PW, prog: PROG.cuenta.p }, [...PW, ...senW('E1', 'I0'), ...inW('E3', 'I1'), ...outW('Q0', 'S1')], [1, 0, 1, 0].map(v => ({ on: { E1: v }, want: { S1: 0 } })).concat([{ on: { E1: 1 }, want: { S1: 1 } }, { on: { E1: 0, E3: 1 }, want: { S1: 0 } }]), 'El contador está listo.', { lad: 1 }),
  USE('Pasa tres cajas', 'Toca la caja para acercarla y alejarla. Cada vez que llega, el contador suma uno.', B => B.val('S1'), 'Llegó a 3 y encendió el aviso.', { lad: 1 }),
  USE('Empieza otro lote', 'Presiona el botón de reinicio.', B => B.val('I1') && !B.val('S1'), 'El contador volvió a cero.', { lad: 1 }),
  ASK('Dejas una caja quieta frente al sensor. ¿Cuánto suma?', ['Una sola vez', 'Una vez por segundo', 'Una vez por cada vuelta del PLC'], 'El contador suma cuando la señal pasa de 0 a 1, no mientras está en 1.')]),
'lab-l7': P3('d-semaforo', 'Práctica 3D: arma un semáforo', 'Tres lámparas que se turnan solas.', [
  WIRE('Tres luces y un selector', 'Selector en <b>I0</b>, rojo en <b>Q0</b>, amarillo en <b>Q1</b> y verde en <b>Q2</b>.', { dev: { E2: { k: 'sel', n: 'Activar' }, S1: { k: 'lam', n: 'Rojo', c: 'rojo' }, S2: { k: 'lam', n: 'Amarillo', c: 'amarillo' }, S3: { k: 'lam', n: 'Verde', c: 'verde' } }, wires: PW, prog: PROG.semaforo.p }, [...PW, ...inW('E2', 'I0'), ...outW('Q0', 'S1'), ...outW('Q1', 'S2'), ...outW('Q2', 'S3')], [{ want: { S1: 0 } }, { on: { E2: 1 }, want: { S1: 1, S2: 0, S3: 0 } }, { n: 62, want: { S1: 0, S2: 0, S3: 1 } }, { n: 62, want: { S1: 0, S2: 1, S3: 0 } }], 'Ocho conexiones y ni una cruzada.', { lad: 1 }),
  USE('Ponlo a trabajar', 'Gira el selector y espera a que pasen los tres colores.', (B, m) => { for (const s of ['S1', 'S2', 'S3']) if (B.val(s)) m[s] = 1; return m.S1 && m.S2 && m.S3; }, 'Rojo, verde y amarillo: tres temporizadores encadenados.', { lad: 1 }),
  WIRE('Falla: los colores están cruzados', 'El programa está bien, pero la calle es un caos: después del rojo sigue el amarillo. Corrige los cables.', { dev: { E2: { k: 'sel', n: 'Activar' }, S1: { k: 'lam', n: 'Rojo', c: 'rojo' }, S2: { k: 'lam', n: 'Amarillo', c: 'amarillo' }, S3: { k: 'lam', n: 'Verde', c: 'verde' } }, on: { E2: 1 }, wires: [...PW, ...inW('E2', 'I0'), ...outW('Q0', 'S1'), ...outW('Q2', 'S2'), ...outW('Q1', 'S3')], prog: PROG.semaforo.p }, [...PW, ...inW('E2', 'I0'), ...outW('Q0', 'S1'), ...outW('Q1', 'S2'), ...outW('Q2', 'S3')], [{ on: { E2: 1 }, want: { S1: 1, S2: 0, S3: 0 } }, { n: 62, want: { S3: 1, S2: 0 } }, { n: 62, want: { S2: 1, S3: 0 } }], 'Q1 y Q2 estaban cambiadas. El programa no sabe de colores, solo de direcciones.', { lad: 1 })]),
u8e: P3('d-estacion', 'Reto 3D: la estación completa', 'Seis dispositivos y nadie que te guíe.', [
  WIRE('Cablea la estación', 'Arranque en <b>I0</b>, parada en <b>I1</b>, sensor en <b>I2</b>. Motor en <b>Q0</b>, cilindro en <b>Q1</b> y piloto en <b>Q2</b>. También falta la energía del PLC.', { dev: { E1: { k: 'na', n: 'Arranque' }, E2: { k: 'nc', n: 'Parada' }, E3: { k: 'sen', n: 'Fotocelda' }, S1: { k: 'mot', n: 'Motor' }, S2: { k: 'val', n: 'Cilindro' }, S3: { k: 'lam', n: 'Piloto', c: 'verde' } }, wires: [], prog: PROG.estacion.p }, [...PW, ...inW('E1', 'I0'), ...inW('E2', 'I1', NC_), ...senW('E3', 'I2'), ...outW('Q0', 'S1', MO), ...outW('Q1', 'S2', NC_), ...outW('Q2', 'S3')], [{ want: { S1: 0, S2: 0, S3: 0 } }, { on: { E1: 1 } }, { on: { E1: 0 }, want: { S1: 1, S2: 0, S3: 1 } }, { on: { E3: 1 }, want: { S1: 0, S2: 1, S3: 1 } }, { on: { E3: 0, E2: 1 }, want: { S1: 0, S2: 0, S3: 0 } }], 'Quince cables, todos en su sitio. Esto ya es trabajo de técnico.', { lad: 1 }),
  USE('Un ciclo completo', 'Arranca, pon la caja frente al sensor para que el cilindro empuje, y quítala para que el motor siga.', (B, m) => { if (B.val('S2')) m.p = 1; return m.p && B.val('S1'); }, 'El motor se detiene, el cilindro empuja y todo continúa. Así trabaja una estación real.', { lad: 1 }),
  USE('Apaga con seguridad', 'Detén la estación con la parada.', B => B.s.run && B.on.E2 && !B.val('S1') && !B.val('S3'), 'Cableaste, probaste y detuviste una estación completa.', { lad: 1 })])
};
for (const u of UNITS) u.nodes = u.nodes.flatMap(n => TALLER[n.id] ? [n, TALLER[n.id]] : [n]);
