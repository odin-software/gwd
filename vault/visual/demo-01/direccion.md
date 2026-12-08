---
tipo: visual-direccion
demo: 1
fecha: 2026-11-29
estado: aprobada por Kendry, decisión por decisión
---

# Demo 1 — Dirección visual

Lo que tiene que saber quien construya la vista del [[demo-01-tiempo-y-clima|Demo 1]] sin haber estado en la conversación. Cada punto viene de una decisión aprobada por Kendry, enlazada. Lo que es propio de un elemento (el cielo, la lluvia...) va en su ficha, en `elementos/`.

## Qué se ve

- **Una azotea de Santo Domingo, sobre techos bajos**, con la de la casa de Kendry como referencia ([[v-0001-el-demo-1-se-mira-desde-una-azotea|V-0001]], fotos en [[referencias|Referencias]]).
- **Se mira más o menos al noroeste**, con el centro del cuadro hacia 310° y unos 65° de ancho ([[v-0003-la-vista-mira-al-noroeste|V-0003]]).
- **De cerca a lejos** ([[v-0002-el-encuadre-del-demo-1|V-0002]]):
  1. El muro terracota de la azotea, abajo. Se moja, se seca y cambia con la luz: es el testigo. (Se llama **el muro**. Antes las notas decían "pretil"; Kendry, 2026-12-08: "deja de llamarle pretil a esa vaina".)
  2. Techos y edificios de tres o cuatro pisos: tinacos negros, toldos verdes, rejas, aires acondicionados, antenas.
  3. Árboles y palmas, como [[decorado|decorado]]: se mueven con el viento, no crecen ni cambian con el año.
  4. La ciudad media: edificios de cuatro o cinco pisos, postes y cables.
  5. Las montañas: una franja baja, de 1 a 2 grados sobre el horizonte, a la izquierda del cuadro.
  6. El cielo: más de la mitad de la imagen.
- **Es inspiración, no copia**: nada que deje ubicar la casa de Kendry (ni la bomba de gasolina, ni las vallas, ni la obra).

## Cómo se ve

- **3D con la cámara fija**, a la altura de los ojos y con perspectiva ([[v-0004-3d-casi-plano-con-luz-de-sol|V-0004]]).
- **Casi plano**: color liso, sin texturas ni acabado pixel. La distancia se cuenta con color de atmósfera.
- **La luz es la del sol del contrato**, con sus sombras.
- **El cuidado va en el color, no en la geometría.** Una paleta cuidada para cada momento del día y del clima es lo que evita que se vea barato.
- **El cielo y las nubes son su propio elemento**: lo más difícil y lo que más se ve.

## Con qué se construye

- **Three.js en una página web**, en `demos/demo-01/vista/` ([[v-0005-el-medio-es-threejs-en-la-web|V-0005]], [[d-0015-el-demo-1-se-ve-en-una-pagina-web|D-0015]]).
- La vista **solo pinta lo que está en el [[demo-01-contrato|contrato]]**. Si a la imagen le falta un dato, se le pide a `master`; no se inventa. Pendientes conocidos: qué tan mojado está todo, qué tan claro está el aire, la lluvia que viene de lejos ([[que-le-falta-al-contrato-del-demo-1|¿Qué le falta al contrato?]]).
- Mientras no haya simulación, se pinta con el día de ejemplo.

## El taller

[[v-0006-el-taller-y-la-temperatura|V-0006]].

- Sin panel, la imagen es la pieza.
- Al mover el ratón aparece un panel en una esquina, que se esconde solo: fecha, hora, los ocho datos, pausa, velocidad, saltar a una fecha y una línea del día que se arrastra.
- **La temperatura solo aparece ahí, como número.** No se pinta.

## Lo que tiene que poder notarse

De la definición del demo. Cada elemento dice en su ficha cuál de estos cumple.

| Qué se nota | Dónde, en esta vista |
|---|---|
| La hora: madrugada, mañana, mediodía, tarde, noche | La luz del sol y sus sombras, el color del cielo, las ventanas encendidas de noche |
| La época: seca o de lluvias | Cuánta nube y cuánta lluvia; las torres de nubes de la tarde tierra adentro; la puesta del sol entra en el cuadro en verano y no en invierno |
| Si llueve, llovizna o aguacero | La lluvia, el muro mojado, lo lejano que se borra |
| Despejado o cubierto | El cielo y la luz |
| Si hay viento | Palmas, árboles, toldos, cables y nubes que se mueven |
