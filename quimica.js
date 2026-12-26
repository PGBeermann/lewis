/* Lógica química: cuentas, comparación de estructuras, diagnóstico de errores y solución paso a paso.
   Estructura: {atoms:[{id,el,x,y,p,s,fc}], bonds:[{a,b,o}]}  p = pares no enlazantes, s = electrones desapareados */
const signo = n => n === 0 ? '0' : (n > 0 ? '+' : '−') + Math.abs(n);
const cargaIon = q => !q ? '' : (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '−');
const formulaHTML = m => m.f.replace(/\d+/g, '<sub>$&</sub>') + (m.q ? `<sup>${cargaIon(m.q)}</sup>` : /radical (met|hid)/.test(m.nombre) ? '<sup>•</sup>' : '');
const formulaTxt = m => m.f + (m.q ? ' ' + cargaIon(m.q) : '');
const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const enlaceTxt = o => ['', 'enlace sencillo', 'doble enlace', 'triple enlace'][o];
const LIN = ['', '–', '=', '≡'];

const conteo = m => m.at.reduce((c, e) => (c[e] = (c[e] || 0) + 1, c), {});
const valencia = m => m.at.reduce((t, e) => t + ELEM[e].v, 0) - m.q;
const ordenes = (E, id) => E.bonds.reduce((t, b) => t + (b.a === id || b.b === id ? b.o : 0), 0);
const vecinos = (E, id) => E.bonds.filter(b => b.a === id || b.b === id).map(b => E.atoms.find(a => a.id === (b.a === id ? b.b : b.a)));
const nbE = a => 2 * a.p + a.s;
const alrededor = (E, a) => nbE(a) + 2 * ordenes(E, a.id);
const cargaF = (E, a) => ELEM[a.el].v - nbE(a) - ordenes(E, a.id);
const usados = E => E.atoms.reduce((t, a) => t + nbE(a), 0) + 2 * E.bonds.reduce((t, b) => t + b.o, 0);

function cuentaTxt(m) {
  const c = conteo(m), p = Object.keys(c).map(e => `${c[e]} ${e} × ${ELEM[e].v}`);
  if (m.q) p.push(`${Math.abs(m.q)} por la carga ${cargaIon(m.q)}`);
  let t = p[0];
  for (let i = 1; i < p.length; i++) t += (m.q > 0 && i === p.length - 1 ? ' − ' : ' + ') + p[i];
  return `${t} = ${valencia(m)}`;
}
/* Paso 1: explica por qué el conteo del estudiante no coincide */
function diagnosticoValencia(m, n) {
  const T = valencia(m), c = conteo(m), suma = T + m.q, els = Object.keys(c);
  if (n === T) return null;
  if (m.q && n === suma) return `Olvidaste la carga del ion. ${m.q > 0 ? `Una carga ${cargaIon(m.q)} significa que se perdió ${pl(m.q, 'electrón', 'electrones')}: hay que restar.` : `Una carga ${cargaIon(m.q)} significa que se ganó ${pl(-m.q, 'electrón', 'electrones')}: hay que sumar.`}`;
  if (m.q && n === suma + m.q) return `Aplicaste la carga al revés. En un ${m.q > 0 ? 'catión (+) se restan' : 'anión (−) se suman'} electrones.`;
  if (n === m.at.reduce((t, e) => t + ELEM[e].z, 0) - m.q) return 'Sumaste todos los electrones de los átomos. Para Lewis solo cuentan los de valencia, es decir, los de la última capa.';
  if (n === els.reduce((t, e) => t + ELEM[e].v, 0) - m.q) return 'Contaste cada elemento una sola vez. Multiplica por el subíndice, que indica cuántos átomos hay de cada uno.';
  for (const e of els) if (n === T - c[e] * ELEM[e].v) return `Te faltó sumar ${c[e] > 1 ? `los ${c[e]} átomos` : 'el átomo'} de ${ELEM[e].n}.`;
  return `Tu número es ${n < T ? 'menor' : 'mayor'} que el correcto. Revisa el grupo de cada elemento: los electrones de valencia son la última cifra del número de grupo.`;
}

