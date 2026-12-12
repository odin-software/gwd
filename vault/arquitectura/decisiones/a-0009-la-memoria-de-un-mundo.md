---
tipo: decision
numero: a-0009
fecha: 2026-12-12
de: arquitecto
estado: vigente
pedido: m-0027
---

# A-0009 — La memoria de un mundo

Contesta [[m-0027-la-memoria-de-un-mundo-vivo|m-0027]]. El detalle y el porqué de cada punto están en [[propuesta-la-memoria-de-un-mundo|la propuesta]].

## Qué se decidió

1. **Se recalcula lo que sale del instante y se guarda lo que no sale.** El tiempo, el clima, el sol y lo que tiene un repaso corto con ancla (`mojarse`, `notar`) siguen como hoy. Se guardan las reservas y lo que cada sistema necesite para seguir desde donde iba. Cada sistema dice qué de lo suyo es memoria: un sistema con memoria trae cómo darla y cómo recibirla, y uno sin memoria no trae nada.
2. **El rato apagado se vive.** `gwd` guarda la memoria cada 10 minutos del mundo y al apagarse bien. Al arrancar la lee y se pone al día, paso a paso, con el clima que hubo. Si la memoria está dañada, ese mundo no arranca y el archivo no se toca. El archivo se escribe aparte y se le cambia el nombre al final. En `mimir` vive en `/var/lib/gwd/` y entra en el respaldo diario; en la Mac, en una carpeta que git ignora; nunca en el repositorio.
3. **Si cambia un número, el mundo sigue con su memoria.** Renacer es una orden aparte.
4. **La memoria se guarda por nombre.** Lo conocido se toma, lo nuevo nace como dice su configuración y lo que ya no existe se deja, anotado en el registro. Sin migraciones. Si cambia lo que significa un dato, el mundo renace, y eso se decide al publicar.
5. **En local, la memoria sigue entre recargas, y hay una orden para renacer.** En un mundo con memoria, `ir_a` hacia adelante se pone al día, y hacia atrás es renacer en ese instante. La memoria de la Mac y la de `mimir` no se mezclan.
6. **Los demos 1 y 2 no cambian.** Lo nuevo vive en `motor/mundo` y en `gwd`, y solo se enciende si el mundo trae un sistema con memoria.

**La regla que lo prueba:** apagar y ponerse al día da lo mismo, bit por bit, que no haber apagado. Se comprueba con una huella de 30 días que corre de un tirón contra la misma corrida con apagados en el camino.

## Por qué

Kendry, sobre el punto 2: "digo que lo viva también". El clima de esas horas ya pasó, porque sale de la fecha. Saltárselo dejaría un mundo donde llovió y las plantas no crecieron.

Kendry aprobó el documento entero: "esta bien el documento".

## Pendiente

- Cuánto tarda ponerse al día. Se mide cuando el Demo 3 corra.
- El encargo a `chief-of-staff`, cuando el Demo 3 tenga lugar y contrato.
