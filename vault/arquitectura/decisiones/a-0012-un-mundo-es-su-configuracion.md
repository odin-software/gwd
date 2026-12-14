---
tipo: decision
numero: a-0012
fecha: 2026-12-13
de: arquitecto
estado: vigente
---

# A-0012 — Un mundo es su configuración

Sigue de [[d-0031-gwd-es-primero-para-kendry|D-0031]]. El detalle y el porqué de cada punto están en [[propuesta-un-mundo-es-su-configuracion|la propuesta]].

## Qué se decidió

1. **La lista de sistemas va en el archivo del mundo.** `demo.json` dice qué sistemas lleva el mundo, en qué orden y con qué archivo cada uno. El motor tiene un catálogo con el nombre de cada sistema y cómo se construye. `armar` deja de existir en los demos: queda uno solo, en el motor.
2. **El pegado pasa a los sistemas:**
   - `por_cada` arma un sistema por cada cosa de una clase;
   - cada sistema lee del archivo de entes solo lo suyo;
   - cada uno revisa al construirse lo que le toca, con el lugar y el tiempo en la mano.
3. **El contrato es también un archivo**, que dice campo por campo qué nombre de la pizarra va a qué dato y con cuántos decimales. El servidor del motor lo lee, y `DatosDe` deja de existir en los demos. El contrato sigue siendo de `master`: la nota manda, y el archivo dice lo mismo.
4. **Va en este orden:**
   - primero [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]];
   - después el punto 1 con el 2;
   - al final el 3.

   Las huellas de los tres demos dan igual en cada paso.

## Por qué

Con tres demos ya se ve qué se repite al armar un mundo, y las huellas hacen segura la mudanza. Así el Demo 4 nace solo con configuración, y es la prueba de que funciona.

Kendry, a la pregunta de si se hacía ahora o con el Demo 4: "si".

## Encargo

[[a-0020-un-mundo-es-su-configuracion|a-0020]] a `chief-of-staff`.
