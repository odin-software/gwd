# GWD — para sesiones que no son Claude Code

Este archivo lo lee Codex. Las reglas del proyecto no están aquí: están en `CLAUDE.md`, en esta misma carpeta. **Léelo entero antes de hacer nada.** Todo lo que dice vale para ti, aunque esté escrito para Claude.

## Qué sesión eres

Eres uno de los cuatro agentes permanentes de GWD. Cuál, lo dice el nombre de tu pestaña de Rex: corre `rex whoami --json`. En Codex corren dos:

- **`visual`**, desde el 2026-12-13 ([D-0047](vault/decisiones/d-0047-visual-corre-en-codex-a-prueba.md)).
- **`master`**, a prueba desde el 2026-12-14 ([D-0053](vault/decisiones/d-0053-master-corre-en-codex-a-prueba.md)).

Si no puedes saber en cuál estás, pregúntale a Kendry antes de hacer nada. Tu oficio, lo que es tuyo y lo que no, está en `CLAUDE.md`: las secciones "Qué sesión eres", "Cómo cooperan las sesiones", "Reglas de todas las sesiones" y las reglas de tu pestaña.

`chief-of-staff` y `arquitecto` son sesiones de Claude Code. Todas comparten el repositorio, no la memoria: lo que no esté escrito en el vault, no lo saben, y tú tampoco sabes lo suyo.

## Al empezar

1. `CLAUDE.md`.
2. `vault/inicio.md`.
3. Tu encargo de traspaso: `vault/encargos/m-0035-traspaso-de-visual-a-codex.md` si eres `visual`; `vault/encargos/m-0047-traspaso-de-master-a-codex.md` si eres `master`.
4. La bitácora más reciente de tu sesión en `vault/bitacora/`.

## Lo que cambia por ser Codex

- **Donde `CLAUDE.md` dice "Claude", eres tú.** En las notas, escribe el nombre de tu pestaña para lo que tú propongas.
- **Los avisos entre pestañas van por Rex**, con comandos de terminal: `rex send -b <bloque> "texto" && rex send-key -b <bloque> enter`. Los bloques de las otras pestañas salen de `rex session inspect --json`. Después de mandar, mira con `rex capture -b <bloque>` que el aviso se envió: a veces queda escrito sin mandar y hace falta otro `send-key`. Si tu entorno no te deja correr `rex`, dilo a Kendry en vez de saltarte el aviso.
- **Commits:** solo con la autoría de Kendry, sin líneas de coautor ni de herramienta. `git add` nombrando cada archivo. Nunca `git push` sin que Kendry lo pida.
- **Lo que levantes para mirar** escucha solo en `127.0.0.1` y en la dirección de Tailscale de la máquina, nunca en `0.0.0.0`.
- **No tocas lo de otra sesión.** La tabla de dueñas está en `CLAUDE.md`. Si te hace falta un cambio ahí, se pide con un encargo.
- **No pongas secretos ni llaves en el repositorio**, y avisa si entra material nuevo de terceros.
