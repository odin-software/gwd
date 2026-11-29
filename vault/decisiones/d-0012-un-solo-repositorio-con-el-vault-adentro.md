---
tipo: decision
numero: 12
fecha: 2026-11-29
estado: vigente
propuso: Kendry
aprobo: Kendry, con la recomendación de Claude
reemplaza: parte de d-0001 (dónde vive el vault)
---

# D-0012 — Un solo repositorio, con el vault adentro

## Qué se decidió

Todo el trabajo de GWD vive en un solo repositorio, `~/dev/odin/gwd`. El vault de Obsidian es una carpeta dentro de él: `vault/`. El código de los demos irá en carpetas hermanas.

Cambia una parte de [[d-0001-vault-de-obsidian|D-0001]], que ponía el vault en la raíz. Lo demás de D-0001 sigue igual.

## De dónde sale

Kendry:

> "Creo que el trabajo que hagamos debería de vivir aquí en GWD como repositorio, y el vault de Obsidian debería de ser como una carpeta dentro de este repositorio. ¿Tiene sentido para ti, o preferirías que creáramos diferentes repositorios?"

Claude recomendó un solo repositorio.

## Por qué

- **Una sola historia.** La decisión y el código que la cumple quedan en la misma línea de commits. Es lo que Kendry quiere para contar el proyecto después.
- **Todavía no hay por dónde partir.** Vamos un demo a la vez ([[d-0007-un-demo-a-la-vez|D-0007]]) y el motor saldrá de lo que tengan en común. Separar repositorios hoy sería decidir una frontera que aún no conocemos.
- **Todas las sesiones abren en la misma carpeta** y leen las mismas reglas ([[d-0011-cada-sesion-tiene-su-oficio|D-0011]]).
- **El vault como carpeta, y no en la raíz, es mejor para Obsidian.** Así Obsidian solo ve notas, y no los miles de archivos que trae el código.

## Lo que hay que cuidar

- **El repositorio tiene que ser privado.** `vault/recursos/` guarda imágenes y documentos de terceros. Si algún día el motor o un demo se quiere publicar como código abierto, habrá que separarlo en ese momento. Se puede hacer conservando su historia.
- **Los agentes que trabajan en copias del repositorio** también copian el vault. Si escriben notas en su copia, pueden chocar con lo que se escribe en la principal. Queda por resolver cuando se definan las reglas de `chief-of-staff`.
- **El repositorio pesa más** por las imágenes. Hoy son unos 16 MB.

## Lo que cambió en la práctica

- Todas las notas se movieron a `vault/`. Los enlaces entre notas no cambiaron.
- `CLAUDE.md` se quedó en la raíz, porque es lo que lee toda sesión al abrir.
- En Obsidian hay que abrir como vault la carpeta `~/dev/odin/gwd/vault`.
