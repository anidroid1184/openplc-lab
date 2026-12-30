// PLC engine: no DOM. A program is a list of rungs:
// { g: [group, ...], o: output }; group = parallel branches; branch = contacts in series.
// contact { k:'NO'|'NC'|'P', a:'I0' }; output { k:'COIL'|'S'|'R'|'TON'|'TOF'|'CTU', a:'Q0', p:preset }
const DT = 50; // simulated ms per scan
class Machine {
  constructor(scene, prog) {
    this.scene = scene; this.prog = prog; this.st = scene.init(); this.ctl = {};
    scene.inputs.forEach(i => this.ctl[i.a] = !!i.on);
    this.reset();
  }
  reset() { // like switching a PLC from STOP to RUN: non-retentive memory clears
    this.mem = {}; this.T = {}; this.C = {}; this.edge = {}; this.tr = {}; this.out = {};
    this.time = 0; this.scans = 0; this.phase = 0;
  }
  get(a) {
    if (a[0] === 'T') return !!this.T[a]?.q;
    if (a[0] === 'C') return !!this.C[a]?.q;
    return !!this.mem[a];
  }
  read() {
    const sensed = this.scene.sense(this.st);
    for (const i of this.scene.inputs) {
      const v = i.type === 'sensor' ? !!sensed[i.a] : !!this.ctl[i.a];
      this.mem[i.a] = i.nc ? !v : v; // a normally closed device gives 1 at rest
    }
  }
  rung(r) {
    const R = this.prog[r]; if (!R) return;
    let p = true;
    R.g.forEach((grp, g) => {
      let any = false;
      this.tr[`${r}.${g}.i`] = p;
      grp.forEach((br, b) => {
        let q = p;
        br.forEach((c, n) => {
          const key = `${r}.${g}.${b}.${n}`, v = this.get(c.a);
          let on = c.k === 'NC' ? !v : v;
          if (c.k === 'P') { on = v && !this.edge[key]; this.edge[key] = v; }
          q = q && on; this.tr[key] = q; this.tr['c' + key] = on;
        });
        any = any || q;
      });
      p = any; this.tr[`${r}.${g}.o`] = p;
    });
    this.tr[`${r}.p`] = p;
    this.drive(R.o, p, r);
    this.tr[`${r}.q`] = 'TC'.includes(R.o.a[0]) && R.o.k !== 'R' ? this.get(R.o.a) : R.o.k === 'R' ? p : this.get(R.o.a);
  }
  drive(o, p, r) {
    const a = o.a;
    if (o.k === 'COIL') this.mem[a] = p;
    else if (o.k === 'S') { if (p) this.mem[a] = true; }
    else if (o.k === 'R') {
      if (!p) return;
      if (a[0] === 'C') { const c = this.C[a] ??= { v: 0 }; c.v = 0; c.q = false; }
      else this.mem[a] = false;
    } else if (o.k === 'TON') {
      const t = this.T[a] ??= { v: 0 };
      t.v = p ? Math.min(o.p, t.v + DT) : 0; t.q = p && t.v >= o.p;
    } else if (o.k === 'TOF') {
      const t = this.T[a] ??= { v: o.p, q: false };
      if (p) { t.v = 0; t.q = true; } else if (t.q) { t.v = Math.min(o.p, t.v + DT); if (t.v >= o.p) t.q = false; }
    } else if (o.k === 'CTU') {
      const c = this.C[a] ??= { v: 0 }, e = 'ctu' + r;
      if (p && !this.edge[e]) c.v++;
      this.edge[e] = p; c.q = c.v >= o.p;
    }
  }
  write() {
    for (const q of this.scene.outputs) this.out[q.a] = !!this.mem[q.a];
    this.scans++; this.world();
  }
  world() { this.time += DT; this.scene.step(this.st, DT / 1000, this.out); }
  scan() { this.read(); this.prog.forEach((_, r) => this.rung(r)); this.write(); this.phase = 0; }
  // one visible step: 0 = read inputs, 1..n = rungs, n+1 = write outputs. Returns the phase just done.
  stepPhase() {
    const n = this.prog.length; if (this.phase > n + 1) this.phase = 0;
    const ph = this.phase;
    if (ph === 0) this.read(); else if (ph <= n) this.rung(ph - 1); else this.write();
    this.phase = ph > n ? 0 : ph + 1;
    return ph === 0 ? 'read' : ph <= n ? ph - 1 : 'write';
  }
  halt() { this.out = {}; this.tr = {}; }
  // test helpers
  run(ms, each) { for (let t = 0; t < ms; t += DT) { this.scan(); each?.(this); } return this; }
  set(a, v) { this.ctl[a] = v; return this; }
  tap(a) { return this.set(a, true).run(300).set(a, false).run(200); }
}

