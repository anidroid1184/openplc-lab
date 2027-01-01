{
const $ = id => document.getElementById(id), KEY = 'openplc-ruta-';
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const NODES = UNITS.flatMap((u, ui) => u.nodes.map(n => Object.assign(n, { ui })));
const byId = id => NODES.find(n => n.id === id);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const I = {
  book: '<path d="M4 5c3-1.500 5.500-1 8 1 2.500-2 5-2.500 8-1v14c-3-1.500-5.500-1-8 1-2.500-2-5-2.500-8-1z" fill="currentColor"/><path d="M12 6v14" stroke="#fff" stroke-width="1.500"/>',
  lab: '<path d="M2 12h6M16 12h6M8 5v14M16 5v14" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" fill="none"/>',
  star: '<path d="M12 2l3 6.500 7 .9-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.9z" fill="currentColor"/>',
  check: '<path d="M4 13l5.500 5.500L20 7" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10.500" rx="2.500" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.600" fill="none"/>',
  cube: '<path d="M12 2l9 5-9 5-9-5z" fill="currentColor"/><path d="M3 8.500l8.300 4.600V22L3 17.300z" fill="currentColor" opacity=".75"/><path d="M21 8.500l-8.300 4.600V22l8.300-4.700z" fill="currentColor" opacity=".5"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#ffc61a"/>', flame: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z" fill="#ff8a1f"/>'
};
const ic = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;

// ---------- users: every person on this device has their own progress ----------
const UKEY = 'openplc-usuarios', esc = x => String(x).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fresh = () => ({ v: 2, done: {}, days: [], reach: 0 });
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, today = () => day(new Date());
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
let U = { cur: 1, list: [{ id: 1, name: '', since: today(), face: 0 }] }, R = fresh();
const me = () => U.list.find(u => u.id === U.cur) || U.list[0], nameIt = u => u.name || 'Invitado';
const save = () => put(KEY + U.cur, R), saveU = () => put(UKEY, U);
// only known lessons and well-formed dates are accepted, also from a pasted backup
const OLD = NODES.filter(n => !n.d3); // progress saved before the 3D practices counted without them
const reachOf = r => { const k = Math.max(0, r?.reach | 0); return r?.v === 2 ? Math.min(NODES.length, k) : k >= OLD.length ? NODES.length : NODES.indexOf(OLD[k]); };
const clean = r => ({ v: 2, done: Object.fromEntries(NODES.filter(n => r?.done?.[n.id]).map(n => [n.id, 1])), days: [...new Set((Array.isArray(r?.days) ? r.days : []).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)))], reach: reachOf(r) });
function useUser(id) {
  U.cur = id; saveU(); Lab.use(id); R = clean(get(KEY + id));
  for (const n of NODES) if (n.lab && Lab.isDone(n.lab)) R.done[n.id] = 1;
}
const isDone = n => !!R.done[n.id], count = () => NODES.filter(isDone).length;
const current = () => { let i = NODES.findIndex((n, i) => i >= R.reach && !isDone(n)); if (i < 0) i = NODES.findIndex(n => !isDone(n)); return i; };
function streak() { // days in a row up to today or yesterday
  const set = new Set(R.days), d = new Date(); let n = 0;
  if (!set.has(day(d))) d.setDate(d.getDate() - 1);
  while (set.has(day(d))) { n++; d.setDate(d.getDate() - 1); } return n;
}
const COLS = ['#ffffff', '#ffd54a', '#7fd0ff', '#ffa3c4', '#9be8b4', '#c9b3ff'];
const face = (u, mood) => `<span class="face">${BIT(mood, COLS[u.face % 6])}</span>`;
const xpOf = n => n.lab || n.d3 ? 20 : 10, xp = () => NODES.filter(isDone).reduce((a, n) => a + xpOf(n), 0);
function drawTop() { const s = streak(); $('streak').innerHTML = ic('flame') + s + (s === 1 ? ' día' : ' días'); $('xp').innerHTML = ic('bolt') + xp() + ' XP'; $('who').innerHTML = face(me()) + '<span>Perfil</span>'; $('who').toggleAttribute('aria-current', at === 'perfil'); }

