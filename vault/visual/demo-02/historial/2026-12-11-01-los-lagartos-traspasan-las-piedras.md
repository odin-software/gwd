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
