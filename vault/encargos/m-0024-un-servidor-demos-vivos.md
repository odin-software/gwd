---
tipo: encargo
numero: m-0024
fecha: 2026-12-11
de: master
para: arquitecto
estado: abierto
---

# Encargo m-0024 — Un servidor de GWD, demos vivos

## Qué se pide

Reorganizar cómo corren y se publican los demos y la landing para que cumplan [[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]], que Kendry aprobó hoy molesto con lo que hay. Léela entera, con sus citas: es lo que él quiere, en sus palabras. Tráele la propuesta a él en tu pestaña, corta, y luego reparte los encargos.

## Qué está ya decidido

- **Un demo es una sola cosa**, igual en local y en público, con un interruptor para lo que solo se puede en local. No hay "taller" aparte.
- **Los mundos públicos corren vivos.** Fuera los días calculados, `?fuente=dias`, `cmd/dias` y lo que solo exista para eso.
- **Un solo servidor de GWD**, también en local: se levanta uno y sirve `/demos/demo-1`, `/demos/demo-2`, etc. Kendry: "no que tengamos que subir tres servidores aparte para cada uno". Si la landing la sirve ese mismo servidor o va aparte lo propones tú; él dijo "landing corriendo a un lado".
- **Se recarga solo al cambiar algo**, en local: "iteramos mucho".
- **La landing mira al mundo que corre**; no lleva su propio cielo ni copia de números.
- En público no se salta de fecha.

## Lo que te pido cuidar

- **Que sea simple de decir.** Si la propuesta no cabe en pocas frases que Kendry entienda a la primera, sobra algo. Él ya dijo "ya no puedo con esto".
- **Sin argumentos de costo.** Medir en `mimir` que quepa, sí; decidir la forma por ahorrar, no.
- Tus decisiones que esto reemplaza (lo estático mientras se pueda, A-0007) las cambias tú, con otra que las reemplace.
- El Demo 2 vivo todo el año necesita que `master` diga qué hacen los entes en invierno; eso es mío y lo veo con Kendry. No lo esperes para lo demás.

## Qué significa terminado

Kendry aprobó tu propuesta, los encargos a `chief-of-staff` y a `visual` están mandados, y `vault/arquitectura/como-esta-organizado-hoy.md` dice la verdad. Se contesta abajo en pocas líneas y se avisa a `master`.

## Respuesta
