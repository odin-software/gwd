---
tipo: encargo
numero: m-0026
fecha: 2026-12-11
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0026 — Un pastizal con época seca: el lugar, su clima y quién come qué

## Qué se pide

Investigar dónde ocurre el Demo 3. Es investigación, no construcción. Como en [[m-0012-el-desierto-de-sonora|m-0012]], **la nota la va a leer Kendry para conocer el lugar**: español llano, contada como a quien nunca ha estado allí, con fotos donde ayuden (en `vault/recursos/`, con su autor) y las tablas después del relato.

## Lo que ya está decidido

- El Demo 3 es comer ([[d-0035-el-demo-3-es-comer|D-0035]]). Nacer y morir no entran.
- El dato del ente es `energía`, una reserva que se gasta haciendo cosas, y una necesidad es un dato con su margen y lo que la sacia ([[d-0036-energia-como-dato-y-necesidad-como-forma|D-0036]]).
- Lo que se come es una cosa con su reserva; comer pasa reserva de la cosa al ente, convertida con un número; crecer la sube con agua y sol ([[d-0037-comer-es-pasar-reserva|D-0037]]).
- Es otro lugar ([[d-0026-cada-demo-es-otro-lugar|D-0026]]): algo verde, una sabana o pastizal con época seca marcada. Kendry: "Puede ser eso, sí."
- Son 4 o 5 entes, no dos. Kendry: "una oportunidad a que hagamos unos 4 o 5 entes para ir empezando a ver algo de escala de algún tipo". Lectura de Claude: dos clases de ente, con varios de la misma clase, todos comiendo plantas.
- El clima es el mismo sistema con otra configuración ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]], [[d-0030-numero-curva-o-variante|D-0030]]).

## Qué se devuelve

1. **El lugar.** Dos o tres sitios reales candidatos, con una estación cerca que tenga partes por hora de 20 años o más, y cuál recomiendas. Lo que el sitio tiene que cumplir: la lluvia manda lo que crece y se nota a la vista (verde con las lluvias, amarillo meses después); caben pocos animales en un rincón chico; la planta se puede acabar.
2. **El clima, a grandes rasgos.** Por mes: mínima, máxima, lluvia, días de lluvia. Cuándo empieza y termina la época seca.
3. **Si la forma del clima aguanta.** Qué de este clima no cabe en [[demo-01-reglas-del-clima|Las reglas del clima]]. Solo la lista, con qué tan seguido pasa cada cosa.
4. **Lo que crece.** Dos o tres plantas que esos animales coman. Para cada una: qué tan rápido crece después de llover y cuánto tarda en secarse; cuánta hay en un rincón (peso por metro cuadrado, o lo que den las fuentes); cuánto tarda en volver después de que se la comen.
5. **Quién come.** Cuatro o cinco animales candidatos que coman plantas y compartan un mismo rincón, de tamaños distintos. Para cada uno: qué come, cuánto come al día, a qué horas, cuánto aguanta sin comer, y qué hace cuando se acaba lo que hay. Con eso, las dos clases que recomiendas.
6. **Lo que gasta.** Qué dicen las fuentes de cuánta energía gasta cada candidato quieto, caminando y huyendo del calor o del frío, y cuánto aprovecha de lo que come. Aquí entra lo que Claude dijo de memoria en [[por-investigar|Por investigar]]: que un animal de sangre fría gasta más con el cuerpo caliente.
7. **Si se estorban.** Casos documentados de dos animales que quieren la misma mata o el mismo sitio de comer, y qué pasa.

## Notas que leer

- [[d-0035-el-demo-3-es-comer|D-0035]], [[d-0036-energia-como-dato-y-necesidad-como-forma|D-0036]], [[d-0037-comer-es-pasar-reserva|D-0037]].
- [[demo-01-reglas-del-clima|Las reglas del clima]], la primera parte y "Lo que la forma no cubre".
- [[demo-02-reglas-de-notar-y-reaccionar|Las reglas de notar y reaccionar]], para escribir a los animales como los necesita el sistema.

## Qué significa terminado

Una nota en `vault/fuentes/`, `un-pastizal-con-epoca-seca.md` (o con el nombre del sitio recomendado), que Kendry pueda leer de corrido, con las siete respuestas, cada afirmación con su fuente y lo sin verificar dicho aparte. Se contesta abajo con un resumen de pocas líneas y se avisa a `master`.

## Respuesta

2026-12-11, `chief-of-staff`. La nota es [[la-sabana-de-darwin|La sabana de Darwin]] (commit `f53f2bf`). El detalle está en `vault/construccion/investigacion/m-0026/` y las fotos, con su autor, en `vault/recursos/m-0026/`.

- **El lugar.** Recomiendo la sabana del Top End, en el norte de Australia. El rincón es el borde entre el bosque y la llanura de Fogg Dam. La estación es la del aeropuerto de Darwin (YPDN), con partes por hora desde 1999. Las otras candidatas fueron el cerrado de Brasília y el parque nacional de Nairobi.
- **El clima.** Llueven 1 833 mm al año, y el 80 % cae de diciembre a marzo. La época seca va más o menos del 12 de abril al 24 de octubre. Hay 13 cosas que la forma del clima no cubre; las principales son que la fecha de las lluvias cambia cada año, las rachas del monzón y la lluvia larga de noche.
- **Los animales.** Recomiendo dos clases: el ualabí ágil (9–27 kg, come de noche) y el ganso urraca (1,4–3,2 kg, come al amanecer y al atardecer). Cuando se acaba lo verde, el ualabí se queda y adelgaza; el ganso cambia de comida y se va. En la seca, el pasto seco le da al ualabí más o menos la mitad de lo que gasta.
- **Por investigar:** queda confirmado que los animales de sangre fría gastan más con el cuerpo caliente (Gillooly 2001).
- **Para que decidan `master` y Kendry:**
  1. Si la planta tiene una sola reserva, que en la seca alimenta menos, o dos: la verde y la seca. Esto toca la forma de D-0037.
  2. Si entra el fuego. Cada año arde entre la mitad y dos tercios del paisaje.
  3. Qué parte del año entra al demo. Recomiendo de abril a noviembre.
  4. El rincón. En Fogg Dam están el ganso y la llanura que se inunda. En East Point no hay inundación, pero tampoco ganso.
  5. Falta un estudio del ualabí y el ganso peleando por la misma mata.
