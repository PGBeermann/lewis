/* Lee una fórmula escrita con el teclado y deduce sus estructuras de Lewis (moléculas de cadena abierta).
   Criterios: total de electrones, octeto y excepciones, cargas formales mínimas y electronegatividad. */
Object.assign(ELEM, {
  Al:{n:'aluminio',v:3,g:13,en:1.61,z:13}, Ge:{n:'germanio',v:4,g:14,en:2.01,z:32}, As:{n:'arsénico',v:5,g:15,en:2.18,z:33},
  Se:{n:'selenio',v:6,g:16,en:2.55,z:34}, Kr:{n:'kriptón',v:8,g:18,en:3.00,z:36}
});
const METALES = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Mg', 'Ca', 'Sr', 'Ba'], MAX_AT = 12, MAX_PES = 7;
const HAL = ['F', 'Cl', 'Br', 'I'];

/* Texto → {f, q, tokens:[[el,n]...]} o {error} */
function leerFormula(txt) {
  let s = txt.trim().replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[−–⁻]/g, '-').replace(/⁺/g, '+').replace(/²/g, '^2').replace(/³/g, '^3').replace(/[•·.]/g, '');
  if (!s) return { error: 'Escribe una fórmula, por ejemplo CH3Cl.' };
  let q = 0, m;
  if ((m = s.match(/^(.*?)(?:\^\s*|\s+)(\d?)([+-])$/)) || (m = s.match(/^(.*[A-Za-z)]\d)(\d)([+-])$/)) || (m = s.match(/^(.*?)()([+-])$/))) { q = (+m[2] || 1) * (m[3] === '+' ? 1 : -1); s = m[1]; }
  s = s.replace(/[\s^\[\]]/g, '');
  if (s && s === s.toLowerCase()) s = s.replace(/cl|br|si|be|al|as|se|ge|xe|kr|[a-z]/g, e => e[0].toUpperCase() + e.slice(1));
  if (!s || /[^A-Za-z0-9()]/.test(s)) return { error: 'Usa solo símbolos de elementos, números, paréntesis y la carga al final. Por ejemplo: NO3- o SO4 2-.' };
  const pila = [[]]; let i = 0;
  while (i < s.length) {
    if (s[i] === '(') { pila.push([]); i++; continue; }
    const cierra = s[i] === ')', t = cierra ? ')' : (s.slice(i).match(/^[A-Z][a-z]?/) || [])[0];
    if (!t || (cierra && pila.length < 2)) return { error: `Revisa la escritura cerca de «${s.slice(i, i + 3)}». Cada símbolo empieza con mayúscula: Cl, no CL ni cl.` };
    i += t.length; const d = s.slice(i).match(/^\d+/), n = d ? +d[0] : 1; if (d) i += d[0].length;
    if (!n || n > 20) return { error: 'Revisa los subíndices de la fórmula.' };
    if (cierra) { const g = pila.pop(); for (let k = 0; k < n; k++) pila[pila.length - 1].push(...g); continue; }
    const junto = t[0] + (s[i] || '').toLowerCase(); if (!ELEM[t] || (t.length === 1 && /[A-Z]/.test(s[i] || '') && !ELEM[s[i]] && ELEM[junto])) { if (t.length === 1 && ELEM[junto]) return { error: `¿Quisiste escribir ${junto}? La segunda letra del símbolo va en minúscula.` }; }
    if (!ELEM[t]) return { error: METALES.includes(t) ? `${t} es un metal que forma compuestos iónicos: cede sus electrones en lugar de compartirlos. Escribe una molécula o un ion con enlaces covalentes.` : `«${t}» no está disponible. Puedes usar: ${Object.keys(ELEM).join(', ')}.` };
    pila[pila.length - 1].push([t, n]);
  }
  if (pila.length > 1) return { error: 'Falta cerrar un paréntesis.' };
  return { f: s, q, tokens: pila[0] };
}
const idPropia = (f, q) => 'u-' + f.replace(/[()]/g, '-') + (q ? (q > 0 ? '-p' : '-m') + Math.abs(q) : '');

