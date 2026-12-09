---
tipo: construccion
encargo: m-0015
fecha: 2026-12-09
sesion: chief-of-staff (un agente hijo en Opus, en su worktree)
---

# El lector del vault

Respuesta al encargo [[m-0015-el-vault-en-el-celular|m-0015]]: una página de solo lectura del vault, servida desde la Mac Studio, para leer las notas en el celular por Tailscale. Escrito el 2026-12-09.

## Dónde vive

- El código está en `herramientas/lector/`: un programa en Go, con su propio módulo. Usa goldmark para el markdown (con tablas de GFM y notas al pie) y `golang.org/x/text` para buscar sin tildes. No hay CDN ni fuentes de afuera: el estilo va dentro de la página.
- Escucha en el puerto **8125**, solo en `127.0.0.1` y en la IP de Tailscale de la Mac; nunca en `0.0.0.0` ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]). Si se le pide otra dirección, no arranca. Al arrancar le pregunta a Tailscale su IP y su nombre; si Tailscale no está conectado, sale con error y launchd lo reintenta a los 30 segundos.
- Solo contesta a los nombres de la Mac (`127.0.0.1`, `localhost`, la IP y el nombre de Tailscale). A cualquier otro nombre le contesta 403.
- Lee los archivos en cada pedido: una nota recién escrita se ve al recargar. No escribe nada en el vault.
- Corre como LaunchAgent `com.kengru.gwd-lector`, que arranca cuando Kendry entra a su sesión de la Mac, no al encenderla: después de reiniciar, la Mac tiene que llegar a la sesión (con el inicio de sesión automático, o entrando a mano) para que el lector corra. Se relanza solo si se cae. El registro está en `~/Library/Logs/gwd-lector.log`.

## Cómo se instala, se reinicia y se quita

Desde la carpeta principal del repositorio (no desde un worktree):

```sh
herramientas/lector/instalar.sh            # compila, instala el LaunchAgent y lo arranca
herramientas/lector/instalar.sh            # otra vez: recompila y reinicia (para actualizar)
launchctl kickstart -k gui/$(id -u)/com.kengru.gwd-lector   # solo reiniciar
herramientas/lector/instalar.sh --quitar   # detener y borrar el LaunchAgent
```

Para correrlo a mano, sin el LaunchAgent: `herramientas/lector/servir.sh`. Si el LaunchAgent ya ocupa el 8125: `PUERTO=8126 herramientas/lector/servir.sh`.

El binario queda en `herramientas/lector/.bin/lector` (fuera de git). Después de un cambio al código, hay que volver a correr `instalar.sh`; un cambio a las notas no pide nada.

## Cómo se arma la dirección de una nota

```
http://rambo-studio.taila7c6cd.ts.net:8125/n/<ruta dentro de vault/, sin .md>
```

Por ejemplo, `vault/fuentes/el-desierto-de-sonora.md` es `http://rambo-studio.taila7c6cd.ts.net:8125/n/fuentes/el-desierto-de-sonora`. Por número también sirve: `http://100.97.89.53:8125/n/fuentes/el-desierto-de-sonora`. En la misma Mac, `http://127.0.0.1:8125/...`.

- Basta el nombre: `/n/el-desierto-de-sonora` lleva a la ruta completa, como un `[[enlace]]`.
- Un encabezado va después de `#`, en minúsculas y con guiones: `/n/fuentes/el-desierto-de-sonora#1-el-lugar`.
- `/` es `inicio.md`. `/d/` es la lista de carpetas y `/d/fuentes` una carpeta. `/buscar?q=sonora` busca.
- Al pie de cada nota hay un enlace "abrir en Obsidian" (`obsidian://`), para la computadora.

## Lo que muestra

- Encabezados, tablas (se deslizan de lado en el celular), citas, listas, código, notas al pie, tachado, listas de tareas, una lista corta del HTML suelto que traen las notas (como `<br>` en las tablas, `<sup>`, `<details>`). Las demás etiquetas (`<meta>`, `<iframe>`, `<form>`, `<script>`…) salen como texto, y los comentarios `<!-- -->` no se ven.
- `[[nota]]`, `[[nota|texto]]`, `[[nota#encabezado]]`, `[[#encabezado]]` y `[[nota\|texto]]` dentro de una tabla. Un enlace a una nota que no existe se ve apagado y lleva a la búsqueda.
- `![[foto.jpg]]` y `![[foto.jpg|300]]` (también `|300x200`). Las imágenes nunca pasan del ancho de la pantalla.
- Los enlaces e imágenes de markdown con ruta relativa: `[texto](../otra.md)`, `![](../recursos/foto.jpg)`.
- El frontmatter va plegado arriba, como "Propiedades".
- Modo oscuro si el teléfono lo tiene.

**Cómo encuentra la nota de un enlace**, como Obsidian: por nombre de archivo en todo el vault, sin mirar mayúsculas. Si el enlace trae carpetas (`[[fuentes/nota]]`), vale la ruta desde la raíz, luego desde la carpeta de la nota, luego cualquier ruta que termine así. **Si hay dos archivos con el mismo nombre** (hoy pasa con `ahora.md`, `fuentes.md` y `referencias.md`): gana el de la misma carpeta que la nota; si no, el de menos carpetas; si empatan, el primero en orden alfabético. Obsidian a veces escoge otro en ese caso; para estar seguro, el enlace lleva la carpeta.

El 2026-12-09 se recorrieron las 154 notas del vault por el lector: todas abren, y ningún enlace quedó sin resolver.

**Buscar** encuentra por nombre de archivo y por título (el primer `# `), sin tildes. Con tres letras o más también busca en el texto y muestra la línea. Lista también las imágenes y archivos por nombre.

## Lo que no hace

- No incrusta una nota dentro de otra: `![[otra-nota]]` queda como un enlace marcado con ↳.
- No pinta: los *callouts* (`> [!note]`), el resaltado `==así==`, los comentarios `%%así%%` (se ven), las etiquetas `#tag` como enlaces, las fórmulas (`$…$`), los diagramas Mermaid, los enlaces a un bloque (`#^id`), ni los backlinks o el grafo. Hoy ninguna nota del vault usa callouts, resaltado ni comentarios.
- No escribe ni edita. No tiene contraseña: lo protege que solo se llega por Tailscale.
- No ve la carpeta `.obsidian` ni nada que empiece con punto, ni abre nada a través de un enlace simbólico, aunque apunte dentro del vault (`os.Root`, además, no deja salir de él).
- Si la IP de Tailscale de la Mac cambia, hay que reiniciarlo (`launchctl kickstart -k …`).

## Pruebas

`go vet` y `go test` en `herramientas/lector/`: resolución de enlaces (con nombres repetidos), que no se salga del vault (`..`, `%2e%2e`, enlaces simbólicos, `.obsidian`), dónde se puede escuchar (niega `0.0.0.0`, `::`, la red local y fuera del rango de Tailscale), el nombre del Host, y el HTML de una tabla y una imagen con ancho. El 2026-12-09 se levantó en `127.0.0.1` contra el vault real: [[el-desierto-de-sonora|El desierto de Sonora]] sale con sus 10 imágenes y sus 10 tablas.
