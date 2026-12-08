---
tipo: decision
numero: 18
fecha: 2026-12-07
estado: vigente
propuso: Kendry (la regla); Claude (que sea solo por Tailscale, nunca en toda la red)
aprobo: Kendry, en la sesión `master`
---

# D-0018 — Lo que se prueba se puede ver por Tailscale

## Qué se decidió

Todo lo que una sesión levante para que Kendry lo mire (la vista de un demo, un servidor de prueba) escucha también en la dirección de Tailscale de la máquina donde corre. La sesión le da a Kendry la dirección completa.

Escucha solo en `127.0.0.1` y en la dirección de Tailscale. Nunca en `0.0.0.0`.

## Por qué

- Kendry: "que siempre lo corra con acceso a tailscale, para así poder verlo en otra pc / celular." Las sesiones corren en el Studio y él mira desde la laptop o el teléfono. El 2026-12-01 ya tuvo que pedírselo a `visual` a mano.
- El límite lo puso Claude: en `0.0.0.0` lo vería cualquiera en la misma red, y el repositorio es privado, con material de terceros en `vault/recursos/`. Por Tailscale solo entran los equipos de Kendry.

## Lo que no cubre

Lo que un agente corre para sí mismo (pruebas, capturas) no necesita salir de `127.0.0.1`.
