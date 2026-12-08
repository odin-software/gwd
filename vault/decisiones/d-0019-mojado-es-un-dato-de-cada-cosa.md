---
tipo: decision
numero: 19
fecha: 2026-12-08
estado: vigente
propuso: Kendry (que un individuo también puede estar mojado); Claude (separar la cosa de la regla)
aprobo: Kendry, en la sesión `master`
---

# D-0019 — `mojado` es un dato de cada cosa, y mojarse es un sistema

## Qué se decidió

- `mojado` es un dato que lleva cada cosa que se puede mojar: un pretil, una calle, una persona.
- **Mojarse** es un sistema, el tercero del [[demo-01-tiempo-y-clima|Demo 1]]. Su regla es una sola: lo que está a la intemperie se moja cuando llueve y se seca con el sol, el viento y las horas. Aplica a toda cosa que tenga `mojado` ([[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]).
- En el Demo 1 hay una sola cosa que se moja: **el lugar**, la azotea con lo que la rodea. Lleva un `mojado` de 0 a 1, y eso es lo que lee la vista.

| Sistema | Lee | Deja |
|---|---|---|
| Tiempo | Nada | `momento`, el sol |
| Clima | El tiempo | `lluvia`, `nubes`, `temperatura`, el viento |
| Mojarse | La lluvia, el sol, el viento | el `mojado` de cada cosa a la intemperie |

## Por qué

Claude recomendaba un tercer sistema llamado "el suelo", dueño de `mojado` ([[que-le-falta-al-contrato-del-demo-1|¿Qué le falta al contrato del Demo 1?]]). Kendry lo frenó:

> "Pensemos en esto bien, porque eventualmente un individuo podría estar mojado."

Con eso se vio que "el suelo" mezclaba la cosa que está mojada con la regla que la moja. Si una persona puede estar mojada, el dato no es del suelo: es de cada cosa. Y la regla es la misma para todas; una persona bajo techo no se moja porque no está a la intemperie, no porque haya otra regla.

Claude propuso la separación; Kendry: "Sí, totalmente."

## Lo que trae

- Es la primera vez que en GWD aparece una **cosa** que lleva un dato propio. Hasta aquí los sistemas dejaban valores sueltos del mundo. Sigue sin decidirse cómo se llama una cosa que no es un [[ser|ser]] (el lugar, un pretil) ni qué la hace "estar a la intemperie".
- Qué tan rápido seca es parte de las reglas, por definir. Kendry, que vive ahí: "se seca rápido".
- La separación sale de un razonamiento de Claude apoyado en la idea de [[ecs|ECS]] (el dato en la cosa, la regla en el sistema). No se ha visto resuelto así en otro motor; adoptarla es decisión de GWD.