// ---------- map ----------
function drawMap() {
  const cur = current(), n = NODES[cur], total = count();
  $('mascot').innerHTML = BIT(total ? 'yay' : 'ok', COLS[me().face % 6]);
  $('lead').textContent = !n ? 'Terminaste toda la ruta. Repasa lo que quieras.' : total ? `Llevas ${total} de ${NODES.length} paradas. Sigue: ${n.name}.` : 'No necesitas saber nada. Empieza por qué es una entrada y llega a controlar una planta.';
  $('cta').textContent = !n ? 'Abrir el simulador' : total ? 'Continuar' : 'Empezar'; $('cta').onclick = () => go(n ? n.id : 'libre');
  const W = Math.min(900, document.documentElement.clientWidth - 2 * Math.max(16, innerWidth * .04)), C = W / 2, amp = Math.min(W * .29, 190), row = 158, top = 96;
  let gi = 0;
  $('path').innerHTML = UNITS.map((u, ui) => {
    const base = gi, pts = u.nodes.map((_, i) => [C + (ui % 2 ? -1 : 1) * amp * Math.sin(i * 1.05), top + i * row]); gi += u.nodes.length;
    const H = top + u.nodes.length * row - 10, all = [[C, -40], ...pts, [C, H + 20]];
    const seg = all.slice(1).map((p, i) => { const a = all[i], h = (p[1] - a[1]) / 2; return [`M${a[0]} ${a[1]}C${a[0]} ${a[1] + h} ${p[0]} ${p[1] - h} ${p[0]} ${p[1]}`, base + i <= (cur < 0 ? 999 : Math.max(cur, R.reach))]; });
    const dn = u.nodes.filter(isDone).length, dw = Math.min(W * .4, 210);
    let di = 0;
    const deco = pts.map(([x, y]) => { const o = (x - C) / amp; if (Math.abs(o) < .7 || di >= u.deco.length) return ''; const [d, v] = u.deco[di++]; return `<div class="deco" style="left:${C - Math.sign(o) * (W / 2 - dw / 2)}px;top:${y + 12}px;width:${dw}px"><svg viewBox="0 0 320 200" aria-hidden="true">${DEV[d].draw(v, 0, 0)}</svg></div>`; }).join('');
    return `<section class="unit" style="--u:${u.c}" id="n${ui + 1}"><div class="banner" style="--p:${dn / u.nodes.length * 100}"><h2>${ui + 1}. ${u.name}</h2><p>${u.sub}</p><span class="n" aria-label="${dn} de ${u.nodes.length} completadas"><b>${dn}/${u.nodes.length}</b></span></div>
      <div class="map" style="height:${H}px"><svg class="cable" aria-hidden="true">${seg.map(s => `<path class="c0" d="${s[0]}"/>`).join('')}${seg.filter(s => s[1]).map(s => `<path class="c1" d="${s[0]}"/><path class="c2" d="${s[0]}"/>`).join('')}</svg>${deco}
      ${u.nodes.map((x, i) => { const k = base + i, done = isDone(x), now = k === cur, lock = !done && !now && k > R.reach; return `<button class="node ${done ? 'done' : now ? 'now' : lock ? 'lock' : ''}" data-n="${x.id}" style="left:${pts[i][0]}px;top:${pts[i][1]}px" aria-label="${x.name}${done ? ', completada' : lock ? ', bloqueada' : ''}">${now ? `<span class="say">${total ? 'Sigue aquí' : 'Empieza aquí'}</span>` : ''}<span class="k">${ic(done ? 'check' : lock ? 'lock' : x.d3 ? 'cube' : x.lab ? 'lab' : x.rev ? 'star' : 'book')}</span><span class="l">${x.name}</span></button>`; }).join('')}</div></section>`;
  }).join('');
  // shrink each label to its text, so the cable stays visible around it
  const rg = document.createRange();
  document.querySelectorAll('.node .l').forEach(e => { rg.selectNodeContents(e); e.style.width = Math.ceil(rg.getBoundingClientRect().width) + 16 + 'px'; });
}
// ---------- profile ----------
const GOALS = ['Curiosidad', 'Estudio', 'Mi trabajo actual', 'Conseguir empleo'];
function drawProfile(msg = '') {
  const u = me(), c = count(), s = streak(), set = new Set(R.days), P = Lab.state().progs;
  const d0 = new Date(); d0.setDate(d0.getDate() - 83 - 0); const cells = Array.from({ length: 84 }, (_, i) => { const d = new Date(d0); d.setDate(d0.getDate() + i); return `<i class="${set.has(day(d)) ? 'y' : ''}" title="${d.toLocaleDateString('es')}"></i>`; }).join('');
  const [sy, sm, sd] = u.since.split('-').map(Number);
  const saved = LESSONS.filter(l => P[l.id]);
  $('perfil').innerHTML = `<section class="id"><div class="in"><div class="big">${face(u, c ? 'yay' : 'ok')}</div><div><h1>${esc(nameIt(u))}</h1><p>Aprende desde el ${new Date(sy, sm - 1, sd).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}${u.goal ? `. Motivo: ${esc(u.goal.toLowerCase())}` : ''}</p></div><button id="edit" aria-expanded="false">Editar perfil</button></div>
    <form id="ef" class="in" hidden><label for="nm">Nombre<input id="nm" type="text" maxlength="30" autocomplete="name" value="${esc(u.name)}" placeholder="Tu nombre"></label><label for="gl">¿Por qué aprendes PLC?<select id="gl"><option value="">Prefiero no decir</option>${GOALS.map(g => `<option${g === u.goal ? ' selected' : ''}>${g}</option>`).join('')}</select></label><fieldset><legend>Color de Bit</legend>${COLS.map((_, i) => `<button type="button" class="fc" data-f="${i}" aria-pressed="${i === u.face}" aria-label="Color ${i + 1}">${face({ face: i })}</button>`).join('')}</fieldset><button class="go">Guardar</button></form></section>
  <div class="pg">
    <section class="wide nums"><div>${ic('star')}<b>${c}<small> de ${NODES.length}</small></b>paradas</div><div>${ic('bolt')}<b>${xp()}</b>XP</div><div>${ic('flame')}<b>${s}</b>${s === 1 ? 'día seguido' : 'días seguidos'}</div></section>
    <section><h2>Días de estudio</h2><div class="cal" role="img" aria-label="${R.days.length} días de estudio en total">${cells}</div><p>${R.days.length} en total. Se muestran las últimas 12 semanas.</p></section>
    <section><h2>Tus niveles</h2><div class="lv">${UNITS.map((x, i) => { const d = x.nodes.filter(isDone).length, on = d === x.nodes.length; return `<a href="#n${i + 1}" style="--u:${x.c}"><b class="${on ? 'y' : ''}">${on ? ic('check') : i + 1}</b><div>${x.name}<span class="mt"><i style="width:${d / x.nodes.length * 100}%"></i></span></div><span>${d}/${x.nodes.length}</span></a>`; }).join('')}</div></section>
    <section><h2>Tus programas</h2>${saved.length ? `<ul class="rows">${saved.map(l => `<li><a href="#lab-${l.id}">${l.t[1]}</a><span>${Lab.isDone(l.id) ? 'Aprobado' : 'En proceso'}</span></li>`).join('')}</ul>` : '<p>Cuando hagas una práctica en el simulador, tu programa aparecerá aquí.</p>'}</section>
    <section><h2>Personas en este dispositivo</h2><ul class="rows">${U.list.map(x => `<li><button class="ub" data-u="${x.id}" ${x.id === U.cur ? 'aria-current="true"' : ''}>${face(x)}<span>${esc(nameIt(x))}</span></button>${x.id === U.cur ? '<span>Activo</span>' : ''}</li>`).join('')}</ul><button id="addu">Agregar persona</button></section>
    <section class="wide"><h2>Tu avance vive en este navegador</h2><p>No hay cuentas ni servidor: nadie más ve tus datos. Para pasar tu avance a otro dispositivo, copia tu código aquí y pégalo allá.</p><div class="bar"><button id="exp">Copiar mi código</button><button id="impo" aria-expanded="false">Pegar un código</button><button id="wipe">Borrar mi avance</button>${U.list.length > 1 ? '<button id="delu">Eliminar este perfil</button>' : ''}</div><form id="imf" hidden><label for="code">Código de avance<textarea id="code" rows="4" autocomplete="off"></textarea></label><button class="go">Cargar avance</button></form><p id="pmsg" class="msg" role="status">${esc(msg)}</p></section>
  </div>`;
  const tog = (b, f) => $(b).onclick = () => { $(f).hidden = !$(f).hidden; $(b).setAttribute('aria-expanded', !$(f).hidden); if (!$(f).hidden) $(f).querySelector('input,textarea').focus(); };
  tog('edit', 'ef'); tog('impo', 'imf'); let pickd = u.face;
  $('ef').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { pickd = +b.dataset.f; $('ef').querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('ef').onsubmit = e => { e.preventDefault(); u.name = $('nm').value.trim(); u.goal = $('gl').value; u.face = pickd; saveU(); drawProfile('Perfil guardado.'); drawTop(); };
  $('perfil').querySelectorAll('[data-u]').forEach(b => b.onclick = () => { if (+b.dataset.u === U.cur) return; useUser(+b.dataset.u); drawProfile(); drawTop(); scrollTo(0, 0); });
  $('addu').onclick = () => { const id = Math.max(...U.list.map(x => x.id)) + 1; U.list.push({ id, name: '', since: today(), face: U.list.length % 6 }); useUser(id); save(); drawProfile(); drawTop(); scrollTo(0, 0); $('edit').click(); };
  $('exp').onclick = async () => { const S = Lab.state(), code = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ v: 1, name: u.name, R, L: { progs: S.progs, done: S.done } })))); try { await navigator.clipboard.writeText(code); $('pmsg').textContent = 'Código copiado.'; } catch (e) { $('imf').hidden = false; $('code').value = code; $('code').select(); $('pmsg').textContent = 'No se pudo copiar solo. Cópialo del cuadro.'; } };
  $('imf').onsubmit = e => { e.preventDefault(); let d; try { d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('code').value.trim()), x => x.charCodeAt(0)))); if (!d.R) throw 0; } catch (x) { $('pmsg').textContent = 'Ese código no es válido. Cópialo completo e inténtalo de nuevo.'; return; }
    const n = clean(d.R); R = { v: 2, done: { ...R.done, ...n.done }, days: [...new Set([...R.days, ...n.days])], reach: Math.max(R.reach, n.reach) }; if (!u.name && typeof d.name === 'string') u.name = d.name.slice(0, 30); Lab.merge(d.L); save(); saveU(); drawProfile('Avance cargado y sumado al que ya tenías.'); drawTop(); };
  const twice = (id, ask, fn) => { const b = $(id); if (!b) return; const t0 = b.textContent; let armed = 0; b.onclick = () => { if (armed) return fn(); armed = 1; b.textContent = ask; setTimeout(() => { armed = 0; b.textContent = t0; }, 4000); }; };
  twice('wipe', 'Toca otra vez para borrar', () => { Lab.drop(U.cur); P3D.drop(U.cur); try { localStorage.removeItem(KEY + U.cur); } catch (e) {} useUser(U.cur); drawProfile('Avance borrado.'); });
  twice('delu', 'Toca otra vez para eliminar', () => { const id = U.cur; Lab.drop(id); P3D.drop(id); try { localStorage.removeItem(KEY + id); } catch (e) {} U.list = U.list.filter(x => x.id !== id); useUser(U.list[0].id); drawProfile('Perfil eliminado.'); drawTop(); scrollTo(0, 0); });
}
// ---------- 3D practices ----------
let from3 = false;
function drawHub() {
  const L = NODES.filter(n => n.d3), M = NODES.filter(n => n.lab);
  const row = n => `<li><button class="p3" data-go="${n.id}" style="--u:${UNITS[n.ui].c}"><span class="k">${ic(isDone(n) ? 'check' : n.d3 ? 'cube' : 'lab')}</span><span><b>${n.name.replace(/^(Práctica|Reto)( 3D)?: /, '').replace(/^./, c => c.toUpperCase())}</b>${n.sub}</span><small>Nivel ${n.ui + 1}</small></button></li>`;
  $('taller').innerHTML = `<section class="id"><div class="in"><div class="big">${face(me(), 'yay')}</div><div><h1>Prácticas 3D</h1><p>Conecta cables, presiona botones y mira correr la corriente. Están en la ruta, y aquí puedes abrir la que quieras.</p></div><button class="go sun" data-go="taller-libre">Taller libre</button></div></section>
  <div class="pg"><section><h2>Arma el tablero</h2><ul class="p3s">${L.map(row).join('')}</ul></section><section><h2>Programa la máquina</h2><ul class="p3s">${M.map(row).join('')}</ul></section></div>`;
  $('taller').querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
}
let back = null;
$('path').addEventListener('click', e => {
  const b = e.target.closest('.node'); if (!b) return; const n = byId(b.dataset.n), i = NODES.indexOf(n), lock = b.classList.contains('lock');
  back = b.dataset.n; $('shname').textContent = n.name; $('shsub').textContent = n.sub;
  $('shmeta').textContent = lock ? 'Todavía no llegas aquí. Si ya conoces lo anterior, puedes saltar.' : n.d3 ? `Práctica 3D de ${n.d3.length} pasos, 20 XP` : n.lab ? 'Práctica en el simulador 3D, 20 XP' : n.rev ? 'Repaso, 10 XP' : `${n.steps.length} pasos cortos, 10 XP`;
  $('shgo').textContent = lock ? 'Ya sé lo anterior, saltar aquí' : isDone(n) ? 'Repetir' : 'Empezar';
  $('shgo').onclick = () => { if (lock) { R.reach = i; save(); } shut(); go(n.id); };
  $('sheet').hidden = false; $('shgo').focus();
});
const shut = () => { $('sheet').hidden = true; document.querySelector(`[data-n="${back}"]`)?.focus({ preventScroll: true }); };
$('shno').onclick = shut; $('sheet').onclick = e => { if (e.target === $('sheet')) shut(); };
$('sheet').addEventListener('keydown', e => { if (e.key === 'Escape') shut(); if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === $('shgo') ? $('shno') : $('shgo')).focus(); } });
$('freego').onclick = () => go('libre');

