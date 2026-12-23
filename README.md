# umh8703 · Ingeniería de proteínas y modelado molecular

Laboratorios interactivos de **Ingeniería de proteínas y modelado molecular** (UMH 8703, obligatoria, 5 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8703/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `carga`, `enzimas`, `union`, `tecnicas`, `similitud` o `cribado`).

> *English summary.* Six interactive labs supporting Protein Science and molecular modelling (net charge and isoelectric point; Michaelis–Menten kinetics and competitive inhibition; protein–ligand binding with Kd, ΔG and kinetic constants; absorbance at 280 nm and Bragg's law; molecular similarity with the Tanimoto and Dice coefficients; virtual screening and enrichment). Each follows predict → experiment → explain → practise. All data are simulated; challenges are generated and marked by code; each simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not write or mark the short modelling essay and does not replace modelling software.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Carga | Calcular la carga de un péptido y su punto isoeléctrico | Carga neta, porcentaje cargado de un grupo, pI y cambio de carga con el pH |
| Enzimas | Entender la saturación y la inhibición competitiva | Velocidad de Michaelis y Menten, sustrato para una fracción de Vmax, kcat / Km e inhibición |
| Unión | Pasar de las constantes cinéticas al Kd y a la energía libre | Ocupación, ΔG, Kd a partir de kon y koff y −TΔS |
| Técnicas | Medir una proteína y su cristal | ε280, concentración molar y másica y distancia entre planos (Bragg) |
| Similitud | Comparar huellas moleculares | Tanimoto, Dice, bits comunes mínimos y distancia |
| Cribado | Juzgar un cribado virtual frente al azar | Factor de enriquecimiento, activos recuperados, aciertos esperados por azar y tasa de aciertos |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

La descripción y el resultado de aprendizaje de la ficha UMH (RA 1) y los objetivos y la evaluación del programa de la Università del Piemonte Orientale (FA0529, en italiano) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8703, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el resultado de aprendizaje de la ficha UMH (buscar y validar dianas para compuestos destinados al cuidado de la piel) y los objetivos del programa UPO (propiedades de las proteínas, técnicas biofísicas de interacción proteína-ligando, similitud de compuestos y cribado virtual), solo en su parte de cálculo y razonamiento que se puede practicar sin un caso real.
- **No cubre** la estructura tridimensional, el plegamiento, el acoplamiento (docking), la dinámica molecular, los farmacóforos, los estudios de casos (daño y reparación del ADN, estrés oxidativo), la proteostasis ni el uso de programas de modelado, y **no escribe, no esquematiza ni corrige el breve ensayo** de modelado ni el examen de opción múltiple: la nota combina ambos (4/5 y 1/5) y cada estudiante los prepara con los libros (Lesk; Berg, Tymoczko y Stryer; Kukol; Brown) y las clases.
- **No hay** datos de proteínas ni de ligandos reales: los ejemplos son ficticios. Los pK de referencia, la cinética de Michaelis y Menten, ΔG = RT ln Kd, la estimación de ε280, la ley de Bragg y los coeficientes de similitud son **modelos docentes**: no sustituyen un experimento, un programa de modelado ni el criterio del profesorado.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y un resultado de aprendizaje (RA 1), sin objetivos, unidades, horas ni evaluación, y figura como no validada; el programa UPO está en inglés y en italiano e incluye dos módulos (proteínas y modelado molecular).

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos simulados: sirven para razonar y practicar el cálculo, no para caracterizar, diseñar ni validar una proteína, un ligando o un cribado reales.
- Cada grupo ionizable se trata de forma independiente con pK de referencia simplificados (en una proteína real el entorno los desplaza); la inhibición es competitiva y reversible con una sola enzima; ε280 se estima a partir de la composición de la proteína desplegada; el factor de enriquecimiento depende de la biblioteca y de cómo se definen los activos.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (carga neta y punto isoeléctrico, Michaelis y Menten e inhibición, Kd y ΔG, ε280 y ley de Bragg, Tanimoto y Dice, factor de enriquecimiento, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Pace et al. (1995) doi:10.1002/pro.5560041120 · Johnson y Goody (2011) doi:10.1021/bi201284u · Freyer y Lewis (2008) doi:10.1016/S0091-679X(07)84004-0 · Willett et al. (1998) doi:10.1021/ci9800211 · Bajusz et al. (2015) doi:10.1186/s13321-015-0069-3 · Truchon y Bayly (2007) doi:10.1021/ci600426e · Kitchen et al. (2004) doi:10.1038/nrd1549 · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Alberto Massarotti ([0000-0001-9306-8845](https://orcid.org/0000-0001-9306-8845), responsable de la asignatura, Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. Alberto Massarotti (ORCID 0000-0001-9306-8845, afiliación UPO en ORCID, confianza alta) figura como responsable de la asignatura en el programa UPO y se incluye como coautor: conviene que confirme su conformidad para publicar bajo MIT. Riccardo Miggiano (ORCID 0000-0002-2159-3314, afiliación UPO en ORCID, confianza alta) consta como docente y no se incluye como coautor sin su conformidad. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25584064.svg)](https://doi.org/10.5281/zenodo.25584064)

Borrás Rocher, F. y Massarotti, A. (2026). *umh8703: interactive labs for protein science and molecular modelling (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25584064 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25584065. Los metadatos de cita están en `CITATION.cff`.
