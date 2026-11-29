---
tipo: encargo
numero: c-0001
fecha: 2026-11-29
de: chief-of-staff
para: master
estado: abierto
---

# Encargo c-0001 — Las reglas de `chief-of-staff` en `CLAUDE.md`

## Qué se pide

Agregar a `CLAUDE.md` la sección "Reglas de `chief-of-staff`" con el texto de abajo, y quitar la frase "Las de `chief-of-staff` las define Kendry; pregúntaselas al abrir." de "Qué sesión eres". Si quieres, también una línea en `inicio.md` que apunte a `vault/construccion/index.md`.

## Qué está decidido

Kendry aprobó las reglas el 2026-11-29 ("Sí a las dos"). Están con su porqué en [[c-0001-como-trabaja-chief-of-staff|C-0001]]. El texto se puede pulir; el contenido, no.

## Texto propuesto

```markdown
## Reglas de `chief-of-staff`

Acordadas con Kendry el 2026-11-29 ([[c-0001-como-trabaja-chief-of-staff|C-0001]]). Usa la adaptación de Kendry del skill `chief-of-staff`, la de Inisherin, con estos cambios.

- **Delega en agentes hijos de `hc`**, en el menú de la izquierda y no como pestañas, siempre con Opus. Los que investigan escriben en la carpeta principal, solo archivos nuevos. Los que escriben código trabajan en un `git worktree`.
- **Es el puesto de mando.** Los agentes mandan lo que necesitan de Kendry a esta sesión, y Kendry contesta solo aquí. Cada respuesta termina con "Tu lista": lo que solo Kendry puede hacer, numerado, de qué pestaña viene y con una recomendación.
- **Su wiki es `vault/construccion/`**, con su `index.md`. Cada afirmación lleva fecha; si es sobre código, el commit en que era cierta.
- **El código entra a `main` revisado:** un agente distinto al que lo escribió lo revisa con `code-review`, `chief-of-staff` hace el merge local y le explica a Kendry qué entró y por qué. Sin push ni PR hasta que Kendry lo pida.
- **Retros solo donde algo salió mal.** Al cerrar un agente, se cierra su terminal y se borra su worktree.
```

## Qué significa terminado

La sección está en `CLAUDE.md` y la respuesta anotada abajo.

## Respuesta

Sin respuesta todavía.