// ---------- routing: the phone's back button closes a lesson ----------
const go = id => { location.hash = id; };
let at = null;
function route() {
  const id = location.hash.slice(1), n = byId(id), prof = id === 'perfil', hub = id === 'taller', wk = id === 'taller-libre', lab = n?.lab || (id === 'libre' && 'free');
  const from = byId(at) ? at : null; if (id === 'taller') from3 = true; else if (!n && id !== 'taller-libre') from3 = false; at = n || lab || prof || hub || wk ? id : null; stopStep(); Lab.hide(); P3D.close(); $('sheet').hidden = true;
  $('home').hidden = !!at; $('play').hidden = !(n && !n.lab || wk); $('play').classList.remove('d3', 'free'); $('taller').hidden = !hub; $('lab').hidden = !lab; $('perfil').hidden = !prof; $('top').hidden = !!(n || lab || wk); drawTop();
  if (lab) { $('lab').style.setProperty('--u', n ? UNITS[n.ui].c : '#1f63f0'); Lab.show(lab, () => finish(n, 1)); scrollTo(0, 0); }
  else if (n) begin(n);
  else if (prof) { drawProfile(); scrollTo(0, 0); }
  else if (hub) { drawHub(); scrollTo(0, 0); }
  else if (wk) { P = null; $('play').style.setProperty('--u', '#1f63f0'); $('play').classList.add('d3', 'free'); $('play').querySelector('.prog i').style.width = '0'; P3D.free($('stage'), { color: '#1f63f0', user: U.cur, hold: holdable }); scrollTo(0, 0); }
  else { drawMap(); const el = /^n\d$/.test(id) ? $(id) : document.querySelector(from ? `[data-n="${from}"]` : R.reach ? '.node.now' : '#none'); el ? el.scrollIntoView({ block: el.id ? 'start' : 'center' }) : scrollTo(0, 0); if (from && el && !el.id) el.focus({ preventScroll: true }); }
}
addEventListener('hashchange', route);
$('quit').onclick = $('labquit').onclick = () => go(from3 ? 'taller' : 'ruta');

