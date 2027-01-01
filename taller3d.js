// Escenario 3D. Un solo lienzo que se muda entre las prácticas y el simulador.
// La librería three.js se carga la primera vez que hace falta.
const T3 = (() => {
  let ready = null, S = null;
  const load = () => ready ||= new Promise((ok, no) => {
    const k = document.createElement('canvas'); if (!(k.getContext('webgl2'))) return no(Error('sin WebGL'));
    const s = document.createElement('script'); s.src = 'lib/three.min.js'; s.onload = ok; s.onerror = () => { s.remove(); ready = null; no(Error('sin three.js')); }; document.head.append(s);
  }).then(() => document.fonts ? Promise.race([document.fonts.load('600 40px Fredoka', 'PLC'), new Promise(r => setTimeout(r, 1500))]) : 0).then(() => S ||= make(THREE));
  return { load, get stage() { return S; } };

  function make(T) {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const V = (x, y, z) => new T.Vector3(x, y, z), mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, ...o });
    const M = { metal: mat(0xd6dade, { metalness: .9, roughness: .3 }), steel: mat(0xaab3c4, { metalness: .6, roughness: .4 }), ink: mat(0x1c2340), black: mat(0x23283a), white: mat(0xffffff), pale: mat(0xe6ebf7), grey: mat(0x8d97b3), sun: mat(0xffc61a), blue: mat(0x1f63f0), navy: mat(0x123f9f), wood: mat(0xd49a57), tape: mat(0xf0cd92), road: mat(0x4a5270), grass: mat(0x8fd3a4), teal: mat(0x00798a) };
    const HEX = { verde: 0x12b35c, rojo: 0xf0352b, amarillo: 0xffb700, azul: 0x1f8fff };
    const mesh = (g, m, sh = true) => { const o = new T.Mesh(g, m); o.castShadow = sh; o.receiveShadow = sh; return o; }, at = (o, x, y, z) => (o.position.set(x, y, z), o);
    const box = (w, h, d, m) => mesh(new T.BoxGeometry(w, h, d), m), cyl = (r, h, m, r2 = r, n = 32) => mesh(new T.CylinderGeometry(r, r2, h, n), m);
    const lie = o => (o.rotation.z = Math.PI / 2, o), face = o => (o.rotation.x = Math.PI / 2, o);
    const tube = (pts, r, m, seg = 24, tight) => mesh(new T.TubeGeometry(pts.getPoint ? pts : new T.CatmullRomCurve3(pts, false, tight ? 'catmullrom' : 'centripetal', .1), seg, r, 10), m);
    function rbox(w, h, d, r, m) { // esquinas redondeadas vistas desde arriba, base en y=0
      const s = new T.Shape(), x = w / 2 - r, y = d / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, -y, r, 1.5 * Math.PI, 2 * Math.PI);
      const b = Math.min(.16, h / 4), g = new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return mesh(g, m);
    }
    const texts = new Map();
    function text(s, h, color = '#ffffff') { // letrero acostado, mirando hacia arriba
      const key = s + color; let t = texts.get(key);
      if (!t) { const k = document.createElement('canvas'), x = k.getContext('2d'), f = '600 96px Fredoka,sans-serif'; x.font = f; k.width = Math.ceil(x.measureText(s).width) + 20; k.height = 124; x.font = f; x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, k.width / 2, 66); const tx = new T.CanvasTexture(k); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; texts.set(key, t = { m: new T.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false }), a: k.width / k.height }); }
      const o = new T.Mesh(new T.PlaneGeometry(h * t.a, h), t.m); o.rotation.x = -Math.PI / 2; return o;
    }
    let haloTex; const halo = (c, s) => { if (!haloTex) { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); haloTex = new T.CanvasTexture(k); } const o = new T.Sprite(new T.SpriteMaterial({ map: haloTex, color: c, depthWrite: false, transparent: true, opacity: 0, toneMapped: false })); o.scale.setScalar(s); return o; };
    // una luz que se puede encender: glow(0..1)
    function light(geo, c, hs, off = .3) { const g = new T.Group(), full = new T.Color(c), dim = full.clone().multiplyScalar(off), m = new T.MeshStandardMaterial({ color: dim, emissive: c, emissiveIntensity: 0, roughness: .2, toneMapped: false }), h = halo(c, hs); g.add(mesh(geo, m, false), h); let v = 0; g.userData.glow = (x, dt = 1) => { v += (x - v) * Math.min(1, dt * 14); m.color.copy(dim).lerp(full, v); m.emissiveIntensity = v * .9; h.material.opacity = v * .6; }; return g; }
    const led = (c = HEX.verde) => light(new T.SphereGeometry(.2, 14, 10), c, 1.7, .22), dome = (r, c) => light(new T.SphereGeometry(r, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2), c, r * 6, .4);

    // ---------- lienzo, luces y cámara ----------
    const canvas = document.createElement('canvas'), tags = document.createElement('div'); canvas.className = 'c3'; tags.className = 'tags';
    const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .72;
    const scene = new T.Scene(); scene.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), .04).texture; scene.environmentIntensity = .75; scene.background = new T.Color(0x1f63f0);
    const sun = new T.DirectionalLight(0xffffff, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0005; sun.shadow.normalBias = .05; scene.add(sun, sun.target);
    const floor = new T.Mesh(new T.PlaneGeometry(300, 300), new T.ShadowMaterial({ opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const cam = new T.PerspectiveCamera(32, 1, .5, 300), tmp = V(0, 0, 0), ray = new T.Raycaster();
    let root = new T.Group(), tick = null, W = 1, H = 1, running = false, last = 0, tagList = [], hook = {}, host = null; scene.add(root);
    const free = o => o.traverse(x => { x.geometry?.dispose(); x.userData.own?.dispose(); });
    function clear() { free(root); root.removeFromParent(); root = new T.Group(); scene.add(root); tags.innerHTML = ''; tagList = []; tick = null; hook = {}; }
    function tag(pos, html, o = {}) { const e = document.createElement(o.click ? 'button' : 'span'); e.className = 'tag ' + (o.cls || ''); e.innerHTML = html; if (o.label) e.setAttribute('aria-label', o.label); if (o.click) { e.type = 'button'; e.onclick = () => o.click(e); } tags.append(e); const t = { e, pos }; tagList.push(t); return t; }
    const untag = t => { t.e.remove(); tagList.splice(tagList.indexOf(t), 1); };
    const px = p => { tmp.copy(p).project(cam); return [(tmp.x + 1) / 2 * W, (1 - tmp.y) / 2 * H]; };
    const orb = { th: 0, ph: .6, zoom: 1, tgt: V(0, 0, 0), half: V(1, 1, 1), d: 40, T: {}, home: {} };
    const place = d => { cam.position.set(orb.tgt.x + d * Math.sin(orb.ph) * Math.sin(orb.th), orb.tgt.y + d * Math.cos(orb.ph), orb.tgt.z + d * Math.sin(orb.ph) * Math.cos(orb.th)); cam.lookAt(orb.tgt); cam.updateMatrixWorld(); };
    function fit() { // la distancia más corta a la que cabe todo
      const s = [orb.th, orb.ph], top = W > 600 ? 50 : 10; Object.assign(orb, orb.home); const full = H - top; cam.aspect = W / full; cam.clearViewOffset(); cam.updateProjectionMatrix(); let lo = 4, hi = 160;
      for (let k = 0; k < 20; k++) { const d = (lo + hi) / 2; place(d); let m = 0; for (let i = 0; i < 8; i++) { tmp.set(orb.tgt.x + (i & 1 ? 1 : -1) * orb.half.x, orb.tgt.y + (i & 2 ? 1 : -1) * orb.half.y, orb.tgt.z + (i & 4 ? 1 : -1) * orb.half.z).project(cam); m = Math.max(m, Math.abs(tmp.x), Math.abs(tmp.y), tmp.z > 1 ? 9 : 0); } m > .96 ? lo = d : hi = d; }
      cam.setViewOffset(W, full, 0, -top, W, H); orb.d = hi; [orb.th, orb.ph] = s;
    }
    function frame(c, half, th, ph) { orb.tgt.copy(c); orb.half.copy(half); orb.home = { th, ph, zoom: 1 }; Object.assign(orb, orb.home); orb.T = { ...orb.home }; const s = Math.max(half.x, half.z) * 1.5 + 4; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 120 }); sun.shadow.camera.updateProjectionMatrix(); fit(); }
    const clamp = () => { orb.T.ph = Math.max(.05, Math.min(1.42, orb.T.ph)); orb.T.zoom = Math.max(.6, Math.min(2.8, orb.T.zoom)); };

    // ---------- dedos y ratón ----------
    const ptr = new Map(); let mode = null, st = null, pinch = 0;
    const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const hit = (p, list) => { ray.setFromCamera(new T.Vector2(p[0] / W * 2 - 1, 1 - p[1] / H * 2), cam); return ray.intersectObjects(list, true)[0]; };
    const gap = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
    canvas.addEventListener('pointerdown', e => {
      const p = local(e); ptr.set(e.pointerId, p); try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
      if (ptr.size === 2) { hook.cancel?.(); mode = 'pinch'; pinch = gap(); return; } if (ptr.size > 2) return;
      st = { p, last: p, moved: 0, touch: e.pointerType === 'touch' }; mode = hook.down?.(p, st.touch) ? 'use' : 'orbit';
    });
    canvas.addEventListener('pointermove', e => {
      const p = local(e); if (!ptr.has(e.pointerId)) { if (e.pointerType === 'mouse') canvas.style.cursor = hook.over?.(p) ? 'pointer' : ''; return; } ptr.set(e.pointerId, p);
      if (mode === 'pinch') { if (ptr.size === 2) { const d = gap(); orb.T.zoom *= d / pinch; pinch = d; clamp(); } return; }
      st.moved = Math.max(st.moved, Math.hypot(p[0] - st.p[0], p[1] - st.p[1]));
      if (mode === 'use') hook.move?.(p, st.moved, st.touch); else if (mode === 'orbit' && st.moved > 6) { orb.T.th -= (p[0] - st.last[0]) * .008; orb.T.ph -= (p[1] - st.last[1]) * .006; clamp(); } st.last = p;
    });
    const up = e => { if (!ptr.has(e.pointerId)) return; const p = local(e); ptr.delete(e.pointerId); if (ptr.size) return; const m = mode; mode = null; if (m === 'use') e.type === 'pointercancel' ? hook.cancel?.() : hook.up?.(p, st.moved); else if (m === 'orbit' && st.moved <= 6 && e.type !== 'pointercancel') hook.tap?.(p); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => { if (host?.dataset.page !== undefined) return; e.preventDefault(); orb.T.zoom *= Math.exp(-e.deltaY * .0012); clamp(); }, { passive: false });
    canvas.addEventListener('webglcontextlost', e => e.preventDefault());

    function loop(now) {
      if (!running) return; requestAnimationFrame(loop); if (!canvas.isConnected) return; const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
      const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (w !== W || h !== H) { W = w; H = h; R.setSize(W, H, false); fit(); }
      tick?.(dt, still ? 0 : now / 1000); const k = still ? 1 : Math.min(1, dt * 14); for (const p of ['th', 'ph', 'zoom']) orb[p] += (orb.T[p] - orb[p]) * k; place(orb.d / orb.zoom);
      sun.target.position.copy(orb.tgt); sun.position.copy(orb.tgt).add(tmp.set(-12, 32, 14)); sun.target.updateMatrixWorld(); R.render(scene, cam);
      for (const { e, pos } of tagList) { const [x, y] = px(pos); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`; }
    }

    // bolitas de corriente
    const eg = new T.SphereGeometry(1, 12, 8), em = new T.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffb800, emissiveIntensity: .9, roughness: .3 }), m4 = new T.Matrix4();
    function charges(n, r) { const o = new T.InstancedMesh(eg.clone(), em, n); o.frustumCulled = false; root.add(o); m4.makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, m4); return { o, set(i, p) { const k = p ? r : 0; m4.makeScale(k, k, k); if (p) m4.setPosition(p); o.setMatrixAt(i, m4); o.instanceMatrix.needsUpdate = true; } }; }

    // ---------- piezas del tablero ----------
    const borne = (x, z, d) => { const g = new T.Group(); g.add(at(box(1.35, 1.1, 1.3, M.pale), 0, .55, 0), at(cyl(.44, .16, M.metal), 0, 1.16, 0), at(box(.62, .05, .13, M.ink), 0, 1.26, 0), at(box(.6, .5, .1, M.ink), 0, .45, d * .63)); return at(g, x, 0, z); };
    function PSU() { const g = new T.Group(); g.add(rbox(4.8, 2.9, 4.1, .25, M.steel), at(box(4.9, .5, 2.6, M.ink), 0, 2.7, 0)); for (let i = 0; i < 5; i++) g.add(at(box(.14, .1, 1.5, M.grey), -1.9 + i * .35, 2.98, .1)); g.add(at(text('24 V', 1.05), .75, 2.98, .35), at(text('FUENTE', .5, '#ffc61a'), .75, 2.98, -.55)); const l = at(led(), 1.9, 2.95, -1); g.add(l); g.userData.led = l.userData.glow; return g; }
    function PLC() { const g = new T.Group(), L = {}; g.add(rbox(12.4, 2.3, 4.1, .3, M.blue), at(box(12.45, .35, .5, M.sun), 0, 2, 1.35), at(rbox(4.2, .3, 2, .2, M.navy), -3.6, 2.2, -.2), at(text('PLC', 1.25), -3.6, 2.53, -.15)); const put = (k, x, z, s, c) => { const l = at(led(c), x, 2.35, z), t = at(text(s, .56), x, 2.33, z + .62); g.add(l, t); L[k] = l.userData.glow; }; put('run', -.6, -.5, 'RUN'); for (let i = 0; i < 4; i++) put('I' + i, .9 + i * 1.25, -1.45, 'I' + i, HEX.verde); for (let i = 0; i < 3; i++) put('Q' + i, .9 + i * 1.25, -.1, 'Q' + i, 0xff8a1f); g.userData.leds = L; return g; }
    const base = (w, d, h = 1.1) => rbox(w, h, d, .35, M.white);
    const MAKE = { // cada pieza: grupo con userData.up(on, dt, t)
      na: d => button(HEX[d.c || 'verde']), nc: d => button(HEX[d.c || 'rojo']),
      sel() { const g = new T.Group(), k = new T.Group(); g.add(base(4.4, 3.9), at(cyl(1.35, .35, M.metal), 0, 1.25, -.2)); k.add(at(cyl(1.1, .5, M.black), 0, 0, 0), at(rbox(.55, .6, 2.3, .2, M.black), 0, .2, 0), at(box(.14, .05, .9, M.white), 0, .82, -.55)); g.add(at(k, 0, 1.6, -.2)); let a = .7; g.userData.up = (on, dt) => { a += ((on ? -.7 : .7) - a) * Math.min(1, dt * 14); k.rotation.y = a; }; return g; },
      sen() { const g = new T.Group(), b = new T.Group(), s = lie(cyl(.72, 2, M.sun)), e = lie(cyl(.5, .1, M.black)); g.add(base(5.2, 3.9, .6), at(s, -1.5, 1.5, -.4), at(box(.5, 1.2, 1.1, M.black), -1.7, .9, -.4), at(e, -.47, 1.5, -.4)); const l = at(led(HEX.amarillo), -1.5, 2.25, -.4); g.add(l); const bm = new T.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: .8, toneMapped: false }), beam = lie(mesh(new T.CylinderGeometry(.06, .06, 1, 8), bm, false)); beam.userData.own = bm; g.add(beam); b.add(at(box(1.5, 1.5, 1.5, M.wood), 0, .75, 0), at(box(.35, 1.52, 1.52, M.tape), 0, .75, 0)); g.add(at(b, 1.3, .6, -3.4)); let z = -2.6; g.userData.up = (on, dt, t, pow) => { z += ((on ? -.4 : -2.7) - z) * Math.min(1, dt * 9); b.position.z = z; const L = z > -1.3 ? 1 : 3; beam.visible = !!pow; beam.scale.y = L; beam.position.set(-.42 + L / 2, 1.5, -.4); l.userData.glow(pow && on ? 1 : pow ? .25 : 0, dt); }; return g; },
      lam(d) { const g = new T.Group(), l = dome(1.25, HEX[d.c || 'verde']); l.children[0].scale.y = 1.15; l.children[1].position.y = .9; g.add(base(4.2, 3.7), at(cyl(1.5, .4, M.metal), 0, 1.25, .2), at(l, 0, 1.4, .2)); g.userData.up = (on, dt) => l.userData.glow(on ? 1 : 0, dt); return g; },
      mot() { const g = new T.Group(), f = new T.Group(), c = new T.Group(); c.add(rbox(4, 2, 1.9, .2, M.black), at(box(2.1, .3, .8, M.grey), 0, 2, 0)); const arm = at(box(1.5, .35, .5, M.sun), 0, 2.3, 0); c.add(arm); g.add(at(c, 0, 0, -.7)); const b = lie(cyl(1.15, 2.6, M.teal)); g.add(at(b, -.5, 1.5, 2.1)); for (let i = 0; i < 4; i++) g.add(at(lie(cyl(1.24, .12, M.ink)), -1.4 + i * .55, 1.5, 2.1)); g.add(at(box(2.4, .5, 1.8, M.ink), -.5, .25, 2.1), at(lie(cyl(.2, .8, M.metal)), 1.1, 1.5, 2.1)); for (let i = 0; i < 4; i++) { const p = new T.Group(); p.add(at(box(.12, 1.2, .55, M.sun), 0, .75, 0)); p.children[0].rotation.y = .5; p.rotation.x = i * Math.PI / 2; f.add(p); } f.add(lie(cyl(.34, .4, M.ink))); g.add(at(f, 1.6, 1.5, 2.1)); g.add(tube([V(-1.2, 1, .2), V(-1.4, .4, .7), V(-1, .5, 1.2)], .16, M.grey), tube([V(-.6, 1, .2), V(-.7, .4, .7), V(-.4, .5, 1.2)], .16, M.grey)); let w = 0; g.userData.up = (on, dt) => { w += ((on ? 1 : 0) - w) * Math.min(1, dt * 3); f.rotation.x += w * 14 * dt; arm.position.y += ((on ? 2.12 : 2.32) - arm.position.y) * Math.min(1, dt * 20); }; return g; },
      val() { const g = new T.Group(), r = new T.Group(); g.add(at(rbox(3.6, 1.5, 1.7, .2, M.grey), 0, 0, -.7), at(box(1.2, .9, 1.2, M.ink), -.9, 1.8, -.7)); const l = at(led(HEX.verde), .8, 1.55, -.7), b = lie(cyl(.8, 2.8, M.metal)); g.add(l, at(b, -.9, 1.1, 1.9), at(box(.4, 2, 1.9, M.ink), -2.35, 1, 1.9), at(box(.4, 2, 1.9, M.ink), .55, 1, 1.9)); r.add(at(lie(cyl(.2, 2.8, M.metal)), -1.2, 0, 0), at(box(.3, 1.2, 1.2, M.sun), .25, 0, 0)); g.add(at(r, 1, 1.1, 1.9), tube([V(-1.2, 1.3, .1), V(-1.5, 2, .8), V(-1.9, 1.9, 1.6)], .15, M.blue), tube([V(.4, 1.3, .1), V(.4, 2, .8), V(.2, 1.9, 1.6)], .15, M.blue)); let x = 1; g.userData.up = (on, dt) => { x += ((on ? 2.3 : 1) - x) * Math.min(1, dt * 10); r.position.x = x; l.userData.glow(on ? 1 : 0, dt); }; return g; }
    };
    function button(c) { const g = new T.Group(), k = cyl(.95, .7, mat(c, { roughness: .3 })); k.userData.own = k.material; g.add(base(4.4, 3.9), at(cyl(1.35, .35, M.metal), 0, 1.25, -.2), at(k, 0, 1.7, -.2)); let y = 1.7; g.userData.up = (on, dt) => { y += ((on ? 1.35 : 1.7) - y) * Math.min(1, dt * 26); k.position.y = y; }; return g; }

    // ---------- escena: tablero ----------
    const CABLE = [0xff8a1f, 0x12b35c, 0xa855f7, 0xffffff, 0xff7ab8, 0x22b8cf].map(c => mat(c)), RED = mat(0xe8262d), BLU = mat(0x17306e), GHOST = new T.MeshBasicMaterial({ color: 0xffc61a, toneMapped: false });
    function board(B, o = {}) { // o: { wire, spots, onSpot, mount, onMount, onWire, onPick, onLive }
      clear(); const K = { B, sel: -1, from: null, tg: [], ...o }, dev = {}, TS = {}, y0 = 1.3;
      const keys = Object.keys(B.dev), hasE = keys.some(k => k[0] === 'E'), hasS = keys.some(k => k[0] === 'S'), z0 = hasE ? -10.6 : -5, z1 = hasS ? 11.4 : 5, zc = (z0 + z1) / 2, zl = z1 - z0;
      root.add(at(rbox(19.4, .8, zl, .8, M.pale), 0, -.8, zc), at(box(18.6, .22, 1.5, M.steel), 0, .1, 0), at(box(18.6, .5, .22, M.steel), 0, .25, -.85), at(box(18.6, .5, .22, M.steel), 0, .25, .85));
      for (const x of [-9, 9]) for (const z of [z0 + .7, z1 - .7]) root.add(at(cyl(.28, .16, M.metal), x, .06, z));
      const groups = []; const add = (id, g, x, z) => { g.position.set(x, 0, z); g.userData.id = id; root.add(g); dev[id] = g; groups.push(g); g.userData.y = 0; return g; };
      const mods = () => { if (B.psu && !dev.F) add('F', PSU(), -6.5, 0); if (B.plc && !dev.P) add('P', PLC(), 2.6, 0); };
      mods(); const names = [];
      for (const s of keys) { const d = B.dev[s], e = s[0] === 'E', g = add(s, MAKE[d.k](d), SLOT_X[s[1] - 1], e ? -8 : 8); names.push(tag(V(SLOT_X[s[1] - 1], .1, e ? -11.1 : 11.3), d.n || KIT[d.k].n, { cls: 'nm' })); }
      // bornes
      const layT = () => { for (const t of terms(B)) if (!TS[t.id]) { root.add(borne(t.x, t.z, t.d)); const mod = t.dev === 'F' || t.dev === 'P'; TS[t.id] = { ...t, p: V(t.x, y0, t.z), tag: tag(V(t.x, mod ? 2.3 : 1.25, t.z - t.d * (mod ? 1.15 : 1.05)), t.l, K.wire ? { cls: 'bt', label: termName(B, t.id), click: () => tapT(t.id) } : { cls: 'bt' }) }; } }; layT();
      const ring = (c, r) => { const m = new T.Mesh(new T.RingGeometry(r * .68, r, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, depthTest: false })); m.userData.own = m.material; m.renderOrder = 5; m.visible = false; root.add(m); return m; };
      const rSel = ring(0xffffff, 1.05), rCur = ring(0xffc61a, 1.05), rT = [ring(0xff7a00, 1.1), ring(0xff7a00, 1.1)], wl = new T.Group(); root.add(wl); let W_ = [], E = null, flow = new Map(), ghost = null, cur = null, off = 0;
      const path = (a, b, i) => { const L = Math.hypot(a.x - b.x, a.z - b.z), h = y0 + 1 + Math.min(3.2, L * .17) + i % 4 * .28, A = a.p, C = b.p, q = V(A.x, y0 - .1, A.z + a.d * .35), r = V(C.x, y0 - .1, C.z + b.d * .35), u = V(A.x + (C.x - A.x) * .12, h * .8, A.z + a.d * 1.25 + (C.z - A.z) * .1), v = V(C.x + (A.x - C.x) * .12, h * .8, C.z + b.d * 1.25 + (A.z - C.z) * .1); return new T.CatmullRomCurve3([q, u, V((u.x + v.x) / 2, h, (u.z + v.z) / 2), v, r], false, 'centripetal'); };
      K.wires = () => { // vuelve a dibujar los cables
        free(wl); wl.clear(); E?.o.removeFromParent(); E?.o.dispose(); const f = netsOf(B.wires), P = f('F+a'), N = f('F-a');
        W_ = B.wires.map(([a, b], i) => { const c = path(TS[a], TS[b], i), n = f(a), m = n === P ? RED : n === N ? BLU : CABLE[i % CABLE.length], o = tube(c, .2, m, 36); wl.add(o); for (const t of [TS[a], TS[b]]) wl.add(at(cyl(.25, .5, M.ink, .25, 12), t.x, y0, t.z + t.d * .35)); return { c, o, m, pts: c.getPoints(14), L: c.getLength() }; });
        E = charges(Math.max(1, W_.length * 6), .29); K.pickWire(-1);
      };
      K.pickWire = i => { K.sel = i; W_.forEach((w, j) => { w.o.material = j === i ? GHOST : w.m; }); K.onPick?.(i); };
      K.targets = ids => { K.tg = ids || []; rT.forEach((r, i) => { const t = TS[K.tg[i]]; r.visible = !!t; if (t) r.position.copy(t.p); }); };
      const drop = () => { if (ghost) { free(ghost); ghost.removeFromParent(); ghost = null; } }, setFrom = id => { K.from = id; rSel.visible = !!id; if (id) rSel.position.copy(TS[id].p); K.onFrom?.(id); };
      const join = (a, b) => { drop(); rCur.visible = false; setFrom(null); const n = B.connect(a, b); K.targets(); K.wires(); K.onWire?.(n, a, b); };
      function tapT(id) { K.pickWire(-1); if (K.from && K.from !== id) join(K.from, id); else setFrom(K.from ? null : id); }
      const near = (p, m) => { let b = null, d = m; for (const k in TS) { const s = px(TS[k].p), x = Math.hypot(s[0] - p[0], s[1] - p[1]); if (x < d) { d = x; b = k; } } return b; };
      const body = p => { let o = hit(p, groups)?.object; while (o && !o.userData.id) o = o.parent; return o?.userData.id; }, usable = id => B.dev[id] && KIT[B.dev[id].k].in;
      let dn = null, held = null;
      hook.down = (p, touch) => { if (K.wire) { dn = near(p, touch ? 30 : 22); if (dn) return true; } const id = body(p); if (usable(id)) { held = id; K.press(id, true); return true; } return false; };
      hook.move = (p, moved, touch) => { if (!dn || moved < 12) return; const q = [p[0], p[1]]; cur = near(q, touch ? 42 : 30); if (cur === dn) cur = null; rCur.visible = !!cur; rSel.visible = true; rSel.position.copy(TS[dn].p); drop(); let e = cur && TS[cur]; if (!e) { ray.setFromCamera(new T.Vector2(q[0] / W * 2 - 1, 1 - q[1] / H * 2), cam); const v = ray.ray.intersectPlane(new T.Plane(V(0, 1, 0), -y0), V(0, 0, 0)); if (!v) return; e = { x: v.x, z: v.z, d: 0, p: v }; } else rCur.position.copy(e.p); ghost = tube(path(TS[dn], e, 0), .2, GHOST, 24); root.add(ghost); };
      hook.up = (p, moved) => { if (held) { K.press(held, false); held = null; return; } const a = dn; dn = null; if (moved < 12) { const q = px(TS[a].p), d = Math.hypot(q[0] - p[0], q[1] - p[1]), w = !K.from && d > 11 ? wireAt(p, d) : -1; return w < 0 ? tapT(a) : K.pickWire(w); } drop(); rCur.visible = false; const b = cur; cur = null; if (b) join(a, b); else setFrom(null); };
      hook.cancel = () => { if (held) { K.press(held, false); held = null; } if (dn) { dn = cur = null; drop(); rCur.visible = false; setFrom(null); } };
      const wireAt = (p, d) => { let b = -1; W_.forEach((w, i) => w.pts.forEach((v, k) => { if (k < 2 || k > 12) return; const s = px(v), x = Math.hypot(s[0] - p[0], s[1] - p[1]); if (x < d) { d = x; b = i; } })); return b; };
      hook.tap = p => { if (!K.wire) return; setFrom(null); K.pickWire(wireAt(p, 24)); };
      hook.over = p => K.wire && near(p, 22) || usable(body(p));
      K.press = (id, v) => { const k = KIT[B.dev[id].k]; if (k.hold) B.on[id] = v; else if (v) B.on[id] = !B.on[id]; K.onPress?.(id, !!B.on[id]); };
      const spotAt = k => TS[k]?.p.clone().setY(2.1) || (k === 'F' ? V(-6.5, 3.6, 0) : k === 'P' ? V(1, 3.2, .3) : k === 'S1c' ? V(-4.2, 2.4, 7.6) : k === 'S1m' ? V(-6.8, 2.6, 10.2) : V(SLOT_X[k[1] - 1], 3.2, k[0] === 'E' ? -8 : 8));
      (K.spots || []).forEach(([k], i) => tag(spotAt(k), i + 1, { cls: 'spot', label: 'Punto ' + (i + 1), click: e => K.onSpot(i, e) }));
      // montar las piezas en el riel
      let spark = 0, flash = at(halo(0xfff2a8, 9), -6.5, 3, 0); root.add(flash);
      if (K.mount) { const q = [['psu', -6.5, 4.8, 'F', 'fuente'], ['plc', 2.6, 12.4, 'P', 'PLC']]; const nx = () => { const m = q.shift(); if (!m) return K.onMount(true); const [k, x, w, id, n] = m, gm = new T.MeshBasicMaterial({ color: 0xffc61a, transparent: true, opacity: .55, toneMapped: false }), g = mesh(new T.BoxGeometry(w, .5, 4.1), gm, false); g.userData.own = gm; root.add(at(g, x, .7, 0)); K.slot = g;
        const go = () => { if (K.slot !== g) return; K.slot = null; untag(t); free(g); g.removeFromParent(); B[k] = true; B.tick(); mods(); layT(); dev[id].position.y = 7; dev[id].userData.y = 0; K.onMount(false, id); nx(); }; const t = tag(V(x, 1.4, 0), 'Encajar ' + n, { cls: 'put', click: go }); hook.tap = p => hit(p, [g]) && go(); hook.over = p => K.slot && hit(p, [K.slot]); g.userData.go = go; hook.tap = p => { if (K.slot && hit(p, [K.slot])) K.slot.userData.go(); }; }; nx(); }
      K.wires(); const pt = V(0, 0, 0); let acc = 0, was = false;
      tick = (dt, t) => {
        acc += dt * 1000; let n = 0; while (acc >= DT && n++ < 4) { acc -= DT; B.tick(); } if (n) { flow = B.flow(); K.onLive?.(B); }
        if (B.trip && !was) spark = 1; was = B.trip; spark = Math.max(0, spark - dt * 1.6); flash.material.opacity = spark * (still ? .6 : .5 + .5 * Math.random());
        for (const k in dev) { const g = dev[k], u = g.userData; g.position.y += (u.y - g.position.y) * Math.min(1, dt * 11); if (k === 'F') u.led(B.trip ? 0 : 1, dt); else if (k === 'P') { for (const l in u.leds) u.leds[l](B.val(l) ? 1 : 0, dt); } else u.up(KIT[B.dev[k].k].in ? !!B.on[k] : B.val(k), dt, t, B.val(k + 'p')); }
        const pulse = still ? 1 : 1 + .14 * Math.sin(t * 6); for (const r of [rSel, ...rT]) r.scale.setScalar(pulse); if (K.slot) K.slot.material.opacity = still ? .55 : .45 + .2 * Math.sin(t * 5);
        off += still ? 0 : dt * 3.2; W_.forEach((w, i) => { const d = flow.get(i), n = Math.max(2, Math.min(6, Math.round(w.L / 1.9))); for (let j = 0; j < 6; j++) { if (!d || j >= n) { E.set(i * 6 + j, null); continue; } let u = (j / n + off / w.L) % 1; if (d < 0) u = 1 - u; w.c.getPointAt(u, pt); E.set(i * 6 + j, pt); } });
      };
      K.px = id => px(TS[id]?.p || spotAt(id)); K.wirePx = i => px(W_[i].pts[7]); K.end = () => {};
      frame(V(0, 1, zc), V(9.9, 1, zl / 2 + .5), 0, hasE && hasS ? .4 : .55); return K;
    }

    // ---------- escena: máquinas del simulador ----------
    // cada una devuelve up(st, out, ctl, dt, t); una unidad = 20 puntos del dibujo 2D
    const MACH = {
      bench() { root.add(at(rbox(18, 1.2, 7, .6, M.steel), 0, 0, -2)); const L = [['rojo', 'Lampara_1'], ['amarillo', 'Lampara_2'], ['azul', 'Lampara_3']].map(([c, n], i) => { const l = dome(1.7, HEX[c]), x = (i - 1) * 5.6; l.children[1].position.y = 1.2; root.add(at(cyl(2.1, .5, M.metal), x, 1.4, -2), at(l, x, 1.6, -2)); tag(V(x, 1.2, 1), n); return l.userData.glow; }); return { c: V(0, 1, 1), h: V(9.4, 1.6, 6.6), ph: .8, z: 4.8, up: (s, q, c, dt) => L.forEach((g, i) => g(q['Q' + i] ? 1 : 0, dt)) }; },
      motor() { const f = new T.Group(); root.add(at(rbox(19, .7, 7.6, .5, M.sun), 0, 0, -2), at(box(9, .7, 4.2, M.ink), -3, 1, -2)); const b = lie(cyl(2.5, 7.4, M.blue)); root.add(at(b, -3.2, 3.7, -2), at(lie(cyl(2.2, 1, M.navy)), -7.2, 3.7, -2), at(box(2.6, 1.2, 2, M.navy), -3.4, 6.4, -2), at(lie(cyl(.42, 2.4, M.metal)), 1.3, 3.7, -2)); for (let i = 0; i < 7; i++) root.add(at(lie(cyl(2.64, .2, M.navy)), -6.1 + i * .95, 3.7, -2)); for (let i = 0; i < 5; i++) { const p = new T.Group(), a = box(.18, 2.4, 1.3, M.white); a.rotation.y = .5; p.add(at(a, 0, 1.9, 0)); p.rotation.x = i * Math.PI * .4; f.add(p); } f.add(lie(cyl(.8, .9, M.sun))); root.add(at(f, 2.7, 3.7, -2)); const l = dome(.95, 0xff7a1a); l.children[0].scale.y = 1.5; l.children[1].position.y = .8; root.add(at(cyl(.25, 4.6, M.steel), 7.4, 3, -2), at(cyl(1.05, .4, M.ink), 7.4, 5.3, -2), at(l, 7.4, 5.5, -2)); tag(V(7.4, .8, 1.3), 'Baliza'); tag(V(-3.4, 8, -2), 'Motor'); return { c: V(0, 3.2, 1), h: V(9.9, 3.6, 6.4), ph: 1.05, th: .28, z: 4.9, up: (s, q, c, dt) => { f.rotation.x = -s.ang * Math.PI / 180; l.userData.glow(q.Q1 && (still || Math.floor(s.t * 4) % 2 === 0) ? 1 : 0, dt); } }; },
      tank() { const glass = new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .22, roughness: .05, side: T.DoubleSide, depthWrite: false }), wm = new T.MeshStandardMaterial({ color: 0x2f9be8, transparent: true, opacity: .85, roughness: .1 }), HT = 8, w = cyl(3.35, 1, wm), gl = mesh(new T.CylinderGeometry(3.5, 3.5, HT + .6, 48, 1, true), glass, false), im = new T.Group(); gl.renderOrder = 2; gl.userData.own = glass; w.userData.own = wm; root.add(at(rbox(19, .6, 8, .5, M.pale), 0, 0, -2), at(cyl(3.7, .5, M.ink, 3.7, 48), 2, .8, -2), w, at(gl, 2, 1 + HT / 2, -2)); for (const y of [1.1, HT + 1.3]) { const r = mesh(new T.TorusGeometry(3.52, .16, 12, 48), M.ink); r.rotation.x = Math.PI / 2; root.add(at(r, 2, y, -2)); }
        root.add(at(face(cyl(1.5, 1.6, M.blue)), -6.5, 2.1, -1.6), at(box(2.4, .5, 2, M.ink), -6.5, .8, -1.8)); for (let i = 0; i < 4; i++) { const p = new T.Group(); p.add(at(box(.3, 1.1, .12, M.white), 0, .6, 0)); p.rotation.z = i * Math.PI / 2; im.add(p); } root.add(at(im, -6.5, 2.1, -.72), tube([V(-6.5, 3.4, -1.8), V(-6.5, 10.2, -1.8), V(-6.2, 10.6, -1.9), V(1.6, 10.6, -2), V(2, 10.3, -2), V(2, 9.6, -2)], .38, M.steel, 60, 1), tube([V(5.3, 1.5, -2), V(7.6, 1.5, -2), V(7.9, 1.2, -2), V(7.9, .6, -2)], .38, M.steel, 30, 1)); const j = cyl(.24, 1, wm), sn = [[30, 'Nivel_Bajo'], [80, 'Nivel_Alto']].map(([l, n]) => { const y = 1.1 + l / 100 * HT, d = led(); root.add(at(lie(cyl(.35, 1.2, M.sun)), 5.9, y, -2), at(d, 6.6, y, -2)); tag(V(8.2, y + .75, -2), n); return [l, d]; }); root.add(j); tag(V(-6.5, .3, .8), 'Bomba'); const pc = tag(V(2, 5.2, 1.5), ''); return { c: V(.3, 5.4, .8), h: V(9.3, 5.4, 5.9), ph: 1.12, th: .16, z: 4.9, k: .97, up: (s, q, c, dt) => { const h = Math.max(.02, s.lv / 100 * HT); w.scale.y = h; w.position.set(2, 1.1 + h / 2, -2); if (q.Q0) im.rotation.z -= dt * 10; j.visible = !!q.Q0; const J = 9.7 - 1.1 - h; j.scale.y = Math.max(.05, J); j.position.set(2, 1.1 + h + J / 2, -2); for (const [l, d] of sn) d.userData.glow(s.lv >= l ? 1 : 0, dt); pc.e.textContent = Math.round(s.lv) + '%'; } }; },
      conveyor() { const X = x => (x - 180) / 18; root.add(at(rbox(21, .5, 8, .5, M.pale), 0, 0, -2), at(box(19.4, .3, 3.4, M.black), 0, 3.4, -2), at(box(19.4, 1, .25, M.blue), 0, 3, -.2), at(box(19.4, 1, .25, M.blue), 0, 3, -3.8)); for (const x of [-8, 8]) for (const z of [-.3, -3.7]) root.add(at(box(.5, 2.8, .4, M.steel), x, 1.6, z)); const rl = []; for (let i = 0; i < 10; i++) { const r = new T.Group(), c = face(cyl(.36, .14, M.metal)); r.add(c, at(box(.5, .1, .05, M.ink), 0, 0, .09)); rl.push(r); root.add(at(r, -8.6 + i * 1.91, 3, -.02)); }
        const bx = Array.from({ length: 7 }, () => { const b = new T.Group(); b.add(at(box(2, 2, 2, M.wood), 0, 1, 0), at(box(.5, 2.02, 2.02, M.tape), 0, 1, 0)); root.add(b); return b; }); root.add(at(box(.4, 5.4, .4, M.steel), X(230), 3, -4.6), at(box(1.1, .9, 1.2, M.sun), X(230), 5, -4.3)); const bm = new T.MeshBasicMaterial({ color: 0xff3b30, toneMapped: false }), beam = face(mesh(new T.CylinderGeometry(.06, .06, 1, 8), bm, false)); beam.userData.own = bm; root.add(beam, at(box(.9, 1.4, .5, M.sun), X(230), 4.9, .35)); const d = led(); root.add(at(d, X(230), 5.75, .35)); const l = dome(.85, HEX.verde); l.children[0].scale.y = 1.4; l.children[1].position.y = .7; root.add(at(cyl(.2, 6.4, M.steel), 9, 3.4, -4.8), at(l, 9, 6.6, -4.8)); tag(V(X(230), 7, .3), 'Fotocelda'); tag(V(8, 8.7, -4.8), 'Lote_Listo'); return { c: V(0, 3.9, .8), h: V(10.3, 4.1, 6.2), ph: 1.02, th: -.18, z: 4.9, up: (s, q, c, dt) => { bx.forEach(b => { b.visible = false; }); let k = 0; for (let n = Math.max(0, Math.ceil((170 + s.x - 345) / 80)); k < 7; n++) { const x = 170 + s.x - 80 * n; if (x < 5) break; bx[k].visible = true; bx[k++].position.set(X(x + 18), 3.55, -2); } rl.forEach(r => { r.rotation.z = -s.x / 18 / .36; }); const e = SCENES.conveyor.eye(s); d.userData.glow(e ? 1 : 0, dt); bm.color.set(e ? 0x17c964 : 0xff3b30); const L = e ? 1 : 3.8, z = .1 - L / 2; beam.scale.y = L; beam.position.set(X(230), 4.95, z); l.userData.glow(q.Q1 ? 1 : 0, dt); } }; },
      traffic() { const X = x => (x - 150) / 16; root.add(at(box(25, .5, 4.6, M.grass), 0, .05, -5.4), at(box(25, .4, 6.4, M.road), 0, 0, 0)); for (let i = 0; i < 7; i++) root.add(at(box(1.8, .04, .22, M.white), -11 + i * 3.6, .22, 0)); root.add(at(box(.5, .05, 2.9, M.white), X(158), .22, 1.6)); root.add(at(cyl(.28, 7, M.steel), 2.4, 3.6, -4), at(rbox(2.6, 1, 6.6, .5, M.ink), 2.4, 5.2, -3.9)); const cs = root.children.at(-1); cs.rotation.x = Math.PI / 2; cs.position.set(2.4, 7.2, -4.2); const L = ['rojo', 'amarillo', 'verde'].map((c, i) => { const l = light(new T.SphereGeometry(.78, 24, 16), HEX[c], 4.6, .25); l.children[0].scale.z = .5; root.add(at(l, 2.4, 9.2 - i * 2, -3.1)); return l.userData.glow; }); const car = new T.Group(), ws = []; car.add(at(rbox(4, 1, 2.1, .4, M.blue), 0, .45, 0), at(rbox(2.2, .9, 1.8, .35, M.pale), -.1, 1.4, 0), at(box(.1, .3, 1.5, M.sun), 2, .95, 0)); for (const x of [-1.2, 1.2]) for (const z of [-1, 1]) { const w = new T.Group(); w.add(face(cyl(.5, .35, M.black)), at(box(.6, .12, .38, M.metal), 0, 0, 0)); ws.push(w); car.add(at(w, x, .5, z)); } root.add(car); let px0 = 0; return { c: V(.6, 4.4, 1), h: V(9.4, 5, 6.6), ph: 1.18, th: -.2, z: 5.4, up: (s, q, c, dt) => { ['Q0', 'Q1', 'Q2'].forEach((k, i) => L[i](q[k] ? 1 : 0, dt)); car.position.set(X(s.car + 32), .2, 1.6); if (s.car > px0) ws.forEach(w => { w.rotation.z -= (s.car - px0) / 8; }); px0 = s.car; } }; }
    };
    function machine(key, m, o) { // o: { press(a, dn), m: () => Machine }
      clear(); const Q = MACH[key](), ins = m.scene.inputs.filter(i => i.type !== 'sensor'), bt = [], w = ins.length * 4.2 + .8;
      const con = new T.Group(); con.add(rbox(w, 1, 3.6, .5, M.white)); ins.forEach((i, k) => { const x = (k - (ins.length - 1) / 2) * 4.2, g = i.type === 'switch' ? MAKE.sel() : button(i.nc ? HEX.rojo : k && !i.nc ? HEX.azul : HEX.verde); g.children[0].visible = false; g.userData.a = i.a; g.userData.type = i.type; g.scale.setScalar(.92); g.position.set(x, 0, -.1); con.add(g); bt.push(g); }); root.add(at(con, 0, 0, Q.z)); ins.forEach((i, k) => tag(V((k - (ins.length - 1) / 2) * 4.2, .6, Q.z + 2.1), i.n, { cls: 'nm' }));
      const of = p => { let g = hit(p, bt)?.object; while (g && !g.userData.a) g = g.parent; return g?.userData.a; }; let held = null;
      hook.down = p => { held = of(p); if (held) o.press(held, true); return !!held; }; const upp = () => { if (held) { const a = held; held = null; o.lift(a); } }; hook.up = upp; hook.cancel = upp; hook.over = of;
      tick = (dt, t) => { const k = o.m(); Q.up(k.st, k.out, k.ctl, dt, t); for (const b of bt) b.userData.up(!!k.ctl[b.userData.a], dt, t); };
      frame(Q.c, Q.h.clone().multiplyScalar(Q.k || .84), Q.th || 0, Q.ph); return { btn: a => px(con.localToWorld(bt.find(b => b.userData.a === a).position.clone().setY(1.6))) };
    }
    return {
      board, machine, clear, px,
      mount(el, color) { if (host !== el) { host = el; el.prepend(canvas, tags); W = 0; } scene.background.set(color); if (!running) { running = true; requestAnimationFrame(loop); } },
      stop() { running = false; hook.cancel?.(); canvas.remove(); tags.remove(); host = null; clear(); },
      view(k) { if (k === 'top') Object.assign(orb.T, Math.abs(orb.T.ph - orb.home.ph) + Math.abs(orb.T.th - orb.home.th) + Math.abs(orb.T.zoom - 1) > .05 ? orb.home : { th: 0, ph: .05, zoom: 1 }); else orb.T.zoom *= k; clamp(); },
      info: () => ({ calls: R.info.render.calls, geo: R.info.memory.geometries, tex: R.info.memory.textures, tri: R.info.render.triangles })
    };
  }
})();
