---
titulo: La lluvia
tipo: elemento
demo: 1
estado: en-curso
orden: 2
resumen: Que se distinga no llueve, llovizna y aguacero, y que el aguacero se vea llegar, caer y pasar.
---

# La lluvia

Segundo elemento del Demo 1. Kendry lo escogió el 2026-12-08 ("dale, vamos con la lluvia"), después de que Claude revisara qué tan bien enseña la vista cada dato del contrato: la lluvia era de lo más flojo, y el aguacero es el momento en que más se ve trabajar el sistema.

## Qué tiene que dejar notar

De la tabla de la [[direccion|dirección]]:

- **Si llueve, llovizna o aguacero.** La lluvia, el muro mojado y lo lejano que se borra.
- **La época**, en parte: cuánta lluvia hay.

El dato es `lluvia`, en milímetros por hora ([[demo-01-contrato|contrato]]), leído con las clases de la OMM: ligera (menos de 2.5), moderada (2.5 a 10), fuerte (10 a 50) y violenta (más de 50).

## Cómo es la lluvia en Santo Domingo

Lo que encontró la investigación del clima ([[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], preguntas 1 y 2):

- **Llueve de tarde**, de 13:00 a 19:00. La mañana es lo más seco.
- **Casi todo el tiempo que llueve, llueve poco**: la mediana es de 1 a 1.2 mm/h. El agua la traen pocos ratos fuertes.
- **Un aguacero fuerte sube rápido y baja despacio**: empieza flojo, pasa por fuerte y termina flojo. El rato fuerte dura una hora o menos, dentro de un episodio de 2 o 3 horas.

## Cómo se ve hoy

La lluvia sigue siendo la de la maqueta: rayas que caen delante de la cámara.

| 15:20, moderada (2.8 mm/h) | 15:40, fuerte (28 mm/h) | 16:10, ligera (0.2 mm/h) |
|---|---|---|
| ![[lluvia-v0-15h20.jpg]] | ![[lluvia-v0-15h40.jpg]] | ![[lluvia-v0-16h10.jpg]] |

Lo que Claude ve:

1. **La llovizna y la lluvia moderada no se ven.** A las 15:20 y a las 16:10 solo se nota el cielo gris.
2. **El aguacero son rayas parejas encima de la imagen**: todas del mismo tamaño, como si estuvieran a la misma distancia. La lluvia de verdad se ve como capas, más finas y más juntas a lo lejos, hasta volverse una cortina gris.
3. **Con el aguacero, la ciudad sigue clara y verde.** Los árboles de adelante conservan su verde de día soleado. Un aguacero apaga la luz y le quita contraste a todo.
4. **En el pico se ven pedazos de cielo azul.**
5. **No se ve llegar.** La lluvia se prende de golpe, sin cortina que se acerque.
6. **El muro no se moja.** Desde el 2026-12-08 el contrato (versión 2) trae `mojado`, de 0 a 1, y el día de ejemplo ya tiene esa columna ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). Lo deja el sistema de mojarse, no el clima. La vista todavía no lo lee (`datos.js`).

## Referencias

[[referencias-lluvia|Referencias de la lluvia]]: catorce imágenes, con lo que Claude ve en ellas. Falta que Kendry diga qué le gusta de cada una.

## Estado

- Antes: `recursos/visual/demo-01/lluvia/pruebas/lluvia-v0-*.jpg`.
- Referencias escogidas por Kendry: Manhattan, Tobago y el chubasco de Brisbane. Lo que tiene que sentirse es la distancia.
- **La lluvia de lejos**: contestada por `master` con `lluvia_cerca` (contrato versión 3, [[v-0003-la-lluvia-de-lejos|v-0003]]).
- **Primera versión** ([[2026-12-08-01-la-lluvia-se-ve-de-lejos|historial]]): cortinas de cada aguacero, el gris que borra lo lejano y apaga la luz, rayas finas solo cerca. Para que Kendry la mire.
- Kendry, 2026-12-08: la cortina lejana "se ve como muy abajo"; lo demás, "todo bien". Arreglado: la cortina cuelga de una nube cargada y oscura.
- **El muro mojado**, primera versión ([[2026-12-08-02-el-muro-se-moja|historial]]): se moja en gotas y franjas desde arriba y se seca en parches, arriba primero.
- **Aprobada**, 2026-12-08: [[v-0010-la-lluvia-se-ve-de-lejos-y-moja-el-muro|V-0010]]. Kendry: "Sí."

### Reglas

- **La lluvia se ve como velo, no como rayas.** Las rayas, finas y solo cerca; la llovizna no hace rayas.
- **Cada aguacero está donde dice el contrato**; la vista solo pone su tamaño y su forma.
- **Una cortina siempre cuelga de una nube que se ve de lluvia**: cargada y oscura por debajo. Si no, se lee como humo (Kendry).
- **Gris frío**, sin el pardo de Bangalore.
- **Mojado es el mismo color, más oscuro y más intenso.** Nada azul sobre el rojo mojado: lo vuelve morado.
- **Nada se moja ni se seca parejo**: se moja en gotas y franjas desde arriba; se seca en parches, arriba primero.
