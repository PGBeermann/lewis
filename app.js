/* Pantallas y navegación */
const $app = document.getElementById('app'), $av = document.getElementById('aviso');
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('lewis.' + k)) ?? d; } catch { return d; } };
const poner = (k, v) => { try { localStorage.setItem('lewis.' + k, JSON.stringify(v)); } catch {} };
let tAv; const aviso = t => { $av.textContent = t; $av.classList.add('ve'); clearTimeout(tAv); tAv = setTimeout(() => $av.classList.remove('ve'), 2800); };
let hechas = leer('resueltas', []), notas = leer('notas', {}), nivel = leer('nivel', 1), instalar = null, prueba = null;
const editores = {};
/* El navegador solo deja que la aplicación se cierre sola si no acumuló historial. Por eso, instalada o en el teléfono,
   se navega sin agregar entradas, y el botón Atrás de Android se atiende con CloseWatcher. */
const SIN_HIST = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || ('CloseWatcher' in window && matchMedia('(pointer: coarse)').matches);
let pila = [], vigia = null;
const aqui = () => decodeURIComponent(location.hash.slice(1)) || 'inicio';
const ir = h => {
  if (!SIN_HIST) { location.hash = h; return; }
  const a = aqui(); if (a === h) return;
  if (h === 'inicio') pila = []; else pila.push(a);
  history.replaceState(null, '', '#' + h); mostrar(); vigilar();
};
const vigilar = () => {
  if (!SIN_HIST || !('CloseWatcher' in window)) return;
  if (aqui() === 'inicio') { if (vigia) { vigia.onclose = null; vigia.destroy(); vigia = null; } return; }
  if (!vigia) { vigia = new CloseWatcher(); vigia.onclose = () => { vigia = null; history.replaceState(null, '', '#' + (pila.pop() || 'inicio')); mostrar(); vigilar(); }; }
};
const azar = a => a[Math.floor(Math.random() * a.length)];
const deNivel = n => MOLS.filter(m => m.nivel === n);
/* Fórmulas escritas por el estudiante */
let propias = leer('propias', []); const fichas = {};
const propia = id => { if (!fichas[id]) { const p = propias.find(x => x.id === id), r = p && leerFormula(p.t); if (!r || r.error) return; const m = crearMol(id, 0, r.f, 'fórmula escrita por ti', r.q, r.tokens); if (m.error) return; fichas[id] = m; } return fichas[id]; };
const molDe = id => MOLS.find(m => m.id === id) || propia(id);
/* Conjuntos: 0 = inicial, 1 y 2 = banco.js, 3 en adelante = repasos al azar con progreso propio */
let conj = leer('conjuntos', {}); for (const n of [1, 2, 3]) conj[n] = { i: 0, max: 0, rep: [], ...conj[n] };
const conjunto = n => { const c = conj[n], r = c.rep[c.i - 3]; return r ? r.ids.map(molDe).filter(Boolean) : deNivel(n).filter(m => (m.c || 0) === c.i); };
const resuelta = (n, m) => { const c = conj[n], r = c.rep[c.i - 3]; return (r ? r.res : hechas).includes(m.id); };
const pendientes = n => conjunto(n).filter(m => !resuelta(n, m));
function anotar(m) {
  if (!hechas.includes(m.id)) { hechas.push(m.id); poner('resueltas', hechas); }
  const c = conj[m.nivel], r = c.rep[c.i - 3]; if (r && r.ids.includes(m.id) && !r.res.includes(m.id)) { r.res.push(m.id); poner('conjuntos', conj); }
}
function otroConjunto(n) {
  const c = conj[n];
  if (c.i === c.max) { c.max++; if (c.max > 2) { const t = deNivel(n).map(m => [Math.random(), m.id]).sort((a, b) => a[0] - b[0]).slice(0, 15).map(x => x[1]); c.rep.push({ ids: t, res: [] }); t.forEach(id => delete editores[id]); } }
  c.i++; nivel = n; poner('nivel', n); poner('conjuntos', conj);
}
const S = (id, op) => figura(construir(molDe(id)), op);
const Q = s => $app.querySelector(s);

