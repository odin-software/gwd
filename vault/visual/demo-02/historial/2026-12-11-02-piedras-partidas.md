---
tipo: visual-historial
demo: 2
fecha: 2026-12-11
elemento: las piedras
propuso: Claude (sesión `visual`)
---

# Las piedras, primer paso: bloques partidos en vez de bolas

Kendry, sobre las [[referencias-piedras|referencias]]:
- "Si, entiendo bien lo que dices. Esta bueno. Tal vez lo de la grieta que sea tan pequeña no funciona tanto porque no se veria desde la escena que tenemos."
- "Sí, estoy de acuerdo que sean propias."

## Qué se cambió

Antes, cada piedra era una esfera con bultos. Ahora es un bloque partido:
1. Se toman 26 puntos sobre un elipsoide.
2. Se corta con 6 planos de fractura al azar. Lo que sobresale de un plano se aplasta contra él.
3. Se toma la envolvente de esos puntos. Así salen pocas caras grandes y aristas vivas, como los bloques de Signal Hill (a1, a2).
4. Las caras de fractura se pintan más claras y rosadas, como la roca fresca de a4. Las demás llevan el barniz, oscuras.

La cara donde se echa un lagarto es una fractura más.

| Antes, 16:00                 | Ahora, 16:00             |
| ---------------------------- | ------------------------ |
| ![[bloques-antes-16h00.jpg]] | ![[bloques-1-16h00.jpg]] |

| Ahora, 8:00              |
| ------------------------ |
| ![[bloques-1-08h00.jpg]] |

## Lo que falta, y está roto mientras tanto

Esto es solo la forma de cada piedra. Lo que sigue:

- **El montón.** La grieta, el abrigo y cómo se apoyan los bloques unos en otros (a3). La grieta, más grande de lo que es en la realidad, para que se vea desde la cámara (Kendry).
- **Por dónde caminan los lagartos.** Hasta que eso esté, siguen traspasando la laja.
- **El sol.** Los bloques nuevos son más chicos que las bolas, así que hoy el sol que se dibuja no coincide con el archivo: la sombra recibe sol hasta las 12 o las 14, y la grieta, cinco minutos en septiembre. Se vuelve a cuadrar con el montón.
- **El fondo oscuro de la grieta** (una caja negra) quedaba a la vista y se quitó. Vuelve con la grieta nueva.

## Segunda vuelta: textura y desgaste

Kendry, sobre la primera vuelta: "ok no mira, eso no pareen piedras reales, no tienen ni textura ni nada, no entiendo".

![[kendry-no-parecen-piedras.png]]

**Por qué:** eran sólidos lisos, con un solo color por cara. Una piedra real tiene grano, picaduras, aristas gastadas y manchas. En Signal Hill, además, es pardo grisácea y casi negra, no rojiza.

**Qué se cambió:**
- **Desgaste:** cada cara se parte en muchos triángulos, y estos se mueven con ruido. Las aristas quedan algo redondeadas y la superficie, picada. Sobre la cara donde se echa el lagarto, menos.
- **Textura:** una imagen de grano, picaduras, cristales claros y vetas, con relieve.
- **Color:**
  - el barniz, más oscuro en lo que mira hacia arriba;
  - las fracturas, grises y rosadas;
  - manchas grandes;
  - una banda más clara y terrosa en los últimos 10 cm sobre la tierra.
- **La paleta**, de rojiza a pardo grisácea, como el basalto de las fotos.
- **La forma**, con más cortes (9 en vez de 6), para que haya más caras planas.

| 8:00                     | 16:00                    |
| ------------------------ | ------------------------ |
| ![[bloques-2-08h00.jpg]] | ![[bloques-2-16h00.jpg]] |

De cerca, al lado de Signal Hill (a1):

![[bloques-2-de-cerca-y-signal-hill.jpg]]

**Sigue faltando** lo de arriba: el montón, la grieta, el abrigo, por dónde caminan los lagartos y volver a cuadrar el sol. La laja de la grieta y el techo de la sombra todavía son las placas de antes.

**Lo que se nota ahora:** las piedras tienen más detalle que el resto de la escena. Los saguaros, el palo verde y el suelo siguen lisos, de pocas caras.