const no = a => [[{ k: 'NO', a }]], nc = a => [[{ k: 'NC', a }]];
const or = (...c) => c.map(x => [{ k: x[0] === '!' ? 'NC' : 'NO', a: x.replace('!', '') }]);
const rung = (g, k, a, p) => ({ g, o: p ? { k, a, p } : { k, a } });

const SCENES = {
  bench: {
    name: ['Test bench', 'Banco de pruebas'],
    inputs: [{ a: 'I0', n: 'Boton_A', type: 'push' }, { a: 'I1', n: 'Boton_B', type: 'push' }, { a: 'I2', n: 'Selector', type: 'switch' }],
    outputs: [{ a: 'Q0', n: 'Lampara_1' }, { a: 'Q1', n: 'Lampara_2' }, { a: 'Q2', n: 'Lampara_3' }],
    init: () => ({}), sense: () => ({}), step() {}
  },
  motor: {
    name: ['Motor starter', 'Arranque de motor'],
    inputs: [{ a: 'I0', n: 'Arranque', type: 'push' }, { a: 'I1', n: 'Parada', type: 'push', nc: true }],
    outputs: [{ a: 'Q0', n: 'Motor' }, { a: 'Q1', n: 'Baliza' }],
    init: () => ({ w: 0, ang: 0, t: 0 }), sense: () => ({}),
    step(s, dt, q) { s.w += ((q.Q0 ? 1 : 0) - s.w) * Math.min(1, dt * 3); s.ang = (s.ang + s.w * 420 * dt) % 360; s.t += dt; }
  },
  tank: {
    name: ['Water tank', 'Tanque de agua'],
    inputs: [{ a: 'I0', n: 'Nivel_Bajo', type: 'sensor' }, { a: 'I1', n: 'Nivel_Alto', type: 'sensor' }, { a: 'I2', n: 'Auto', type: 'switch', on: true }],
    outputs: [{ a: 'Q0', n: 'Bomba' }],
    init: () => ({ lv: 50, t: 0 }),
    sense: s => ({ I0: s.lv >= 30, I1: s.lv >= 80 }),
    step(s, dt, q) { s.t += dt; s.pump = q.Q0; s.lv = Math.max(0, Math.min(100, s.lv + ((q.Q0 ? 16 : 0) - 6) * dt)); }
  },
  conveyor: {
    name: ['Banda', 'Banda transportadora'],
    inputs: [{ a: 'I0', n: 'Arranque', type: 'push' }, { a: 'I1', n: 'Parada', type: 'push', nc: true }, { a: 'I2', n: 'Fotocelda', type: 'sensor' }],
    outputs: [{ a: 'Q0', n: 'Banda' }, { a: 'Q1', n: 'Lote_Listo' }],
    init: () => ({ x: 0, passed: 0, was: false }),
    // boxes are 80 units apart and 36 wide; the photo-eye looks at x = 230
    sense: s => ({ I2: SCENES.conveyor.eye(s) }),
    eye: s => { const d = (((230 - s.x - 170) % 80) + 80) % 80; return d < 36; },
    step(s, dt, q) { s.on = q.Q0; if (q.Q0) s.x += 60 * dt; const e = SCENES.conveyor.eye(s); if (e && !s.was) s.passed++; s.was = e; }
  },
  traffic: {
    name: ['Traffic light', 'Semáforo'],
    inputs: [{ a: 'I0', n: 'Activar', type: 'switch', on: true }],
    outputs: [{ a: 'Q0', n: 'Rojo' }, { a: 'Q1', n: 'Amarillo' }, { a: 'Q2', n: 'Verde' }],
    init: () => ({ car: -70 }), sense: () => ({}),
    step(s, dt, q) { const atLine = s.car > 78 && s.car < 92; if (!atLine || q.Q2) s.car += 90 * dt; if (s.car > 380) s.car = -90; }
  }
};

