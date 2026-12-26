/* Convierte una estructura en SVG */
const difA = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
/* Reparte pares, electrones y carga formal en los huecos que dejan los enlaces */
function huecos(E, a, conCarga, puestas = []) {
  const enl = vecinos(E, a.id).map(v => Math.atan2(v.y - a.y, v.x - a.x) * 180 / Math.PI);
  const n = a.p + a.s, total = n + (conCarga ? 1 : 0), pos = [];
  const estorbo = g => { const x = a.x + 38 * Math.cos(g * Math.PI / 180), y = a.y + 38 * Math.sin(g * Math.PI / 180); return E.atoms.some(b => b !== a && Math.hypot(b.x - x, b.y - y) < 36) || puestas.some(p => Math.hypot(p[0] - x, (p[1] - y) * 1.2) < 31) ? .02 : 0; };
  const mejor = (otros, paso, libre) => { let m = -90, c = Infinity;
    for (let g = -90; g < 270; g += paso) { const k = otros.reduce((t, o) => t + 1 / (difA(g, o) ** 2 + 20), 0) + (g % 90 ? 2e-5 : 0) + (libre ? estorbo(g) : 0); if (k < c - 1e-9) { c = k; m = g; } } return m; };
  for (let i = 0; i < n; i++) pos.push(mejor([...enl, ...pos], 15));
  if (n === 2) { // dos grupos: se busca la distribución más simétrica
    const e = (g, o) => 1 / (difA(g, o) ** 2 + 20); let c = Infinity;
    for (let g = -90; g < 270; g += 15) for (let h = g + 15; h < 270; h += 15) {
      const k = enl.reduce((t, o) => t + e(g, o) + e(h, o), e(g, h)) + ((g % 90 ? 1 : 0) + (h % 90 ? 1 : 0)) * 1e-6;
      if (k < c - 1e-9) { c = k; pos[0] = g; pos[1] = h; }
    }
  } else for (let r = 0; r < 6; r++) for (let i = 0; i < n; i++) pos[i] = mejor([...enl, ...pos.filter((_, j) => j !== i)], 15);
  const car = total > n ? mejor([...enl, ...pos], 15, true) : 0;
  return { pos, car };
}
/* op: puntos (enlaces como pares de puntos), marcas (Map id→n.º de error), sel, cargas ('fc' | 'auto'), q, ajustar */
function dibujar(E, op = {}) {
  let s = '', hit = []; const puestas = [];
  const A = id => E.atoms.find(a => a.id === id);
  for (const [id] of op.marcas || []) { const a = A(id); if (a) s += `<circle class="halo" cx="${a.x}" cy="${a.y}" r="38"/>`; }
  if (op.sel != null && A(op.sel)) s += `<circle class="sel" cx="${A(op.sel).x}" cy="${A(op.sel).y}" r="24"/>`;
  for (const b of E.bonds) {
    const p = A(b.a), q = A(b.b), d = Math.hypot(q.x - p.x, q.y - p.y) || 1, ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
    const r1 = p.el.length > 1 ? 21 : 17, r2 = q.el.length > 1 ? 21 : 17;
    for (let i = 0; i < b.o; i++) {
      if (op.puntos) {
        const m = (d + r1 - r2) / 2 + (i - (b.o - 1) / 2) * 11, x = p.x + ux * m, y = p.y + uy * m;
        for (const k of [-5.5, 5.5]) s += `<circle class="ep" cx="${x - uy * k}" cy="${y + ux * k}" r="3.4"/>`;
      } else {
        const k = (i - (b.o - 1) / 2) * 8;
        s += `<line class="en" x1="${p.x + ux * r1 - uy * k}" y1="${p.y + uy * r1 + ux * k}" x2="${q.x - ux * r2 - uy * k}" y2="${q.y - uy * r2 + ux * k}"/>`;
      }
    }
  }
  for (const a of E.atoms) {
    const cf = op.cargas === 'auto' ? cargaF(E, a) : a.fc, hay = cf !== null && cf !== undefined && !op.sinCargas, h = huecos(E, a, hay, puestas), R = a.el.length > 1 ? 27 : 24;
    s += `<text class="at" x="${a.x}" y="${a.y + 9}">${a.el}</text>`;
    h.pos.forEach((g, i) => {
      const r = g * Math.PI / 180, x = a.x + R * Math.cos(r), y = a.y + R * Math.sin(r), par = i < a.p;
      hit.push({ id: a.id, par, x, y });
      if (par) for (const k of [-5.5, 5.5]) s += `<circle class="pn" cx="${x - Math.sin(r) * k}" cy="${y + Math.cos(r) * k}" r="3.4"/>`;
      else s += `<circle class="ra" cx="${x}" cy="${y}" r="4.2"/>`;
    });
    if (hay) { const r = h.car * Math.PI / 180, D = 38, x = a.x + D * Math.cos(r), y = a.y + D * Math.sin(r); puestas.push([x, y]); s += `<rect class="cb" x="${x - 13}" y="${y - 10}" width="26" height="20" rx="10"/><text class="ct" x="${x}" y="${y + 4.7}">${signo(cf)}</text>`; }
  }
  for (const [id, n] of op.marcas || []) { const a = A(id); if (a) s += `<circle class="nm" cx="${a.x - 29}" cy="${a.y - 29}" r="10"/><text class="nt" x="${a.x - 29}" y="${a.y - 24.7}">${n}</text>`; }
  let caja = `0 0 ${ANCHO} ${ALTO}`;
  if (op.ajustar && E.atoms.length) {
    const xs = E.atoms.map(a => a.x), ys = E.atoms.map(a => a.y); const g = op.cargas === 'auto' || E.atoms.some(a => a.fc !== null) ? 58 : 44;
    let x1 = Math.min(...xs) - g, x2 = Math.max(...xs) + g, y1 = Math.min(...ys) - g, y2 = Math.max(...ys) + g;
    if (op.q) { s += `<path class="co" d="M${x1 + 8} ${y1}H${x1}V${y2}H${x1 + 8}M${x2 - 8} ${y1}H${x2}V${y2}H${x2 - 8}"/><text class="cq" x="${x2 + 6}" y="${y1 + 12}">${cargaIon(op.q)}</text>`; x1 -= 34; x2 += 34; y1 -= 8; y2 += 4; }
    const w = Math.max(x2 - x1, op.min || 0), hh = Math.max(y2 - y1, 100); caja = `${(x1 + x2 - w) / 2} ${(y1 + y2 - hh) / 2} ${w} ${hh}`;
  }
  return { svg: s, caja, hit };
}
const lectura = E => E.atoms.map(a => `${a.el}: ${a.p} pares, ${a.s} desapareados, enlaces con ${vecinos(E, a.id).map(v => v.el).join(' ') || 'ninguno'}`).join('. ');
const figura = (E, op = {}) => { const d = dibujar(E, { ajustar: 1, min: 190, ...op }); return `<svg viewBox="${d.caja}" role="img" aria-label="${lectura(E)}">${d.svg}</svg>`; };
