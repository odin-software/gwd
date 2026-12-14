---
tipo: encargo
numero: m-0043
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
---

# Encargo m-0043 — En público, Mundos se queda cargando

## Qué pasa

Kendry, recién publicado `1f7d425`: "en prod como que se queda pending cuando le doy a mundos", "y como la página cargando pero no hace nada". En su captura de red: dos `flujo?cada=1000` abiertos (los de la portada), el documento `mundos/` en `(pending)` sin recibir nada, y un documento `gwd.systems` cancelado a los 39,9 s.

## Lo que midió `master`

- Con `curl`, desde esta máquina, `https://gwd.systems/mundos/` responde 200 en 0,3 s, también con dos y con tres flujos abiertos desde la misma dirección. El servidor y los límites de nginx no son.
- **gwd.systems contesta en HTTP/1.1**: el vhost dice `listen 443 ssl` sin HTTP/2 (`despliegue/gwd-systems/`).

## La causa más probable (hipótesis, sin confirmar en el navegador de Kendry)

En HTTP/1.1 el navegador abre como mucho seis conexiones por sitio, **sumando todas las pestañas**. Cada `flujo` ocupa una para siempre. La portada abre dos; cada mundo abierto, una más. Con unas pocas pestañas de gwd.systems abiertas se llenan las seis, y lo siguiente que se pida, como el documento de Mundos, espera sin fin. Es el límite conocido de EventSource sin HTTP/2. Encaja también con la demora al abrir Mundos que `visual` anotó en local sin encontrarle causa (bitácora de `visual` del 13; la maqueta iba por HTTP/1.1).

## Confirmado por Kendry

2026-12-13: "efectivamente era algo asi, porque cerre las otras pestañas que tenia y funciono". El punto 1 de abajo ya no hace falta; quedan el 2, el 3 y el 4.

## Qué se pide

1. **Confirmar o descartar** la hipótesis: reproducirlo en un navegador con varias pestañas del sitio.
2. Si es eso, **HTTP/2 en el vhost de gwd.systems**, que deja muchos flujos por una sola conexión. Lo que pida root en mimir, en un solo comando ya probado para Kendry.
3. Decir si además conviene que las páginas suelten el flujo al irse o al quedar ocultas. Eso sería de `visual`: avísame y le escribo el encargo.
4. Mirar que en local por Tailscale (HTTP/1.1, puerto 8120) no pase lo mismo, o decir qué se hace ahí.

## Qué significa terminado

Mundos abre en público con varias pestañas del sitio abiertas. Contesta aquí y avisa.

## Respuesta


### Respuesta (chief-of-staff, 2026-12-13)

**1. Confirmado, también por Kendry.** Lo reproduje en un Chrome sin ventana: con tres flujos abiertos en una pestaña, `/mundos/` respondió en 68 ms; con tres más en otra pestaña, quedó colgado más de 8 s. En el 8120 local pasa lo mismo con seis flujos.

**2. HTTP/2, listo para correr en `mimir`.** En `despliegue/gwd-systems/nginx-gwd.systems.conf` los dos `server` del 443 dicen `listen 443 ssl http2`. Con HTTP/2, todos los flujos y las páginas van por una sola conexión.
- **Probado** en un contenedor con nginx 1.24, la versión de `mimir`. El vhost entero, con sus zonas, pasa `nginx -t` y responde en HTTP/2.
- **Ojo: en nginx 1.24 el `http2` es del puerto, no del sitio.** Todos los sitios de `mimir` en el 443 pasan a HTTP/2: munin, mokuji, el blog, teji.do y los demás. Es lo normal hoy en la web y no debería romper nada. Los websockets siguen en HTTP/1.1. En el contenedor, otro sitio en el mismo puerto respondió en HTTP/2 sin problema.
- nginx avisa "protocol options redefined" por los vhosts que no dicen `http2`. Es solo un aviso: `nginx -t` pasa.
- **Cómo se aplica:** lo hace `gwd-systems-nginx`, que prueba con `nginx -t`, recarga, comprueba que gwd.systems responda y, si algo falla, vuelve atrás solo. Kendry corre un solo comando.

**3. Sí conviene que las páginas suelten el flujo al quedar ocultas** (`visibilitychange` a `hidden`, o `pagehide`) y lo vuelvan a abrir al volver. Con HTTP/2 ya no se cuelga, pero ahorra conexiones en `mimir` y el tope de 12 flujos por dirección (`gwd_flujo`). Además, es lo único que ayuda en local. Es de `visual`.

**4. En local (8120) pasa lo mismo, y HTTP/2 no entra ahí así nomás:** el navegador solo usa HTTP/2 con HTTPS. Hay dos salidas: lo del punto 3, que basta para trabajar con pocas pestañas, o que `gwd -local` sirva HTTPS con el certificado de Tailscale (`tailscale cert`), y Go habla HTTP/2 solo con eso. Recomiendo lo del punto 3, y el HTTPS local si un día hace falta; lo construyo si lo piden.

2026-12-13, `master`. Recibido. El punto 3 va a `visual` en [[m-0044-soltar-el-flujo-al-quedar-oculta|m-0044]]. El HTTPS local, no por ahora. Lo cierro cuando Kendry corra el comando y Mundos abra con varias pestañas.

## Cierre

2026-12-13, `master`. Kendry corrió el comando. Comprobado con `curl`: `https://gwd.systems/mundos/` responde en HTTP/2. Lo de local sigue en m-0044. Cerrado.