const LESSONS = [
  { id: 'l1', scene: 'bench', t: ['Your first rung', 'Tu primer peldaño'],
    goal: ['The lamp works backwards: it is on until you press Boton_A. Make Lampara_1 light only while the button is pressed.', 'La lámpara funciona al revés: está encendida hasta que presionas Boton_A. Haz que Lampara_1 encienda solo mientras lo presionas.'],
    idea: ['Power flows from the left rail to the right one. A normally closed contact (with a slash) passes power when its input is 0. A normally open contact passes power when it is 1.', 'La energía va del riel izquierdo al derecho. Un contacto normalmente cerrado (con diagonal) deja pasar energía cuando su entrada es 0. Uno normalmente abierto, cuando es 1.'],
    hint: ['Tap the contact in the ladder and change its type to normally open.', 'Toca el contacto en el diagrama y cambia su tipo a normalmente abierto.'],
    start: [rung([nc('I0')], 'COIL', 'Q0')], sol: [rung([no('I0')], 'COIL', 'Q0')],
    tests: [
      [['Lampara_1 is off when nothing is pressed', 'Lampara_1 está apagada sin presionar nada'], m => !m.run(200).out.Q0],
      [['Lampara_1 is on while Boton_A is pressed', 'Lampara_1 enciende mientras se presiona Boton_A'], m => m.set('I0', 1).run(200).out.Q0],
      [['Lampara_1 goes off again on release', 'Lampara_1 se apaga al soltar'], m => { m.set('I0', 1).run(200); return !m.set('I0', 0).run(200).out.Q0; }]] },
  { id: 'l2', scene: 'bench', t: ['AND, OR and NOT', 'AND, OR y NOT'],
    goal: ['Lampara_1 needs Boton_A and Selector together. Lampara_2 needs Boton_A or Boton_B. Lampara_3 is on when Selector is off.', 'Lampara_1 necesita Boton_A y Selector a la vez. Lampara_2 necesita Boton_A o Boton_B. Lampara_3 enciende cuando Selector está apagado.'],
    idea: ['Contacts in series make an AND. Contacts in parallel make an OR. A normally closed contact makes a NOT.', 'Contactos en serie forman un AND. Contactos en paralelo forman un OR. Un contacto normalmente cerrado forma un NOT.'],
    hint: ['Use one rung per lamp. “Add in series” and “Add in parallel” appear when you tap a contact.', 'Usa un peldaño por lámpara. “En serie” y “En paralelo” aparecen al tocar un contacto.'],
    start: [rung([no('I0')], 'COIL', 'Q0')],
    sol: [rung([no('I0'), no('I2')], 'COIL', 'Q0'), rung([or('I0', 'I1')], 'COIL', 'Q1'), rung([nc('I2')], 'COIL', 'Q2')],
    tests: [
      [['Lampara_1 = Boton_A AND Selector', 'Lampara_1 = Boton_A AND Selector'], m => truth(m, 'Q0', (a, b, s) => a && s)],
      [['Lampara_2 = Boton_A OR Boton_B', 'Lampara_2 = Boton_A OR Boton_B'], m => truth(m, 'Q1', (a, b) => a || b)],
      [['Lampara_3 = NOT Selector', 'Lampara_3 = NOT Selector'], m => truth(m, 'Q2', (a, b, s) => !s)]] },
  { id: 'l3', scene: 'motor', t: ['Arranque and stop a motor', 'Arrancar y parar un motor'],
    goal: ['The motor stops as soon as you let go of Arranque. Keep it running after one tap on Arranque, until Parada is pressed.', 'El motor se detiene al soltar Arranque. Haz que siga girando tras un toque en Arranque, hasta presionar Parada.'],
    idea: ['A contact of the motor itself, in parallel with Arranque, holds the rung on: the seal-in circuit. Parada is wired normally closed, so its input is 1 at rest and a broken wire also stops the motor. A real emergency stop needs its own safety circuit.', 'Un contacto del propio motor en paralelo con Arranque mantiene el peldaño activo: es el enclavamiento. Parada está cableado normalmente cerrado: su entrada es 1 en reposo y un cable roto también detiene el motor. Un paro de emergencia real necesita su propio circuito de seguridad.'],
    hint: ['Put a normally open Motor contact in parallel with Arranque, then a normally open Parada contact in series with both.', 'Pon un contacto normalmente abierto de Motor en paralelo con Arranque y luego uno normalmente abierto de Parada en serie con ambos.'],
    start: [rung([no('I0')], 'COIL', 'Q0')], sol: [rung([or('I0', 'Q0'), no('I1')], 'COIL', 'Q0')],
    tests: [
      [['The motor is off at power-up', 'El motor está apagado al energizar'], m => !m.run(500).out.Q0],
      [['It keeps running after Arranque is released', 'Sigue girando al soltar Arranque'], m => m.run(200).tap('I0').run(1000).out.Q0],
      [['Parada turns it off and it stays off', 'Parada lo apaga y queda apagado'], m => { m.run(200).tap('I0'); const on = m.out.Q0; return on && !m.tap('I1').run(500).out.Q0; }],
      [['Parada wins if both are pressed', 'Parada gana si se presionan ambos'], m => { m.run(200).tap('I0'); const on = m.out.Q0; return on && !m.set('I0', 1).set('I1', 1).run(300).out.Q0; }]] },
  { id: 'l4', scene: 'motor', t: ['Warn before moving', 'Avisar antes de mover'],
    goal: ['After a tap on Arranque, light Baliza for 3 seconds. Then turn Baliza off and run Motor. Parada cancels everything.', 'Tras un toque en Arranque, enciende Baliza 3 segundos. Luego apágalo y arranca Motor. Parada cancela todo.'],
    idea: ['A TON timer counts while its rung is on. When it reaches its preset, its contact (T1) closes. Memory bits such as M0 hold a state that is not a physical output.', 'Un temporizador TON cuenta mientras su peldaño está activo. Al llegar a su valor, su contacto (T1) se cierra. Las memorias como M0 guardan un estado que no es una salida física.'],
    hint: ['M0 already remembers the start request. Use it to run a TON of 3 s, then use T1 for Motor, and M0 with T1 closed for Baliza.', 'M0 ya recuerda la orden de arranque. Úsala para activar un TON de 3 s, luego T1 para Motor, y M0 con T1 normalmente cerrado para Baliza.'],
    start: [rung([or('I0', 'M0'), no('I1')], 'COIL', 'M0'), rung([no('M0')], 'COIL', 'Q0')],
    sol: [rung([or('I0', 'M0'), no('I1')], 'COIL', 'M0'), rung([no('M0')], 'TON', 'T1', 3000), rung([no('M0'), nc('T1')], 'COIL', 'Q1'), rung([no('T1')], 'COIL', 'Q0')],
    tests: [
      [['Baliza lights first, with the motor off', 'Baliza enciende primero, con el motor apagado'], m => { m.run(200).tap('I0').run(1000); return m.out.Q1 && !m.out.Q0; }],
      [['The motor starts after 3 s', 'El motor arranca a los 3 s'], m => { m.run(200).set('I0', 1); let t = 0, at = 0; m.run(5000, x => { t += DT; if (t === 300) m.set('I0', 0); if (x.out.Q0 && !at) at = t; }); return at >= 2800 && at <= 3300 && m.out.Q0 && !m.out.Q1; }],
      [['Parada during the warning cancels the start', 'Parada durante el aviso cancela el arranque'], m => { m.run(200).tap('I0').run(800); const b = m.out.Q1; m.tap('I1').run(4000); return b && !m.out.Q0 && !m.out.Q1; }],
      [['Parada also stops the running motor', 'Parada también detiene el motor en marcha'], m => { m.run(200).tap('I0').run(4000); const on = m.out.Q0; return on && !m.tap('I1').out.Q0; }]] },
  { id: 'l5', scene: 'tank', t: ['Fill the tank', 'Llenar el tanque'],
    goal: ['The pump switches on and off rapidly at the low sensor. Arranque it below Nivel_Bajo, keep filling up to Nivel_Alto, and run it only in Auto.', 'La bomba se prende y apaga sin parar en el sensor bajo. Arráncala por debajo de Nivel_Bajo, llena hasta Nivel_Alto y úsala solo en Auto.'],
    idea: ['Set (S) turns a bit on and it stays on. Reset (R) turns it off. Two different switching points stop the pump from chattering; this is called hysteresis.', 'Set (S) enciende un bit y queda encendido. Reset (R) lo apaga. Dos puntos de conmutación distintos evitan que la bomba oscile; esto se llama histéresis.'],
    hint: ['Change the coil to Set. Add a second rung with Nivel_Alto in parallel with a normally closed Auto, ending in Reset Bomba.', 'Cambia la bobina a Set. Agrega un peldaño con Nivel_Alto en paralelo con Auto normalmente cerrado, terminado en Reset Bomba.'],
    start: [rung([no('I2'), nc('I0')], 'COIL', 'Q0')],
    sol: [rung([no('I2'), nc('I0')], 'S', 'Q0'), rung([or('I1', '!I2')], 'R', 'Q0')],
    tests: [
      [['The pump waits until the level drops below Nivel_Bajo', 'La bomba espera a que el nivel baje de Nivel_Bajo'], m => { let early = false, on = false; m.run(6000, x => { if (x.out.Q0) { on = true; if (x.st.lv > 31) early ||= !m.seen; m.seen = 1; } }); return on && !early; }],
      [['It fills in one go up to Nivel_Alto', 'Llena de una vez hasta Nivel_Alto'], m => { let sw = 0, was = false, top = 0; m.run(12000, x => { if (!!x.out.Q0 !== was) { sw++; was = !!x.out.Q0; } top = Math.max(top, x.st.lv); }); return sw === 2 && top >= 79 && top < 84; }],
      [['Turning Auto off stops the pump', 'Apagar Auto detiene la bomba'], m => { m.run(5000); const on = m.out.Q0; return on && !m.set('I2', 0).run(300).out.Q0; }]] },
  { id: 'l6', scene: 'conveyor', t: ['Count five boxes', 'Contar cinco cajas'],
    goal: ['Parada the conveyor when 5 boxes have reached Fotocelda, and light Lote_Listo. The next Arranque begins a new batch of 5.', 'Detén la banda cuando 5 cajas hayan llegado a Fotocelda y enciende Lote_Listo. El siguiente Arranque inicia otro lote de 5.'],
    idea: ['A CTU counter adds 1 each time its rung goes from 0 to 1, not on every scan. When the count reaches its preset, its contact (C1) closes. A Reset output clears it.', 'Un contador CTU suma 1 cada vez que su peldaño pasa de 0 a 1, no en cada ciclo. Al llegar a su valor, su contacto (C1) se cierra. Una salida Reset lo pone en cero.'],
    hint: ['You need four rungs: Arranque resets C1, the seal-in rung also has C1 normally closed, Fotocelda drives CTU C1 with preset 5, and C1 drives Lote_Listo.', 'Necesitas cuatro peldaños: Arranque reinicia C1, el enclavamiento lleva además C1 normalmente cerrado, Fotocelda activa CTU C1 con valor 5, y C1 activa Lote_Listo.'],
    start: [rung([or('I0', 'Q0'), no('I1')], 'COIL', 'Q0')],
    sol: [rung([no('I0')], 'R', 'C1'), rung([or('I0', 'Q0'), no('I1'), nc('C1')], 'COIL', 'Q0'), rung([no('I2')], 'CTU', 'C1', 5), rung([no('C1')], 'COIL', 'Q1')],
    tests: [
      [['It stops by itself after exactly 5 boxes', 'Se detiene sola tras exactamente 5 cajas'], m => { m.run(200).tap('I0').run(15000); return !m.out.Q0 && m.st.passed === 5; }],
      [['Lote_Listo lights only when the batch is complete', 'Lote_Listo enciende solo con el lote completo'], m => { m.run(200).tap('I0').run(2000); const early = m.out.Q1; m.run(13000); return !early && m.out.Q1; }],
      [['Arranque runs a second batch of 5', 'Arranque corre un segundo lote de 5'], m => { m.run(200).tap('I0').run(15000); const a = m.st.passed; m.tap('I0').run(15000); return a === 5 && m.st.passed === 10 && !m.out.Q0; }],
      [['Parada halts the conveyor mid-batch', 'Parada detiene la banda a mitad del lote'], m => { m.run(200).tap('I0').run(1500); const on = m.out.Q0; return on && !m.tap('I1').run(500).out.Q0; }]] },
  { id: 'l7', scene: 'traffic', t: ['Sequence a traffic light', 'Secuenciar un semáforo'],
    goal: ['Repeat forever: Rojo 4 s, Verde 4 s, Amarillo 2 s. Only one light at a time, and all off when Activar is off.', 'Repite sin fin: Rojo 4 s, Verde 4 s, Amarillo 2 s. Solo una luz a la vez, y todas apagadas cuando Activar está apagado.'],
    idea: ['Chain timers: each one starts the next. When the last one finishes, its normally closed contact on the first rung resets the whole chain, and the cycle starts again.', 'Encadena temporizadores: cada uno arranca al siguiente. Al terminar el último, su contacto normalmente cerrado en el primer peldaño reinicia la cadena y el ciclo vuelve a empezar.'],
    hint: ['T1 = 4 s, T1 starts T2 = 4 s, T2 starts T3 = 2 s, and T3 normally closed goes in the T1 rung. Rojo is Activar without T1, Verde is T1 without T2, Amarillo is T2.', 'T1 = 4 s, T1 arranca T2 = 4 s, T2 arranca T3 = 2 s, y T3 normalmente cerrado va en el peldaño de T1. Rojo es Activar sin T1, Verde es T1 sin T2, Amarillo es T2.'],
    start: [rung([no('I0')], 'TON', 'T1', 4000), rung([no('I0'), nc('T1')], 'COIL', 'Q0')],
    sol: [rung([no('I0'), nc('T3')], 'TON', 'T1', 4000), rung([no('T1')], 'TON', 'T2', 4000), rung([no('T2')], 'TON', 'T3', 2000),
      rung([no('I0'), nc('T1')], 'COIL', 'Q0'), rung([no('T1'), nc('T2')], 'COIL', 'Q2'), rung([no('T2')], 'COIL', 'Q1')],
    tests: [
      [['The order is Rojo, Verde, Amarillo, and it repeats', 'El orden es Rojo, Verde, Amarillo, y se repite'], m => seq(m).map(x => x[0]).join('').startsWith('RGYRG')],
      [['Times are 4 s, 4 s and 2 s', 'Los tiempos son 4 s, 4 s y 2 s'], m => { const s = seq(m); return s.length > 3 && [4000, 4000, 2000].every((t, i) => Math.abs(s[i][1] - t) <= 250); }],
      [['Never two lights at once', 'Nunca dos luces a la vez'], m => { let bad = false, lit = false; m.run(22000, x => { const n = ['Q0', 'Q1', 'Q2'].filter(q => x.out[q]).length; if (n > 1) bad = true; if (n && x.out.Q2) lit = true; }); return !bad && lit; }],
      [['Activar off turns every light off', 'Con Activar apagado, todas se apagan'], m => { m.run(1000); const on = m.out.Q0; m.set('I0', 0).run(500); return on && !m.out.Q0 && !m.out.Q1 && !m.out.Q2; }]] }
];
function truth(m, q, f) {
  for (let i = 0; i < 8; i++) {
    const v = [i & 1, i >> 1 & 1, i >> 2 & 1]; v.forEach((x, n) => m.set('I' + n, !!x)); m.run(200);
    if (!!m.out[q] !== !!f(...v)) return false;
  } return true;
}
function seq(m) { // [letter, ms] for each light, ignoring gaps of a scan or two
  const s = []; m.run(22000, x => { const l = x.out.Q0 ? 'R' : x.out.Q2 ? 'G' : x.out.Q1 ? 'Y' : ''; if (!l) return; const e = s[s.length - 1]; if (e && e[0] === l) e[1] += DT; else s.push([l, DT]); }); return s;
}
const checkLesson = (l, prog) => l.tests.map(([d, f]) => { let ok = false; try { ok = !!f(new Machine(SCENES[l.scene], structuredClone(prog))); } catch (e) {} return { d, ok }; });
if (typeof module !== 'undefined') module.exports = { Machine, SCENES, LESSONS, checkLesson };
