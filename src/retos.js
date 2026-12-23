/* ══ Retos de los 6 laboratorios de umh8703: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {carga: ['carga', 'fgrupo', 'pi', 'cambio'], enzimas: ['v', 's', 'ef', 'inh'], union: ['ocupa', 'dg', 'kd', 'tds'],
  tecnicas: ['eps', 'conc', 'mgml', 'bragg'], similitud: ['tani', 'dice', 'cmin', 'dist'], cribado: ['ef', 'recup', 'azar', 'tasa']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {carga: _tm('A1', PLANTILLAS.carga), enzimas: _tm('A2', PLANTILLAS.enzimas), union: _tm('A3', PLANTILLAS.union), tecnicas: _tm('B1', PLANTILLAS.tecnicas), similitud: _tm('B2', PLANTILLAS.similitud), cribado: _tm('B3', PLANTILLAS.cribado)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const R6 = x => Math.round(x * 1e6) / 1e6;
const R3 = x => Math.round(x * 1e3) / 1e3;
const GRUPOS8703 = [['Asp', 3.9, 'a'], ['Glu', 4.3, 'a'], ['His', 6.0, 'b'], ['Lys', 10.5, 'b'], ['Arg', 12.5, 'b']];
const GEN = {
  /* ── 1 · carga neta y punto isoeléctrico ── */
  carga: (() => {
    const O = LABS.carga.op;
    return {
      pre: r => { const [nl, nd] = elige(r, [[3, 1], [4, 2], [2, 4], [1, 3], [5, 2], [2, 5]]), ok = nl > nd ? O.pos : O.neg, malas = nl > nd ? [O.neg, O.cero, O.nose] : [O.pos, O.cero, O.nose];
        return {tipo: 'om', ...om(r, ok, malas), a: [nl, nd], solA: [nl, nd, nl - nd], clave: [ok], numeros: [nl - nd], data: {nl, nd}}; },
      carga: r => { const nD = elige(r, [0, 1, 2, 3, 4]), nE = elige(r, [0, 1, 2, 3]), nH = elige(r, [0, 1, 2, 3]), nK = elige(r, [0, 1, 2, 3, 5]), nR = elige(r, [0, 1, 2, 3]), pH = elige(r, [2, 4, 6, 7.4, 9, 11]), x = cargaNeta(nD, nE, nH, nK, nR, pH);
        return {tipo: 'num', ok: x, tolAbs: 0.15, unidad: '', a: [nD, nE, nH, nK, nR, num2(pH)], solA: [nD, nE, nH, nK, nR, num2(pH), nfr(x, 2)], numeros: [x], data: {nD, nE, nH, nK, nR, pH}}; },
      fgrupo: r => { const [nm, pK, t] = elige(r, GRUPOS8703), dl = elige(r, [-1.5, -1, -0.5, 0.5, 1, 1.5]), pH = Math.round((pK + dl) * 10) / 10, x = pctCargado(pK, pH, t);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [nm, num2(pK), num2(pH)], solA: [nm, num2(pK), num2(pH), num2(dl), nfr(x, 1)], numeros: [x], data: {nm, pK, t, pH, dl}}; },
      pi: r => { const [nm, pK, t] = elige(r, GRUPOS8703), [lo, hi] = parIso(t, pK), x = (lo + hi) / 2;
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [nm, num2(pK)], solA: [nm, num2(pK), num2(lo), num2(hi), nfr(x, 2)], numeros: [x], data: {nm, pK, t, lo, hi}}; },
      cambio: r => { const nD = elige(r, [0, 1, 2, 3]), nE = elige(r, [0, 1, 2]), nH = elige(r, [0, 1, 2, 3]), nK = elige(r, [1, 2, 3, 4]), nR = elige(r, [0, 1, 2]), p1 = elige(r, [4, 6]), p2 = elige(r, [8, 10]),
          c1 = cargaNeta(nD, nE, nH, nK, nR, p1), c2 = cargaNeta(nD, nE, nH, nK, nR, p2), x = c2 - c1;
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '', a: [nD, nE, nH, nK, nR, p1, p2], solA: [nD, nE, nH, nK, nR, p1, p2, nfr(c1, 2), nfr(c2, 2), nfr(x, 2)], numeros: [x], data: {nD, nE, nH, nK, nR, p1, p2}}; }
    };
  })(),

  /* ── 2 · enzimas ── */
  enzimas: (() => {
    const O = LABS.enzimas.op;
    return {
      pre: r => { const km = elige(r, [10, 20, 50, 100]);
        return {tipo: 'om', ...om(r, O.menos2, [O.dup, O.igual, O.baja]), a: [km, 2 * km], solA: [], clave: [O.menos2], numeros: [mmV(1, km, 2 * km) / mmV(1, km, km)], data: {km}}; },
      v: r => { const vm = elige(r, [20, 50, 100, 200]), km = elige(r, [10, 20, 50]), s = elige(r, [5, 10, 25, 50, 100, 200]), x = mmV(vm, km, s);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'µmol/min', a: [vm, km, s], solA: [vm, km, s, nfr(x, 2)], numeros: [x], data: {vm, km, s}}; },
      s: r => { const km = elige(r, [5, 10, 20, 50]), pc = elige(r, [20, 50, 75, 80, 90]), x = mmS(km, pc / 100);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'µM', a: [km, pc], solA: [km, pc, nfr(x, 1)], numeros: [x], data: {km, pc}}; },
      ef: r => { const kc = elige(r, [5, 20, 50, 100, 500]), km = elige(r, [5, 10, 20, 50, 100]), x = efCat(kc, km);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [kc, km], solA: [kc, km, nfr(x, 2)], numeros: [x], data: {kc, km}}; },
      inh: r => { const [I, ki] = elige(r, [[20, 10], [50, 20], [50, 10], [100, 20], [100, 50]]), km = elige(r, [20, 50]), s = elige(r, [20, 50, 100]), ka = kmApp(km, I, ki), f0 = s / (km + s), f1 = s / (ka + s), x = inhibPct(km, I, ki, s);
        return {tipo: 'num', ok: x, tolAbs: 1, unidad: '%', a: [I, ki, km, s], solA: [I, ki, km, s, nfr(ka, 1), nfr(f0, 3), nfr(f1, 3), nfr(x, 1)], numeros: [x], data: {I, ki, km, s}}; }
    };
  })(),

  /* ── 3 · unión proteína-ligando ── */
  union: (() => {
    const O = LABS.union.op;
    return {
      pre: r => { const ka = elige(r, [100, 200, 500, 1000]), kb = ka / 10;
        return {tipo: 'om', ...om(r, O.u14, [O.u140, O.u014, O.nada]), a: [ka, kb], solA: [], clave: [O.u14], numeros: [RT_KCAL * Math.log(10)], data: {ka, kb}}; },
      ocupa: r => { const kd = elige(r, [5, 10, 20, 50, 100]), l = elige(r, [5, 10, 25, 50, 100, 200]), x = ocupacion(kd, l);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [kd, l], solA: [kd, l, nfr(x, 1)], numeros: [x], data: {kd, l}}; },
      dg: r => { const kd = elige(r, [1, 5, 10, 50, 100, 500, 1000]), x = dgDe(kd);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: 'kcal/mol', a: [kd], solA: [kd, nfr(x, 1)], numeros: [x], data: {kd}}; },
      kd: r => { const kon = elige(r, [1, 2, 5, 10, 20]), koff = elige(r, [1, 2, 5, 10, 50]), x = kdCin(kon, koff);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'nM', a: [kon, koff], solA: [kon, koff, nfr(x, 1)], numeros: [x], data: {kon, koff}}; },
      tds: r => { const dg = elige(r, [-9, -10, -11, -12]), dh = elige(r, [-6, -8, -14, -18]), x = tdsDe(dg, dh);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: 'kcal/mol', a: [dg, dh], solA: [dg, dh, x], numeros: [x], data: {dg, dh}}; }
    };
  })(),

  /* ── 4 · técnicas ── */
  tecnicas: (() => {
    const O = LABS.tecnicas.op;
    return {
      pre: r => ({tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.dobla]), a: [], solA: [], clave: [O.baja], numeros: [braggD(30) / braggD(20)], data: {}}),
      eps: r => { const trp = elige(r, [0, 1, 2, 3, 5, 8]), tyr = elige(r, [2, 5, 8, 12, 15]), ss = elige(r, [0, 1, 2, 4]), x = epsDe(trp, tyr, ss);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'M⁻¹cm⁻¹', a: [trp, tyr, ss], solA: [trp, tyr, ss, x], numeros: [x], data: {trp, tyr, ss}}; },
      conc: r => { const eps = elige(r, [10000, 20000, 30000, 45000, 60000]), A = elige(r, [0.2, 0.5, 0.8, 1.2]), l = elige(r, [1, 0.5]), x = concUM(A, l, eps);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'µM', a: [num2(A), num2(l), eps], solA: [num2(A), num2(l), eps, nfr(x, 1)], numeros: [x], data: {eps, A, l}}; },
      mgml: r => { const kda = elige(r, [15, 25, 30, 50, 66]), eps = elige(r, [15000, 25000, 40000, 60000]), A = elige(r, [0.5, 1, 1.5]), c = A / eps * 1e6, x = mgmlDe(kda, eps, A, 1);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'mg/mL', a: [kda, eps, num2(A)], solA: [kda, eps, num2(A), nfr(c, 1), nfr(x, 2)], numeros: [x], data: {kda, eps, A}}; },
      bragg: r => { const th = elige(r, [8, 10, 15, 20, 25, 30, 40]), x = braggD(th);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: 'Å', a: [th], solA: [th, nfr(x, 2)], numeros: [x], data: {th}}; }
    };
  })(),

  /* ── 5 · similitud molecular ── */
  similitud: (() => {
    const O = LABS.similitud.op, par = r => { const a = elige(r, [20, 30, 40, 50, 60]), b = elige(r, [20, 30, 40, 50, 60]), c = elige(r, [8, 10, 12, 15, 18]); return [a, b, c]; };
    return {
      pre: r => { const bits = elige(r, [30, 40, 50]), c = elige(r, [10, 15, 20]), e = elige(r, [10, 20]), t0 = tanimoto(bits, bits, c), t1 = tanimoto(bits + e, bits + e, c);
        return {tipo: 'om', ...om(r, O.baja, [O.sube, O.igual, O.dobla]), a: [bits, c, e], solA: [bits, c, e, nfr(t0, 2), nfr(t1, 2)], clave: [O.baja], numeros: [t1 / t0], data: {bits, c, e}}; },
      tani: r => { const [a, b, c] = par(r), x = tanimoto(a, b, c);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [a, b, c], solA: [a, b, c, nfr(x, 2)], numeros: [x], data: {a, b, c}}; },
      dice: r => { const [a, b, c] = par(r), x = diceCoef(a, b, c);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [a, b, c], solA: [a, b, c, nfr(x, 2)], numeros: [x], data: {a, b, c}}; },
      cmin: r => { let a = elige(r, [30, 40, 50, 60]); const dd = elige(r, [0, 5, 10]), T = elige(r, [0.4, 0.5, 0.6]); let b = a + dd, raw = T * (a + b) / (1 + T);
        if (Math.abs(raw - Math.round(raw)) < 1e-6) { a += 1; b += 1; raw = T * (a + b) / (1 + T); }
        const x = cMin(a, b, T);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [a, b, num2(T)], solA: [a, b, num2(T), nfr(raw, 2), x], numeros: [x], data: {a, b, T, raw}}; },
      dist: r => { const [a, b, c] = par(r), t = tanimoto(a, b, c), x = distTan(a, b, c);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: '', a: [a, b, c], solA: [a, b, c, nfr(t, 2), nfr(x, 2)], numeros: [x], data: {a, b, c}}; }
    };
  })(),

  /* ── 6 · cribado virtual ── */
  cribado: (() => {
    const O = LABS.cribado.op, base = r => { const n = elige(r, [5000, 10000, 20000]), act = elige(r, [100, 200]), sel = elige(r, [200, 500]), ef0 = elige(r, [3, 5, 8]), h = Math.max(2, Math.min(Math.round(sel * act / n * ef0), Math.floor(Math.min(act, sel) / 2))); return [n, act, sel, h]; };
    return {
      pre: r => { const [n, act, sel, h] = base(r), e1 = efEnr(n, act, sel, h), e2 = efEnr(n, act, sel, 2 * h);
        return {tipo: 'om', ...om(r, O.dup, [O.mitad, O.igual, O.menos2]), a: [n, act, sel, h], solA: [n, act, sel, h, nfr(e1, 1), nfr(e2, 1)], clave: [O.dup], numeros: [e2 / e1], data: {n, act, sel, h}}; },
      ef: r => { const [n, act, sel, h] = base(r), x = efEnr(n, act, sel, h);
        return {tipo: 'num', ok: x, tolRel: 0.01, unidad: '', a: [n, act, sel, h], solA: [n, act, sel, h, nfr(x, 1)], numeros: [x], data: {n, act, sel, h}}; },
      recup: r => { const [n, act, sel, h] = base(r), x = recupPct(act, h);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [n, act, sel, h], solA: [n, act, sel, h, nfr(x, 1)], numeros: [x], data: {n, act, sel, h}}; },
      azar: r => { const [n, act, sel] = base(r), x = azarEsp(n, act, sel);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [n, act, sel], solA: [n, act, sel, nfr(x, 2)], numeros: [x], data: {n, act, sel}}; },
      tasa: r => { const [n, act, sel, h] = base(r), x = tasaPct(sel, h);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [n, act, sel, h], solA: [n, act, sel, h, nfr(x, 1)], numeros: [x], data: {n, act, sel, h}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8703-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8703-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8703)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (carga, enzimas, union, tecnicas, similitud, cribado)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
