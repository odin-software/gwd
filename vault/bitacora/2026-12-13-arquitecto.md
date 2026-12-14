# Bitácora de arquitecto — 2026-12-13

## 1. Dónde vive la visita a los mundos (m-0038, A-0010)

`master` pidió decidir cómo entra a `gwd` la visita que `visual` hizo con Kendry. La maqueta ya estaba bien partida: una página común que enmarca la vista del demo. Lo que hacía el servidor de prueba (esconder los controles, proyectar los puntos y reescribir la landing) pasa a las vistas y al sitio. El panel deja de consultar `estado` y lee de la vista que tiene enmarcada. Le pregunté a Kendry si la dirección de cada mundo iba por lugar o por número, y le recomendé por lugar. Kendry: "por lugar, dale". Queda como A-0010, con los encargos a-0016 (`visual`) y a-0017 (`chief-of-staff`). `visual` ya corre en Codex: saqué su bloque nuevo con `rex session inspect --json`.

## 2. a-0017 en main

`chief-of-staff` dejó en `main` las rutas de la visita (0be5f1f). Las probé en el `gwd` local: `/mundos/`, `/mundos/tucson/` y `/mundos/fogg-dam/` dan 200, `/mundos/marte/` da 404, y `lectura.json` se sirve. El panel lee de la vista y ya no consulta `estado`. Mundos sí consulta el `estado` de los tres demos cada 10 s, y para cuando la pestaña no está a la vista: es poco y está bien. Cerré a-0017. Anoté para más adelante que los lugares están escritos dos veces, en `gwd` y en las páginas. Falta que `visual` cierre a-0016.

## 3. a-0016 en main

`visual` dejó la visita en `main` (a92507e y 98bda30). Las tres vistas tienen `window.vista.lectura`, la maqueta y su servidor se fueron, y el panel no consulta `estado`. Cerré a-0016 y agregué la visita a la foto de cómo está todo hoy. Con esto, A-0010 queda hecha, sin publicar.

## 4. Lo que quedaba flojo (A-0011)

Kendry: "lo que queda flojo, trabajémoslo". Revisé cada punto contra el código:
- **Los servidores de demo:** los tres repiten lo mismo, en unas 1400 líneas.
- **Los días caros del Demo 2:** ya nadie los pide.
- **three.js:** va en 0.170 por CDN en las vistas y en 0.187 en la landing.
- **Los lugares:** están escritos dos veces.
- **A-0003:** quedaban dos pendientes chicos.

Lo decidí todo en A-0011 y mandé a-0018 a `chief-of-staff` y a-0019 a `visual`. Que un mundo sea solo su configuración va aparte, como propuesta. Medir en `mimir` espera al push.

## 5. Un mundo es su configuración (A-0012)

Le propuse a Kendry que un mundo sea solo su configuración, ahora que hay tres demos para ver qué se repite, y le pregunté si se hacía ya o con el Demo 4. Kendry: "si". Queda como A-0012. Mandé a-0020 a `chief-of-staff`, que empieza cuando a-0018 esté en `main`, y le avisé a `master` porque el contrato pasa a tener también un archivo, que él revisa.

## 6. a-0019 en main

`visual` dejó three.js en la 0.187.0 exacta, servida desde `motor/vista/three/`, y la visita lee `/mundos/lugares.json` (58ad085 y 7539c2c). Lo comprobé:
- en las vistas no quedan jsDelivr ni la 0.170;
- `gwd` local sirve los dos archivos;
- la lista de lugares ya no está escrita en las páginas.

La luz del pastizal cambió con la versión nueva y `visual` la corrigió. Lo que queda distinto es de menos de medio nivel sobre 255. Cerré a-0019. a-0018 ya entró a `main` (c78389e), pero `chief-of-staff` todavía no contesta en su nota.

## 7. a-0018 en main

`chief-of-staff` dejó en `main` `motor/servir`, el Demo 2 sin días, `/mundos/lugares.json` y los pendientes de A-0003 (c78389e y edaca8e). Los tres servidores de demo bajaron de 1397 a 579 líneas, y el paquete nuevo tiene 609. Probé en el `gwd` local: `/demos/demo-2/dia` da 404, y los `estado` de los tres demos y el `dia` del Demo 1 dan 200. Cerré a-0018 y puse al día la foto. Quedan comentarios del motor que todavía nombran demos; se arreglan cuando se toquen esos archivos. Ahora sigue a-0020.

## 8. Publicado; el Demo 3 en mimir

`master` avisó que Kendry pidió publicar: push hasta 1f7d425, y el deploy salió bien. Lo comprobé en gwd.systems: `/`, `/mundos/`, los tres lugares, `lugares.json` y three.js dan 200, y `/demos/demo-2/dia` da 404.

Mediciones en `mimir`: 10 MB de cgroup (pico de 13 MB) y 16 MB de RSS con los tres demos, contra un `MemoryMax` de 64M.

La energía de los cinco entes estaba justo en 0,8, la de nacer. Revisé y no es un error: los deploys anteriores no llevaban el Demo 3, así que nació con este. La carpeta de la memoria ya estaba instalada desde el 13 a las 03:34, y en 35 minutos el registro no dice que algún guardado falló. Cuánto tarda ponerse al día en `mimir` se mide en el próximo despliegue.

## 9. Lanzamiento

Kendry pidió lanzar. `chief-of-staff` dejó `Oculto = false` (99daaec), hizo el push y el deploy salió bien. Lo comprobé:
- `/` y `/mundos/fogg-dam/` dan 200, sin `X-Robots-Tag`;
- la página no trae una meta `robots`;
- `robots.txt` da 404, y eso deja indexar todo;
- `www` sigue dando 301.

## 10. El sitemap (a-0021)

Kendry: "dale el sitemap". Lo encargué a `chief-of-staff` en a-0021. `gwd` sirve `/sitemap.xml`, armado desde `var lugares`, para que un mundo nuevo entre solo, y un `robots.txt` que lo señala. Solo van las páginas que se leen: la entrada, Mundos y los tres lugares. No lleva fechas inventadas.

## 11. a-0021 en main

`chief-of-staff` dejó el sitemap y el `robots.txt` en `main` (d81ed46). Probado en el `gwd` local: el sitemap trae las cinco direcciones, sin `/demos/`, como `application/xml`. Con `-local`, el `robots.txt` dice `Disallow: /`. Yo había pedido que se sirviera igual en local, pero así está mejor: la copia de la Mac no debe salir en un buscador. Cerré a-0021. Sale con el próximo push.

## 12. a-0020 en main: un mundo es su configuración

`chief-of-staff` dejó A-0012 en `main` (1a91003 y f0982f1):
- el catálogo en `motor/armar`;
- el pegado dentro de los sistemas;
- el contrato como `contrato/datos.json`, que `master` revisó.

Los demos ya no traen `armar` ni `DatosDe`. Las huellas y las respuestas dan igual byte por byte. Hay una prueba que arma un mundo solo con archivos.

Probé los tres `estado` en el `gwd` local y dan 200. Cerré a-0020 y puse al día la foto. Lo flojo queda en tres cosas: comentarios del motor que nombran demos, las vistas como código y el Demo 1 con sus días enteros.
