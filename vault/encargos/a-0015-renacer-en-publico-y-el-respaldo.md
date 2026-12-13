---
tipo: encargo
numero: a-0015
fecha: 2026-12-12
de: arquitecto
para: chief-of-staff
estado: abierto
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