const NAV = [['inicio', 'Inicio', '<path d="M4 11 13 4l9 7v9H4z"/>'], ['aprender', 'Aprender', '<path d="M13 6C10 4 6 4 3 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1zM13 6v14"/>'], ['practicar', 'Practicar', '<path d="M4 20l1-5L17 3l4 4L9 19z"/>'], ['evaluar', 'Evaluar', '<path d="M5 3h16v18H5zM9 12l3 3 5-6"/>']];
const nav = act => `<nav aria-label="Secciones">${NAV.map(([h, t, d]) => `<a href="#${h}" ${h === act ? 'aria-current="page"' : ''}>${IC(d)}${t}</a>`).join('')}</nav>`;
const cab = (t, sub, atras) => `<header>${atras ? `<button data-ir="${atras}" aria-label="Volver">${IC('<path d="M15 5l-7 7 7 7"/>')}</button>` : ''}<div class="t">${t}${sub ? `<small>${sub}</small>` : ''}</div></header>`;
const segNivel = () => `<div class="seg" role="group" aria-label="Nivel">${[1, 2, 3].map(n => `<button data-nivel="${n}" aria-pressed="${n === nivel}">${NIVELES[n].n}</button>`).join('')}</div><p class="nota">${NIVELES[nivel].d}.</p>`;
const tablaV = () => `<div class="tabla">${['1', '2', '13', '14', '15', '16', '17', '18'].map(g => `<div class="g">${g}</div>`).join('')}${['H', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Li', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Xe'].map(e => `<div>${e}</div>`).join('')}${[1, 2, 3, 4, 5, 6, 7, 8].map(v => `<div class="v">${v}</div>`).join('')}</div><p class="nota">Arriba, el grupo; abajo, los electrones de valencia. El helio (grupo 18) es la excepción: tiene 2.</p>`;

