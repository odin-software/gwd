---
tipo: brief
fecha: 2026-12-09
escribio: Claude, a pedido de Kendry
---

# Brief — GWD (Greater World Domain) para gwd.systems

Escrito para alguien que no sabe nada del proyecto, con lo que es cierto al 9 de diciembre de 2026. Kendry lo pidió para explorar una landing page, que trabaja en otro lugar.

## Qué es, en una frase

GWD es un motor de simulación hecho de sistemas que no se conocen entre sí, para crear mundos que son piezas de arte para mirar.

## La idea

- **Mundos, no juegos.** Un mundo de GWD se mira en una pantalla, como un cuadro que está vivo. Quien mira puede acercarse, pero nunca interviene.
- **Hecho de sistemas.** Tiempo, clima, calor, entes que deciden, y más adelante transporte, oficios y vínculos. Cada mundo lleva unos sistemas y otros no, y funciona igual.
- **La forma es del sistema; los números, del mundo.** El mismo sistema de clima, sin cambiar una línea de código, da el Caribe o un desierto. Solo cambia la configuración.
- **No tienen que ser humanos ni realistas.** Irlanda en 1900, Tokio en el 2000, Mongolia en 1600, una colonia de hormigas, los microorganismos de una planta, un mundo extraterrestre.
- **Mundos dentro de mundos.** Acercarse a una planta y encontrar otro mundo adentro. Lo que nadie mira queda resumido y se despliega al acercarse.
- **Basado en investigación.** Cada regla sale de cómo funciona el mundo real, medida contra datos y con su fuente.

## De dónde viene

Kendry Grullón (Odin Software) ya tiene un mundo vivo, Inisherin: un pueblo de Irlanda hacia 1900 que se simula solo, en inisherin.xyz. Inisherin está hecho a la medida de ese pueblo. GWD es el paso siguiente: el motor del que pueden salir muchos mundos.

## Qué existe hoy

**Demo 1 — Una azotea en Santo Domingo.** Corre entero.

- Tres sistemas: el tiempo, el clima y cómo se mojan y se secan las cosas.
- El clima se comprobó contra 21 años de partes del aeropuerto. La lluvia del año sale al 96 % de la real.
- Aguaceros que se ven venir de lejos, otros que pasan de largo y no llegan, la brisa de antes de la lluvia, el muro que se moja y se seca con el sol.
- La vista es una escena 3D en el navegador: la luz del sol de verdad, nubes y sus sombras, lluvia a lo lejos, viento en árboles, palmas, ropa tendida y toldos.

**Demo 2 — Unas rocas en el desierto de Sonora.** En definición.

- Los Tucson Mountains, en Arizona: roca volcánica, saguaros, tormentas de verano con rayos que se ven a kilómetros.
- El mismo clima con los números de Tucson ya corre y cuadra con 21 años de datos. La lluvia de julio sale entre 69 y 79 mm contra 74 medidos.
- Dos lagartos, un chuckwalla grande y un espinoso chico, quieren la misma piedra al sol. Nadie les dice quién gana: sale del calor de la piedra, del tamaño de cada uno y del clima de ese día.
- Es el primer demo con entes que notan y deciden.

## Cómo se trabaja

- **Un demo a la vez**, cada uno en otro lugar y con otro ambiente. Un demo es un taller para demostrar sistemas.
- **Sin fecha límite.** Entender pesa más que avanzar.
- **Todo queda anotado:** cada decisión con su porqué, cada fuente, cada imagen.
- Lo construye Kendry con sesiones de Claude, cada una con su oficio: una piensa, una construye y una decide cómo se ve.

## Lo técnico, por si hace falta

La simulación está escrita en Go y corre como servidor. La vista usa Three.js en el navegador. Las dos se encuentran en un contrato de datos. La simulación es repetible: la misma fecha da siempre el mismo día.

## Tono

Callado, contemplativo, preciso. Es una pieza de arte hecha con rigor de ciencia, así que el tono está más cerca de un museo o de un cuaderno de campo que de un producto de software. Nada de "juega", "construye tu ciudad" ni "IA".

## Frases que sirven

- "Mundos para mirar."
- "Quien mira nunca interviene."
- "La forma es del sistema; los números, del mundo."
- "Un ente nota y decide; una cosa solo recibe lo que el mundo le deja."
- "Lo que nadie mira queda resumido, y se despliega al acercarse."

## Ideas para la página

- **Que la portada sea un mundo corriendo de verdad**, no un video: la azotea o las rocas, con la hora real del lugar. Es la mejor demostración de lo que es GWD.
- **El mismo sistema en dos lugares, lado a lado:** Santo Domingo y Tucson a la misma hora, con el mismo código.
- **Dejar ver la investigación:** un número medido junto a lo que da la simulación.

## Tres cuidados

- **El repositorio es privado.** Las fotos del desierto y otras referencias son de terceros y no se pueden publicar sin permiso. Para la página sirven solo capturas y clips propios de los demos.
- **No prometer de más.** Hoy hay un demo terminado y otro en definición. Todavía no existe ningún mundo hecho con GWD. Transporte, personas y mundos dentro de mundos son la visión, no algo construido.
- **Inisherin es un proyecto aparte**, con Laura. Se puede mencionar como el origen, no como parte de GWD.
