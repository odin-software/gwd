---
tipo: encargo
numero: m-0043
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: abierto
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

