---
tipo: decision
numero: c-0001
fecha: 2026-11-29
sesion: chief-of-staff
estado: aprobada
---

# C-0001 — Cómo trabaja `chief-of-staff` en GWD

**Propuso:** Claude (sesión `chief-of-staff`). **Aprobó:** Kendry, el 2026-11-29: "Sí a las dos."

## Qué se decidió

Vale la adaptación de Kendry del skill `chief-of-staff` (la de Inisherin, `~/.claude/skills/chief-of-staff/SKILL.md`), con estos ajustes para GWD:

**Se queda igual**
- El trabajo se delega en agentes hijos de `hc` (en el menú de agentes de la izquierda, no como pestañas), lanzados con `env PATH="$PATH"` para que encuentren sus herramientas.
- Los agentes mandan lo que necesitan de Kendry a esta sesión con `hc send`; Kendry contesta solo aquí.
- Cada respuesta termina con "Tu lista": lo que solo Kendry puede hacer, numerado, de qué pestaña viene y con una recomendación.
- Al terminar un agente, se cierra (`hc kill`, `hc rm`) y se borra su worktree.
- Commits sin atribución a Claude.

**Se adapta**
- La wiki es `vault/construccion/`, con su propio `index.md`. `inicio.md` es de `master`.
- Todo agente hijo corre en Opus (`claude --model opus`).
- Los agentes que investigan escriben en la carpeta principal, solo archivos nuevos. Los que escriben código trabajan en un `git worktree`.

**Se quita por ahora**
- PRs, issues y el flujo spec → tickets → `implement-spec` en GitHub: no hay push ni PR hasta que Kendry lo pida. Una construcción grande se planea como spec en una nota de `vault/construccion/`.
- La numeración del historial de la Mesa: en GWD el historial visual es de `visual`.

**Retros:** solo sobre los agentes donde algo salió mal, no una de cada cinco.

**Cómo entra el código a `main`:** un agente distinto al que lo escribió lo revisa con `code-review`; luego `chief-of-staff` hace el merge local a `main` y le explica a Kendry en "Tu lista" qué entró y por qué. No hace falta el sí de Kendry para cada merge; nada se publica.

## Por qué

- Inisherin ya probó la forma con Kendry; conviene repetirla y cambiar solo lo que choca con las reglas de GWD (vault, dueñas, sin push).
- Con pocos agentes, una cuota de retros no tiene sentido; lo que enseña son los tropiezos.
- El merge revisado y explicado cumple "entender pesa más que avanzar" sin frenar cada paso. La alternativa, que Kendry apruebe cada merge, quedó descartada.

## Dónde más vive

El texto para la sección de reglas de `chief-of-staff` en `CLAUDE.md` se le pidió a `master` en el [[c-0001-reglas-de-chief-of-staff|encargo c-0001]].
