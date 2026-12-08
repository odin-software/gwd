---
tipo: decision-visual
numero: 7
fecha: 2026-11-29
demo: 1
elemento: cielo
estado: reemplazada por v-0008
propuso: Claude (sesión `visual`)
aprobo: Kendry
---

# V-0007 — Las nubes son volúmenes con pocos tonos

> Reemplazada el 2026-12-07 por [[v-0008-las-nubes-se-dibujan-en-un-shader|V-0008]]: las nubes van en un shader, con luz suave.

## Qué se decidió

Las nubes del [[cielo|cielo]] son **volúmenes de verdad, sombreados en dos o tres bandas**, como en Tchia (opción B de la [[lamina-nubes|lámina de nubes]]).

- Se arman con **racimos de esferas**.
- Las **bases son planas**: los racimos se cortan por abajo a la misma altura, como en las fotos de Kendry.
- Las ilumina **el sol del contrato**: blancas a mediodía, encendidas al atardecer, con el borde brillante cuando el sol está detrás. La sombra es gris azulado, teñida del cielo.
- **Las torres crecen** agregando esferas hacia arriba, cuando el contrato diga que hay torres ([[v-0002-que-clase-de-nube-hay|encargo v-0002]]).

## Por qué

- La luz es lo que más importa en esta vista ([[v-0004-3d-casi-plano-con-luz-de-sol|V-0004]]). Con volúmenes, la luz de cualquier hora sale bien sola. Con recortes planos habría que pintar cada caso a mano.
- Una torre tiene que poder crecer. Un recorte plano no crece.
- Sigue viéndose casi plano porque el sombreado va por bandas.

## Lo que se descartó

- **Recortes planos de dos tonos** (The Witness, Firewatch): no reaccionan al sol y no crecen.
- **Línea** (Sable): la escena no tiene líneas.

## Lo que dijo Kendry

> "Sí, vamos con la B."