/* Convierte una solución de datos.js en estructura con coordenadas */
const memo = new WeakMap();
function construir(m, k = 0) {
  const s = m.sols[k]; if (memo.has(s)) return copia(memo.get(s));
  const E = {
    atoms: m.at.map((el, i) => ({ id: i, el, x: 0, y: 0, p: s.nb[i] >> 1, s: s.nb[i] & 1, fc: null })),
    bonds: s.e.map(t => { const r = t.match(/(\d+)([-=#])(\d+)/); return { a: +r[1], b: +r[3], o: { '-': 1, '=': 2, '#': 3 }[r[2]] }; })
  };
  memo.set(s, ordenar(E));
  return copia(E);
}
const copia = E => JSON.parse(JSON.stringify(E));

function conexo(E) {
  if (!E.atoms.length) return new Set();
  const v = new Set([E.atoms[0].id]), cola = [E.atoms[0].id];
  while (cola.length) for (const n of vecinos(E, cola.pop())) if (!v.has(n.id)) { v.add(n.id); cola.push(n.id); }
  return v;
}
/* Dibujo ordenado: coloca los átomos desde el centro hacia fuera */
const ANCHO = 360, ALTO = 330, LARGO = 80;
function trazar(E) {
  const gr = a => vecinos(E, a.id).length;
  const raiz = E.atoms.reduce((m, a) => gr(a) > gr(m) ? a : m), listo = new Set([raiz.id]);
  raiz.x = raiz.y = 0;
  const abre = (a, ang, cuenta) => {
    const vs = vecinos(E, a.id), d = vs.length, giro = d === 2 && nbE(a) ? 120 : 360 / d;
    let k = ang === null ? 0 : 1;
    const ini = ang === null ? (d === 1 || (d === 2 && giro === 180) ? 0 : d === 2 ? 30 : -90) : ang;
    const cola = [];
    for (const v of vs) if (!listo.has(v.id)) {
      const g = ini + (cuenta % 2 ? -1 : 1) * giro * k++, r = g * Math.PI / 180;
      v.x = a.x + LARGO * Math.cos(r); v.y = a.y + LARGO * Math.sin(r);
      listo.add(v.id); cola.push([v, g + 180]);
    }
    cola.forEach(([v, g]) => abre(v, g, cuenta + 1));
  };
  // con dos centros, la molécula se dibuja acostada
  const par = vecinos(E, raiz.id).find(v => gr(v) > 1);
  if (par) { E.bonds.sort((x, y) => ([y.a, y.b].includes(par.id) && [y.a, y.b].includes(raiz.id)) - ([x.a, x.b].includes(par.id) && [x.a, x.b].includes(raiz.id)));
    par.x = LARGO; par.y = 0; listo.add(par.id); abre(raiz, 0, 0); abre(par, 180, 0);
  } else abre(raiz, null, 0);
}
const cerca = E => { let d = 999; E.atoms.forEach((a, i) => E.atoms.forEach((b, j) => { if (i < j) d = Math.min(d, Math.hypot(a.x - b.x, a.y - b.y)); })); return d; };
/* Traza la molécula; si dos átomos chocan, prueba otras distribuciones. Después la centra y la ajusta al lienzo */
function ordenar(E) {
  if (!E.atoms.length || conexo(E).size < E.atoms.length) return E;
  trazar(E); let mejor = E.atoms.map(a => [a.x, a.y]), d = cerca(E), sem = 7;
  const caja = p => { const x = p.map(c => c[0]), y = p.map(c => c[1]); return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)]; };
  const escala = p => { const [a, b, c, e] = caja(p); return Math.min(1, (ANCHO - 76) / (b - a || 1), (ALTO - 76) / (e - c || 1)); };
  const nota = (d, p) => Math.min(d, 70) * escala(p); let n = nota(d, mejor);
  if (d < 60 || escala(mejor) < .8) { const orig = E.bonds.slice();
    for (let t = 0; t < 250 && n < 69; t++) {
      for (let i = E.bonds.length - 1; i > 0; i--) { sem = (sem * 16807) % 2147483647; const j = sem % (i + 1); [E.bonds[i], E.bonds[j]] = [E.bonds[j], E.bonds[i]]; }
      trazar(E); const p = E.atoms.map(a => [a.x, a.y]), k = nota(cerca(E), p); if (k > n + .01) { n = k; mejor = p; }
    }
    E.bonds = orig; }
  const [x1, x2, y1, y2] = caja(mejor), s = escala(mejor);
  E.atoms.forEach((a, i) => { a.x = ANCHO / 2 + (mejor[i][0] - (x1 + x2) / 2) * s; a.y = ALTO / 2 + (mejor[i][1] - (y1 + y2) / 2) * s; });
  return E;
}

/* ¿Son la misma estructura, sin importar el orden de los átomos? nivel 'esq' compara solo quién está unido con quién */
function iguales(A, B, nivel) {
  if (A.atoms.length !== B.atoms.length || A.bonds.length !== B.bonds.length) return false;
  const ord = (E, x, y) => { const b = E.bonds.find(b => (b.a === x && b.b === y) || (b.a === y && b.b === x)); return b ? (nivel === 'esq' ? 1 : b.o) : 0; };
  const mapa = [], usado = new Set();
  const prueba = i => {
    if (i === A.atoms.length) return true;
    const a = A.atoms[i];
    for (const b of B.atoms) {
      if (usado.has(b.id) || a.el !== b.el || (nivel !== 'esq' && (a.p !== b.p || a.s !== b.s))) continue;
      if (mapa.some((bj, j) => ord(A, a.id, A.atoms[j].id) !== ord(B, b.id, bj))) continue;
      mapa.push(b.id); usado.add(b.id);
      if (prueba(i + 1)) return true;
      mapa.pop(); usado.delete(b.id);
    }
    return false;
  };
  return prueba(0);
}

function razonEsqueleto(m) {
  if (m.esq) return m.esq;
  if (m.at.length === 2) return 'Solo hay dos átomos, así que se unen entre sí.';
  const S = construir(m), c = S.atoms.reduce((x, a) => vecinos(S, a.id).length > vecinos(S, x.id).length ? a : x);
  const otros = [...new Set(S.atoms.filter(a => a.id !== c.id).map(a => a.el))], pesados = otros.filter(e => e !== 'H');
  const quien = `El ${c.el} va en el centro, unido a ${m.at.length - 1 === 2 ? 'los otros dos átomos' : `los otros ${m.at.length - 1} átomos`}.`;
  if (!pesados.length) return `${quien} El hidrógeno solo forma un enlace, por eso nunca es el átomo central.`;
  if (pesados.every(e => e === c.el)) return `${quien} Los tres átomos son iguales: uno queda en el centro y los otros dos en los extremos.`;
  return `${quien} Es el menos electronegativo${otros.includes('H') ? ' (sin contar el H, que nunca es central)' : ''}.`;
}
const cuentaCF = (E, a) => `${ELEM[a.el].v} − ${nbE(a)} − ${ordenes(E, a.id)} = ${signo(cargaF(E, a))}`;

/* Diagnóstico completo. Devuelve {ok, fase, fallos:[{t,x,ids}], nota, k}. fase: 'esq' | 'elec' | 'carga' | 'ok' */
function revisar(E, m, { exigirCargas = false } = {}) {
  const f = [], add = (t, x, ids = []) => f.push({ t, x, ids }), T = valencia(m);
  const nom = a => `${a.el}`;
  // Paso 2: átomos y esqueleto
  const c = conteo(m), falta = Object.keys(c).map(e => [e, c[e] - E.atoms.filter(a => a.el === e).length]).filter(x => x[1] > 0);
  if (falta.length) {
    add('Faltan átomos', `La fórmula ${formulaTxt(m)} necesita además ${falta.map(([e, n]) => `${n} ${e}`).join(' y ')}. Agrégalos desde los botones de elementos.`);
    return { ok: false, fase: 'esq', fallos: f };
  }
  const sueltos = E.atoms.filter(a => !vecinos(E, a.id).length);
  if (sueltos.length) add('Hay átomos sin enlazar', `${sueltos.length > 1 ? 'Los átomos marcados no están unidos' : `El ${nom(sueltos[0])} marcado no está unido`} a la molécula. Cada átomo necesita al menos un enlace.`, sueltos.map(a => a.id));
  const hMal = E.atoms.filter(a => a.el === 'H' && ordenes(E, a.id) > 1);
  if (hMal.length) add('Hidrógeno con más de un enlace', 'El H completa su capa con solo 2 electrones, es decir, con un único enlace sencillo. No puede quedar en medio de dos átomos ni tener enlaces múltiples.', hMal.map(a => a.id));
  const sols = m.sols.map((_, k) => construir(m, k));
  if (!f.length && conexo(E).size < E.atoms.length) { const v = conexo(E); add('La molécula está partida', 'Dibujaste grupos separados. Todos los átomos deben quedar conectados en una sola estructura.', E.atoms.filter(a => !v.has(a.id)).map(a => a.id)); }
  if (!f.length && !sols.some(s => iguales(E, s, 'esq'))) {
    const firma = (X, a) => a.el + ':' + vecinos(X, a.id).map(v => v.el).sort().join('');
    const bien = sols[0].atoms.map(a => firma(sols[0], a)), mal = E.atoms.filter(a => { const i = bien.indexOf(firma(E, a)); if (i < 0) return true; bien.splice(i, 1); return false; });
    const ciclo = E.bonds.length >= E.atoms.length;
    add('Los átomos no están unidos en el orden correcto', `${ciclo ? (m.gen ? 'Cerraste un anillo y la aplicación trabaja solo con cadenas abiertas. ' : 'Cerraste un anillo que esta molécula no tiene. ') : ''}${razonEsqueleto(m)}`, mal.map(a => a.id));
  }
  if (f.length) return { ok: false, fase: 'esq', fallos: f };

  // Pasos 3 y 4: electrones, octeto y enlaces múltiples
  const k = sols.findIndex(s => iguales(E, s));
  if (k < 0) {
    const af = sols.filter(s => iguales(E, s, 'esq'));
    const U = usados(E), gr = a => vecinos(E, a.id).length;
    const perm = a => af.flatMap(s => s.atoms.filter(b => b.el === a.el && vecinos(s, b.id).length === gr(a)).map(b => alrededor(s, b)));
    const desc = a => { const o = ordenes(E, a.id), p = [];
      if (a.p) p.push(pl(a.p, 'par no enlazante', 'pares no enlazantes')); if (a.s) p.push(pl(a.s, 'electrón desapareado', 'electrones desapareados'));
      p.push(`${pl(o, 'enlace', 'enlaces')} (${2 * o} e⁻)`); return p.join(' + '); };
    const mal = E.atoms.filter(a => !perm(a).includes(alrededor(E, a)));
    const hp = E.atoms.filter(a => a.el === 'H' && nbE(a));
    if (hp.length) add('Hidrógeno con electrones de más', 'El H ya completó sus 2 electrones con el enlace. No lleva pares ni electrones no enlazantes: bórralos.', hp.map(a => a.id));
    const dos = E.atoms.filter(a => a.s > 1);
    if (dos.length) add('Electrones sin aparear en un mismo átomo', `El ${nom(dos[0])} marcado tiene ${dos[0].s} electrones sueltos. Dos electrones del mismo átomo se dibujan juntos, como un par.`, dos.map(a => a.id));
    if (U > T) {
      const octetos = !mal.length;
      const cand = E.bonds.map(b => [b, af[0].bonds]).filter(([b]) => b.o < 3 && [b.a, b.b].every(i => E.atoms.find(a => a.id === i).p > 0)).map(([b]) => b)[0];
      const multiple = af[0].bonds.some(b => b.o > 1) && cand;
      add(`Usaste ${pl(U - T, 'electrón', 'electrones')} de más`, `Dibujaste ${U} electrones y solo hay ${T} disponibles.` + (multiple ? ` ${octetos ? 'Todos tienen su octeto, pero inventaste electrones. ' : ''}La salida es compartir: quita un par no enlazante a cada uno de los dos átomos marcados y pon un enlace más entre ellos.` : ' Borra los que sobran.'), multiple ? [cand.a, cand.b] : mal.map(a => a.id));
    } else if (U < T) add(`${T - U === 1 ? 'Falta 1 electrón' : `Faltan ${T - U} electrones`}`, `Dibujaste ${U} de los ${T} electrones de valencia. ${T - U === 1 ? 'Coloca el que falta' : 'Colócalos como pares no enlazantes, primero en los átomos de los extremos y después en el centro'}${T % 2 ? '. Como el total es impar, uno quedará desapareado' : ''}.`, mal.filter(a => alrededor(E, a) < perm(a)[0]).map(a => a.id));
    for (const a of mal) {
      if (a.el === 'H' || a.s > 1) continue;
      const n = alrededor(E, a), meta = perm(a)[0] ?? 8;
      if (n < meta) {
        const vs = vecinos(E, a.id), vS = a.s && vs.find(v => v.s), vP = vs.find(v => v.p && v.el !== 'H' && ordenes(E, v.id) < 4);
        const rem = vS ? ` El ${vS.el} vecino también tiene un electrón suelto: borra ambos y pon un enlace más entre los dos.`
          : U >= T && vP ? ` Ya no quedan electrones por agregar: borra un par no enlazante del ${vP.el} vecino y conviértelo en otro enlace entre ambos.` : '';
        add(`Al ${a.el} le ${meta - n === 1 ? 'falta 1 electrón' : `faltan ${meta - n} electrones`}`, `Tiene ${n} a su alrededor: ${desc(a)}. Necesita ${meta}.${rem}${meta !== 8 && m.ex ? ' ' + m.ex : ''}`, [a.id]);
      } else add(`El ${a.el} tiene electrones de más`, `Tiene ${n} a su alrededor: ${desc(a)}. ${meta === 8 ? `El octeto permite 8${n > 8 && ELEM[a.el].z < 11 ? ', y los elementos del período 2 nunca lo superan' : ''}. Quita ${n - 8 > 1 && U <= T ? 'pares o reduce un enlace múltiple' : 'los que sobran'}.` : `Aquí le corresponden ${meta}.${m.ex ? ' ' + m.ex : ''}`}`, [a.id]);
    }
    if (!f.length) {
      const S = af[0], tot = X => X.atoms.reduce((t, a) => t + Math.abs(cargaF(X, a)), 0), con = E.atoms.filter(a => cargaF(E, a));
      const lista = con.map(a => `${a.el} ${signo(cargaF(E, a))}`).join(', ');
      if (tot(E) > tot(S)) add('Cumple el octeto, pero hay una estructura mejor', `Las cargas formales de la tuya son ${lista}. Se prefiere la estructura con cargas formales más cercanas a cero: redistribuye los enlaces múltiples.`, con.map(a => a.id));
      else add('Cumple el octeto, pero hay una estructura mejor', `Las cargas formales de la tuya son ${lista || 'todas 0'}. La carga negativa debe quedar en el átomo más electronegativo.${m.ex ? ' ' + m.ex : ''}`, con.map(a => a.id));
    }
    return { ok: false, fase: 'elec', fallos: f };
  }
  // Paso 5: cargas formales colocadas por el estudiante
  for (const a of E.atoms) if (a.fc !== null && a.fc !== cargaF(E, a)) {
    const cf = cargaF(E, a), full = ELEM[a.el].v - nbE(a) - 2 * ordenes(E, a.id);
    add(`La carga formal del ${a.el} no es ${signo(a.fc)}`, (a.fc === -cf ? 'El valor es correcto, pero el signo está al revés. ' : a.fc === full ? 'Restaste todos los electrones de enlace; solo se resta la mitad, que equivale al número de enlaces. ' : '') +
      `${ELEM[a.el].v} de valencia − ${nbE(a)} no enlazantes − ${pl(ordenes(E, a.id), 'enlace', 'enlaces')} = ${signo(cf)}.`, [a.id]);
  }
  if (exigirCargas) {
    const sin = E.atoms.filter(a => a.fc === null && cargaF(E, a));
    if (sin.length) add('Falta indicar cargas formales', `La estructura es correcta. ${sin.length === 1 ? 'Hay un átomo' : `Hay ${sin.length} átomos`} con carga formal distinta de cero sin señalar. Usa la herramienta Carga y calcula: valencia − no enlazantes − enlaces.`, sin.map(a => a.id));
  }
  return f.length ? { ok: false, fase: 'carga', fallos: f, k } : { ok: true, fase: 'ok', fallos: [], k, nota: m.sols[k].nota || m.nota || '' };
}
const tieneCargas = m => { const S = construir(m); return S.atoms.some(a => cargaF(S, a)); };

/* Solución explicada: cinco pasos con la estructura en cada uno */
function pasos(m) {
  const F = construir(m), T = valencia(m), P = [], N = F.bonds.length;
  P.push({ t: 'Cuenta los electrones de valencia', x: `${cuentaTxt(m)} electrones.${T % 2 ? ' El total es impar: habrá un electrón desapareado, es decir, un radical.' : ` Son ${T / 2} ${T / 2 === 1 ? 'par' : 'pares'}.`}`, E: null });
  const E = copia(F); E.atoms.forEach(a => { a.p = a.s = 0; }); E.bonds.forEach(b => b.o = 1);
  P.push({ t: 'Arma el esqueleto', x: `${razonEsqueleto(m)} Une los átomos con enlaces sencillos: ${pl(N, 'enlace usa', 'enlaces usan')} ${2 * N} electrones y ${T - 2 * N === 1 ? 'queda 1' : `quedan ${T - 2 * N}`}.`, E: copia(E) });
  let R = T - 2 * N; const gr = a => vecinos(E, a.id).length;
  const orden = E.atoms.filter(a => a.el !== 'H').sort((a, b) => (gr(a) > 1) - (gr(b) > 1) || ELEM[b.el].en - ELEM[a.el].en);
  const hechos = [];
  for (const a of orden) { const n = Math.min(R, 8 - 2 * gr(a)); if (n > 0) { a.p = n >> 1; a.s = n & 1; R -= n; hechos.push(a); } }
  if (R > 0) { const c = orden[orden.length - 1]; const n = nbE(c) + R; c.p = n >> 1; c.s = n & 1; R = 0; }
  P.push({ t: 'Reparte los electrones que quedan', x: T === 2 * N ? 'No queda ninguno: todos están en los enlaces.' : `${m.at.length === 2 ? (new Set(m.at).size === 1 ? 'Completa un átomo y después el otro.' : `Completa primero el ${orden[0].el}${orden.length > 1 ? ', que es más electronegativo' : ''}.`) : 'Completa primero los átomos de los extremos y después el centro.'} ${T % 2 ? 'El último electrón queda solo: es el desapareado.' : 'Dibújalos por pares.'}`, E: copia(E) });
  const mult = F.bonds.filter(b => b.o > 1), el = i => F.atoms.find(a => a.id === i).el;
  if (mult.length) {
    const cortos = E.atoms.filter(a => a.el !== 'H' && alrededor(E, a) < 8);
    P.push({ t: 'Completa octetos con enlaces múltiples', x: `${cortos.length ? `${[...new Set(cortos.map(a => `El ${a.el} tiene solo ${alrededor(E, a)} electrones`))].join('. ')}. ` : ''}Los pares no enlazantes de un átomo vecino pasan a ser enlaces: ${mult.map(b => `${el(b.a)}${LIN[b.o]}${el(b.b)}`).join(' y ')}.${m.ex ? ' ' + m.ex : ''}`, E: copia(F) });
  } else P.push({ t: 'Revisa el octeto', x: m.ex || `${m.at.includes('H') ? 'Cada H tiene 2 electrones' : 'Cada átomo tiene 8 electrones'}${m.at.includes('H') && m.at.some(e => e !== 'H') ? ' y los demás átomos tienen 8' : ''}. No hacen falta enlaces múltiples.`, E: copia(F) });
  const C = copia(F); C.atoms.forEach(a => a.fc = cargaF(C, a));
  const vistos = [...new Set(C.atoms.map(a => `${a.el}: ${cuentaCF(C, a)}`))];
  P.push({ t: 'Calcula la carga formal', x: `Valencia − no enlazantes − enlaces:<br>${vistos.join('<br>')}<br>La suma es ${signo(m.q)}, igual a la carga ${m.q ? 'del ion' : 'de la molécula'}.${m.nota ? ' ' + m.nota : ''}`, E: C });
  return P;
}
