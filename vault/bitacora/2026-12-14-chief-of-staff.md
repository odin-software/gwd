# 2026-12-14 — chief-of-staff

## 1. Lanzamiento, HTTP/2, sitemap y la recarga

- **Lanzamiento:** Kendry dijo "lanzamiento, make it happen". `Oculto = false` en `99daaec`, push y deploy sin problemas.
- **HTTP/2 (m-0043):** lo reproduje en un Chrome sin ventana. Kendry corrió el instalador, y ahora todo mimir va por HTTP/2, porque en nginx 1.24 vale para todo el puerto.
- **El repositorio es público** desde el 2026-12-01; Kendry: "no, aun dejalo publico".
- **Sitemap y robots.txt (a-0021):** publicados; Kendry los dio a Search Console.
- **v-0011:** la recarga local y `flujoVisible` publicados; `visual` los confirmó.

## 2. a-0020, un mundo es su configuración

Entró en dos merges con huellas y respuestas iguales byte por byte. Las revisiones encontraron dos cosas que se arreglaron antes del merge:
- se había perdido la exigencia de `nacimiento`, que podía hacer renacer el mundo público en silencio;
- el JSON genérico salía siete veces más lento; volvió a costar lo de antes.

`master` revisó el contrato. De sus nueve diferencias, tres (2, 5 y 7) se arreglan ahora en el código, junto con los bulbos.

## 3. Los bulbos del ganso (m-0042) y los rumbos

- **Qué entró:** el barro y los tres arreglos del contrato, en `f0b4af1`.
- **A-0012:** el barro salió casi solo con configuración. Hizo falta una sola regla de forma, en `crecer.Validar`.
- **El ganso:** se va 1,3 veces al año, no 9,4, y al final de la seca.
- **Sorpresa, para `master`:** el ganso come barro todo el año.

## 4. El barro se come cuando baja el agua (m-0045, D-0052)

- **La forma:** no cabía solo con configuración. Hizo falta una regla pequeña y general, `se_come_con_mojado_bajo_de` en el lugar, más `comun.Necesita` para revisar al arrancar.
- **El resultado:** en `5bc265c`. El ganso pasa de 1,3 idas al año a 0,3, y en las lluvias come pasto.
- **Sorpresa, para `master`:** en 7 de cada 10 años no se va.
