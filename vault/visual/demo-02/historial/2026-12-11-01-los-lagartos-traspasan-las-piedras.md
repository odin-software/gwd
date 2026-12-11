---
tipo: visual-historial
demo: 2
fecha: 2026-12-11
elemento: las piedras
propuso: Claude (sesión `visual`)
---

# Los lagartos traspasan las piedras

Kendry, con el rincón junto ya en el contrato: "ese piedra ahi lo lagartos la traspasan", "ahi pasa un desorden. Please revisa bien las piedras y todo eso. Creo que lo proximo seria revisar las piedras y que en verdad parezcan piedras, y que tengan la geometria que los lagartos puedan cursar bien".

| La laja de la grieta | La boca de la grieta |
|---|---|
| ![[kendry-traspasan-la-laja.png]] | ![[kendry-desorden-en-la-grieta.png]] |

## Por qué pasa

1. **El lagarto solo conoce una altura por punto.** Para saber dónde pisa, tira un rayo de arriba abajo y se queda con lo primero que toca (`crearSuperficie` en `lagarto.js`). Eso no sirve debajo de un techo ni contra una pared: el suelo de una grieta y el lomo de la piedra que la cubre caen en el mismo punto.
2. **La grieta es un parche redondo.** Dentro de un círculo de 35 cm, el rayo empieza más abajo para encontrar el piso. En el borde del círculo, el piso salta unos 30 cm de golpe. El cuerpo queda con una parte arriba y otra abajo, y las vértebras y las patas atraviesan la piedra: es el palito negro de la segunda imagen.
3. **La laja de la grieta y el techo de la sombra no se pisan.** Se dejaron fuera para que los lagartos pudieran ir debajo. Por eso, al bajar a la grieta desde la piedra buena, el lagarto pasa a través de la laja: la primera imagen.
4. **Los lagartos caminan en línea recta** de una cosa a otra, por encima o a través de lo que haya en medio.
5. **Las piedras son bolas deformadas que se atraviesan unas a otras.** Donde se cruzan quedan cortes y escalones que no parecen piedra.

## Lo que sigue

Se trabajan las piedras como elemento, con las referencias primero. Arreglar esto con parches (círculos más grandes, más casos) no resuelve lo de fondo: hace falta saber por dónde se camina en el rincón, y que las piedras tengan esa forma.

## El lagarto se estiraba al subir

Kendry: "no es solo la cola, el lagarto incluso sube como que se extiende y todo".

**Por qué:** la columna del lagarto es una cadena de puntos; cada uno sigue al anterior a una distancia fija (`tramo`) y después se apoya en la superficie. Al apoyarlo cambia su altura, y con eso el tramo deja de medir lo que debe. En una subida a una piedra, la cadena se estiraba: medido, el cuerpo llegaba a 4 veces su largo y había tramos verticales (90°).

**El arreglo** (`ajustarTramo` en lagarto.js): después de apoyar cada punto se corrige su distancia en planta para que el tramo vuelva a medir lo mismo, y ningún tramo sube ni baja más de ~45°. Medido en la misma subida (del suelo a la cara de la piedra buena, 400 cuadros): el largo queda en 1,00 todo el tiempo y la pendiente máxima en 44°.

Sigue pendiente el paso de los caminos: al ir de un lugar a otro caminan en línea recta y pueden atravesar piedras.

## El espinoso quieto, con vida

Kendry: "el chiquito como que no tiene tanto movimiento, no se ve tanto".

**Qué se hizo** (un agente, bloque `VIDA` en lagarto.js, con sus fuentes en el comentario):
- **Lagartijas del espinoso:** tandas de 3 a 5 subidas de hombros cada 6 a 12 s (Jenssen 1978, *S. undulatus*). Visual le agregó el azul del vientre y la garganta durante las lagartijas: en *Sceloporus* los parches se ven de lado al alzarse, y es lo que hace que el chiquito se note.
- **El chuckwalla** cabecea lento cada 22 a 40 s (Berry 1974; el ritmo, sin verificar).
- **Los dos:** miran alrededor con giros secos de cabeza, se reacomodan 1,5 a 2 cm, y mueven la cola (el espinoso, latigazos de la punta).
- **Al asolearse con frío** se aplanan y se ladean hacia el sol. Visual conectó la dirección del sol en lagartos.js.
- **Las conductas van en segundos de pantalla**, no en tiempo simulado, así que se ven igual con el día en 4 o en 24 minutos. Son deterministas.
- **Medido en 300 s:** la columna mide siempre su largo, y la nuca no se aleja de su sitio más de 2 cm.

![[espinoso-flexiones-con-azul.gif]]
