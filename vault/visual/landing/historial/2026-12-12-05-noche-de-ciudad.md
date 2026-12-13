# La noche de una ciudad, no azul marino

2026-12-12 · Kendry, sobre las [[referencias-noche|referencias de la noche]]: "Dale con tu recomendacion".

**Qué se veía mal.** De noche, el cielo de la portada era azul marino y estaba lleno de estrellas. En las fotos de ciudad, arriba es negro pardo y se aclara hacia la ciudad; las estrellas son 5 o 6 como mucho, y las nubes bajas son lo más claro del cielo, alumbradas desde abajo. Medido a las 21:00, arriba a la derecha: antes (1, 17, 43), que es azul; después (12, 6, 3), negro pardo.

**Qué se cambió.**
- Cada lugar tiene ahora un número, `ciudad` (de 0 a 1): cuánta luz echa la ciudad al cielo. Santo Domingo tiene 1; Tucson, 0.3 (las afueras de una ciudad que cuida su cielo, sin verificar).
- Con ciudad, la noche arriba es negro pardo, el horizonte tira a cálido y las nubes, a un gris cálido.
- Con ciudad, quedan unas diez veces menos estrellas.
- La luz fija de la luna es apenas fría, en vez de azul: en la ciudad, a los techos los alumbran más las ventanas.
- Con luz de día no cambia nada.

Un tropiezo: con colores muy saturados, el cielo entero salía café anaranjado. A tan poca luz, el tone mapping y el paso a sRGB borran el canal más débil, así que los colores de la noche tienen que ser casi neutros para que se vean pardos y no naranjas.

![[noche-de-ciudad.jpg]]
*21:00. Izquierda, antes; derecha, después.*

Falta la luna de verdad, que viene en el contrato v4 con [[m-0029-la-luna-y-el-cielo-de-noche|m-0029]], y las estrellas reales, que esperan la investigación.

**Estado:** aprobado y publicado (Kendry, 2026-12-12: "Si, manda eso a prod y seguimos").
