// Draws a ladder program as SVG text. Shared by the lab editor and the lessons.
const escq = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const iec = a => 'IQM'.includes(a[0]) ? `%${a[0]}X0.${a.slice(1)}` : '';
const KIND = { NO: 'Normalmente abierto', NC: 'Normalmente cerrado', P: 'Flanco de subida', COIL: 'Bobina', S: 'Set', R: 'Reset', TON: 'Temporizador TON', TOF: 'Temporizador TOF', CTU: 'Contador CTU' };
function ladderSVG(P, { width, name, edit }) {
  const RH = 82, narrow = innerWidth < 600, CW = narrow ? 76 : 88, OW = narrow ? 96 : 112, plus = edit ? 48 : 16;
  const gw = g => Math.max(...g.map(b => b.length)) * CW + (g.length > 1 ? 20 : 0);
  const W = Math.max(width, ...P.map(R => R.g.reduce((s, g) => s + gw(g), 0) + 24 + plus + OW)); let y = 0, h = '';
  const wire = (x1, y1, x2, y2, k) => `<path class="w" data-k="${k}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  const el = edit ? 'tabindex="0" role="button"' : '';
  P.forEach((R, r) => {
    const rows = Math.max(1, ...R.g.map(g => g.length)), H = rows * RH + 10, Y = y + 46; let x = 12;
    h += `<rect class="rb" data-r="${r}" x="6" y="${y}" width="${W - 12}" height="${H}"/>`;
    R.g.forEach((g, i) => {
      const w = gw(g), pad = g.length > 1 ? 10 : 0, x0 = x + pad, x1 = x + w - pad;
      if (pad) h += wire(x, Y, x0, Y, `${r}.${i}.i`) + wire(x1, Y, x + w, Y, `${r}.${i}.o`);
      g.forEach((b, j) => {
        const by = Y + j * RH;
        if (j) h += wire(x0, by - RH, x0, by, `${r}.${i}.i`) + wire(x1, by - RH, x1, by, `${r}.${i}.o`);
        b.forEach((c, n) => {
          const cx = x0 + n * CW, k = `${r}.${i}.${j}.${n}`, mid = cx + CW / 2, pk = n ? `${r}.${i}.${j}.${n - 1}` : `${r}.${i}.i`;
          h += wire(cx, by, mid - 9, by, pk) + wire(mid + 9, by, cx + CW, by, k);
          h += `<g class="el" ${el} data-c="c${k}" data-p="${k}" aria-label="${KIND[c.k]} ${escq(name(c.a))}"><rect class="hit" x="${cx + 5}" y="${by - 40}" width="${CW - 10}" height="72" rx="10"/>
          <path class="sy" d="M${mid - 9} ${by - 13}v26M${mid + 9} ${by - 13}v26${c.k === 'NC' ? `M${mid - 14} ${by + 13}L${mid + 14} ${by - 13}` : ''}"/>${c.k === 'P' ? `<text x="${mid}" y="${by + 5}" text-anchor="middle">P</text>` : ''}
          <text x="${mid}" y="${by - 22}" text-anchor="middle">${escq(name(c.a))}</text><text class="ad" x="${mid}" y="${by + 28}" text-anchor="middle">${iec(c.a)}</text></g>`;
        });
        const end = x0 + b.length * CW; if (end < x1) h += wire(end, by, x1, by, `${r}.${i}.${j}.${b.length - 1}`);
      });
      x += w;
    });
    const ox = W - 12 - OW, o = R.o, pc = ox + OW / 2, blk = ['TON', 'TOF', 'CTU'].includes(o.k), hw = blk ? 40 : 15;
    if (edit) h += wire(x, Y, x + 12, Y, `${r}.p`) + wire(x + 40, Y, pc - hw, Y, `${r}.p`) + `<g class="el" ${el} data-add="${r}" aria-label="Agregar contacto en serie"><rect class="hit" x="${x + 4}" y="${Y - 24}" width="44" height="48" rx="10"/><circle class="sy" style="stroke-width:1.5" cx="${x + 26}" cy="${Y}" r="13"/><path class="sy" style="stroke-width:2" d="M${x + 20} ${Y}h12M${x + 26} ${Y - 6}v12"/></g>`;
    else h += wire(x, Y, pc - hw, Y, `${r}.p`);
    h += wire(pc + hw, Y, W - 10, Y, blk ? '-' : `${r}.p`);
    h += `<g class="el" ${el} data-c="${r}.q" data-p="${r}.out" aria-label="${KIND[o.k]} ${escq(name(o.a))}"><rect class="hit" x="${ox + 4}" y="${Y - 40}" width="${OW - 8}" height="72" rx="10"/>`;
    h += blk ? `<rect class="sy" x="${pc - 40}" y="${Y - 17}" width="80" height="46"/><text x="${pc}" y="${Y - 23}" text-anchor="middle">${o.k} ${o.a}</text><text x="${pc}" y="${Y + 1}" text-anchor="middle" data-v="${o.a}"></text><text class="ad" x="${pc}" y="${Y + 20}" text-anchor="middle">${o.k === 'CTU' ? 'PV ' + o.p : 'PT ' + o.p / 1000 + ' s'}</text>`
      : `<path class="sy" d="M${pc - 8} ${Y - 14}q-14 14 0 28M${pc + 8} ${Y - 14}q14 14 0 28"/>${o.k === 'COIL' ? '' : `<text x="${pc}" y="${Y + 5}" text-anchor="middle">${o.k}</text>`}<text x="${pc}" y="${Y - 22}" text-anchor="middle">${escq(name(o.a))}</text><text class="ad" x="${pc}" y="${Y + 28}" text-anchor="middle">${iec(o.a)}</text>`;
    h += '</g>'; y += H;
  });
  return `<svg width="${W}" height="${y}" role="group">${h}<path class="rail" d="M10 0V${y}M${W - 10} 0V${y}"/></svg>`;
}
function ladderLive(root, m, run = true) {
  root.querySelectorAll('[data-k],[data-c]').forEach(e => e.classList.toggle('live', run && !!m.tr[e.dataset.k || e.dataset.c]));
  root.querySelectorAll('[data-v]').forEach(e => { const a = e.dataset.v; e.textContent = a[0] === 'C' ? 'CV ' + (m.C[a]?.v || 0) : ((m.T[a]?.v || 0) / 1000).toFixed(1) + ' s'; });
}
