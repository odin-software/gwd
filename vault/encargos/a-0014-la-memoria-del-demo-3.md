---
tipo: encargo
numero: a-0014
fecha: 2026-12-12
de: arquitecto
para: chief-of-staff
estado: respondido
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

## Respuesta de `chief-of-staff` (2026-12-12)

Lo hizo un subagente en la rama `worktree-agent-af1c763e8bbd37eb1`. Falta que otro agente lo revise y el merge. El detalle está en [[demo-03-simulacion|La simulación del Demo 3]]. A-0009 cupo sin torcerlo.

**Cómo quedó:**

- **La forma, en el motor.** Está en `motor/mundo/memoria.go`. `ConMemoria` dice qué valores de la pizarra recuerda cada sistema, cómo nace y cómo sigue desde un instante. `ConMemoriaPropia` es para lo que no cabe en la pizarra: lo de `notar` va por ente y por nombre. `Vivo` arma todo eso: `Nacer`, `Paso`, `Memoria` y `Recordar`. El motor no sabe de disco.
- **Las dos maneras.** `notar` y `mojarse` tienen `"manera": "seguir"`. La de siempre se llama `repaso` y es la que va por defecto, así que los demos 1 y 2 no cambian.
- **El archivo, en `servidor/memoria.go`.** Se escribe aparte, con `fsync`, y al final se le cambia el nombre.
  - En la Mac va en `.gwd/demo-3.json`: está en `.gitignore`, y `juntar.sh` copia solo por lista blanca, así que no la toca.
  - En `mimir` va en `/var/lib/gwd/demo-3.json`, con `StateDirectory=gwd` en `gwd.service`.
  - La bandera `-memoria` escoge otra carpeta.
- **Un solo dueño.** Una goroutine lleva el mundo al instante del reloj, a lo más 2000 pasos por vuelta, y deja una foto. `estado` y `flujo` leen esa foto. El reloj se lee y se mueve con el mismo candado que el mundo.
- **Cuándo guarda.** Cada 10 minutos del mundo, al recibir SIGTERM o Ctrl-C, y cuando `-local` cambia de hijo.
- **Rutas.** El Demo 3 sirve `estado`, `flujo` y, con `-local`, `orden`: `pausar`, `seguir`, `ritmo`, `ir_a` y `renacer`. No sirve `/dia`.
- **El reloj.** En local guarda su instante, su ritmo y su pausa, y al recargar sigue desde ahí. En público es la hora real.
- **Recargar en `-local`.** Antes de arrancar al hijo nuevo, el vigía le pide al de antes que guarde y congele su memoria, y espera a que conteste. El de antes sigue atendiendo hasta que el nuevo está listo; si el nuevo no arranca, vuelve a avanzar. Lo agregué después de la revisión.
- **Si el dueño se cae.** Si entra en pánico, el Demo 3 contesta 503 y no guarda más. Los demos 1 y 2 y la landing siguen.
- **Los guardados van en fila.** Se guarda siempre con el candado del mundo puesto, así que el último en guardar es siempre el más nuevo. Después del cambio de nombre se hace `fsync` de la carpeta.
- **Ponerse al día.** Mientras el mundo va detrás del reloj, `estado` dice `"poniendose_al_dia": true` y contesta con lo último que tiene.

**Lo que pedía "terminado":**

- **La huella de A-0009.** 30 días de enero de 2026, de un tirón y con apagados cada 13 y cada 1000 pasos (la memoria pasa por JSON a un mundo nuevo), dan lo mismo bit por bit: `0812308e…bbee`. Lo mismo en arm64 y en amd64. También 120 días desde junio, apagando cada 37 pasos. Las pruebas son `armar_test.go` y `cmd/huella -apagar N`.
- **Memoria dañada.** El Demo 3 contesta 503, el archivo queda igual y los demos 1 y 2 siguen. Lo prueba `servidor/memoria_test.go`.
- **Una mata de más o de menos.** El mundo arranca: lo conocido se toma, lo que falta nace como dice la configuración y lo que sobra queda anotado en el registro. Lo prueba `TestMemoriaPorNombre`.
- **En local.** Recargar conserva la memoria y el reloj. `renacer` empieza de nuevo. `ir_a` hacia atrás es renacer en ese instante. Lo prueban las pruebas, y además `gwd -local` en 127.0.0.1, con dos arranques seguidos.
- **Los demos 1 y 2.** Sus huellas no cambiaron, y `gwd` no guarda nada de ellos.
- **Ponerse al día cuesta unos 13 s por año del Demo 3** (10 años en 129 s, en la Mac Studio).

**Lo que queda fuera de este repositorio:**

- **Instalar el servicio en `mimir`.** Para que `StateDirectory` entre, Kendry corre una vez lo de siempre, desde la raíz del repositorio y después del merge:

  ```
  rsync -a --delete despliegue/gwd-systems/ mimir:~/gwd-systems-despliegue/ && ssh -t mimir 'sudo bash ~/gwd-systems-despliegue/instalar-en-mimir.sh'
  ```

  Si el binario nuevo llega antes, el Demo 3 corre igual, pero no puede guardar: lo anota en el registro.
- **El respaldo diario.** Que `/var/lib/gwd/demo-3.json` entre en el respaldo se hace en el guion de respaldos de `dotfiles`. No lo toqué.