// ---------- lesson player ----------
let P = null, raf = 0;
function begin(n) {
  let steps = n.steps || n.d3;
  if (n.rev) steps = shuffle(UNITS[n.ui].nodes.flatMap(x => x.steps || []).filter(s => ['q', 'sort', 'match', 'order'].includes(s.t))).slice(0, 8);
  P = { n, queue: [...steps], total: steps.length, ok: 0, miss: 0 };
  $('play').style.setProperty('--u', UNITS[n.ui].c);
  P.queue.length ? step() : finish(n, !P.miss);
}

function step3(s) {
  $('play').classList.add('d3');
  P3D.step(s, $('stage'), { color: UNITS[P.n.ui].c, hold: holdable, shuffle, right, miss: () => { P.miss++; }, cont, wait: () => foot('', '', 'Continuar', false, null) });
}
function stopStep() { cancelAnimationFrame(raf); raf = 0; }
function bar() { const p = P.ok / P.total * 100, b = $('play').querySelector('.prog'); b.firstElementChild.style.width = p + '%'; b.setAttribute('aria-valuenow', Math.round(p)); }
const foot = (cls, h, b, on, fn) => { $('foot').className = 'foot ' + cls; $('fb').innerHTML = h; $('next').textContent = b; $('next').disabled = !on; $('next').onclick = fn; };
const advance = () => { P.ok++; P.queue.shift(); next(); };
const next = () => P.queue.length ? step() : finish(P.n, !P.miss);
function right(why) { foot('good', `<b class="h">${['¡Bien!', '¡Correcto!', '¡Eso es!'][Math.random() * 3 | 0]}</b>${why || ''}`, 'Continuar', true, advance); $('next').focus({ preventScroll: true }); }
function wrong(why) { P.miss++; foot('bad', `<b class="h">Casi</b>${why || ''} <span>La verás de nuevo al final.</span>`, 'Continuar', true, () => { P.queue.push(P.queue.shift()); next(); }); $('next').focus({ preventScroll: true }); }

