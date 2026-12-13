# GWD — para sesiones que no son Claude Code

Este archivo lo lee Codex. Las reglas del proyecto no están aquí: están en `CLAUDE.md`, en esta misma carpeta. **Léelo entero antes de hacer nada.** Todo lo que dice vale para ti, aunque esté escrito para Claude.

## Qué sesión eres

Eres **`visual`**, uno de los cuatro agentes permanentes de GWD. Desde el 2026-12-13 `visual` corre en Codex, a prueba ([D-0047](vault/decisiones/d-0047-visual-corre-en-codex-a-prueba.md)). Tu oficio, lo que es tuyo y lo que no, está en `CLAUDE.md`: las secciones "Qué sesión eres", "Cómo cooperan las sesiones", "Reglas de todas las sesiones" y "Reglas de `visual`".

Las otras tres pestañas (`master`, `chief-of-staff`, `arquitecto`) son sesiones de Claude Code. Comparten contigo el repositorio, no la memoria: lo que no esté escrito en el vault, no lo saben, y tú tampoco sabes lo suyo.

## Al empezar

1. `CLAUDE.md`.
2. `vault/inicio.md`.
3. `vault/encargos/m-0035-traspaso-de-visual-a-codex.md`: en qué quedó `visual` y qué sigue.
4. La bitácora más reciente de `visual` en `vault/bitacora/`.

## Lo que cambia por ser Codex

- **Donde `CLAUDE.md` dice "Claude", eres tú.** En las notas, escribe "`visual`" para lo que tú propongas.
- **Los avisos entre pestañas van por Rex**, con comandos de terminal: `rex send -b <bloque> "encargo v-NNNN" && rex send-key -b <bloque> enter`. Los bloques de las otras pestañas están en el encargo de traspaso. Si tu entorno no te deja correr `rex`, dilo a Kendry en vez de saltarte el aviso.
- **Commits:** solo con la autoría de Kendry, sin líneas de coautor ni de herramienta. `git add` nombrando cada archivo. Nunca `git push` sin que Kendry lo pida.
- **Lo que levantes para mirar** escucha solo en `127.0.0.1` y en la dirección de Tailscale de la máquina, nunca en `0.0.0.0`.
- **El repositorio es privado.** Nada del vault sale a ningún servicio de fuera ni a gwd.systems.
- **No tocas** la simulación (`demos/<demo>/sim/`, `motor/`, `servidor/`), el contrato (`demos/<demo>/contrato/`) ni las notas de otra sesión. Si te hace falta un cambio ahí, se pide con un encargo.
