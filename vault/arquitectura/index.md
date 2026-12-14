---
tipo: indice
sesion: arquitecto
---

# Arquitectura — índice

La wiki de la sesión `arquitecto` ([[d-0029-una-pestana-para-la-arquitectura|D-0029]]): cómo se organiza el software de GWD por dentro. Qué piezas tiene GWD lo decide `master` con Kendry; aquí se decide cómo se organizan. El código lo escribe `chief-of-staff`.

## Hoy

- [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] — al día con `60d9b06` (2026-12-11). Un repositorio; el motor en `motor/`; cada demo solo compone; la landing en `landing/`.

## Propuestas

- [[propuesta-el-motor-aparte-de-los-demos|El motor, aparte de los demos]] — 2026-12-09. Aprobada: es A-0002.
- [[propuesta-donde-cae-la-landing|Dónde cae la landing de gwd.systems]] — 2026-12-11. Aprobada: es A-0004.
- [[propuesta-que-se-despliega-y-donde|Qué se despliega y dónde]] — 2026-12-11. Aprobada: es A-0006 (en parte reemplazada por A-0008).
- [[propuesta-un-servidor-de-gwd|Un servidor de GWD]] — 2026-12-11. Aprobada: es A-0008.
- [[propuesta-la-memoria-de-un-mundo|La memoria de un mundo]] — 2026-12-11, por m-0027. Aprobada: es A-0009.
- [[propuesta-donde-vive-la-visita|Dónde vive la visita a los mundos]] — 2026-12-13, por m-0038. Aprobada: es A-0010.
- [[propuesta-un-mundo-es-su-configuracion|Un mundo es su configuración]] — 2026-12-13, por D-0031. Aprobada: es A-0012.

## Decisiones

Las de esta sesión van en `decisiones/`, numeradas `a-NNNN`.

- [[a-0001-como-se-enchufa-una-variante|A-0001 — Cómo se enchufa una variante de una regla]] — 2026-12-09. Baja D-0030 al código: `"manera"` en la configuración, lista fija en el paquete del sistema, mismos datos que el sistema; se construye con la primera variante real.
- [[a-0002-el-motor-aparte-de-los-demos|A-0002 — El motor, aparte de los demos]] — 2026-12-09, aprobada por Kendry. Hecho: [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] (`chief-of-staff`, merge `f763087`) y [[a-0002-las-piezas-de-vista-al-motor|a-0002]] (`visual`, `b42026e`).
- [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003 — Lo que no cupo limpio en la mudanza del motor]] — 2026-12-09. Las seis dudas de a-0001; dos arreglos pendientes para la próxima vez que se toque ese código.
- [[a-0004-la-landing-vive-en-el-repositorio|A-0004 — La landing vive en el repositorio de GWD]] — 2026-12-11, aprobada por Kendry. En `landing/`; solo lo construido sale a gwd.systems. Hecho: [[a-0003-meter-la-landing-en-landing|a-0003]] (merge `60d9b06`) y [[a-0004-publicar-gwd-systems|a-0004]] (merge `d9eb45f`; falta lo de Kendry).
- ~~A-0005~~ reemplazada por A-0008. [[a-0005-los-dias-de-la-portada|A-0005 — Cómo le llegan los días a la portada]] — 2026-12-11, por D-0033. `cmd/dias` del Demo 1, un CSV por día igual a `/dia`, calculados al construir, un año por delante. Encargos [[a-0005-el-programa-que-saca-los-dias|a-0005]] (`chief-of-staff`) y [[a-0006-el-cielo-de-la-portada-desde-los-dias|a-0006]] (`visual`).
- [[a-0006-que-se-despliega-y-donde|A-0006 — Qué se despliega y dónde]] — 2026-12-11, aprobada por Kendry. Cuatro salidas; el taller nunca sale; lo público, estático mientras se pueda.
- ~~A-0007~~ reemplazada por A-0008. [[a-0007-la-ventana-de-los-demos|A-0007 — La ventana de los demos en gwd.systems]] — 2026-12-11. Las vistas en `/demos/demo-0N/`, con una fuente de días; los días en `/dias/<demo>/<serie>/`; Tucson lee los del Demo 2; los demos salen con `GWD_DEMOS`, cuando `master` diga qué se muestra. Encargos [[a-0007-los-dias-de-los-dos-demos|a-0007]] (`chief-of-staff`) y [[a-0008-la-ventana-en-las-vistas|a-0008]] (`visual`).

