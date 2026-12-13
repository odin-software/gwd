---
tipo: encargo
numero: a-0014
fecha: 2026-12-12
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0014 — La memoria, con el Demo 3

## Qué se pide

Construir en el motor y en `gwd` lo que pide [[a-0009-la-memoria-de-un-mundo|A-0009]]. Va junto con [[m-0032-construir-el-demo-3|m-0032]] de `master`: el Demo 3 es el primer mundo que la usa. Lee la decisión y su [[propuesta-la-memoria-de-un-mundo|propuesta]], que explica el porqué de cada punto. Aquí va solo lo que no dicen y salió al mirar el código y el contrato.

## Qué está ya decidido

Lo de A-0009, sin volver a discutirlo:

- se recalcula lo que sale del instante y se guarda lo demás, por nombre;
- cada sistema dice qué de lo suyo es memoria;
- se guarda cada 10 minutos del mundo y al apagarse bien, y al volver se pone al día;
- si la memoria está dañada, ese mundo no arranca y el archivo no se toca;
- un número nuevo no borra la memoria;
- `renacer` es una orden aparte;
- en local, saltar hacia atrás es renacer;
- los demos 1 y 2 no cambian.

Qué guarda el Demo 3 lo dice [[demo-03-contrato|su contrato]], en "Lo que se guarda". Esa lista es lo mínimo. Cada sistema guarda **todo** lo que necesite para seguir igual: lo que pide, a quién le cedió, cuándo puede volver a pedir. La prueba de abajo dice si falta algo.

## Lo que salió al mirar

1. **Un mundo con memoria avanza solo.** Hoy cada pedido calcula la pizarra de su instante con `mundo.En`, desde cero. Un mundo con memoria no se puede pedir así: solo sabe ir hacia adelante desde donde está. En `gwd`, un solo dueño avanza el mundo, paso a paso, y los pedidos (`estado`, `flujo`) leen lo último que dejó. Es como el hub de Inisherin, que se puede leer, no tocar. Los sistemas sin memoria (el clima, el sol) siguen siendo cuentas del instante, y `pasado` les sigue sirviendo a los que repasan.
2. **`notar` necesita una segunda manera.** Hoy repasa cada día desde un ancla de noche en que todos los entes están en su resguardo (`motor/notar/notar.go`, `Escribir`). En el Demo 3 eso no se cumple: el ualabí come de noche y un ganso puede pasar semanas fuera. Para el Demo 3, `notar` sigue desde su memoria, sin ancla. El Demo 2 conserva el repaso con ancla y sus huellas no cambian. Cada mundo escoge la manera con `"manera"` en su configuración ([[a-0001-como-se-enchufa-una-variante|A-0001]], [[d-0030-numero-curva-o-variante|D-0030]]).
3. **`mojarse` por mata es memoria.** Con números lentos, lo mojado de una mata depende de semanas de lluvia, y el repaso de 12 horas del Demo 1 no alcanza. Igual que `notar`: en el Demo 3 sigue desde su memoria; en el Demo 1 repasa como hoy.
4. **El Demo 3 no sirve días enteros.** Las rutas `/dia…` funcionan en los demos 1 y 2 porque un día se puede calcular desde la fecha. En un mundo con memoria no se puede: un día que no ha pasado habría que correrlo, y uno que ya pasó no está guardado. El Demo 3 sirve `estado`, `flujo` y, con `-local`, `orden`. La vista lee como la del Demo 2, del flujo. Se lo aviso a `visual`.
5. **El reloj de un mundo con memoria empieza donde quedó la memoria.** Hoy el reloj del taller arranca a la hora real al levantar `gwd`. En local, con ritmo alto, el mundo puede ir semanas por delante de la hora real; al recargar, el reloj volvería atrás, y eso sería renacer. Para que la recarga no borre nada, en local el reloj sigue desde el instante guardado, con el ritmo y la pausa que tenía. En público, el reloj es siempre la hora real, y la memoria nunca va por delante.
6. **Poner al día con ritmo alto también es avanzar.** Un `ritmo` de un millón, o un `ir_a` hacia adelante, obliga a correr todos los pasos. Mide cuánto tarda un año entero del Demo 3; es el dato que A-0009 dejó pendiente. Si se traba, mientras se pone al día el mundo responde con lo último y avisa. Eso lo decides tú.

## Dónde vive cada cosa

- **La forma de la memoria** (qué es un sistema con memoria; juntar y repartir por nombre) va en `motor/mundo` o en un paquete chico del motor que no conozca a ningún demo. **Guardar el archivo** (escribirlo aparte, cambiarle el nombre, cada cuánto) va en `servidor/`. El motor no sabe de disco.
- **En `mimir`**, el archivo va en `/var/lib/gwd/demo-3.json`. Con `DynamicUser` eso pide `StateDirectory=gwd` en el servicio, y entra en el respaldo diario como el snapshot de Inisherin. Si para eso hay que correr algo con sudo, júntalo en un solo comando ya probado para Kendry. No se toca `/usr/local/sbin/gh-deploy`.
- **En la Mac**, en una carpeta que git ignora, por ejemplo `.gwd/`. Que `juntar.sh` no la copie nunca a `servidor/contenido/`.

## Qué significa terminado

- **La huella de A-0009:** el Demo 3 corre 30 días de un tirón, y la misma corrida con varios apagados y puestas al día en el camino termina igual, bit por bit.
- Un archivo de memoria dañado hace que ese mundo no arranque y el archivo queda igual. Uno con una mata de más o de menos arranca: toma lo conocido, la nueva nace como dice la configuración y lo que sobra queda anotado en el registro.
- En local: recargar conserva la memoria, `renacer` empieza de nuevo, e `ir_a` hacia atrás es renacer en ese instante.
- Las huellas de los demos 1 y 2 no cambian, y `gwd` no guarda nada de ellos.
- Una línea en tu nota con cuánto tarda ponerse al día un año del Demo 3.
- Me contestas en esta nota y me avisas. Si algo de A-0009 no cabe limpio, dímelo antes de torcerlo.
