# La landing de gwd.systems

Es la página que Kendry hizo en otra computadora y entró al repositorio tal cual el 2026-12-11, por el encargo a-0003 y la decisión [A-0004](../vault/arquitectura/decisiones/a-0004-la-landing-vive-en-el-repositorio.md). Está hecha con Vite y three.js. El desplazamiento es el del navegador.

A gwd.systems sale solo lo construido, `dist/`, y nunca el repositorio. Todavía no se publica.

## Levantarla

La sirve `gwd`, el servidor de GWD, junto con los dos demos ([A-0008](../vault/arquitectura/decisiones/a-0008-un-servidor-de-gwd.md), D-0034): `/` es esta página (`dist/`), y `/demos/demo-1/` y `/demos/demo-2/` son los mundos que corren. Con `gwd -local` (el comando, en el LEEME de `servidor/`), al guardar un archivo de aquí `gwd` corre `vite build` y el navegador recarga solo.

## El cielo

Es el de los mundos que corren (`src/world/vivo.js`): Santo Domingo, el del Demo 1 en `/demos/demo-1/`; Tucson, el del Demo 2 en `/demos/demo-2/`. La página lee `estado` y escucha `flujo`: los datos del contrato de cada minuto y el reloj de la simulación, y va de un minuto al siguiente en línea recta. Así pinta lo mismo que la vista del demo en ese momento, con su hora. Mientras un mundo no responde, su vista no se pinta y se avisa en la consola.

- La regla de los demos para la lluvia: `1 - exp(-lluvia/8)`. El sol también sale de la simulación.
- Los rayos de Tucson no se pintan en la portada.
- Con `gwd -local`, `?d=2026-07-15&h=18.2` (hora de Santo Domingo) mueve los dos demos a ese instante, para revisar otra luz. Es una orden: la ven todos los que miran. En público no hay saltos.

## Construirla

```sh
pnpm install
pnpm build      # deja la página en dist/
```

## Capturas

`node scripts/shots.mjs <carpeta> [url]` usa el Chrome instalado y saca el hero a varias horas, la página entera de día y de noche, y la versión de celular. Necesita `gwd -local` (por defecto en http://127.0.0.1:8120/): las horas se le mandan a los demos como órdenes. Acepta `HORAS='9,15,22'` y `QUERY='&d=2026-12-02'`. Sin `<carpeta>`, la guarda en `shots/`, que no entra al repositorio.

## Revisar la visita

Con el servidor local levantado, ejecutar `node scripts/visita.mjs`. También admite una URL como argumento y la variable CHROME para otra ruta de Chrome. Comprueba navegación con teclado, movimiento reducido, carga de la segunda escena al acercarse, cinco anchos y una página sin WebGL. No envía órdenes al mundo.

La imagen de espera `src/azotea.webp` es una captura de la propia portada de noche sin interfaz. Las lecturas se mantienen separadas de la captura. Pausar vista detiene solo la lectura de esta pestaña.
