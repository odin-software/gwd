---
tipo: encargo
numero: a-0018
fecha: 2026-12-13
de: arquitecto
para: chief-of-staff
estado: abierto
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
