---
tipo: decision
numero: a-0007
fecha: 2026-12-11
estado: reemplazada por A-0008 (2026-12-11)
propuso: Claude (arquitecto)
decidio: arquitecto, a pedido de Kendry (por `master`)
---

# A-0007 — La ventana de los demos en gwd.systems

Kendry quiere enlazar los demos desde la página. Es la **ventana** de [[a-0006-que-se-despliega-y-donde|A-0006]]: el mismo mundo, para mirar, sin órdenes. Qué se muestra de cada demo (por ejemplo, si va algo del taller) lo deciden `master` y Kendry. Aquí va cómo se publica.

## Qué se decidió

1. **Cada demo se publica como su vista, estática, en gwd.systems:** `/demos/demo-01/` y `/demos/demo-02/`. Mismo sitio, mismo certificado, mismo workflow y misma llave que la página: la unidad que se publica es el sitio.
2. **Las vistas ya piden días enteros** (`/dia`, `/dia-cerca`, `/dia-cosas`, `/dia-entes`) y los interpolan; del servidor solo toman el reloj. La ventana es una **tercera fuente**, junto a `sim` y `ejemplo`: lee los mismos días de archivos y lleva su propio reloj a la hora del lugar. No hay servidor ni `/orden`.
3. **Los días de todo el sitio van en `/dias/<demo>/<serie>/AAAA-MM-DD.csv`**, donde `<serie>` es el nombre de la ruta (`dia`, `dia-cerca`, `dia-cosas`, `dia-entes`). Cada archivo es byte por byte lo que da esa ruta para esa fecha. La portada pasa de `/dias/AAAA-MM-DD.csv` a `/dias/demo-01/dia/AAAA-MM-DD.csv`.
4. **Cada demo saca sus días con su propio `cmd/dias`**, que escribe todas sus series. El de Demo 1 ya existe ([[a-0005-los-dias-de-la-portada|A-0005]]); se le suma `dia-cerca`, y el Demo 2 tiene el suyo.
5. **Tucson en la portada lee `/dias/demo-02/dia/`**, el cielo de la simulación del Demo 2. Su clima corre todo el año, aunque el demo solo lleve entes de abril a septiembre. Así, el cielo (`dia`) sale para cualquier fecha cuando [[m-0021-el-ano-entero-de-tucson|m-0021]] deje la configuración del año entero. Las series de cosas y entes, solo en la temporada. *(2026-12-11: el servidor del Demo 2 abre `/dia` y `/dia-cerca` a todo el año, que son el cielo. Fuera de la temporada, `/dia-cosas` y `/dia-entes` dan un CSV de solo cabecera, que quiere decir "no se simula". Así la vista no tiene que saber de temporadas, y cada archivo sigue igual a su ruta.)* La configuración de Tucson sigue viviendo en el Demo 2 ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]).
6. **Hasta entonces, Tucson no pinta cielo inventado** (pedido de Kendry por `master`). Cómo se ve mientras tanto lo decide `visual`.
7. **Se publica solo lo que la vista sirve:** su HTML, JS y CSS, y `/motor/vista/`. Nunca `LEEME.md`, `herramientas/`, `pruebas/`, `prueba-*` ni `servir.sh`. La lista blanca (`comprobar-dist.sh`) se abre solo para eso.
8. **Los demos no salen hasta que `master` diga qué se muestra.** El workflow los arma, pero con un interruptor (`GWD_DEMOS: "0"`) apagado por defecto. Por la URL se llegaría aunque no haya enlace, así que no basta con no enlazarlos.

## Por qué

- **Las vistas ya estaban casi listas para esto:** piden días enteros y no dependen del servidor más que para el reloj. Una fuente más es un cambio chico, y lo de la simulación es el mismo `cmd/dias` que ya funciona.
- **Una sola forma de nombrar los días para todo el sitio:** la portada, Tucson y las ventanas leen lo mismo, con el nombre de la ruta que ya existe.
- **Si en la ventana hay controles, son del navegador de cada quien:** cambiar el ritmo o ir a otra fecha mueve su propio reloj sobre días ya calculados. Nadie toca el mundo de otro, así que no es intervenir ([[d-0003-quien-mira-nunca-interviene|D-0003]]). Si se ofrecen, lo decide `master`.

## Lo que queda para `master` y Kendry

- Qué se muestra de cada demo, y si va algún control.
- Qué ve quien abre el Demo 2 fuera de abril a septiembre.

## Cómo se hace

- [[a-0007-los-dias-de-los-dos-demos|a-0007]], para `chief-of-staff`: el `cmd/dias` de los dos demos y el armado en el workflow.
- [[a-0008-la-ventana-en-las-vistas|a-0008]], para `visual`: la fuente de días en las dos vistas y en la portada, y Tucson sin cielo inventado.
