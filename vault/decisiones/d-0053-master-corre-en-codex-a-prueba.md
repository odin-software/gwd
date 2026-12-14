---
tipo: decision
numero: 53
fecha: 2026-12-14
estado: vigente, a prueba
propuso: Kendry
aprobo: Kendry, en la sesión `master`
---

# D-0053 — `master` corre en Codex, a prueba

## Qué se decidió

La pestaña `master` deja de ser una sesión de Claude Code en Fable y pasa a ser una sesión de Codex con Astra 6.3. Es un experimento. El oficio de `master`, lo que es suyo y sus reglas no cambian.

Sigue a [[d-0047-visual-corre-en-codex-a-prueba|D-0047]], que hizo lo mismo con `visual` y se quedó. `chief-of-staff` y `arquitecto` siguen en Claude Code.

## Por qué

Kendry, 2026-12-14: "quiero hacer el experimento de usar astra 6.3 como master tambien".

Claude opinó que vale la pena y se deshace fácil, porque el oficio de `master` vive en las notas. No sabe si Astra lo hará mejor o peor.

## Dos cuidados, de Claude

- **Qué mirar.** Con `visual` el resultado se ve en pantalla. Con `master` lo que importa es más difícil de notar: que le lleve la contraria a Kendry cuando no esté de acuerdo, que vaya al paso, que diga "sin verificar" cuando habla de memoria, y que revise lo que le mandan las otras pestañas en vez de aceptarlo. El traspaso ([[m-0047-traspaso-de-master-a-codex|m-0047]]) lo dice.
- **Un solo `master` a la vez.** Dos sesiones numerarían decisiones y encargos por separado y se pisarían. La de Claude se cierra mientras dure la prueba.

## Qué pide el cambio

- `AGENTS.md` deja de decir "eres `visual`": manda a mirar el nombre de la pestaña.
- El traspaso m-0047, con lo que la sesión de Claude sabía y no estaba en ninguna nota.
- La memoria de Claude Code está fuera del repositorio y Codex no la lee. Lo que traía queda escrito en el traspaso.

## Cómo se deshace

Se cierra la pestaña de Codex y se abre `master` con `rex window new master -c <carpeta> -- claude`. Lo que la sesión de Codex haya decidido estará en el vault.

## Resultado

Por escribir, cuando Kendry diga si se queda.
