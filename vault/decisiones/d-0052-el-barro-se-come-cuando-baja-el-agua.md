---
tipo: decision
numero: 52
fecha: 2026-12-14
estado: vigente
propuso: Claude
aprobo: Kendry, en la sesión `master`
---

# D-0052 — El barro se come cuando baja el agua

## Qué se decidió

El ganso solo puede comer los bulbos del barro cuando el barro ya no está inundado. Mientras está muy mojado, los bulbos crecen pero no se alcanzan, y el ganso come pasto como antes.

- Se decide con un dato que el barro ya trae: su `mojado`. Por encima de un umbral, no se puede comer de él.
- El umbral es un número del mundo, provisional.
- Completa [[d-0051-los-bulbos-del-ganso|D-0051]]; no la reemplaza.

## Por qué

Con D-0051 construida ([[m-0042-los-bulbos-del-ganso|m-0042]]), `chief-of-staff` notó que el ganso comía del barro todo el año y no volvía a tocar el pasto, ni en las lluvias. El barro le servía siempre y el ganso se queda donde le sirve. El ganso de verdad come pasto y semillas mientras llueve y pasa a los bulbos en la seca ([[la-sabana-de-darwin|La sabana de Darwin]]).

Había dos arreglos:

1. Que el barro solo se pueda comer cuando baja el agua.
2. Que la comida diga de qué planta es y el ganso prefiera pasto verde cuando hay.

Claude recomendó el 1: usa un dato que ya existe, no pide una pieza nueva para un solo caso, y de paso el barro llega lleno a la seca en vez de gastarse todo el año. El 2 es más general y queda para cuando un segundo caso lo pida.

Kendry, el 2026-12-14, a "¿vamos con esa opción para el barro?": "si".

## Sin verificar

Que los bulbos solo se alcancen cuando la llanura se seca es de memoria de Claude. Anotado en [[por-investigar|Por investigar]].

## Qué falta

- Saber si cabe como configuración o pide forma: encargo [[m-0045-el-barro-se-come-cuando-baja-el-agua|m-0045]].
- El párrafo del Demo 3 en la landing, que depende de cómo quede.
