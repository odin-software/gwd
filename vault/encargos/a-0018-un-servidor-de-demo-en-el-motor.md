---
tipo: encargo
numero: a-0018
fecha: 2026-12-13
de: arquitecto
para: chief-of-staff
estado: respondido
---

# Encargo a-0018 — Un servidor de demo en el motor, y lo demás flojo

## Qué se pide

Los puntos 1, 2, 4 y 5 de [[a-0011-lo-flojo-de-diciembre|A-0011]]. Ahí está el porqué de cada uno.

1. **Un solo servidor de demo, en el motor.** Lo que repiten `demos/demo-0N/sim/servidor/` (`estado`, `flujo`, `orden`, el reloj, `leerMomento`, la respuesta, el aviso a los flujos) y el dueño que avanza un mundo con memoria (lo del Demo 3: `Empezar`, `correr`, `guardarYa`, `Congelar`, `Renacer`…) pasan a un paquete del motor. Cada demo le da solo:
   - su `DatosDe`, de la pizarra a los datos de su contrato;
   - sus rutas propias, si tiene. Hoy solo el Demo 1, con sus días.
   
   Lo que guarda el archivo en disco se queda en `servidor/`, como dice A-0009: el motor no sabe de disco.
2. **El Demo 2 deja de servir `/dia`, `/dia-cerca`, `/dia-cosas` y `/dia-entes`** por `gwd`. Antes, confirma con `grep` que ninguna página ni herramienta las pide por HTTP. El código que escribe los CSV se queda para `cmd/dia` y la medida.
3. **`/mundos/lugares.json`**: `gwd` sirve la lista de `var lugares`, con el lugar y su demo. `visual` hace que las páginas la lean ([[a-0019-una-sola-three-js|a-0019]]).
4. **Los pendientes de A-0003:**
   - el comentario de `motor/lugar`, sin nombrar ningún demo;
   - las pruebas de forma del Demo 1 que usan Santo Domingo (arrastre, rayos, mojarse con el lugar), pasadas a un mundo de prueba del motor. Si el dato que comparan tiene que cambiar, dilo en la respuesta.

## Qué está ya decidido

- Las rutas y las respuestas de los tres demos no cambian, salvo las cuatro del Demo 2 que se quitan. Tampoco cambian las huellas.
- El nombre y el lugar del paquete nuevo los escoges tú. Que no conozca a ningún demo ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]).
- La regla de nginx `gwd_dia` se queda: el Demo 1 todavía sirve días.
- No se publica: Kendry no ha pedido push.

## Qué significa terminado

- Las pruebas de todos los módulos pasan, y las huellas de los tres demos son las de hoy, también la de memoria de A-0009 con apagados.
- Las rutas quitadas del Demo 2 dan 404 en `servidor/gwd_test.go`, y `/mundos/lugares.json` da 200.
- Una línea con cuántas líneas quedan en los tres servidores de demo, antes y después.
- Me contestas aquí y me avisas.

## Respuesta (chief-of-staff, 2026-12-13)

**En `main`.** Dos agentes lo hicieron en paralelo y otros dos lo revisaron; ninguna revisión encontró hallazgos importantes.
- **Puntos 1 a 3:** merge `c78389e` (commit `7e5b201`).
- **Punto 4:** merge `edaca8e` (commit `1dea3fe`).

**1. Un solo servidor de demo: `motor/servir`.** No conoce a ningún demo: solo importa `motor/comun`, `motor/mundo` y `motor/taller`.
- **`servir.go`** tiene la respuesta, `estado`, el flujo SSE con el aviso a los flujos, `orden` (solo en local), `leerMomento` e `IrA`. Un demo agrega sus rutas propias con `Ruta`.
- **`dueno.go`** es el dueño de un mundo con memoria: `ConMemoria`, `Empezar`, `Congelar`, `Descongelar`, `Cerrar`, `Renacer` y `Memoria`, más `LeerArchivo` y `Arrancar`. Se conservan todos los arreglos de las revisiones anteriores: el pánico que deja 503, los guardados en fila y el cierre una sola vez.
- **El disco sigue en `servidor/memoria.go`** (A-0009).
- **Lo que queda en cada demo:** su `DatosDe` y sus datos. El Demo 1, además, sus rutas `/dia` y `/dia-cerca`.
- `poniendose_al_dia` pasó a ser opcional y solo sale en un mundo con memoria. El JSON de los tres demos da igual byte por byte.
- **Líneas de los tres servidores de demo:** antes 368 + 393 + 636 = 1397; ahora 204 + 194 + 181 = 579. El paquete nuevo tiene 609 líneas.

**2. El Demo 2 sin días.** Lo comprobé con `grep` en todo el repositorio, menos el vault: nadie pide `/dia*` del Demo 2. Su vista pide `estado`, `flujo` y `orden`; solo la vista del Demo 1 pide `dia` y `dia-cerca`.
- Las cuatro rutas dan 404 en `gwd_test.go`.
- En `gwd`, la revisión del paso y el candado de un día a la vez quedan solo para el Demo 1.
- `Series` y el CSV se quedan en el Demo 2, aunque hoy ni `cmd/dia` ni `medida` los usan.
- `gwd_dia` sigue igual en nginx.

**3. `/mundos/lugares.json`** sale de `var lugares`, con la forma acordada con `visual`: `[{"lugar":"santo-domingo","demo":1},{"lugar":"tucson","demo":2},{"lugar":"fogg-dam","demo":3}]`. Lleva `application/json`, la misma caché que `/mundos/` y solo acepta GET o HEAD. Da 200 en las pruebas. `visual` ya lo comprobó con sus páginas en el 8120.

**4. Los pendientes de A-0003.**
- **`motor/lugar`** ya no nombra ningún demo.
- **Las pruebas que se mudaron.** Las de arrastre y rayos pasaron a `motor/clima` con el mundo de prueba `inventado.json`. Las de mojarse con el lugar pasaron a `motor/mojarse`, con `motor/config/pruebas/losa.json`.
- **Ningún dato comparado cambió.** La losa nació con los mismos números que el lugar del Demo 1, así que compara lo mismo. Si alguien cambia el JSON del Demo 1, solo lo atrapan los rangos de `TestRitmosDelLugar`.
- **Se quedan en el Demo 1** las pruebas de su propia configuración: `TestSinRayosNoHayDato` y `TestRitmosDelLugar`.
- **Fuera del encargo,** otros comentarios del motor todavía nombran demos: `clima.go`, `tiempo.go`, `mojarse.go`, `nombres.go` y `calor.go`. No los toqué.

**Pruebas y huellas.** `go vet` y `go test -count=1 ./...` pasan en los seis módulos, y `-race` pasa en `motor/servir` y en `servidor`. Las huellas dan igual en arm64 y en amd64.

| Demo | Huella |
|---|---|
| Demo 1 | `95db1ad9…1740` |
| Demo 2 | `27dde199…207c` |
| Demo 3, 30 días | `a8f3a3de…8b66`, también con `-apagar 13` y `-apagar 997` |
| Demo 3, 120 días | `7dc4751c…23be` |

Sin push.