const P = {};
P.inicio = () => {
  $app.innerHTML = `<main><section class="hero"><div class="arriba"><button data-a="salir">${IC('<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9.5"/>')}Salir</button></div>${figura(construir(molDe('no3-')), { q: -1, min: 260, cargas: 'auto' })}<h1>Lewis paso a paso</h1><p>Construye moléculas electrón por electrón y descubre en qué te equivocas.</p><div class="fila"><button class="b" data-a="proponer">Proponme una fórmula</button><button class="b claro" data-ir="escribir">Escribir la mía</button></div></section>
  <div class="pad"><h2>Elige tu nivel</h2><ul class="niv">${[1, 2, 3].map(n => { const t = conjunto(n); return `<li><button data-a="nivel" data-n="${n}"><i>${'•'.repeat(n)}</i><div><b>${NIVELES[n].n}</b><span>${NIVELES[n].d}</span></div><em>${t.filter(m => resuelta(n, m)).length}/${t.length}</em></button></li>`; }).join('')}</ul>
  ${enApp() || window.VISTA_PREVIA ? '' : `<button class="b2" data-a="instalar">Instalar en el teléfono</button>`}
  <details><summary>Referencias</summary><ul class="nota" style="padding-left:18px;display:grid;gap:8px">
  <li>Lewis, G. N. (1916). The Atom and the Molecule. <i>Journal of the American Chemical Society</i>, 38(4), 762–785. <a href="https://doi.org/10.1021/ja02261a002">doi.org/10.1021/ja02261a002</a></li>
  <li>IUPAC. Lewis formula. <i>Compendium of Chemical Terminology</i> (Gold Book). <a href="https://doi.org/10.1351/goldbook.L03513">doi.org/10.1351/goldbook.L03513</a></li>
  <li>OpenStax. <i>Chemistry 2e</i>, sección 7.4: Formal Charges and Resonance. <a href="https://openstax.org/books/chemistry-2e/pages/7-4-formal-charges-and-resonance">openstax.org</a></li></ul></details></div></main><p class="autor">Dr. Pedro González Beermann-Unachi</p>${nav('inicio')}`;
};
P.aprender = () => {
  const fig = (id, pie, op) => `<div class="fig">${S(id, op)}<p>${pie}</p></div>`;
  const L = (n, t, c) => `<section class="lec"><h2>${n ? `<b>${n}</b>` : ''}${t}</h2>${c}</section>`;
  const co = pasos(molDe('co2'));
  $app.innerHTML = `${cab('Aprender', 'Cinco pasos para cualquier estructura')}<main><div class="pad">
  ${L('', 'Qué muestra una estructura de Lewis', `<p>Representa los electrones de valencia, los de la última capa. Cada línea es un par de electrones compartido. Los puntos azules son pares no enlazantes y el punto magenta es un electrón desapareado.</p><div class="dos">${fig('h2o', 'Con líneas')}${fig('h2o', 'Con puntos', { puntos: 1 })}</div>`)}
  ${L(1, 'Cuenta los electrones', `<p>Suma los electrones de valencia de todos los átomos. En un anión suma los electrones ganados; en un catión resta los perdidos.</p>${tablaV()}<p class="formula">CO<sub>2</sub>: 4 + 2 × 6 = 16</p>`)}
  ${L(2, 'Arma el esqueleto', `<p>Une los átomos con enlaces sencillos. En el centro suele ir el átomo menos electronegativo. El hidrógeno siempre va en un extremo.</p><div class="fig">${figura(co[1].E)}<p>CO<sub>2</sub>: 2 enlaces, quedan 12 electrones</p></div>`)}
  ${L(3, 'Reparte los que quedan', `<p>Colócalos por pares: primero en los extremos hasta completar 8 y después en el centro. El H se completa con 2.</p><div class="fig">${figura(co[2].E)}<p>Los 16 están colocados, pero el C solo tiene 4</p></div>`)}
  ${L(4, 'Completa octetos con enlaces múltiples', `<p>Si al átomo central le faltan electrones, no agregues nuevos: convierte pares no enlazantes de los vecinos en enlaces.</p><div class="fig">${figura(co[3].E)}<p>Dos dobles enlaces y todos con octeto</p></div>`)}
  ${L(5, 'Calcula la carga formal', `<p class="formula">Carga formal = valencia − no enlazantes − enlaces</p><p>Cada enlace cuenta 1, porque es la mitad de sus 2 electrones. La suma de las cargas formales es igual a la carga de la especie. Se prefiere la estructura con cargas más cercanas a cero y con la negativa en el átomo más electronegativo.</p><div class="fig">${figura(construir(molDe('nh4')), { q: 1, cargas: 'auto' })}<p>N: 5 − 0 − 4 = +1 &nbsp; H: 1 − 0 − 1 = 0</p></div>`)}
  ${L('', 'Radicales', `<p>Si el total de electrones es impar, uno queda solo. Colócalo con la herramienta Electrón. Suele quedar en el átomo menos electronegativo.</p>${fig('no', 'NO tiene 11 electrones')}`)}
  ${L('', 'Resonancia', `<p>A veces el doble enlace puede ir en más de una posición. Ninguna estructura por sí sola describe la molécula: la real es un promedio, llamado híbrido de resonancia.</p>${fig('o3', 'Una de las dos formas del ozono', { cargas: 'auto' })}`)}
  ${L('', 'Excepciones al octeto', `<ul><li><b>Incompleto:</b> Be (4 electrones) y B (6).</li><li><b>Impar:</b> los radicales, como NO y NO<sub>2</sub>.</li><li><b>Expandido:</b> elementos del período 3 en adelante, como P y S, con 10 o 12.</li></ul><div class="dos">${fig('bf3', 'BF<sub>3</sub>: B con 6')}${fig('sf6', 'SF<sub>6</sub>: S con 12')}</div>`)}
  ${L('', 'Ejemplos resueltos', `<p>Mira la construcción completa de una molécula.</p><div class="chips">${['h2o', 'nh3', 'co2', 'hcn', 'ch2o', 'nh4', 'co3', 'o3', 'no', 'pcl5'].map(i => `<button data-ir="ver-${i}">${formulaHTML(molDe(i))}</button>`).join('')}</div>`)}
  </div></main>${nav('aprender')}`;
};
const boton = (m, ok) => `<button data-ir="hacer-${m.id}" class="${ok ? 'ok' : ''} ${m.f.length > 6 ? 'largo' : ''}" aria-label="${m.nombre}">${formulaHTML(m)}${ok ? '<small>resuelta</small>' : ''}</button>`;
P.practicar = () => {
  const c = conj[nivel], t = conjunto(nivel), h = t.length - pendientes(nivel).length, fin = h === t.length, mias = propias.map(p => molDe(p.id)).filter(Boolean);
  $app.innerHTML = `${cab('Practicar', 'Construye y corrige las veces que quieras')}<main><div class="pad"><div>${segNivel()}</div>
  ${fin ? `<section class="fin"><h2>¡Terminaste este conjunto!</h2><p>Resolviste las ${t.length} fórmulas.</p><button class="b" data-a="cargar">${c.i < c.max ? `Ir al conjunto ${c.i + 2}` : 'Cargar un conjunto nuevo'}</button></section>` : ''}
  <div class="fila"><button class="${fin ? 'b2' : 'b'}" data-a="proponer" ${fin ? 'disabled' : ''}>Proponme una fórmula</button><button class="b2" data-ir="escribir">Escribir la mía</button></div>
  <section class="cj">${c.max ? `<div class="chips" role="group" aria-label="Conjuntos">${Array.from({ length: c.max + 1 }, (_, i) => `<button data-a="conj" data-i="${i}" aria-pressed="${i === c.i}">${i + 1}</button>`).join('')}</div>` : ''}<h2>Conjunto ${c.i + 1}</h2><div class="barra"><i style="width:${100 * h / t.length}%"></i></div><p class="nota">Resueltas: ${h} de ${t.length}.${fin ? '' : ' Al completarlas podrás cargar un conjunto nuevo.'}</p>
  <div class="lista">${t.map(m => boton(m, resuelta(nivel, m))).join('')}</div></section>
  ${mias.length ? `<section class="cj"><h2>Tus fórmulas</h2><div class="lista">${mias.map(m => boton(m, hechas.includes(m.id))).join('')}</div><button class="b2" data-a="limpiar">Borrar mis fórmulas</button></section>` : ''}</div></main>${nav('practicar')}`;
};
/* Escribir una fórmula */
P.escribir = () => {
  $app.innerHTML = `${cab('Escribir una fórmula', 'La aplicación prepara el ejercicio', 'practicar')}<main><form class="pad"><div class="vista" aria-live="polite"></div>
  <input id="fx" class="fx" type="text" placeholder="CH3Cl" aria-label="Fórmula" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="24">
  <div class="teclas">${['2', '3', '4', '5', '(', ')', '+', '-'].map(k => `<button type="button" data-k="${k}">${k === '-' ? '−' : k}</button>`).join('')}</div>
  <p class="fb"></p><button class="b">Construir</button>
  <ul class="nota ay"><li>Respeta las mayúsculas: <b>Cl</b>, <b>Br</b>, <b>Si</b>.</li><li>En los iones, escribe la carga al final: <b>NH4+</b>, <b>NO3-</b>. Si es mayor que 1, deja un espacio: <b>SO4&nbsp;2-</b>.</li><li>Para indicar el orden de los átomos, escribe la fórmula semidesarrollada: <b>CH3CH2OH</b>.</li><li>Se admiten hasta 12 átomos (4 carbonos), en cadena abierta.</li><li>La aplicación aplica las reglas de Lewis, pero no comprueba que la sustancia exista.</li></ul></form></main>`;
  const x = Q('#fx'), v = Q('.vista'), fb = Q('.fb');
  const ver = () => { const r = leerFormula(x.value); fb.textContent = ''; v.innerHTML = r.error ? '' : `<span>${formulaHTML({ f: r.f, q: r.q, nombre: '' })}</span>`; };
  x.oninput = ver; ver(); x.focus();
  Q('.teclas').onpointerdown = e => { const b = e.target.closest('button'); if (b) e.preventDefault(); };
  Q('.teclas').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = x.selectionStart ?? x.value.length, j = x.selectionEnd ?? i, k = b.dataset.k; x.value = x.value.slice(0, i) + k + x.value.slice(j); x.setSelectionRange(i + 1, i + 1); ver(); };
  Q('form').onsubmit = e => {
    e.preventDefault(); const r = leerFormula(x.value); if (r.error) { fb.textContent = r.error; return; }
    const ya = MOLS.find(m => m.f === r.f && m.q === r.q); if (ya) return ir('hacer-' + ya.id);
    const id = idPropia(r.f, r.q);
    if (!propias.some(p => p.id === id)) {
      const m = crearMol(id, 0, r.f, 'fórmula escrita por ti', r.q, r.tokens); if (m.error) { fb.textContent = m.error; return; }
      fichas[id] = m; propias = [{ id, t: r.f + (r.q ? '^' + cargaIon(r.q) : '') }, ...propias].slice(0, 30); poner('propias', propias);
    }
    ir('hacer-' + id);
  };
};
P.evaluar = () => {
  $app.innerHTML = `${cab('Evaluar', '5 fórmulas, un solo intento en cada una')}<main><div class="pad"><div>${segNivel()}</div>
  <section class="lec"><h2>Cómo se califica</h2><ul><li>Electrones de valencia: 4 puntos</li><li>Esqueleto: 4 puntos</li><li>Electrones y enlaces: 8 puntos</li><li>Cargas formales distintas de cero: 4 puntos</li></ul><p class="nota">Si todas las cargas formales son cero, no hace falta colocarlas. No hay pistas ni cálculo automático. Al entregar verás en qué te equivocaste.</p></section>
  ${notas[nivel] != null ? `<p>Tu mejor nota en este nivel: <b>${notas[nivel]}/100</b></p>` : ''}<button class="b" data-a="empezar">Comenzar evaluación</button></div></main>${nav('evaluar')}`;
};
/* Solución paso a paso */
P.ver = id => {
  const m = molDe(id); if (!m) return ir('practicar'); const pp = pasos(m); let i = 0;
  const atras = P.origen || 'aprender';
  const pinta = () => {
    const p = pp[i];
    $app.innerHTML = `${cab(formulaHTML(m), m.nombre, atras)}<div class="paso"><div class="dib">${p.E ? figura(p.E, { q: m.q, min: 260 }) : `<div class="cu"><div style="font-size:52px">${formulaHTML(m)}</div><div style="color:var(--par)">${cuentaTxt(m)}</div></div>`}</div>
    <div class="panel"><div class="puntos" aria-label="Paso ${i + 1} de ${pp.length}">${pp.map((_, k) => `<i class="${k <= i ? 'si' : ''}"></i>`).join('')}</div><h2>${i + 1}. ${p.t}</h2><p>${p.x}</p><div class="fila"><button class="b2" data-a="ant" ${i ? '' : 'disabled'}>Anterior</button>${i < pp.length - 1 ? '<button class="b" data-a="sig">Siguiente</button>' : `<button class="b" data-ir="hacer-${m.id}">Construirla yo</button>`}</div></div></div>`;
  };
  P.accion = a => { if (a === 'sig') i++; else if (a === 'ant') i--; else return false; pinta(); return true; };
  pinta();
};
/* Pregunta del paso 1 */
const preguntaE = m => `<form class="panel"><h2>¿Cuántos electrones de valencia hay en total?</h2><div class="num"><button type="button" class="b2 p" data-a="num" data-d="-1" aria-label="Menos">−</button><input id="ne" type="number" inputmode="numeric" min="0" max="99" autocomplete="off" aria-label="Electrones de valencia"><button type="button" class="b2 p" data-a="num" data-d="1" aria-label="Más">+</button></div><div class="fb"></div><button class="b">Comprobar</button><details><summary>Ver electrones de valencia por grupo</summary>${tablaV()}</details></form>`;
const numero = d => { const i = Q('#ne'); i.value = Math.max(0, (+i.value || 0) + d); };
const juntar = fs => { const r = []; for (const f of fs) { const g = r.find(x => x.t === f.t && x.x === f.x); if (g) g.ids = [...g.ids, ...f.ids]; else r.push({ ...f }); } return r.slice(0, 4); };
const marcar = fs => { const M = new Map(); fs.forEach((f, i) => f.ids.forEach(id => M.has(id) || M.set(id, i + 1))); return M; };
const listaF = fs => `<ol>${fs.map((f, i) => `<li><b>${i + 1}</b><div><h3>${f.t}</h3><p>${f.x}</p></div></li>`).join('')}</ol>`;
/* Construcción (práctica) */
P.hacer = id => {
  const m = molDe(id); if (!m) return ir('practicar');
  P.origen = 'hacer-' + id;
  const ed = editores[id] || (editores[id] = { listo: false, ed: crearEditor(m) });
  const armar = panel => {
    $app.innerHTML = `${cab(formulaHTML(m), m.nombre, 'practicar')}`;
    if (!ed.listo) {
      $app.insertAdjacentHTML('beforeend', `<div class="paso"><div class="dib"><div class="cu"><div style="font-size:64px">${formulaHTML(m)}</div><div style="font-weight:400;font-size:17px">Paso 1 de 5: cuenta antes de dibujar</div></div></div>${preguntaE(m)}</div>`);
      Q('form').onsubmit = e => { e.preventDefault(); const v = Q('#ne').value; if (v === '') return aviso('Escribe un número.'); const d = diagnosticoValencia(m, +v); if (d) { Q('.fb').innerHTML = `<p style="color:var(--mal)"><b>${v} no es correcto.</b> ${d}</p>`; } else { ed.listo = true; armar(); aviso(`Correcto: ${cuentaTxt(m)}`); } };
      return;
    }
    const caja = document.createElement('div'); caja.className = 'paso'; $app.append(caja); ed.ed.montar(caja);
    if (panel) { caja.querySelector('.ctx').style.display = caja.querySelector('.her').style.display = 'none'; caja.insertAdjacentHTML('beforeend', panel); }
    else caja.insertAdjacentHTML('beforeend', `<div class="pie fila"><button class="b2" data-ir="ver-${id}">Ver solución</button><button class="b" data-a="comprobar">Comprobar</button></div>`);
  };
  P.accion = (a, b) => {
    if (a === 'num') numero(+b.dataset.d);
    else if (a === 'comprobar') {
      const e = ed.ed, r = revisar(e.E, m, { exigirCargas: !e.auto }); e.sel = null;
      if (r.ok) {
        const era = !pendientes(m.nivel).length; anotar(m); const fin = !id.startsWith('u-') && !era && !pendientes(m.nivel).length;
        e.marcas = new Map();
        armar(`<div class="panel bien"><h2>¡Correcto!</h2><p>${m.ex || (m.at.every(x => x === 'H') ? 'Cada H tiene sus 2 electrones.' : r.k ? '' : 'Usaste los ' + e.T + ' electrones y cada átomo completó su capa.')} ${r.nota}</p><div class="fila"><button class="b2" data-a="seguir">Ver dibujo</button>${fin ? '' : id.startsWith('u-') ? '<button class="b" data-ir="escribir">Escribir otra</button>' : '<button class="b" data-a="proponer">Otra fórmula</button>'}</div>${fin ? `<p><b>¡Terminaste el conjunto ${conj[m.nivel].i + 1}!</b></p><button class="b" data-a="cargar" data-n="${m.nivel}">Cargar un conjunto nuevo</button>` : ''}</div>`);
      } else {
        const fs = juntar(r.fallos); e.marcas = marcar(fs);
        armar(`<div class="panel mal"><h2>${r.fase === 'carga' ? 'La estructura está bien; revisa las cargas' : 'Revisa esto'}</h2>${listaF(fs)}<button class="b" data-a="seguir">Corregir</button></div>`);
      }
    } else if (a === 'seguir') armar();
    else return false;
    return true;
  };
  armar();
};
/* Evaluación */
function empezar() {
  let t = deNivel(nivel).slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; }
  if (nivel === 3) { const grupos = [m => m.q, m => valencia(m) % 2, m => m.ex && valencia(m) % 2 === 0], el = grupos.map(g => t.find(g)); t = [...el, ...t.filter(m => !el.includes(m))]; }
  prueba = { nivel, i: 0, it: t.slice(0, 5).map(m => ({ m, ed: crearEditor(m, { examen: true }), fase: 'num', pts: 0, f: [] })) };
  if (location.hash === '#prueba') P.prueba(); else ir('prueba');
}
P.prueba = () => {
  if (!prueba) return ir('evaluar');
  const pinta = () => {
    const k = prueba.it[prueba.i];
    if (!k) return resultado();
    const { m } = k;
    $app.innerHTML = `${cab(formulaHTML(m), `${m.nombre} · ${prueba.i + 1} de 5`)}<div class="barra"><i style="width:${prueba.i * 20}%"></i></div>`;
    const caja = document.createElement('div'); caja.className = 'paso'; $app.append(caja);
    if (k.fase === 'num') {
      caja.innerHTML = `<div class="dib"><div class="cu"><div style="font-size:64px">${formulaHTML(m)}</div></div></div>${preguntaE(m)}`; caja.querySelector('details').remove(); caja.querySelector('form .b').textContent = 'Responder';
      caja.querySelector('form').onsubmit = e => { e.preventDefault(); const v = Q('#ne').value; if (v === '') return aviso('Escribe un número.'); const d = diagnosticoValencia(m, +v);
        if (d) k.f.push({ t: `Electrones de valencia: respondiste ${v}`, x: `${d} Lo correcto: ${cuentaTxt(m)}.`, ids: [] }); else k.pts += 4;
        k.fase = 'num2'; caja.querySelector('form').outerHTML = `<div class="panel ${d ? 'mal' : 'bien'}"><h2>${d ? 'No es correcto' : '¡Correcto!'}</h2><p>${d ? d + ' ' : ''}${cuentaTxt(m)}</p><button class="b" data-a="dib">Construir la estructura</button></div>`; };
    } else if (k.fase === 'num2') { k.fase = 'dib'; pinta(); }
    else if (k.fase === 'dib') { k.ed.montar(caja); caja.insertAdjacentHTML('beforeend', '<div class="pie fila"><button class="b" data-a="entregar">Entregar</button></div>'); }
    else {
      const fs = k.fs; caja.innerHTML = `<div class="dib">${dosDib(k)}</div><div class="panel ${fs.length ? 'mal' : 'bien'}"><h2>${fs.length ? `Obtuviste ${k.pts} de 20` : k.pts === 20 ? '¡Perfecto! 20 de 20' : `Estructura correcta. ${k.pts} de 20`}</h2>${fs.length ? listaF(fs) : `<p>${k.nota || m.ex || 'Todos los electrones están en su lugar.'}</p>`}<button class="b" data-a="sigue">${prueba.i < 4 ? 'Siguiente fórmula' : 'Ver resultado'}</button></div>`;
    }
  };
  const dosDib = k => k.fs.length && k.ed.E.atoms.length ? `<div class="dos" style="position:absolute;inset:0;gap:0"><div style="position:relative">${figura(k.ed.E, { marcas: marcar(k.fs), min: 170 })}<p class="nota" style="position:absolute;top:6px;left:12px">La tuya</p></div><div style="position:relative;border-left:1px solid var(--linea)">${figura(construir(k.m), { cargas: tieneCargas(k.m) ? 'auto' : 'fc', q: k.m.q, min: 170 })}<p class="nota" style="position:absolute;top:6px;left:12px">Correcta</p></div></div>` : figura(construir(k.m), { cargas: tieneCargas(k.m) ? 'auto' : 'fc', q: k.m.q, min: 260 });
  const resultado = () => {
    const n = prueba.it.reduce((t, k) => t + k.pts, 0), mejor = Math.max(n, notas[prueba.nivel] ?? 0); notas[prueba.nivel] = mejor; poner('notas', notas);
    $app.innerHTML = `${cab('Resultado', `Nivel ${NIVELES[prueba.nivel].n.toLowerCase()}`, 'evaluar')}<main><div class="pad"><div><p class="nota100">${n}<span style="font-size:24px"> / 100</span></p><p>${n >= 91 ? 'Excelente. Dominas este nivel.' : n >= 71 ? 'Buen trabajo. Repasa los errores señalados.' : 'Repasa los pasos en Aprender y vuelve a intentarlo.'}</p></div>
    <ul class="res">${prueba.it.map(k => `<li><div class="c"><span>${formulaHTML(k.m)}</span><span>${k.pts}/20</span></div>${[...k.f, ...k.fs].map(f => `<p><b>${f.t}.</b> ${f.x}</p>`).join('') || '<p>Sin errores.</p>'}${k.pts < 20 ? `<button class="b2" data-ir="ver-${k.m.id}">Ver paso a paso</button>` : ''}</li>`).join('')}</ul><button class="b" data-a="empezar">Nueva evaluación</button></div></main>`;
  };
  P.origen = 'prueba';
  P.accion = (a, b) => {
    const k = prueba.it[prueba.i];
    if (a === 'num') numero(+b.dataset.d);
    else if (a === 'dib') { k.fase = 'dib'; pinta(); }
    else if (a === 'entregar') {
      if (!k.ed.E.atoms.length) return aviso('Construye la estructura antes de entregar.'), true;
      const r = revisar(k.ed.E, k.m, { exigirCargas: true });
      if (r.fase !== 'esq') k.pts += 4;
      if (r.fase === 'ok' || r.fase === 'carga') k.pts += 8;
      if (r.ok) k.pts += 4;
      k.fs = juntar(r.fallos); k.nota = r.nota; k.fase = 'fin'; pinta();
    } else if (a === 'sigue') { prueba.i++; pinta(); }
    else return false;
    return true;
  };
  pinta();
};
/* Salir: algunos navegadores no permiten que la aplicación se cierre sola; en ese caso se explica cómo hacerlo */
const salir = () => {
  const d = document.createElement('dialog'); d.className = 'salir'; d.setAttribute('aria-labelledby', 'ts');
  d.innerHTML = '<h2 id="ts">¿Salir de Lewis paso a paso?</h2><p>Tu avance queda guardado en este dispositivo.</p><div class="fila"><button class="b2" value="no">Seguir aquí</button><button class="b" value="si">Salir</button></div>';
  d.onclick = e => { const b = e.target.closest('button'); if (b) d.close(b.value); else if (e.target === d) d.close('no'); };
  d.onclose = () => { const si = d.returnValue === 'si'; d.remove(); if (si) despedida(); };
  document.body.append(d); d.showModal();
};
const despedida = () => {
  $app.innerHTML = '<section class="adios"><h1>Hasta pronto</h1><p>Tu avance quedó guardado.</p><div hidden><p>Ya puedes cerrar esta ventana.</p><button class="b" data-a="entrar">Volver a entrar</button></div></section>';
  setTimeout(() => { window.close(); setTimeout(() => { const x = Q('.adios div'); if (x) x.hidden = false; }, 350); }, 700);
};
/* Presentación */
{ const s = document.getElementById('splash'), quita = () => { if (s.classList.contains('va')) return; s.classList.add('va'); setTimeout(() => s.remove(), 450); };
  if (window.VISTA_PREVIA) s?.remove(); else if (s) { s.onclick = quita; setTimeout(quita, 4200); } }