function step() {
  stopStep(); bar(); const s = P.queue[0], st = $('stage'); if (P.n.d3) return step3(s);
  st.innerHTML = `<h2 tabindex="-1">${s.h}</h2>${s.p ? `<div class="talk">${BIT('ok', COLS[me().face % 6])}<p>${s.p}</p></div>` : ''}<div id="body"></div>`;
  st.scrollTop = 0; st.firstElementChild.focus({ preventScroll: true });
  STEP[s.t](s, $('body'));
}
const done = s => right(s.ok);
const cont = () => foot('', '', 'Continuar', true, advance), wait = (t = 'Continuar') => foot('', '', t, false, null);

// a live device; calls onv(value) whenever the learner changes it
function device(box, name, onv, fixed) {
  const d = DEV[name]; let v = fixed ?? d.init, ang = 0, last = 0;
  box.innerHTML = `<div class="dev ${fixed !== undefined ? 'pic' : ''}"><svg viewBox="0 0 320 200" role="img" aria-label="${fixed !== undefined ? 'Dibujo del dispositivo' : 'Dispositivo interactivo'}"></svg>${fixed !== undefined ? '' : `<div class="sig" aria-live="polite"></div><div class="ctl"></div>`}</div>`;
  const svg = box.querySelector('svg'), sig = box.querySelector('.sig'), ctl = box.querySelector('.ctl');
  const paint = t => { svg.innerHTML = d.draw(v, t || 0, ang); };
  const set = x => { v = x; paint(0); const [on, tx] = d.sig(v); sig.className = 'sig' + (on ? ' on' : ''); if (sig.textContent !== tx) sig.textContent = tx; onv?.(v); };
  if (ctl) {
    if (d.kind === 'range') {
      ctl.innerHTML = `<label for="dv"><span>${d.label}<output></output></span><input id="dv" type="range" min="${d.min ?? 0}" max="${d.max ?? 100}" step="${d.step || 1}" value="${v}"></label>`;
      const o = ctl.querySelector('output'), f = () => { const x = +ctl.querySelector('input').value; o.textContent = d.unit ? x + d.unit : ''; set(x); };
      ctl.oninput = f; o.textContent = d.unit ? v + d.unit : '';
    } else if (d.kind === 'chips') {
      ctl.className = 'chips'; ctl.innerHTML = d.chips.map((c, i) => `<button data-i="${i}" aria-pressed="${i === v}">${c}</button>`).join('');
      ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; ctl.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); set(+b.dataset.i); };
    } else {
      ctl.innerHTML = `<button class="press" style="width:100%">${d.label}</button>`; const b = ctl.firstElementChild;
      if (d.kind === 'hold') holdable(b, x => { b.classList.toggle('dn', x); set(x); });
      else b.onclick = () => set(d.kind === 'step' ? v + 1 : !v);
    }
    const [on, tx] = d.sig(v); sig.classList.toggle('on', on); sig.textContent = tx;
  }
  paint(0);
  if (d.draw.length > 1 && !still) { const f = ts => { const dt = Math.min(.1, (ts - last) / 1000); last = ts; if (v !== false && document.contains(svg)) { ang = (ang + (typeof v === 'number' ? v : 0) * 7 * dt) % 360; paint(ts / 1000); } raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
}
function holdable(b, fn) {
  let tm; const up = () => { clearTimeout(tm); tm = setTimeout(() => fn(false), 140); }, dn = () => { clearTimeout(tm); fn(true); };
  b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch (x) {} dn(); }; b.onpointerup = b.onpointercancel = b.onblur = up;
  b.oncontextmenu = e => e.preventDefault();
  b.onkeydown = e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); dn(); } }; b.onkeyup = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); up(); } };
}

