---
tipo: decision
numero: a-0001
fecha: 2026-12-09
estado: vigente
propuso: Claude (arquitecto)
decidio: arquitecto, por encargo de D-0030
---

# A-0001 — Cómo se enchufa una variante de una regla

Baja al código el tercer escalón de [[d-0030-numero-curva-o-variante|D-0030]]: otra manera de hacer una regla, que la configuración escoge.

## Qué se decidió

1. **La configuración la escoge por nombre.** En el bloque de la regla va `"manera": "<nombre>"`, junto a los números de esa manera. Si no está, vale la manera de siempre, así que los mundos de hoy no cambian. Ejemplo: `"precipitacion": { "manera": "nieve", ... }`.
2. **La variante vive en el paquete de su sistema**, al lado de la manera de siempre, y cumple la misma interfaz pequeña de esa regla. El sistema guarda una lista fija de sus maneras (nombre → cómo se arma). Nada se carga desde fuera ni se registra en otro paquete.
3. **Un nombre que no existe es un error al cargar el mundo**, igual que un campo mal escrito hoy (`LeerJSON` no acepta nombres desconocidos).
4. **Una variante lee y deja los mismos datos que su sistema.** El contrato no depende de la manera. Si una "variante" necesita dejar o leer otros datos, no es una variante: es otro sistema ([[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]).
5. **Agregar una manera no cambia las demás.** Cada una tiene sus pruebas, y las huellas de los mundos que no la usan siguen iguales bit por bit.
6. **El mecanismo se construye con la primera variante de verdad**, no antes. Hoy no hay ninguna: el primer caso de D-0030 es una curva ([[m-0019-el-corte-del-aguacero-por-hora|m-0019]]), escalón 2.

## Por qué

- **Lo más simple que deja escoger desde la configuración.** Un nombre en el JSON y una lista fija en el código se leen de un vistazo: abriendo el paquete del clima se ve cuántas maneras de clima hay. Es la defensa contra el riesgo que vio `master` en D-0030: que "el sistema de clima" deje de poder decirse.
- **Sin plugins.** Cargar código desde fuera o registrarlo desde otros paquetes esconde qué maneras existen y rompe la garantía de que una fecha da siempre lo mismo en cualquier máquina.
- **El punto 4 traza la raya** entre "otra manera de hacer la regla" y "otro sistema", para que las variantes no se vuelvan una puerta trasera.
- **El punto 6 sigue a D-0022:** no se diseña por adelantado. Se fija la forma ahora, que cuesta poco, y el código cuando haga falta.

## Qué la haría cambiar

Que la primera variante real no quepa en una interfaz común con la manera de siempre. Entonces se mira de nuevo con ese caso enfrente.
