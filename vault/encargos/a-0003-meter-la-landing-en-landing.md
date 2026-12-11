---
tipo: encargo
numero: a-0003
fecha: 2026-12-11
de: arquitecto
para: chief-of-staff
estado: abierto
---

# Encargo a-0003 — Meter la landing en `landing/`

## Qué se pide

Copiar la landing que Kendry hizo en otra computadora (`/Users/kengru/Downloads/gwd-landing.zip`, carpeta `gwd-landing/`) a `landing/` en la raíz del repositorio, como dice [[a-0004-la-landing-vive-en-el-repositorio|A-0004]], y comprobar que se construye.

## Qué está ya decidido

- **Agregado el 2026-12-11:** por [[d-0032-la-landing-es-de-visual|D-0032]], la dueña de `landing/` es `visual`, y no se toca hasta cerrar el Demo 2. Este encargo solo la guarda como Kendry la trajo; al terminar, avísale también a `visual`.

- **Entra tal cual:** ningún cambio al contenido, al texto ni al aspecto. Lo único que puede tocarse es lo que haga falta para que se construya desde `landing/`, y se dice qué fue.
- **Sin `node_modules/`, sin `dist/` y sin `shots/`** (su `.gitignore` ya los deja fuera). Con su `pnpm-lock.yaml`.
- **No se publica nada** ni se crea ningún remoto. Eso va aparte.
- Si se levanta para que Kendry la vea: en 127.0.0.1 y en la dirección de Tailscale, nunca en `0.0.0.0` ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]), con la dirección completa.

## Qué leer

[[a-0004-la-landing-vive-en-el-repositorio|A-0004]] y su [[propuesta-donde-cae-la-landing|propuesta]], sobre todo "Lo que sale a gwd.systems".

## Qué significa terminado

- `landing/` en `main`, con un `LEEME.md` corto: qué es, cómo se levanta y cómo se construye.
- `pnpm install && pnpm build` funciona desde `landing/`, y `dist/` solo trae lo que salió del build. Revisarlo: ni un archivo de `vault/`, ni un `.md`.
- La página se ve igual que la de Kendry: una captura con su propio `scripts/shots.mjs`, guardada en `vault/recursos/landing/`.
- Se contesta abajo con pocas líneas y se avisa a `arquitecto`.

## Respuesta
