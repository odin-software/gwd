---
tipo: decision
numero: 47
fecha: 2026-12-13
estado: vigente
propuso: Kendry
aprobo: Kendry, en la sesión `master`
---

# D-0047 — `visual` corre en Codex, a prueba

## Qué se decidió

La pestaña `visual` deja de ser una sesión de Claude Code en Opus y pasa a ser una sesión de Codex con el modelo Astra 6.3. Es una prueba. El oficio, lo que es de `visual` y sus reglas no cambian.

Cambia una parte de [[d-0016-las-sesiones-viven-en-rex|D-0016]], que decía que todas las sesiones menos `master` corren en Opus. Las otras dos (`chief-of-staff` y `arquitecto`) y los subagentes siguen en Opus.

## Por qué

Kendry, 2026-12-13: "vamos a intentar algo, la sesion de visual la voy a cerrar en favor a usar Astra 6.3, que entiendo es mejor para ese tipo de cosas". Y: "Es otro programa aparte, es codex".

Que Astra 6.3 sea mejor para lo visual es lo que Kendry entiende; no está verificado ([[por-investigar|Por investigar]]). La prueba es la verificación: se ve en lo que pinte.

## Qué pide el cambio

Lo propuso Claude.

- **Codex no lee `CLAUDE.md`; lee `AGENTS.md`.** Se escribe un `AGENTS.md` corto en la raíz, que manda a leer `CLAUDE.md` y dice lo que cambia. Las reglas siguen en un solo sitio. `AGENTS.md` es de `master`, como `CLAUDE.md`.
- **La sesión nueva empieza sin lo que la vieja tenía en la cabeza.** Lo que cuenta está en el vault. El encargo [[m-0035-traspaso-de-visual-a-codex|m-0035]] le dice en qué quedó todo y qué sigue.
- **Los encargos siguen igual**: notas en `vault/encargos/` y avisos por Rex.
- **El contenido del repositorio pasa por otro proveedor.** Hasta hoy solo lo leía Claude. Con Codex, lo que `visual` lea (el vault, las referencias de terceros en `vault/recursos/`) va también a OpenAI. Es decisión de Kendry; se anota para que conste.

## Cómo se sabe si se queda

Se prueba con lo que `visual` tiene en la mano: el pasto y los animales del Demo 3. Si lo que pinta es mejor y el trabajo entre pestañas no se traba, se queda. Volver a Opus es abrir otra pestaña: todo sigue en el vault.

Sin verificar todavía, y es lo primero que la sesión nueva comprueba: que desde Codex se pueda mandar avisos por Rex, hacer commits, levantar una página en la dirección de Tailscale y sacar capturas para revisar de cerca.

## Resultado: se queda (2026-12-13)

Kendry, el mismo día, después de trabajar con ella el paisaje, la marca, la visita a los mundos y los textos: "se queda, es muy bueno". Deja de ser prueba. Desde `master` se vio además que el trabajo entre pestañas no se trabó: encargos de ida y vuelta, commits con la autoría de Kendry y posiciones que cuadraron con el lugar.

