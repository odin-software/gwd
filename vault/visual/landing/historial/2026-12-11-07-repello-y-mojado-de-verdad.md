# Los muros de la azotea: repello, y mojados solo cuando llueve

2026-12-11 · pedido de Kendry: "todo eso que se ve mojado no tiene sentido que esté siempre así, y a las paredes y demás les falta algo como de textura, aunque no sea tan complicada".

**Qué se veía mal.** Las chorreras oscuras del muro y las manchas del concreto (la base del tinaco, la columna) estaban pintadas fijas en la textura. Se veían mojadas siempre, también con sol y días sin llover. Y el muro era liso: el grano de la textura era de un píxel, demasiado fino para verse.

**Qué se cambió.**
- **El agua depende del dato.** Las chorreras salieron de la textura fija y pasaron a una capa sobre la cara de adentro de los tres muros. Esa capa aparece con el `mojado` del Demo 1. Mientras está mojado, también se oscurecen el muro, el piso y el concreto (hasta un 30 %). Al secarse, se va todo.
- **Repello.** Muros, piso y concreto llevan un grano de 1 a 5 cm, en el color (apenas) y en el relieve (`bumpMap`), así que la luz lo agarra. Sale redondo aunque la textura del muro sea más ancha que alta. El piso lleva menos grano.
- **Las manchas del concreto**, a la mitad y menos, para que sean polvo y no humedad.

![[muros-repello-y-mojado.jpg]]
*Izquierda arriba, antes (9:00, seco, con chorreras pintadas); derecha arriba, después. En medio, el 5 de diciembre: mojado tras un aguacero (15:00) y secándose (15:45). Abajo, de noche: antes y después.*

**Estado:** aprobado por Kendry el 2026-12-11.
