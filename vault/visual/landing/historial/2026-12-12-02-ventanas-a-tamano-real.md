# Las ventanas de la ciudad, a tamaño real

2026-12-12 · Kendry: lo último de la landing antes del Demo 3 es "que los edificios se pulan un poquito". Este es el primer paso.

**Qué se veía mal.** Cada tipo de edificio (casa, edificio, torre) tenía una sola textura de ventanas, y esa textura se estiraba sobre la caja completa, midiera lo que midiera. Así, una torre ancha tenía ventanas enormes y una flaca las tenía apretadas. Las torres cortas tenían 18 pisos de un metro y medio, y las altas, de casi cuatro. Eso es lo que más las hacía ver de juguete.

**Qué se cambió.** La textura ahora se repite a tamaño real: un piso mide 3 m; un paño, 3.8 m en las casas, 3.6 m en los edificios y 3.2 m en las torres. Cada caja cuenta sus pisos y sus paños enteros, así que ninguna ventana queda cortada en el borde. De noche, las ventanas encendidas siguen las mismas medidas.

Por el camino apareció un tropiezo: three.js guardaba un solo programa para las tres fachadas, porque las tres usan la misma función para cambiar el shader, y las torres salían con la cuadrícula de las casas. Ahora cada fachada lleva su propia clave.

![[ventanas-a-tamano-real.jpg]]
*Arriba, antes; abajo, después (16:00).*

**Estado:** aprobado (Kendry, 2026-12-12: "si, aprobados").
