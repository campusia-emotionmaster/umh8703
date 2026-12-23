/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, PK_PEP, cargaBase, cargaAcido, cargaNeta, piDe, pctCargado, parIso, piUnico,   mmV, mmS, kmApp, inhibPct, efCat,   RT_KCAL, ocupacion, dgDe, kdDeDg, kdCin, tdsDe, residencia,   epsDe, concUM, mgmlDe, braggD, braggTheta,   tanimoto, diceCoef, cMin, distTan,   efEnr, recupPct, tasaPct, azarEsp, };', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · carga */
ok(bucle(150, sd => { const r = gen('carga', 'pre', sd), d = r.data, c = X.cargaNeta(d.nd, 0, 0, d.nl, 0, 7.4) - X.cargaNeta(0, 0, 0, 0, 0, 7.4); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && (c > 0) === (d.nl > d.nd) && r.opc[r.ok].en === (d.nl > d.nd ? 'Positive' : 'Negative') && Math.abs(c) > 0.5; }), 'carga: el signo a pH 7,4 lo da la diferencia entre Lys y Asp (los extremos se compensan)');
ok(bucle(200, sd => { const r = gen('carga', 'carga', sd), d = r.data; return cerca(r.ok, X.cargaBase(9, d.pH) + X.cargaAcido(3.1, d.pH) + d.nD * X.cargaAcido(3.9, d.pH) + d.nE * X.cargaAcido(4.3, d.pH) + d.nH * X.cargaBase(6, d.pH) + d.nK * X.cargaBase(10.5, d.pH) + d.nR * X.cargaBase(12.5, d.pH), 1e-9); }) && bucle(200, sd => { const r = gen('carga', 'fgrupo', sd), d = r.data; return r.ok > 2 && r.ok < 98 && cerca(r.ok, 100 * (d.t === 'a' ? 1 / (1 + 10 ** (d.pK - d.pH)) : 1 / (1 + 10 ** (d.pH - d.pK))), 1e-9) && ((d.dl > 0) === (d.t === 'a')) === (r.ok > 50); }), 'carga: carga neta del péptido y porcentaje cargado de un grupo');
ok(bucle(200, sd => { const r = gen('carga', 'pi', sd), d = r.data, n = {Asp: [1, 0, 0, 0, 0], Glu: [0, 1, 0, 0, 0], His: [0, 0, 1, 0, 0], Lys: [0, 0, 0, 1, 0], Arg: [0, 0, 0, 0, 1]}[d.nm]; return cerca(r.ok, (d.lo + d.hi) / 2, 1e-9) && cerca(X.piDe(...n), r.ok, 0.01) && d.lo < d.hi; }) && bucle(200, sd => { const r = gen('carga', 'cambio', sd), d = r.data; return cerca(r.ok, X.cargaNeta(d.nD, d.nE, d.nH, d.nK, d.nR, d.p2) - X.cargaNeta(d.nD, d.nE, d.nH, d.nK, d.nR, d.p1), 1e-9) && r.ok < 0; }), 'carga: punto isoeléctrico con un grupo en la cadena lateral y cambio de carga al subir el pH');
/* 2 · enzimas */
ok(bucle(150, sd => { const r = gen('enzimas', 'pre', sd), d = r.data, f = X.mmV(1, d.km, 2 * d.km); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It rises, but by less than double' && cerca(f, 2 / 3, 1e-9) && r.a[1] === 2 * r.a[0]; }), 'enzimas: al duplicar el sustrato desde Km la velocidad sube de 1/2 a 2/3 de Vmax');
ok(bucle(200, sd => { const r = gen('enzimas', 'v', sd), d = r.data; return cerca(r.ok, d.vm * d.s / (d.km + d.s), 1e-9) && r.ok < d.vm; }) && bucle(200, sd => { const r = gen('enzimas', 's', sd), d = r.data; return cerca(X.mmV(1, d.km, r.ok), d.pc / 100, 1e-9); }), 'enzimas: velocidad y sustrato para una fracción de Vmax (ida y vuelta)');
ok(bucle(200, sd => { const r = gen('enzimas', 'ef', sd), d = r.data; return cerca(r.ok, d.kc / d.km, 1e-9) && r.ok > 0.04 && r.ok < 120; }) && bucle(200, sd => { const r = gen('enzimas', 'inh', sd), d = r.data, ka = d.km * (1 + d.I / d.ki); return cerca(r.ok, 100 * (1 - (d.s / (ka + d.s)) / (d.s / (d.km + d.s))), 1e-9) && r.ok > 10 && r.ok < 90; }), 'enzimas: eficiencia catalítica y porcentaje de inhibición competitiva');
/* 3 · union */
ok(bucle(150, sd => { const r = gen('union', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'B binds 1.4 kcal/mol more favourably' && cerca(d.ka / d.kb, 10, 1e-9) && cerca(X.dgDe(d.kb) - X.dgDe(d.ka), -1.365, 1e-3); }), 'union: un Kd diez veces menor es unos 1,4 kcal/mol más favorable');
ok(bucle(200, sd => { const r = gen('union', 'ocupa', sd), d = r.data; return cerca(r.ok, 100 * d.l / (d.kd + d.l), 1e-9) && r.ok > 3 && r.ok < 98; }) && bucle(200, sd => { const r = gen('union', 'dg', sd), d = r.data; return cerca(r.ok, 0.593 * Math.log(d.kd * 1e-9), 1e-9) && r.ok < -8 && cerca(X.kdDeDg(r.ok), d.kd, 1e-6); }), 'union: ocupación y ΔG (ida y vuelta con el Kd)');
ok(bucle(200, sd => { const r = gen('union', 'kd', sd), d = r.data; return cerca(r.ok, (d.koff * 1e-3) / (d.kon * 1e5) * 1e9, 1e-9) && r.ok >= 0.5 && r.ok < 600; }) && bucle(200, sd => { const r = gen('union', 'tds', sd), d = r.data; return cerca(r.ok, d.dg - d.dh, 1e-12) && cerca(d.dh + r.ok, d.dg, 1e-12); }), 'union: Kd a partir de kon y koff, y −TΔS = ΔG − ΔH');
/* 4 · tecnicas */
ok(bucle(150, sd => { const r = gen('tecnicas', 'pre', sd); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It decreases: it corresponds to higher resolution' && X.braggD(30) < X.braggD(20) && X.braggD(40) < X.braggD(10); }), 'tecnicas: un ángulo mayor corresponde a una distancia d menor');
ok(bucle(200, sd => { const r = gen('tecnicas', 'eps', sd), d = r.data; return r.ok === 5500 * d.trp + 1490 * d.tyr + 125 * d.ss && r.ok > 2000; }) && bucle(200, sd => { const r = gen('tecnicas', 'conc', sd), d = r.data; return cerca(r.ok, d.A / (d.eps * d.l) * 1e6, 1e-9) && r.ok > 1 && r.ok < 300 && cerca(r.ok * 1e-6 * d.eps * d.l, d.A, 1e-9); }), 'tecnicas: coeficiente de extinción y concentración molar (ida y vuelta con A)');
ok(bucle(200, sd => { const r = gen('tecnicas', 'mgml', sd), d = r.data; return cerca(r.ok, d.A / d.eps * 1e6 * 1e-6 * d.kda * 1000, 1e-9) && r.ok > 0.1 && r.ok < 7; }) && bucle(200, sd => { const r = gen('tecnicas', 'bragg', sd), d = r.data; return cerca(r.ok, 1.5418 / (2 * Math.sin(d.th * Math.PI / 180)), 1e-9) && cerca(X.braggTheta(r.ok), d.th, 1e-9) && r.ok > 1 && r.ok < 6; }), 'tecnicas: mg/mL a partir de A y ley de Bragg (ida y vuelta con el ángulo)');
/* 5 · similitud */
ok(bucle(150, sd => { const r = gen('similitud', 'pre', sd), d = r.data, t0 = X.tanimoto(d.bits, d.bits, d.c), t1 = X.tanimoto(d.bits + d.e, d.bits + d.e, d.c); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It decreases' && t1 < t0 && d.c < d.bits; }), 'similitud: con más bits no compartidos el coeficiente de Tanimoto disminuye');
ok(bucle(200, sd => { const r = gen('similitud', 'tani', sd), d = r.data; return cerca(r.ok, d.c / (d.a + d.b - d.c), 1e-12) && d.c < Math.min(d.a, d.b) && r.ok > 0 && r.ok < 1; }) && bucle(200, sd => { const r = gen('similitud', 'dice', sd), d = r.data; return cerca(r.ok, 2 * d.c / (d.a + d.b), 1e-12) && r.ok >= X.tanimoto(d.a, d.b, d.c) && r.ok < 1; }), 'similitud: Tanimoto y Dice (Dice nunca es menor que Tanimoto)');
ok(bucle(200, sd => { const r = gen('similitud', 'cmin', sd), d = r.data, c = r.ok; return Number.isInteger(c) && c <= Math.min(d.a, d.b) && X.tanimoto(d.a, d.b, c) >= d.T - 1e-12 && X.tanimoto(d.a, d.b, c - 1) < d.T && Math.abs(d.raw - Math.round(d.raw)) > 1e-6; }) && bucle(200, sd => { const r = gen('similitud', 'dist', sd), d = r.data; return cerca(r.ok, 1 - d.c / (d.a + d.b - d.c), 1e-12) && r.ok > 0 && r.ok < 1; }), 'similitud: bits comunes mínimos para un Tanimoto dado y distancia 1 − T');
/* 6 · cribado */
ok(bucle(150, sd => { const r = gen('cribado', 'pre', sd), d = r.data, e1 = X.efEnr(d.n, d.act, d.sel, d.h), e2 = X.efEnr(d.n, d.act, d.sel, 2 * d.h); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It doubles' && cerca(e2 / e1, 2, 1e-9) && 2 * d.h <= Math.min(d.act, d.sel); }), 'cribado: con el doble de aciertos el factor de enriquecimiento se duplica');
ok(bucle(200, sd => { const r = gen('cribado', 'ef', sd), d = r.data; return cerca(r.ok, (d.h / d.sel) / (d.act / d.n), 1e-9) && r.ok > 1 && d.h <= Math.min(d.act, d.sel); }) && bucle(200, sd => { const r = gen('cribado', 'recup', sd), d = r.data; return cerca(r.ok, 100 * d.h / d.act, 1e-9) && r.ok > 1 && r.ok <= 100; }), 'cribado: factor de enriquecimiento (mayor que el azar) y porcentaje recuperado');
ok(bucle(200, sd => { const r = gen('cribado', 'azar', sd), d = r.data; return cerca(r.ok, d.sel * d.act / d.n, 1e-9) && r.ok > 0.2 && r.ok < 30; }) && bucle(200, sd => { const r = gen('cribado', 'tasa', sd), d = r.data; return cerca(r.ok, 100 * d.h / d.sel, 1e-9) && r.ok > 1 && r.ok <= 100 && cerca(r.ok / 100, X.efEnr(d.n, d.act, d.sel, d.h) * d.act / d.n, 1e-9); }), 'cribado: aciertos esperados por azar y tasa de aciertos');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('carga', {}, null, ahora); ok(e1.pl === 'carga' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'carga.carga': {caja: 3, ts: ahora}, 'carga.fgrupo': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('carga', caj, 'fgrupo', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('carga', {'carga.carga': {caja: 2, ts: ahora}, 'carga.fgrupo': {caja: 2, ts: ahora}, 'carga.pi': {caja: 2, ts: ahora}, 'carga.cambio': {caja: 2, ts: ahora}, 'carga.cambio': {caja: 1, ts: ahora - 3 * 864e5}}, 'carga', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'carga.fgrupo', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({carga: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, enzimas: {pre: {ok: true}, post: [{ok: true}]}, cribado: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8703-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'carga', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['carga', 1], ['fgrupo', 1], ['pi', 0]]), reg('b', [['carga', 1], ['fgrupo', 0], ['pi', 0]]), reg('c', [['carga', 0], ['fgrupo', 0], ['pi', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['carga.pi'].p === 0 && ag.items['carga.carga'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'carga.pi') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.carga.retos.carga.enun.pt = ''; copia.enzimas.retos.v.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('carga.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
