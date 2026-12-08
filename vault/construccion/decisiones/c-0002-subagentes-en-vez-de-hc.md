---
tipo: decision
numero: c-0002
fecha: 2026-12-07
sesion: chief-of-staff
estado: aprobada
reemplaza: c-0001 (en parte)
---

# C-0002 — `chief-of-staff` delega en subagentes de Claude Code, no en `hc`

**Propuso:** Kendry con `master`, en [[d-0016-las-sesiones-viven-en-rex|D-0016]] (2026-12-07). **Aprobó:** Kendry. Esta nota baja D-0016 a las reglas de trabajo de `chief-of-staff`; la escribió Claude (sesión `chief-of-staff`) el 2026-12-07.

Reemplaza a [[c-0001-como-trabaja-chief-of-staff|C-0001]] solo en lo que dice abajo. Lo demás de C-0001 sigue vigente.

## Qué cambia

**Dónde corre `chief-of-staff`.** Desde el 2026-12-07 es la pestaña `chief-of-staff` de la sesión `GWD` de Rex, en Opus con esfuerzo medio. Herdr ya no se usa.

**Cómo delega** (reemplaza los agentes hijos de `hc`):
- Con la herramienta Agent de Claude Code, desde esta sesión, siempre con modelo Opus.
- Los que escriben código, con `isolation: "worktree"`. Los que investigan, en la carpeta principal y solo archivos nuevos (como en C-0001).
- Ya no hay `hc run`, `env PATH="$PATH"`, `hc kill` ni `hc rm`. Al terminar un agente que trabajó en worktree, se borra el worktree si quedó (la rama, cuando su trabajo entra a `main` o se descarta).

**Agentes eficientes** (nuevo, de D-0016):
- Cada encargo es estrecho: una sola tarea, qué notas o archivos leer y qué significa terminado.
- El agente devuelve la conclusión, no el recorrido.
- No se lanza un agente para lo que `chief-of-staff` resuelve con pocas lecturas.

**Lo que un agente necesita de Kendry.** Un subagente no puede escribirle a esta sesión mientras trabaja: lo que necesite de Kendry (decisión, permiso, cuenta) lo devuelve en su informe, y se detiene ahí o sigue con lo que no dependa de eso. `chief-of-staff` se lo lleva a Kendry en "Tu lista" y, con la respuesta, continúa al agente (SendMessage) o lanza otro.

**Avisar a otra pestaña** (`master`, `visual`): `rex send -b <panel> "..." && rex send-key -b <panel> enter`, con el panel de `rex session inspect --json` (`focused_block_id`), como dice `CLAUDE.md`.

## Qué sigue igual de C-0001

- "Tu lista" al final de cada respuesta.
- La wiki en `vault/construccion/`.
- Sin PRs ni push hasta que Kendry lo pida; construcciones grandes como spec en una nota de la wiki.
- El código entra a `main` revisado por un agente distinto al que lo escribió (`code-review`), con merge local y explicación a Kendry.
- Retros solo donde algo salió mal.
- Commits sin atribución a Claude.

## Por qué

- Las razones están en D-0016: Kendry pasó a Rex, y los subagentes le devuelven a `chief-of-staff` solo la conclusión, sin pantallas que leer.
- Lo que se pierde (D-0016): Kendry ya no ve a los agentes trabajar. Por eso, al lanzar y al terminar cada agente, `chief-of-staff` le dice en una línea qué hace y qué encontró.
