---
titulo: Los árboles se doblan con el viento
fecha: 2026-12-08
elementos: viento
antes: copas-v2-diferencia-entre-cuadros.jpg
despues: copas-v3-diferencia-entre-cuadros.jpg
---

# Los árboles se doblan con el viento

Kendry, con dos capturas: "las palmas están funcionando muy bien y las ropas se mueven muy bien también... Lo que no está bien es todos los otros árboles: el viento lo que hace es que simplemente cambia o fliquerea muchísimo más los colores de las matas."

## Qué se veía mal y por qué

- **El árbol entero se corría de lado**, sin deformarse, unos centímetros. No se lee como viento: se lee como nada. Las palmas y la ropa sí funcionaban porque se doblan.
- **Las manchas de ráfaga corrían a la velocidad del viento**, unos 5 m/s, sobre manchas de 6 m. Cada copa se aclaraba y se oscurecía una vez por segundo: era un parpadeo.

## Qué se cambió

- **La copa se dobla en su shader**, en el espacio del mundo: se inclina hacia donde sopla, más arriba que abajo, con un vaivén lento propio de cada árbol.
- **Los grupos de hojas se mueven cada uno a su ritmo**: una onda chica y más rápida recorre la copa.
- **Las ráfagas son bandas anchas** que cruzan la ciudad más despacio que el viento (c2). Por donde pasan, los árboles se doblan más, y el borde de donde sopla se aclara un poco, la mitad que antes.
- El patrón de luz y de color se calcula antes de doblar: se queda pegado a la copa.

## Lo que cambia entre cuadros, con viento de 20 km/h

![[copas-v3-diferencia-entre-cuadros.jpg]]

Ahora son contornos, la copa que se dobla, y no manchas de color. Compárese con [[2026-12-08-05-copas-quietas-y-palmas|la entrada anterior]].

![[copas-v3-se-doblan.jpg]]

Dos cuadros con 1.2 s de diferencia: la cúpula del centro y las de abajo cambian de forma; sus manchas quedan iguales.

**Regla nueva:** el viento se ve en la forma, no en el color. Lo que el viento le hace al color (el envés) va atado a cuando la forma se mueve.

Estado: aprobado por Kendry, [[v-0011-el-viento-se-ve-en-la-forma|V-0011]].