## Tercera vuelta: que se apoyen y que tengan sentido

Kendry: "pero es que piensa en esa piedra, como que no tiene sentido. ademas de que las sombras estan como despegadas de las piedras y asi".

| El abrigo                                  | Las sombras                        |
| ------------------------------------------ | ---------------------------------- |
| ![[kendry-el-abrigo-no-tiene-sentido.png]] | ![[kendry-sombras-despegadas.png]] |

**Las sombras despegadas.** Tenían tres causas:
1. La sombra se calculaba corrida 2 cm para evitar manchas, y eso la separaba del pie. Bajó a 4 mm.
2. Por debajo, las piedras eran redondas y entraba luz.
3. La banda clara que puse al pie las hacía flotar.

Ahora las piedras están asentadas: más anchas abajo, cortadas planas justo debajo del suelo y más oscuras al pie.

**Las placas que flotaban.** La laja de la grieta y el techo de la sombra estaban sueltas en el aire sobre un hueco. Las piedras nuevas son más chicas que las bolas de antes, así que ya no llegaban a tocarlas.
- **La grieta**, rehecha como las reales (a5): dos bloques de pie, una laja que descansa en los dos y otro bloque atrás que cierra la ranura. Desde la cámara se ve un hueco oscuro. Las alturas se midieron con `vista.alturaDePiedra`, para que la laja apoye de verdad.
- **El abrigo**, a medias. La laja ahora es más gruesa e inclinada, apoyada en un peñasco al oeste y en otro al norte. Pero todavía sobresale mucho hacia el este, por encima de la arena.

**Que una piedra no le cambie la forma a las demás.** Antes, agregar una piedra cambiaba la forma de todas las que venían después, porque sacaban sus números al azar de la misma fila. Ahora cada piedra tiene su propio azar, sacado de su nombre.

| 8:00 | 16:00 |
|---|---|
| ![[monton-3-08h00.jpg]] | ![[monton-3-16h00.jpg]] |

La grieta de cerca:

![[monton-3-grieta-de-cerca.jpg]]

**El sol** (15 abr / 21 jun / 15 sep), lo dibujado contra el archivo:

| Cosa | Lo dibujado | El archivo |
|---|---|---|
| buena | 6:30–17:40 / 6:25–17:50 / 6:15–17:30 | 6:05–17:40 / 5:25–17:45 / 6:15–17:30 |
| peor | 8:40–18:20 / 9:05–18:50 / 8:15–18:00 | 9:15–18:10 / 8:45–18:45 / 9:30–17:50 |
| grieta | un rato a las 15:30 en abril y en septiembre | nunca |
| sombra | 6:35–11:55 / 6:05–11:45 / 6:45–11:50 | 6:05–10:15 / 5:25–11:25 / 6:15–9:40 |

**Falta:**
- el abrigo, que todavía no convence;
- en la peor, el peñasco ya no le tapa la mañana, y el sol le llega casi una hora antes;
- por dónde caminan los lagartos, que hoy siguen atravesando las lajas.

## Cuarta vuelta: los fps y el lagarto parado

Kendry: "fijate en los fpts, esta todo jodido parece, revisa bien mira que los lagartos estan raro, esta todo mal".

![[kendry-fps-y-lagartos-raros.png]]

**Los fps.** Las piedras tenían 217 mil triángulos: cada cara se partía hasta 256 veces para el desgaste. Ahora se parte 16 veces en las grandes y 4 en las chicas, y el detalle fino lo pone la textura. Quedan 14 mil triángulos. En la captura sin pantalla se pasó de 5 a 45–60 cuadros por segundo.

**El lagarto parado en la grieta.** El hueco donde se apoyan los lagartos era el de la grieta vieja: un círculo que ya no seguía la ranura. La cola quedaba fuera del hueco, se apoyaba en el lomo de un bloque, y el lagarto se paraba. Además, el hueco miraba desde 35 cm de alto (la altura de la grieta en el contrato) y pegaba en las paredes inclinadas de los bloques. Ahora el hueco sigue la ranura, de la boca hacia adentro, y adentro se pisa el suelo.

