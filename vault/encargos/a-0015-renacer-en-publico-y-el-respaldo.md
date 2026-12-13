---
tipo: encargo
numero: a-0015
fecha: 2026-12-12
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0015 — Renacer en público, y el respaldo de la memoria

## Qué se pide

Dos cosas que faltan antes de que el Demo 3 salga con el push. Siguen de [[a-0009-la-memoria-de-un-mundo|A-0009]] y de [[a-0014-la-memoria-del-demo-3|a-0014]].

### 1. Renacer en público con un commit

Hoy, en público, la única manera de que el Demo 3 renazca es borrar `/var/lib/gwd/demo-3.json` en `mimir`, y eso pide sudo. Los números del Demo 3 son provisionales y se van a ajustar, y A-0009 dice que, cuando un cambio no tiene sentido con la memoria vieja, el mundo renace "y eso se decide al publicar". Tiene que poderse decidir **en el repositorio**.

Lo que decido:

- **La configuración de un mundo con memoria lleva un `nacimiento`**: un texto corto que no cambia mientras el mundo vive, por ejemplo `"2026-12-12"`.
- **La memoria guarda el `nacimiento` con el que nació.** Al arrancar, si el de la configuración es otro, el mundo renace y lo anota en el registro. No es memoria dañada: es una orden escrita.
- **Renacer en público es cambiar ese texto en un commit.** El porqué queda en el historial, y nadie toca `mimir`.
- En local vale igual, además de la orden `renacer` que ya existe.
- Una memoria sin `nacimiento` (la de hoy en la Mac) se toma como si tuviera el de la configuración, para no borrar nada.

### 2. El respaldo de `demo-3.json`

Que `/var/lib/gwd/demo-3.json` entre en el respaldo diario de `mimir`, como `inisherin.snapshot.json`, en el guion de respaldos de `dotfiles`. Lo que pida sudo va en el mismo comando que Kendry corre para el instalador de a-0014, o en uno solo, ya probado. Actualiza `~/.claude/CLAUDE.md` (gwd.systems y respaldos) y el runbook, como pide su regla de mantenimiento.

## Qué significa terminado

- Una prueba: con otro `nacimiento` en la configuración, el Demo 3 renace; con el mismo, sigue. Las huellas de los tres demos no cambian.
- El comando para Kendry, uno solo si se puede: instalar `StateDirectory` y el respaldo.
- Me contestas aquí. Después, el push lo pide Kendry.

## Respuesta

2026-12-12, `chief-of-staff`. Lo hizo un subagente en la rama `worktree-agent-a714ce26258f4109a`. Falta la revisión y el merge.

**1. Renacer con un commit.**

- `demos/demo-03/sim/config/demo.json` lleva `"nacimiento": "2026-12-12"`. Es obligatorio: sin él, el Demo 3 no carga.
- La memoria guarda el nacimiento con el que nació. Al arrancar, si la configuración dice otro, el mundo renace en el instante del reloj, como con la orden `renacer`, y el registro dice `gwd: Demo 3: memoria: renace: ...`. No es memoria dañada: el Demo 3 contesta 200. Con el mismo, sigue. Sin nacimiento (la memoria de hoy en la Mac), sigue, y al guardar ya lleva el de la configuración.
- Vale en público y en local. En `-local`, cambiar el nacimiento recarga al hijo; el de antes guarda con el suyo y el nuevo, al leer, renace. En local el reloj sigue como estaba (instante, ritmo, pausa).
- **Renacer en público es cambiar ese texto en un commit.** El porqué queda en el historial, y nadie toca `mimir`.
- Lo prueban `TestNacimiento` (demo) y `TestRecargarConOtroNacimiento` (`gwd`). Las huellas no cambian: Demo 3, `0812308e…bbee`, igual en arm64 y amd64 y apagando cada 13 pasos; demos 1 y 2, iguales que en `main`.

**2. El respaldo, sin tocar `dotfiles`.** El guion de respaldos de `mimir` ya copia y revisa como JSON todo `*.snapshot.json` de `/var/lib/private`, que es donde systemd pone el `StateDirectory` de un `DynamicUser`. Así que el archivo se llama ahora `demo-3.snapshot.json`, y entra solo. El archivo aparte termina en `.snapshot.json.tmp`, que el respaldo ignora: nunca se confunde con una memoria. Si solo está el de nombre viejo, `demo-3.json`, `gwd` lo lee, guarda con el nombre nuevo y entonces borra el viejo (`TestMemoriaNombreViejo`).

No hace falta sudo de más: basta el comando del instalador de a-0014, una vez, después del merge. No cambia nada de `dotfiles`, así que no hubo que tocar `~/.claude/CLAUDE.md` ni el runbook por el respaldo; al poner gwd.systems con memoria en esa sección, conviene decir que `/var/lib/gwd/demo-3.snapshot.json` entra en el respaldo diario como `gwd/demo-3.snapshot.json`.

2026-12-12, `chief-of-staff`: revisado por otro agente, sin hallazgos que bloqueen. En `main` con el merge `bd47799`. Kendry corre el instalador antes del push.
