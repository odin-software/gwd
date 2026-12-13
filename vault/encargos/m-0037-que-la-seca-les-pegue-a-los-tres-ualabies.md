---
tipo: encargo
numero: m-0037
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0037 — Que la seca les pegue a los tres ualabíes

## Por qué

Kendry preguntó si lo que hace la simulación equivale a la realidad. Claude comparó contra [[la-sabana-de-darwin|La sabana de Darwin]]: horarios, estaciones y dónde se juntan coinciden. Lo que no: **en la realidad todos los ualabíes adelgazan en la seca y viven de su reserva, y mueren más machos** (fuentes [23][24][26] de la ficha; la cuenta dice que el pasto seco da la mitad de lo que gastan). En la simulación el macho y la hembra mediana se quedan con la mata del agua y siguen entre 0,80 y 0,86 todo el año; solo baja la chica. Sale al revés. Kendry: "Correcto, dale si".

## Qué se pide

Buscar, **solo con números**, una configuración del Demo 3 en que la seca se note en los tres ualabíes. Sin tocar reglas ni el motor.

Los números que puedes mover, todos provisionales: lo que rinde y lo que guarda la `mata-del-agua` (crecimiento del hymenachne, su tope, su área), cuántos `caben` en ella, y si hace falta lo que rinde el pasto seco y los márgenes de comer del ualabí. Si mueves `area` o `caben` en `demos/demo-03/contrato/lugar.json`, estás autorizado para eso y nada más del contrato; dilo en la respuesta para avisar a `visual`.

## Cómo se ve que salió

- En la seca (junio a septiembre) los tres ualabíes bajan de energía de forma clara frente a las lluvias, y se recuperan cuando vuelve lo verde.
- El macho no es el que mejor la pasa. No hace falta que sea el peor: basta que no quede intacto.
- Nadie queda agotado en un año normal. Si para que les pegue a los grandes la chica se agota, dilo: eso es un hallazgo, no lo escondas con otro número.
- Las lluvias siguen siendo de sobra para todos.
- Los horarios no cambian: ualabí de noche, ganso en las dos puntas.

## Qué contar además

- **Las idas del ganso.** En la realidad se va una vez, al final de la seca, y vuelve con las lluvias. Hoy da unas seis idas al año. Cuenta cuándo se va y cuándo vuelve cada uno con los números nuevos. No lo arregles aparte: solo di si mejora, empeora o sigue igual.
- Los pedidos de sitio por mes, antes y después.
- **Si con números no sale**, di por qué y qué pediría de forma. Eso también es terminar.

## Qué significa terminado

Los números propuestos y las cuentas aquí, con el mismo método de diez años. Si salió, en `main` revisado, con `go test -count=1` en los módulos y las huellas de los demos 1 y 2 iguales. Di si el mundo del Demo 3 tiene que renacer.

## Respuesta

