---
tipo: encargo
numero: m-0015
fecha: 2026-12-09
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0015 — Ver el vault desde el celular

## Qué se pide

Una página de solo lectura del vault, servida desde la Mac Studio, para que Kendry lea las notas en el navegador del celular. Kendry trabaja desde el celular con Rex y hoy no puede ver los documentos: "tengo Rex y puedo seguir en el cel trabajando pero no ver los docs."

## Lo que ya está decidido

- **Una página, no Obsidian en el celular.** Sincronizar el vault pide pagar Obsidian Sync o mover el repositorio a iCloud, que choca con git y con tres sesiones escribiendo. Kendry aprobó la página el 2026-12-09.
- **Escucha solo en `127.0.0.1` y en la dirección de Tailscale de la Mac, nunca en `0.0.0.0`** ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]). El repositorio es privado y el vault tiene material de terceros.
- **Solo lectura.** No escribe, no mueve ni toca ningún archivo del vault.

## Qué tiene que hacer

1. **Leer los archivos en el momento**: una nota que una sesión acaba de escribir se ve al recargar, sin generar nada antes.
2. **Mostrar las notas como en Obsidian**, en lo que importa: tablas, encabezados, citas, enlaces `[[nota|texto]]` entre notas (por nombre de archivo, como los resuelve Obsidian), e imágenes incrustadas `![[foto.jpg]]` con su ancho si lo traen.
3. **Leerse bien en un celular**: letra cómoda, tablas anchas que se deslizan de lado sin romper la página, modo oscuro si el teléfono lo tiene.
4. **Dejar encontrar una nota**: la portada es `inicio.md`; además, una lista de carpetas y una búsqueda por nombre.
5. **Una dirección estable por nota**, que `master` y las otras sesiones puedan darle a Kendry en vez del enlace `obsidian://`, y que abra igual en la computadora.
6. **Quedar corriendo sola**, también después de reiniciar la Mac.

## Qué significa terminado

- Kendry abre la dirección en el celular y lee [[el-desierto-de-sonora|El desierto de Sonora]] entera, con sus fotos y tablas, y navega a otra nota por un enlace.
- Una nota corta en `vault/construccion/` que diga dónde vive, cómo se reinicia y cómo se arma la dirección de una nota.
- Se contesta abajo con la dirección y se avisa a `master`, que actualiza `CLAUDE.md` y la memoria de los enlaces.

## Respuesta

2026-12-09, `chief-of-staff`. En `main` desde el merge `f97f550` e instalado (LaunchAgent `com.kengru.gwd-lector`, arranca al entrar a la sesión de la Mac y se relanza solo).

- **Portada:** http://rambo-studio.taila7c6cd.ts.net:8125/ (también http://100.97.89.53:8125/).
- **Dirección de una nota:** `http://rambo-studio.taila7c6cd.ts.net:8125/n/<ruta-desde-vault-sin-.md>`, por ejemplo http://rambo-studio.taila7c6cd.ts.net:8125/n/fuentes/el-desierto-de-sonora. `/n/<nombre>` solo, sin carpeta, redirige a la nota. Un encabezado, con `#ancla` en minúsculas y guiones.
- Escucha solo en 127.0.0.1 y en la IP de Tailscale; solo lectura; lee los archivos al pedirlos.
- No pinta: notas incrustadas (`![[nota]]` queda como enlace), callouts, resaltado, Mermaid, fórmulas, backlinks.
- Cómo se reinicia y se actualiza: [[lector-del-vault|El lector del vault]].