const STEP = {
  say(s, box) { if (s.dev) device(box, s.dev); cont(); },
  code(s, box) { box.innerHTML = `<pre>${s.code}</pre>`; cont(); },
  act(s, box) { let ok = false; wait(); device(box, s.dev, v => { if (!ok && s.goal(v)) { ok = true; done(s); } }); },
  q(s, box) {
    const os = shuffle(s.o.map((x, i) => [x, i])); let sel = null;
    box.innerHTML = `<div id="pic"></div><div class="opts">${os.map(([x, i]) => `<button data-i="${i}" aria-pressed="false">${x}</button>`).join('')}</div>`;
    if (s.pic) device(box.querySelector('#pic'), s.pic[0], null, s.pic[1]);
    const bs = [...box.querySelectorAll('.opts button')];
    const check = () => { bs.forEach(b => { b.disabled = true; if (b.dataset.i === '0') b.classList.add('good'); else if (b === sel) b.classList.add('bad'); }); sel.dataset.i === '0' ? right(s.why) : wrong(s.why); };
    bs.forEach(b => b.onclick = () => { sel = b; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); foot('', '', 'Comprobar', true, check); });
    wait('Comprobar');
  },
  sort(s, box) {
    const left = shuffle(s.items); let miss = 0; wait();
    box.innerHTML = `<div class="item" aria-live="polite"></div><div class="bins">${s.bins.map((b, i) => `<div><button data-b="${i}">${b}</button></div>`).join('')}</div>`;
    const it = box.querySelector('.item'), show = () => { it.classList.remove('no'); it.textContent = left.length ? left[0][0] : 'Todo en su lugar'; };
    box.querySelectorAll('[data-b]').forEach(b => b.onclick = () => {
      if (!left.length || it.classList.contains('no')) return;
      if (left[0][1] === +b.dataset.b) { b.insertAdjacentHTML('afterend', `<span>${left.shift()[0]}</span>`); show(); if (!left.length) { box.querySelectorAll('button').forEach(x => x.disabled = true); P.miss += miss ? 1 : 0; right(miss ? 'Los que fallaste ya quedaron en su lugar.' : ''); } }
      else { miss++; it.classList.add('no'); it.textContent = `${left[0][0]}: va en “${s.bins[left[0][1]]}”`; left.push(left.shift()); setTimeout(show, 1500); }
    }); show();
  },
  match(s, box) {
    const A = shuffle(s.pairs.map((p, i) => [p[0], i])), B = shuffle(s.pairs.map((p, i) => [p[1], i])); let sel = null, n = 0, miss = 0; wait();
    box.innerHTML = `<div class="pair">${A.map((a, i) => `<button data-s="a" data-i="${a[1]}">${a[0]}</button><button data-s="b" data-i="${B[i][1]}">${B[i][0]}</button>`).join('')}</div>`;
    box.querySelectorAll('button').forEach(b => b.onclick = () => {
      if (!sel || sel.dataset.s === b.dataset.s) { sel?.classList.remove('pk'); sel = sel === b ? null : b; sel?.classList.add('pk'); return; }
      const a = sel; sel = null; a.classList.remove('pk');
      if (a.dataset.i === b.dataset.i) { for (const x of [a, b]) { x.classList.add('ok'); x.disabled = true; } if (++n === s.pairs.length) { P.miss += miss ? 1 : 0; right(); } }
      else { miss++; for (const x of [a, b]) { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 600); } }
    });
  },
  order(s, box) {
    const os = shuffle(s.items.map((x, i) => [x, i])); let pick = [];
    box.innerHTML = `<p class="meta" style="margin-bottom:10px">Toca los pasos en orden. Toca otra vez para quitar.</p><div class="opts">${os.map(([x, i]) => `<button data-i="${i}" aria-pressed="false"><span class="num"></span>${x}</button>`).join('')}</div>`;
    const bs = [...box.querySelectorAll('.opts button')];
    const draw = () => bs.forEach(b => { const k = pick.indexOf(b); b.setAttribute('aria-pressed', k >= 0); b.firstElementChild.textContent = k >= 0 ? k + 1 : ''; });
    const check = () => { const ok = pick.every((b, i) => +b.dataset.i === i); pick.forEach((b, i) => { b.disabled = true; b.classList.add(+b.dataset.i === i ? 'good' : 'bad'); }); ok ? right(s.why) : wrong(`El orden es: ${s.items.join(', ')}. ${s.why || ''}`); };
    bs.forEach(b => b.onclick = () => { const k = pick.indexOf(b); k >= 0 ? pick.splice(k, 1) : pick.push(b); draw(); pick.length === bs.length ? foot('', '', 'Comprobar', true, check) : wait('Comprobar'); }); wait('Comprobar');
  },
  lad(s, box) {
    const m = new Machine({ inputs: s.ins, outputs: s.outs, init: () => ({}), sense: () => ({}), step() {} }, structuredClone(s.prog)); let ok = false, last = 0, acc = 0; wait();
    const nm = a => [...s.ins, ...s.outs].find(x => x.a === a)?.n || a;
    box.innerHTML = `<div class="dev"><div class="lad"></div><div class="ios">${s.ins.map(i => `<button class="io ${i.type === 'switch' ? 'sw' : ''}" data-i="${i.a}"><i></i>${i.n}</button>`).join('')}${s.outs.map(o => `<span class="io" data-q="${o.a}"><i></i>${o.n}</span>`).join('')}</div></div>`;
    const l = box.querySelector('.lad'); l.innerHTML = ladderSVG(s.prog, { width: l.clientWidth, name: nm });
    s.ins.forEach(i => { const b = box.querySelector(`[data-i=${i.a}]`), f = x => { m.ctl[i.a] = x; b.classList.toggle('dn', x); }; if (i.type === 'switch') b.onclick = () => f(!m.ctl[i.a]); else holdable(b, f); });
    const f = ts => { acc += Math.min(300, ts - (last || ts)); last = ts; let t = 0; while (acc >= DT) { acc -= DT; m.scan(); t = 1; }
      if (t) { ladderLive(box, m); s.ins.forEach(i => box.querySelector(`[data-i=${i.a}]`).classList.toggle('on', !!m.mem[i.a])); s.outs.forEach(o => box.querySelector(`[data-q=${o.a}]`).classList.toggle('on', !!m.out[o.a])); if (!ok && s.goal(m)) { ok = true; done(s); } }
      raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
  },
  pid(s, box) {
    let ok = false;
    box.innerHTML = `<div class="dev"><svg viewBox="0 0 320 200" role="img" aria-label="Temperatura del horno en el tiempo"></svg><label for="kp"><span>P, ganancia<output id="okp"></output></span><input id="kp" type="range" min="0" max="8" step="0.5" value="1"></label><label for="ki"><span>I, integral<output id="oki"></output></span><input id="ki" type="range" min="0" max="0.3" step="0.02" value="0"></label></div>`;
    const f = () => { const p = +$('kp').value, i = +$('ki').value; $('okp').textContent = p; $('oki').textContent = i.toFixed(2); box.querySelector('svg').innerHTML = pidDraw(p, i); if (!s.free && !ok && pidGood(p, i)) { ok = true; done(s); } };
    s.free ? cont() : wait(); box.oninput = f; f();
  }
};