- [[a-0008-un-servidor-de-gwd|A-0008 — Un servidor de GWD]] — 2026-12-11, aprobada por Kendry (D-0034). Un solo `gwd` sirve la landing y los demos vivos; `-local` para meterles la mano y recarga al guardar; el mismo en `mimir`. Reemplaza A-0005, A-0007 y los puntos 1 a 3 de A-0006. Encargos [[a-0011-el-servidor-gwd|a-0011]] (`chief-of-staff`) y [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]] (`visual`).
- [[a-0009-la-memoria-de-un-mundo|A-0009 — La memoria de un mundo]] — 2026-12-12, aprobada por Kendry (m-0027). Se recalcula lo que sale del instante y se guarda lo demás, por nombre; el rato apagado se vive; un número nuevo no borra la memoria; los demos 1 y 2 no cambian.
- [[a-0010-donde-vive-la-visita|A-0010 — Dónde vive la visita a los mundos]] — 2026-12-13, aprobada por Kendry (m-0038). Lo común en `landing/` y lo de cada mundo con su demo; la lectura en `/mundos/<lugar>/`, que enmarca la vista; el panel lee de la vista, sin consultar. Encargos [[a-0016-la-visita-en-el-sitio|a-0016]] (`visual`) y [[a-0017-las-rutas-de-la-visita|a-0017]] (`chief-of-staff`).
- [[a-0011-lo-flojo-de-diciembre|A-0011 — Lo que quedaba flojo]] — 2026-12-13, de `arquitecto`. Un servidor de demo en el motor; el Demo 2 sin días enteros; una sola three.js servida por `gwd`; los lugares escritos una vez; se cierran los pendientes de A-0003. Encargos [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]] y [[a-0019-una-sola-three-js|a-0019]].
- [[a-0012-un-mundo-es-su-configuracion|A-0012 — Un mundo es su configuración]] — 2026-12-13, aprobada por Kendry (D-0031). La lista de sistemas va en el archivo del mundo, el pegado pasa a los sistemas y el contrato es un archivo; sin `armar` ni `DatosDe` en los demos. Encargo [[a-0020-un-mundo-es-su-configuracion|a-0020]], después de a-0018.

## Para mirar más adelante

- **Los lugares están escritos dos veces:** se arregla con A-0011 (a-0018 y a-0019).
- **Lo que no cupo del invierno de Tucson** ([[m-0021-el-ano-entero-de-tucson|m-0021]], 2026-12-11) es forma y lo deciden `master` y Kendry. Toca la arquitectura en dos casos: un desvío del día por época sería una curva (escalón 2 de D-0030), un cambio chico en `motor/clima` que vale para todos los mundos; la nieve sería la primera variante de verdad, y con ella se construye el mecanismo de [[a-0001-como-se-enchufa-una-variante|A-0001]].


- La pizarra solo guarda números; el Demo 2 manda el texto como número de orden. Ver si aguanta con un tercer demo con entes.
- Dónde caen las piezas del [[ecosistema|ecosistema]] (el terrario, el cuaderno de campo, la landing…). La nota sigue en conversación entre `master` y Kendry; espero a que la cierren.
- **Un mundo, cada vez más solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]). Hoy un demo es configuración más código: `armar` (qué sistemas lleva y en qué orden) y un servidor con las rutas de su contrato. Los dos pasos que lo acercan, cuando un tercer demo muestre qué se repite: que la lista de sistemas sea parte del archivo del mundo, y que un servidor del motor sirva cualquier contrato descrito como datos. A-0002 no estorba a ninguno de los dos; no se construyen por adelantado (D-0022).
