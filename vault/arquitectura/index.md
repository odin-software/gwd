---
tipo: indice
sesion: arquitecto
---

# Arquitectura — índice

La wiki de la sesión `arquitecto` ([[d-0029-una-pestana-para-la-arquitectura|D-0029]]): cómo se organiza el software de GWD por dentro. Qué piezas tiene GWD lo decide `master` con Kendry; aquí se decide cómo se organizan. El código lo escribe `chief-of-staff`.

## Hoy

- [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] — 2026-12-09. Un repositorio; el motor vive dentro del Demo 1 y el Demo 2 lo usa desde allá.

## Propuestas

- [[propuesta-el-motor-aparte-de-los-demos|El motor, aparte de los demos]] — 2026-12-09. Aprobada: es A-0002.

## Decisiones

Las de esta sesión van en `decisiones/`, numeradas `a-NNNN`.

- [[a-0001-como-se-enchufa-una-variante|A-0001 — Cómo se enchufa una variante de una regla]] — 2026-12-09. Baja D-0030 al código: `"manera"` en la configuración, lista fija en el paquete del sistema, mismos datos que el sistema; se construye con la primera variante real.
- [[a-0002-el-motor-aparte-de-los-demos|A-0002 — El motor, aparte de los demos]] — 2026-12-09, aprobada por Kendry. Encargos [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] (`chief-of-staff`, después de m-0019) y [[a-0002-las-piezas-de-vista-al-motor|a-0002]] (`visual`).

## Para mirar más adelante

- La pizarra solo guarda números; el Demo 2 manda el texto como número de orden. Ver si aguanta con un tercer demo con entes.
- Dónde caen las piezas del [[ecosistema|ecosistema]] (el terrario, el cuaderno de campo, la landing…). La nota sigue en conversación entre `master` y Kendry; espero a que la cierren.
- **Un mundo, cada vez más solo su configuración** ([[d-0031-gwd-es-primero-para-kendry|D-0031]]). Hoy un demo es configuración más código: `armar` (qué sistemas lleva y en qué orden) y un servidor con las rutas de su contrato. Los dos pasos que lo acercan, cuando un tercer demo muestre qué se repite: que la lista de sistemas sea parte del archivo del mundo, y que un servidor del motor sirva cualquier contrato descrito como datos. A-0002 no estorba a ninguno de los dos; no se construyen por adelantado (D-0022).
