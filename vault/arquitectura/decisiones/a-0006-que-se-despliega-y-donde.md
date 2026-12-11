---
tipo: decision
numero: a-0006
fecha: 2026-12-11
estado: puntos 1 a 3 reemplazados por A-0008 (2026-12-11); siguen el 5 y el 6
propuso: Claude (arquitecto)
aprobo: Kendry, en la sesión `arquitecto` ("si, aprobado")
---

# A-0006 — Qué se despliega y dónde

Sale de la [[propuesta-que-se-despliega-y-donde|propuesta del mismo día]], que tiene la tabla completa.

## Qué se decidió

1. **Un repositorio, cuatro salidas**, separadas por quién las mira:
   - **el taller:** los demos con órdenes y el lector, en la Mac, solo Tailscale;
   - **la página:** gwd.systems, estática, en `mimir`;
   - **la ventana:** un mundo para mirar en público, sin órdenes;
   - **el terrario:** el mundo en su objeto.
2. **El taller nunca sale a internet.** Lo público es siempre una ventana ([[d-0003-quien-mira-nunca-interviene|D-0003]]).
3. **Lo público es estático mientras se pueda:** días calculados al construir ([[a-0005-los-dias-de-la-portada|A-0005]]).
4. **Un servidor público en vivo es el último escalón:** un solo binario para todos los mundos, sin `/orden`, detrás de nginx con caché y límite, publicado por etiqueta `v*`, medido en `mimir` antes de abrirlo.
5. **Cada salida se publica sola**, con su workflow por carpeta y su llave de `mimir` limitada a su sitio. Lo de `mimir` de cada una vive en `despliegue/<salida>/`.
6. **Nada del vault sale nunca:** cada publicación pasa por una lista blanca.

## Primer caso

La página: [[a-0004-publicar-gwd-systems|a-0004]] (`.github/workflows/landing.yml`, `despliegue/gwd-systems/`).