/* Pista de las fórmulas semidesarrolladas (CH3CH2OH): cuántos H lleva cada átomo */
function pistaH(tokens) {
  const v = tokens.map(t => t[0]);
  if (new Set(v).size === v.length || (v[0] === 'H' && v[1] !== 'C')) return null;
  const r = []; let previo = v[0] === 'H' ? tokens[0][1] : 0;
  tokens.forEach(([e, n], i) => { if (e === 'H') return; const sig = tokens[i + 1]; if (n === 1) { const h = sig && sig[0] === 'H', x = tokens[i + (h ? 2 : 1)]; r.push({ k: e + ((h ? sig[1] : 0) + previo), hal: e === 'C' && x && HAL.includes(x[0]) ? x[1] : 0 }); } previo = 0; });
  return r.sort((a, b) => b.hal - a.hal);
}
function resolver(tokens, q) {
  const at = []; tokens.forEach(([e, n]) => { for (let i = 0; i < n; i++) at.push(e); });
  const P = at.filter(e => e !== 'H'), nH = at.length - P.length, n = P.length;
  if (at.length < 2) return { error: 'Escribe una fórmula con al menos dos átomos.' };
  if (at.length > MAX_AT || n > MAX_PES) return { error: `La fórmula es demasiado grande para la pantalla. El máximo es ${MAX_AT} átomos, con ${MAX_PES} distintos del hidrógeno.` };
  if (P.filter(e => e === 'C').length > 4) return { error: 'Se admiten hasta 4 carbonos: con más hay demasiados isómeros posibles.' };
  if ((n === 1 ? 0 : n > 3) && P.every(e => e === P[0]) && !nH && P[0] !== 'C') return { error: 'Esta molécula forma anillos o jaulas, y la aplicación trabaja solo con cadenas abiertas.' };
  if (!n) return at.length === 2 && q === 0 ? { at, sols: [{ e: ['0-1'], nb: [0, 0] }] } : { error: 'Con solo hidrógeno, la única molécula que se puede representar es H2.' };
  const T = at.reduce((t, e) => t + ELEM[e].v, 0) - q, per2 = P.map(e => ELEM[e].z < 11);
  const nadaMas = P.some(e => !HAL.includes(e) && e !== 'O');
  const tope = P.map((e, i) => e === 'F' ? 1 : HAL.includes(e) ? (P.every(x => x === 'O' || (HAL.includes(x) && ELEM[x].en >= ELEM[e].en)) ? 6 : 1) : e === 'O' ? 3 : per2[i] ? 4 : 6);
  // Esqueletos: todos los árboles de átomos pesados (secuencias de Prüfer) con cada reparto de H
  const esq = new Map(), pista = pistaH(tokens);
  const arbol = L => {
    const g = P.map((_, i) => 1 + L.filter(x => x === i).length); if (g.some((d, i) => d > tope[i])) return;
    const E = [], d = g.slice();
    for (const x of L) { const h = d.findIndex(k => k === 1); E.push([h, x]); d[h]--; d[x]--; }
    const u = d.map((k, i) => k === 1 ? i : -1).filter(i => i >= 0); E.push(u); reparto(E, g);
  };
  const reparto = (E, g) => { const h = Array(n).fill(0);
    const pon = (i, r) => { if (i === n - 1) { if (g[i] + r > tope[i]) return; h[i] = r; return guarda(E, g, h.slice()); } for (let k = 0; k <= Math.min(r, tope[i] - g[i]); k++) { h[i] = k; pon(i + 1, r - k); } }; pon(0, nH); };
  const guarda = (E, g, h) => {
    if (pista) { const t = P.map((e, i) => ({ k: e + h[i], hal: E.filter(p => p.includes(i) && HAL.includes(P[p[0] === i ? p[1] : p[0]])).length })); for (const p of pista) { const k = t.findIndex(x => x.k === p.k && x.hal >= p.hal); if (k < 0) return; t.splice(k, 1); } }
    const ad = P.map(() => []); E.forEach(([a, b]) => { ad[a].push(b); ad[b].push(a); });
    const cad = (a, p) => P[a] + h[a] + '(' + ad[a].filter(b => b !== p).map(b => cad(b, a)).sort().join(',') + ')';
    const k = P.map((_, i) => cad(i, -1)).sort()[0]; if (!esq.has(k)) esq.set(k, { E, h, ad, g });
  };
  if (n === 1) guarda([], [0], [nH]); else if (n === 2) arbol([]);
  else { const L = Array(n - 2).fill(0); for (;;) { arbol(L); let i = 0; while (i < L.length && ++L[i] === n) L[i++] = 0; if (i === L.length) break; } }
  if (n === 1 && nH > tope[0]) esq.clear();
  // Electrones y enlaces múltiples en cada esqueleto
  const C = []; let clave = 0;
  for (const { E, h, ad } of esq.values()) {
    clave++; const N = E.length + nH; if (T < 2 * N) continue;
    const mul = E.map(() => 1), eval1 = () => {
      const o = P.map((_, i) => h[i]); E.forEach(([a, b], k) => { o[a] += mul[k]; o[b] += mul[k]; });
      if (o.some((x, i) => per2[i] && x > 4)) return;
      const base = P.map((e, i) => e === 'Be' || ((e === 'B' || e === 'Al') && o[i] <= 3) ? 0 : Math.max(0, 8 - 2 * o[i]));
      const dif = T - 2 * nH - 2 * mul.reduce((t, x) => t + x, 0) - base.reduce((t, x) => t + x, 0);
      if (dif === 0) return anota(base, o, 0, -1);
      if (dif > 0) { P.forEach((e, i) => { if (!per2[i] && ad[i].length > 1) { const b = base.slice(); b[i] += dif; anota(b, o, 0, -1); } }); return; }
      if (dif >= -2) P.forEach((e, i) => { if (base[i] >= -dif && (dif === -1 || e === 'C' || e === 'Si' || e === 'Ge')) { const b = base.slice(); b[i] += dif; anota(b, o, dif === -2 ? 1 : 0, dif === -1 ? i : -1); } });
    };
    const anota = (nb, o, falta, rad) => {
      const cf = P.map((e, i) => ELEM[e].v - nb[i] - o[i]), suma = cf.reduce((t, x) => t + Math.abs(x), 0);
      const exp = P.reduce((t, e, i) => t + Math.max(0, nb[i] + 2 * o[i] - 8), 0);
      let c = suma * 10 + cf.reduce((t, x) => t + 5 * Math.max(0, Math.abs(x) - 1), 0) + exp * 40 + falta * 50 + cf.reduce((t, x, i) => t + 2 * x * ELEM[P[i]].en, 0);
      if (rad >= 0) c += 60 * (ELEM[P[rad]].en - 2);
      for (const [a, b] of E) { const p = [P[a], P[b]], hal = p.some(e => HAL.includes(e));
        if (p[0] === 'O' && p[1] === 'O') c += 45; else if (p.includes('O') && hal && nadaMas && ad[P[a] === 'O' ? a : b].length + h[P[a] === 'O' ? a : b] > 1) c += 30;
        if (cf[a] * cf[b] > 0) c += 15; }
      if (P.includes('O')) E.forEach(([a, b], k) => { if (P[a] === 'C' && P[b] === 'C' && mul[k] > 1) c += .3; });
      P.forEach((e, i) => { if (HAL.includes(e) && ad[i].length + h[i] > 1) c += 20; });
      const ini = n; let j = ini; const e = E.map(([a, b], k) => a + '-=#'[mul[k] - 1] + b); h.forEach((k, i) => { for (let x = 0; x < k; x++) e.push(i + '-' + j++); });
      C.push({ e, nb: [...nb, ...Array(nH).fill(0)], c, suma, exp, falta, clave });
    };
    const pon = k => { if (k === E.length) return eval1(); for (let x = 1; x <= 3; x++) { mul[k] = x; pon(k + 1); } mul[k] = 1; }; pon(0);
  }
  if (!C.length) return { error: 'No encontré una estructura de cadena abierta que cumpla las reglas de Lewis para esta fórmula. Revisa los subíndices y la carga.' };
  C.sort((a, b) => a.c - b.c); const B = C[0];
  let s = C.filter(x => x.suma === B.suma && x.exp === B.exp && x.falta === B.falta && (x.clave === B.clave ? true : x.c <= B.c + 1));
  const orden = [...at.filter(e => e !== 'H'), ...at.filter(e => e === 'H')], M0 = { at: orden };
  const alt = C.filter(x => x.clave === B.clave && x.falta === B.falta && x.suma < B.suma)[0];
  const unicas = [], dib = x => construir({ ...M0, sols: [x] });
  for (const x of alt ? [...s, alt] : s) { const d = dib(x); if (!unicas.some(u => iguales(u[1], d))) unicas.push([x, d]); if (unicas.length > 12) break; }
  return { at: orden, sols: unicas.map(u => u[0]), alt, isomeros: new Set(unicas.map(u => u[0].clave)).size };
}
/* Arma la ficha completa de una fórmula con sus explicaciones */
function crearMol(id, nivel, f, nombre, q, tokens) {
  const r = resolver(tokens, q); if (r.error) return r;
  const m = { id, nivel, f, nombre, q, at: r.at, gen: true, sols: r.sols.map(x => ({ e: x.e, nb: x.nb })) };
  const S = construir(m), A = S.atoms, gr = a => vecinos(S, a.id).length, T = valencia(m), notas = [];
  if (r.alt) { const u = m.sols[m.sols.length - 1]; u.nota = T % 2 ? 'Colocaste el electrón desapareado en otro átomo, con cargas formales menores. También es una forma aceptable.' : 'Usaste más enlaces múltiples y un octeto expandido, con cargas formales menores. También se acepta la forma que cumple el octeto.'; }
  const ex = [];
  for (const a of A) { const k = alrededor(S, a); if (a.el === 'H' || k === 8) continue;
    ex.push(k > 8 ? `El ${a.el} queda con ${k} electrones a su alrededor: es una excepción por octeto expandido, posible a partir del período 3.` : a.s ? `Tiene ${T} electrones, un número impar: el ${a.el} queda con ${k} electrones, uno de ellos desapareado.` : `El ${a.el} queda con ${k} electrones a su alrededor: es una excepción por octeto incompleto.`); }
  if (ex.length) m.ex = [...new Set(ex)].join(' ');
  if (A.some(c => { const t = vecinos(S, c.id).filter(v => gr(v) === 1 && v.el !== 'H'); return t.some(x => t.some(y => x.el === y.el && ordenes(S, x.id) !== ordenes(S, y.id))); })) notas.push(RES);
  if (r.alt && !(T % 2)) notas.push('Algunos textos dibujan más dobles enlaces, con octeto expandido y cargas formales menores. También se acepta.');
  if (r.isomeros > 1) notas.push('Esta fórmula tiene isómeros: hay más de una forma correcta de unir los átomos y la aplicación acepta las de cadena abierta.');
  if (notas.length) m.nota = notas.join(' ');
  const centros = A.filter(a => gr(a) > 1), c = centros[0], otros = c && centros.length === 1 ? vecinos(S, c.id).filter(v => v.el !== 'H') : [];
  if (centros.length > 1) {
    const g = a => { const h = vecinos(S, a.id).filter(v => v.el === 'H').length; return a.el + (h ? 'H' + (h > 1 ? `<sub>${h}</sub>` : '') : ''); };
    const pares = S.bonds.map(b => [A.find(a => a.id === b.a), A.find(a => a.id === b.b)]).filter(p => p.every(a => a.el !== 'H')).map(p => p.sort((a, b) => ELEM[a.el].en - ELEM[b.el].en).map(g).join('–'));
    const veces = pares.reduce((c, p) => (c[p] = (c[p] || 0) + 1, c), {}), texto = Object.keys(veces).map(p => veces[p] > 1 ? `${p} (${veces[p]} veces)` : p).join(', ');
    m.esq = `${r.isomeros > 1 ? 'Uno de los esqueletos posibles tiene estas uniones' : 'El esqueleto tiene estas uniones'}: ${texto}.${m.at.includes('H') ? ' El hidrógeno siempre va en un extremo.' : ''}`;
  } else if (otros.some(v => ELEM[v.el].en < ELEM[c.el].en)) m.esq = `El ${c.el} va en el centro porque puede formar más enlaces que los demás átomos.`;
  if (!nivel) m.nivel = q || m.ex || A.some(a => cargaF(S, a)) ? 3 : S.bonds.some(b => b.o > 1) || centros.length > 1 ? 2 : 1;
  return m;
}
