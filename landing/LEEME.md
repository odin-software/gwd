# La landing de gwd.systems

Es la página que Kendry hizo en otra computadora y entró al repositorio tal cual el 2026-12-11, por el encargo a-0003 y la decisión [A-0004](../vault/arquitectura/decisiones/a-0004-la-landing-vive-en-el-repositorio.md). Está hecha con Vite y three.js. El desplazamiento es el del navegador.

A gwd.systems sale solo lo construido, `dist/`, y nunca el repositorio. La visita a los tres mundos se publicó el 13 de diciembre de 2026 en `1f7d425`.

## Levantarla

La sirve `gwd` junto con los tres demos. Con `gwd -local` (ver el LEEME de `servidor/`), al guardar un archivo de aquí `gwd` corre `vite build` y el navegador recarga solo.

## Mundos

Vite construye la entrada, el catálogo en `/mundos/` y una página común en `dist/mundos/lectura/index.html`. El servidor entrega esa página en `/mundos/santo-domingo/`, `/mundos/tucson/` y `/mundos/fogg-dam/`. Para probar las rutas hace falta `gwd`.

El sitio consulta `/mundos/lugares.json` para conocer el orden y la dirección de cada demo. Los enlaces de la entrada llevan al catálogo mientras llega la lista. La página de lectura identifica el lugar por la dirección y conserva el número que da el servidor aunque cambie el orden.

Cada vista aporta `mundo.webp`, `lectura.json` y `window.vista.lectura`. En el JSON, las fichas dan las preguntas del catálogo y los títulos. En el recorrido, el texto y la nota admiten variantes por orden de preferencia con `otro` al final, campos entre llaves y listas de fragmentos que se leen juntos. Las condiciones y los valores están en `src/visita/lectura.js`. Los cálculos y diagramas compartidos están en `sistemas.js` y `diagramas.js`.

El catálogo consulta la hora y temperatura de cada mundo cada diez segundos mientras está visible. Al abrir un lugar, el panel lee la escena enmarcada con `?panel=0`. La función `datos()` copia el último cuadro pintado con su reloj. La función `posiciones()` devuelve pares [x, y] por nombre, en fracciones desde la esquina superior izquierda. Se omiten del paisaje los marcadores que caen fuera del encuadre. Fijar datos congela la lectura y oculta los marcadores mientras la escena sigue avanzando.

## El cielo

Es el de los mundos que corren (`src/world/vivo.js`): Santo Domingo, el del Demo 1 en `/demos/demo-1/`; Tucson, el del Demo 2 en `/demos/demo-2/`. La página lee `estado` y escucha `flujo`: los datos del contrato de cada minuto y el reloj de la simulación, y va de un minuto al siguiente en línea recta. Así pinta lo mismo que la vista del demo en ese momento, con su hora. Mientras un mundo no responde, su vista no se pinta y se avisa en la consola.

- La regla de los demos para la lluvia: `1 - exp(-lluvia/8)`. El sol también sale de la simulación.
- Los rayos de Tucson no se pintan en la portada.
- Con `gwd -local`, `?d=2026-07-15&h=18.2` (hora de Santo Domingo) mueve los dos demos a ese instante, para revisar otra luz. Es una orden: la ven todos los que miran. En público no hay saltos.

## Construirla

```sh
pnpm install
pnpm build      # deja las tres páginas en dist/
```

### Actualizar Three.js

La compilación comprueba que la versión declarada sea la instalada y que los módulos y la licencia de `motor/vista/three/` coincidan con el paquete de npm. Al cambiar de versión, actualizar la dependencia exacta y el lockfile y coordinar con construcción la copia de los archivos indicados en `scripts/three.mjs`. Si cambian las importaciones, revisar también la lista de archivos de gwd y del empaquetado. Las pruebas de las vistas usan el mismo mapa de importación y requieren que su servidor local sirva `/motor/vista/three/` desde la raíz del repositorio.

## Capturas

`node scripts/shots.mjs <carpeta> [url]` usa el Chrome instalado y saca el hero a varias horas, la página entera de día y de noche, y la versión de celular. Necesita `gwd -local` (por defecto en http://127.0.0.1:8120/): las horas se le mandan a los demos como órdenes. Acepta `HORAS='9,15,22'` y `QUERY='&d=2026-12-02'`. Sin `<carpeta>`, la guarda en `shots/`, que no entra al repositorio.

## Revisar la visita

Con el servidor local levantado, ejecutar `node scripts/visita.mjs`. También admite una URL como argumento y la variable CHROME para otra ruta de Chrome. Comprueba navegación con teclado, movimiento reducido, carga de la segunda escena al acercarse, cinco anchos y una página sin WebGL. No envía órdenes al mundo.

Durante la carga se muestran Umbral y el título sobre un fondo liso. Las lecturas aparecen con el primer cuadro. Pausar vista detiene solo la lectura de esta pestaña.

Con el mismo servidor, ejecutar `node scripts/mundos.mjs` para comprobar el filtro del catálogo, los doce pasos, las fichas, la lectura de la escena sin controles y el modo de solo paisaje. Acepta la misma URL y tampoco envía órdenes.

### Cambiar de pestaña

La portada necesita dos flujos de simulación. El catálogo solo hace consultas breves y cada lectura utiliza el flujo de la vista que enmarca. Al ocultar la pestaña se cierran los canales. Al volver, las vistas reciben el estado actual del servidor. La pausa elegida en la portada y los datos fijados en una ficha se conservan. Dos ventanas visibles pueden seguir abiertas a la vez.

Con `gwd -local`, ejecutar `node scripts/pestanas.mjs` desde esta carpeta. Abre la portada, el catálogo, los lugares y los talleres en pestañas distintas, comprueba que las ocultas no dejen conexiones, vuelve a cada lugar y recarga el catálogo. También comprueba la salida y vuelta del historial con eventos simulados. No cambia el reloj.