/* Instalación */
const enApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; });
addEventListener('appinstalled', () => { instalar = null; if (ruta()[0] === 'inicio') P.inicio(); });
const pedirInstalar = async () => {
  if (instalar) { instalar.prompt(); instalar = null; return; }
  aviso(/iPhone|iPad/.test(navigator.userAgent) ? 'En Safari toca Compartir y luego «Agregar a pantalla de inicio».' : 'Abre el menú ⋮ del navegador y elige «Instalar aplicación» o «Agregar a pantalla principal».');
};
$app.addEventListener('click', e => {
  const b = e.target.closest('[data-ir],[data-a],[data-nivel]'); if (!b) return; const { a, ir: h, nivel: n } = b.dataset;
  if (h) return ir(h);
  if (n) { nivel = +n; poner('nivel', nivel); return ruta()[0] === 'evaluar' ? P.evaluar() : P.practicar(); }
  if (P.accion && P.accion(a, b)) return;
  if (a === 'nivel') { nivel = +b.dataset.n; poner('nivel', nivel); ir('practicar'); }
  else if (a === 'proponer') { const act = ruta()[1], m = act && !act.startsWith('u-') && molDe(act), n = m ? m.nivel : nivel, t = pendientes(n).filter(x => x.id !== act); if (t.length) ir('hacer-' + azar(t).id); else { nivel = n; ir('practicar'); if (!pendientes(n).length) setTimeout(() => aviso('Terminaste este conjunto. Ya puedes cargar otro.'), 60); } }
  else if (a === 'cargar') { otroConjunto(+b.dataset.n || nivel); if (ruta()[0] === 'practicar') { P.practicar(); aviso(`Conjunto ${conj[nivel].i + 1} listo.`); } else ir('practicar'); }
  else if (a === 'conj') { conj[nivel].i = +b.dataset.i; poner('conjuntos', conj); P.practicar(); }
  else if (a === 'limpiar') { if (b.dataset.si) { propias = []; poner('propias', propias); P.practicar(); } else { b.dataset.si = 1; b.textContent = 'Toca otra vez para borrarlas'; } }
  else if (a === 'empezar') empezar();
  else if (a === 'instalar') pedirInstalar();
  else if (a === 'salir') salir();
  else if (a === 'entrar') P.inicio();
});
const ruta = () => { const h = decodeURIComponent(location.hash.slice(1)) || 'inicio', i = h.indexOf('-'); return i < 0 ? [h] : [h.slice(0, i), h.slice(i + 1)]; };
addEventListener('pointerdown', () => $av.classList.remove('ve'), true);
const mostrar = () => { $av.classList.remove('ve'); const [r, id] = ruta(); P.accion = null; if (['inicio', 'aprender', 'practicar', 'evaluar'].includes(r)) P.origen = r === 'inicio' ? 'practicar' : r; (['inicio', 'aprender', 'practicar', 'evaluar', 'ver', 'hacer', 'prueba', 'escribir'].includes(r) ? P[r] : P.inicio)(id); };
document.addEventListener('click', e => { const a = SIN_HIST && e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); ir(decodeURIComponent(a.getAttribute('href').slice(1))); } });
addEventListener('hashchange', mostrar);
mostrar(); vigilar();
if (!window.VISTA_PREVIA && 'serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
