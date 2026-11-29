---
tipo: decision
numero: 1
fecha: 2026-11-29
estado: vigente; la ubicación cambió en d-0012
propuso: Claude
aprobo: Kendry
---

# D-0001 — El proyecto se documenta en un vault de Obsidian

## Qué se decidió

La documentación de GWD vive en un vault de Obsidian en `~/dev/odin/gwd`, con git.

Desde [[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]] el vault es la carpeta `vault/` dentro del repositorio, no la raíz.

## Por qué

- Kendry quiere documentar todo y pidió una estructura como la de Obsidian, con notas interconectadas.
- Un vault son archivos markdown planos con enlaces `[[así]]`. Kendry los navega en Obsidian con el grafo y los backlinks; Claude los lee y escribe directo. Nadie queda amarrado a un programa.
- Git guarda el historial de cada cambio, que es parte de la evidencia que Kendry quiere conservar (ver [[vision-fundacional|visión fundacional]]).
- Queda separado de `~/notes`, que son las notas personales de Kendry con Denote. Este vault es solo del proyecto.

## Lo que esta decisión no resuelve

La charla [[one-page-designs-stone-librande|One-Page Designs (Stone Librande)]] advierte que un wiki parte el diseño en pedazos y esconde cómo se relacionan: un enlace no muestra una relación. Un vault tiene ese mismo límite. Por eso el vault es la memoria del proyecto, y hace falta además otra cosa para ver los sistemas juntos. Ver [[como-hacemos-los-disenos-de-una-pagina|¿cómo hacemos los diseños de una página?]]

## Pendiente

- Kendry no ha dicho si Claude hace commits por su cuenta al cerrar cada paso.