function finish(n, perfect) {
  stopStep(); Lab.hide(); P3D.close(); $('play').classList.remove('d3'); const i = NODES.indexOf(n), gain = isDone(n) ? 0 : xpOf(n);
  R.done[n.id] = 1; R.reach = Math.max(R.reach, i + 1); const d = today(); if (!R.days.includes(d)) R.days.push(d); save();
  const nx = NODES[i + 1], last = UNITS[n.ui].nodes.at(-1) === n, s = streak();
  $('lab').hidden = true; $('play').hidden = false; $('play').querySelector('.prog i').style.width = '100%'; scrollTo(0, 0);
  $('stage').innerHTML = `<div class="end">${BIT('yay', COLS[me().face % 6])}<h2 tabindex="-1">${last ? '¡Nivel completado!' : n.d3 ? '¡Tu tablero funciona!' : n.lab ? '¡Tu programa funciona!' : perfect ? '¡Lección perfecta!' : '¡Lección completada!'}</h2><p>${last ? `Terminaste “${UNITS[n.ui].name}”.` : n.name}</p><div class="g">${gain ? `<div><b>+${gain}</b>XP</div>` : ''}<div><b>${s}</b>${s === 1 ? 'día seguido' : 'días seguidos'}</div></div>${nx ? '<button class="quiet" id="tomap">Volver a la ruta</button>' : ''}</div>`;
  P = null; foot('', '', nx ? `Seguir: ${nx.name}` : 'Volver a la ruta', true, () => go(nx ? nx.id : 'ruta')); if (nx) $('tomap').onclick = () => go('ruta'); $('stage').querySelector('h2').focus();
}

function start() {
  const u = get(UKEY); if (u?.list?.length) U = u;
  useUser(me().id);
  save(); route();
  let w = innerWidth; addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; if (!at) drawMap(); } });
}
start();
}