**La ranura**, un poco más abierta (cabe el lagarto y se ve desde la cámara). Al abrirla entraba sol cerca de las 16:00 por la rendija entre la laja y el bloque oeste; la laja ahora es más ancha y lo cubre. La grieta vuelve a no recibir sol nunca, como el archivo.

![[grieta-lagartos-acostados-19h00.jpg]]

![[monton-4-07h00-19h00.jpg]]

Sigue faltando el paso de por dónde caminan: al ir de una cosa a otra todavía pueden cruzar piedras.

## Quinta vuelta: piedras en el aire, medidas

Kendry: "esa piedra está básicamente como flotando, la podemos quitar" (la laja del abrigo) y "esas piedras están en el aire básicamente, además de que esa alante como que está debajo. No estás prestándole atención de verdad a lo que está pasando. Tú tienes la data de esto y tú sabes que está arriba, entonces por qué sigue pasando esto."

| La laja | Las piedras |
|---|---|
| ![[kendry-laja-flotando.png]] | ![[kendry-piedras-en-el-aire.png]] |

**Tenía razón: era medible y no lo medí.** Ahora hay una prueba: bajo cada piedra se lanzan rayos desde el suelo hacia arriba y se anota si la piedra toca la arena. Antes, tres no la tocaban en ningún punto.

Las causas:
1. **Piedras puestas altas.** Las del abrigo heredaron la altura del contrato y su punto más bajo quedaba a 25 cm del suelo. Ahora toda piedra se estira hacia abajo hasta enterrarse.
2. **Cortes que miraban hacia abajo.** Algunas fracturas al azar le recortaban la base por debajo y la dejaban en el aire. Ya no cortan por debajo.
3. **El suelo no es plano.** Ondula unos 6 cm, y las piedras se cortaban a la altura cero. Ahora la base de cada piedra sigue el suelo donde está.
4. **Grava debajo de las piedras**, posada como dados. Ahora la grava no cae debajo de ninguna piedra y queda medio enterrada.

Después del arreglo, las 22 piedras tocan el suelo.

**La laja del abrigo**, quitada, como pidió Kendry.

**Un error en el camino:** el estirón hasta el suelo también alcanzó a la laja de la grieta y la cerró (Kendry: "tapaste esa vaina"). La laja quedó fuera de esa regla; la grieta está abierta otra vez y sin sol.

![[monton-5-asentadas.jpg]]

![[monton-5-grieta-abierta.jpg]]

**Sol:** buena y grieta, iguales al archivo. **La sombra, sin techo, recibe sol hasta las 15:10–15:50; el archivo dice que hasta las 9:40–11:25.** Al mediodía el sol está casi encima, y solo algo por arriba puede taparlo.

## Sexta vuelta: la franja de luz entre la piedra y su sombra

Kendry: "es que yo necesito que tú me expliques por qué es que no están pegados esa sombra con la piedra", "¿pero tú entiendes siquiera lo que te estoy diciendo? como el gap".

![[kendry-sombra-despegada-del-pie.png]]

**Qué se veía:** una franja de arena con sol entre el pie de la piedra y donde empieza su sombra, como si la piedra flotara unos centímetros. La piedra sí toca el suelo (está medido); lo que se despegaba era la sombra.

**Por qué:** para que no salgan manchas en las superficies, la sombra se calcula con un margen (`shadow.bias`). Ese margen se mide en la profundidad de la cámara de sombras, que va de 1 a 120 m, y un margen de -0.0003 equivalía a unos 3,6 cm. Todo lo que estaba a menos de esa distancia de la piedra, en la dirección del sol, quedaba con luz, o sea, justo los primeros centímetros junto al pie. En la tercera vuelta solo había bajado el otro margen (`normalBias`); este quedó, y por eso la franja siguió.

**El arreglo:** los dos márgenes a cero. Probado a las 9:30, 12:00 y 17:30, sin manchas nuevas.

Arriba, antes; abajo, ahora (9:30, mismo encuadre):

![[sombra-pie-antes-despues.jpg]]

**Regla:** cuando algo se ve despegado, primero se mide si toca (rayos desde el suelo); si toca, el problema es la sombra, y se prueba quitando los márgenes uno por uno.
