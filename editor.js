/* Constructor de estructuras: el estudiante coloca átomos, enlaces, pares, electrones y cargas */
const IC = (d, e = '') => `<svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${e}>${d}</svg>`;
const HERR = [
  ['enlace', 'Enlace', IC('<circle cx="4" cy="12" r="2.6"/><circle cx="22" cy="12" r="2.6"/><path d="M8 12h10"/>')],
  ['par', 'Par', IC('<g fill="var(--par)" stroke="none"><circle cx="9" cy="12" r="3.4"/><circle cx="18" cy="12" r="3.4"/></g>')],
  ['elec', 'Electrón', IC('<circle cx="13" cy="12" r="4" fill="var(--rad)" stroke="none"/>')],
  ['carga', 'Carga', IC('<path d="M3 9h7M6.500 5.500v7M16 15h7M8 20 18 4"/>')],
  ['mover', 'Mover', IC('<path d="M13 3v18M4 12h18M10 6l3-3 3 3M10 18l3 3 3-3M7 9l-3 3 3 3M19 9l3 3-3 3"/>')],
  ['borrar', 'Borrar', IC('<path d="M9 20h13M4 14 14 4l7 7-9 9H9z"/>')]
];
function crearEditor(m, { examen = false } = {}) {
  const ed = { m, E: { atoms: [], bonds: [] }, h: 'enlace', sel: null, puntos: false, hist: [], marcas: new Map(), auto: false, sig: 0, examen, T: valencia(m) };
  let raiz, svg, hit = [], arr = null;
  const guarda = () => { ed.hist.push(JSON.stringify([ed.E, ed.sig])); if (ed.hist.length > 80) ed.hist.shift(); ed.marcas = new Map(); };
  const at = id => ed.E.atoms.find(a => a.id === id);

  ed.agregar = el => {
    const usa = ed.E.atoms, c = conteo(m), quedan = c[el] - usa.filter(a => a.el === el).length;
    if (quedan < 1) return;
    let mej = [ANCHO / 2, ALTO / 2], d = -1;
    if (usa.length) for (let r of [85, 125]) for (let g = 0; g < 360; g += 45) {
      const x = ANCHO / 2 + r * 1.05 * Math.cos((g - 90) * Math.PI / 180), y = ALTO / 2 + r * .95 * Math.sin((g - 90) * Math.PI / 180);
      const k = Math.min(...usa.map(a => Math.hypot(a.x - x, a.y - y)), 78) - r / 100; if (k > d) { d = k; mej = [x, y]; }
    }
    usa.push({ id: ed.sig++, el, x: mej[0], y: mej[1], p: 0, s: 0, fc: null });
  };
  const enlazar = (i, j) => {
    const b = ed.E.bonds.find(b => (b.a === i && b.b === j) || (b.a === j && b.b === i));
    if (b && b.o === 3) return aviso('Entre dos átomos hay como máximo un enlace triple.');
    guarda(); if (b) b.o++; else ed.E.bonds.push({ a: i, b: j, o: 1 });
  };
  const toque = (a, x, y) => {   // a = átomo tocado o null
    const h = ed.h;
    if (h === 'enlace') {
      if (a) { if (ed.sel === null) ed.sel = a.id; else { if (ed.sel !== a.id) enlazar(ed.sel, a.id); ed.sel = null; } }
      else { const b = enlaceEn(x, y); if (b) enlazar(b.a, b.b); ed.sel = null; }
    } else if (h === 'par' || h === 'elec') {
      if (!a) return;
      if (nbE(a) + (h === 'par' ? 2 : 1) > 8) return aviso('Un átomo no lleva más de 8 electrones no enlazantes.');
      guarda(); if (h === 'par') a.p++; else a.s++;
    } else if (h === 'carga') ed.sel = a ? a.id : null;
    else if (h === 'borrar') {
      const e = hit.map(p => [Math.hypot(p.x - x, p.y - y), p]).sort((p, q) => p[0] - q[0])[0], b = enlaceEn(x, y);
      if (e && e[0] < 15) { guarda(); at(e[1].id)[e[1].par ? 'p' : 's']--; }
      else if (a && Math.hypot(a.x - x, a.y - y) < 20) { guarda(); ed.E.atoms = ed.E.atoms.filter(z => z !== a); ed.E.bonds = ed.E.bonds.filter(z => z.a !== a.id && z.b !== a.id); }
      else if (b) { guarda(); if (--b.o === 0) ed.E.bonds = ed.E.bonds.filter(z => z !== b); }
    }
  };
  const atomoEn = (x, y, r) => { const c = ed.E.atoms.map(a => [Math.hypot(a.x - x, a.y - y), a]).sort((p, q) => p[0] - q[0])[0]; return c && c[0] < r ? c[1] : null; };
  const enlaceEn = (x, y) => { let m = null, d = 17; for (const b of ed.E.bonds) { const p = at(b.a), q = at(b.b), L = (q.x - p.x) ** 2 + (q.y - p.y) ** 2, t = Math.max(.15, Math.min(.85, ((x - p.x) * (q.x - p.x) + (y - p.y) * (q.y - p.y)) / L)), k = Math.hypot(p.x + t * (q.x - p.x) - x, p.y + t * (q.y - p.y) - y); if (k < d) { d = k; m = b; } } return m; };
  const punto = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };

  ed.pintar = () => {
    if (!raiz) return;
    const E = ed.E, d = dibujar(E, { puntos: ed.puntos, marcas: ed.marcas, sel: ed.sel, cargas: ed.auto ? 'auto' : 'fc' });
    hit = d.hit;
    svg.innerHTML = (arr && arr.linea ? `<line class="guia" x1="${arr.a.x}" y1="${arr.a.y}" x2="${arr.x}" y2="${arr.y}"/>` : '') + d.svg;
    svg.setAttribute('aria-label', E.atoms.length ? lectura(E) : 'Lienzo vacío');
    raiz.querySelector('.vacio').hidden = !!E.atoms.length; raiz.querySelector('.vacio').style.display = E.atoms.length ? 'none' : '';
    const U = usados(E), t = raiz.querySelector('.tira p'); t.className = U > ed.T ? 'pasa' : ''; t.innerHTML = `<b>${U} / ${ed.T}</b><br>electrones usados`;
    raiz.querySelector('[data-a=deshacer]').disabled = !ed.hist.length;
    raiz.querySelector('[data-a=puntos]').setAttribute('aria-pressed', ed.puntos);
    raiz.querySelectorAll('.her button').forEach(b => b.setAttribute('aria-pressed', b.dataset.h === ed.h));
    raiz.querySelector('.ctx').innerHTML = contexto();
  };
  const contexto = () => {
    const c = conteo(m), q = Object.keys(c).map(e => [e, c[e] - ed.E.atoms.filter(a => a.el === e).length]);
    if (ed.h === 'carga') {
      const a = ed.sel !== null && at(ed.sel);
      if (ed.auto) return `<p>Cargas calculadas por la aplicación.</p><button class="auto" data-a="auto">Ocultar</button>`;
      if (!a) return `<p>Toca un átomo y coloca su carga formal.</p>${ed.examen ? '' : '<button class="auto" data-a="auto">Calcular todas</button>'}`;
      return `<p><b>${a.el}</b>: valencia (${ELEM[a.el].v}) − no enlazantes − enlaces</p><div class="cf"><button data-a="menos" aria-label="Disminuir carga">−</button><output>${a.fc === null ? '?' : signo(a.fc)}</output><button data-a="mas" aria-label="Aumentar carga">+</button><button data-a="quita" aria-label="Quitar carga">×</button></div>`;
    }
    const f = q.filter(x => x[1] > 0);
    if (f.length) return f.map(([e, n]) => `<button class="el" data-e="${e}" aria-label="Agregar ${ELEM[e].n}, quedan ${n}">${e} <small>×${n}</small></button>`).join('') + '<button class="el todos" data-a="todos">Poner todos</button>';
    return `<p>${{ enlace: ed.sel !== null ? 'Ahora toca el otro átomo.' : 'Toca dos átomos para unirlos. Toca un enlace para hacerlo doble o triple.', par: 'Toca un átomo para agregarle un par no enlazante.', elec: 'Toca un átomo para agregarle un electrón desapareado (radicales).', mover: 'Arrastra los átomos para acomodarlos.', borrar: 'Toca un electrón, un enlace o un átomo para borrarlo.' }[ed.h]}</p>`;
  };
  ed.montar = el => {
    raiz = el;
    el.insertAdjacentHTML('beforeend', `<div class="tira"><p></p><button data-a="puntos" aria-label="Mostrar enlaces como puntos">${IC('<g fill="currentColor" stroke="none"><circle cx="13" cy="7" r="2.600"/><circle cx="13" cy="17" r="2.600"/></g><path d="M2 12h5M19 12h5"/>')}</button><button data-a="ordenar" aria-label="Ordenar dibujo">${IC('<path d="M13 12V4M13 12l-8 6M13 12l8 6"/><circle cx="13" cy="12" r="2.500" fill="currentColor"/>')}</button><button data-a="deshacer" aria-label="Deshacer">${IC('<path d="M8 5 3 10l5 5M3 10h12a6 6 0 0 1 0 11h-3"/>')}</button></div>
    <div class="lienzo"><svg viewBox="0 0 ${ANCHO} ${ALTO}" role="img"></svg><p class="vacio">Agrega los átomos con los botones de abajo.</p></div>
    <div class="ctx"></div><div class="her">${HERR.map(([k, n, i]) => `<button data-h="${k}">${i}${n}</button>`).join('')}</div>`);
    svg = el.querySelector('.lienzo svg');
    svg.addEventListener('pointerdown', e => { if (arr) return; e.preventDefault(); const [x, y] = punto(e), a = atomoEn(x, y, 36); try { svg.setPointerCapture(e.pointerId); } catch {} arr = { a, x, y, x0: x, y0: y, movio: false, pid: e.pointerId, previo: JSON.stringify([ed.E, ed.sig]) }; });
    svg.addEventListener('pointermove', e => {
      if (!arr || e.pointerId !== arr.pid) return; const [x, y] = punto(e);
      if (!arr.movio && Math.hypot(x - arr.x0, y - arr.y0) < 9) return;
      arr.movio = true; arr.x = x; arr.y = y;
      if (arr.a) { if (ed.h === 'enlace') arr.linea = true; else { arr.a.x = Math.max(26, Math.min(ANCHO - 26, x)); arr.a.y = Math.max(26, Math.min(ALTO - 26, y)); } ed.pintar(); }
    });
    const fin = e => {
      if (!arr || e.pointerId !== arr.pid) return; const r = arr; arr = null;
      if (e.type === 'pointerup') {
        if (!r.movio) toque(r.a, r.x0, r.y0);
        else if (r.linea) { const b = atomoEn(r.x, r.y, 36); if (b && b !== r.a) enlazar(r.a.id, b.id); ed.sel = null; }
        else if (r.a) ed.hist.push(r.previo);
      }
      ed.pintar();
    };
    svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin);
    el.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !el.contains(b)) return; const { a, h, e: x } = b.dataset;
      if (h) { ed.h = h; ed.sel = null; }
      else if (x) { guarda(); ed.agregar(x); }
      else if (a === 'todos') { guarda(); const c = conteo(m); for (const k of Object.keys(c)) for (let i = 0; i < c[k]; i++) ed.agregar(k); }
      else if (a === 'puntos') ed.puntos = !ed.puntos;
      else if (a === 'ordenar') { if (!ed.E.atoms.length || conexo(ed.E).size < ed.E.atoms.length) aviso('Primero une todos los átomos; después puedo ordenar el dibujo.'); else { const mk = ed.marcas; guarda(); ed.marcas = mk; ordenar(ed.E); } }
      else if (a === 'deshacer') { [ed.E, ed.sig] = JSON.parse(ed.hist.pop()); ed.sel = null; ed.marcas = new Map(); }
      else if (a === 'auto') { ed.auto = !ed.auto; ed.sel = null; }
      else if (a === 'mas' || a === 'menos') { const t = at(ed.sel); guarda(); t.fc = t.fc === null ? (a === 'mas' ? 1 : -1) : Math.max(-4, Math.min(4, t.fc + (a === 'mas' ? 1 : -1))); }
      else if (a === 'quita') { guarda(); at(ed.sel).fc = null; }
      else return;
      ed.pintar();
    });
    ed.pintar();
  };
  return ed;
}
