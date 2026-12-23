/* Pruebas de la lógica pura de umh8703:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas habituales (carga con Henderson–Hasselbalch y pK simplificados, Michaelis–Menten e inhibición competitiva, ΔG = RT ln Kd, ε280, ley de Bragg, coeficientes de Tanimoto y Dice y factor de enriquecimiento). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · carga neta y punto isoeléctrico */
ok(cerca(N.cargaBase(9, 9), 0.5, 1e-12) && cerca(N.cargaAcido(3.9, 3.9), -0.5, 1e-12) && cerca(N.cargaNeta(0, 0, 0, 0, 0, 7.4), N.cargaBase(9, 7.4) + N.cargaAcido(3.1, 7.4), 1e-12) && cerca(N.cargaNeta(0, 0, 0, 0, 0, 0), 1, 1e-3) && cerca(N.cargaNeta(0, 0, 0, 0, 0, 14), -1, 1e-3) && cerca(N.cargaNeta(2, 0, 0, 0, 0, 14), -3, 1e-3), 'carga: grupos ácidos y básicos, extremos y valores límite de pH');
ok(cerca(N.piDe(0, 0, 0, 0, 0), 6.05, 1e-6) && cerca(N.piDe(1, 0, 0, 0, 0), 3.5, 1e-3) && cerca(N.piDe(0, 0, 0, 1, 0), 9.75, 1e-3) && cerca(N.piDe(0, 0, 1, 0, 0), 7.5, 1e-3) && cerca(N.cargaNeta(0, 1, 0, 2, 1, N.piDe(0, 1, 0, 2, 1)), 0, 1e-6), 'carga: punto isoeléctrico (solo extremos, un ácido, una base) y carga nula en el pI');
ok(cerca(N.pctCargado(5, 5, 'a'), 50, 1e-12) && cerca(N.pctCargado(10.5, 7.4, 'b'), 99.9202, 1e-3) && cerca(N.pctCargado(4.3, 3.3, 'a'), 9.0909, 1e-3) && N.parIso('a', 3.9).join() === '3.1,3.9' && N.parIso('b', 10.5).join() === '9,10.5' && N.parIso('b', 6).join() === '6,9' && cerca(N.piUnico('b', 12.5), 10.75, 1e-12), 'carga: porcentaje cargado y pares de pK que flanquean la especie neutra');
/* 2 · enzimas */
ok(cerca(N.mmV(100, 20, 20), 50, 1e-12) && cerca(N.mmV(100, 20, 180), 90, 1e-12) && cerca(N.mmS(20, 0.5), 20, 1e-12) && cerca(N.mmS(20, 0.9), 180, 1e-9) && cerca(N.mmV(1, 10, N.mmS(10, 0.8)), 0.8, 1e-12), 'enzimas: velocidad de Michaelis–Menten y sustrato para una fracción de Vmax');
ok(cerca(N.kmApp(20, 10, 10), 40, 1e-12) && cerca(N.inhibPct(20, 0, 10, 50), 0, 1e-12) && cerca(N.inhibPct(20, 10, 10, 20), 100 * (1 - (20 / 60) / (20 / 40)), 1e-9) && N.inhibPct(20, 10, 10, 1000) < N.inhibPct(20, 10, 10, 20) && cerca(N.efCat(50, 10), 5, 1e-12), 'enzimas: Km aparente, inhibición competitiva (menor con más sustrato) y kcat/Km');
/* 3 · unión */
ok(cerca(N.ocupacion(10, 10), 50, 1e-12) && cerca(N.ocupacion(10, 90), 90, 1e-12) && cerca(N.dgDe(10), -10.9235, 1e-3) && cerca(N.dgDe(1) - N.dgDe(10), 0.593 * Math.log(0.1), 1e-12) && cerca(N.kdDeDg(N.dgDe(37)), 37, 1e-9), 'unión: ocupación, ΔG y su inversa');
ok(cerca(N.kdCin(10, 10), 10, 1e-12) && cerca(N.kdCin(1, 1), 10, 1e-12) && cerca(N.kdCin(5, 2), 4, 1e-12) && cerca(N.tdsDe(-10, -14), 4, 1e-12) && cerca(N.residencia(0.01), 100, 1e-12), 'unión: Kd cinético, −TΔS y tiempo de residencia');
/* 4 · técnicas */
ok(N.epsDe(1, 1, 0) === 6990 && N.epsDe(2, 5, 1) === 11000 + 7450 + 125 && cerca(N.concUM(1, 1, 20000), 50, 1e-12) && cerca(N.concUM(0.5, 0.5, 10000), 100, 1e-12) && cerca(N.mgmlDe(30, 25000, 1), 1.2, 1e-12) && cerca(N.mgmlDe(30, 25000, 1, 2), 0.6, 1e-12), 'técnicas: coeficiente de extinción, concentración molar y mg/mL');
ok(cerca(N.braggD(30), 1.5418, 1e-12) && cerca(N.braggD(90), 0.7709, 1e-12) && cerca(N.braggTheta(N.braggD(17)), 17, 1e-9) && N.braggD(10) > N.braggD(20) && cerca(N.braggD(20), 1.5418 / (2 * Math.sin(20 * Math.PI / 180)), 1e-12), 'técnicas: ley de Bragg y su inversa');
/* 5 · similitud */
ok(cerca(N.tanimoto(40, 40, 20), 1 / 3, 1e-12) && cerca(N.tanimoto(30, 30, 30), 1, 1e-12) && cerca(N.tanimoto(30, 40, 0), 0, 1e-12) && cerca(N.diceCoef(40, 40, 20), 0.5, 1e-12) && N.diceCoef(40, 50, 15) >= N.tanimoto(40, 50, 15) && cerca(N.distTan(40, 40, 20), 2 / 3, 1e-12), 'similitud: Tanimoto, Dice y distancia');
ok(N.cMin(40, 40, 0.5) === 27 && N.tanimoto(40, 40, 27) >= 0.5 && N.tanimoto(40, 40, 26) < 0.5 && N.cMin(30, 30, 0.5) === 20 && N.cMin(50, 60, 0.4) === 32, 'similitud: bits comunes mínimos para un Tanimoto dado (incluido el caso exacto)');
/* 6 · cribado */
ok(cerca(N.efEnr(10000, 100, 200, 15), 7.5, 1e-12) && cerca(N.efEnr(10000, 100, 10000, 100), 1, 1e-12) && cerca(N.recupPct(100, 15), 15, 1e-12) && cerca(N.tasaPct(200, 15), 7.5, 1e-12) && cerca(N.azarEsp(10000, 100, 200), 2, 1e-12) && cerca(N.efEnr(10000, 100, 200, N.azarEsp(10000, 100, 200)), 1, 1e-12), 'cribado: factor de enriquecimiento, recuperación, tasa y aciertos esperados por azar');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
