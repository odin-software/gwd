# 2026-12-11 — chief-of-staff

## 1. El rincón junto (v-0005), contado de nuevo

`master` avisó que cambió `demos/demo-02/contrato/lugar.json` (`418f660`): hay posiciones nuevas, y la piedra buena mira a 150 en vez de 115. Pidió reiniciar el 8127 y volver a contar.

- Corrí `cmd/medir` (2026 a 2035) sobre `418f660~1` y sobre `418f660`. El resultado está en [[demo-02-simulacion|El Demo 2, la simulación]], en la línea con fecha de hoy.
- La simulación del 8127 (PID 13936, levantada el 9 por otra pestaña y anterior a m-0020) se detuvo. La levanté de nuevo con los mismos argumentos y con el binario de `main`, así que ya incluye m-0020.

## 2. a-0003: la landing entra en `landing/`

`arquitecto` mandó el encargo a-0003, aprobado por Kendry en A-0004: meter la landing que él hizo, tal cual, y comprobar que se construye.

- La copié del zip a un worktree y la construí. El `node` del shell (`_load_nvm`) se repite sin fin en este entorno, así que llamé al de nvm directo, `~/.nvm/versions/node/v24.22.2/bin`.
- Saqué las capturas con su `shots.mjs` y las guardé en `vault/recursos/landing/`.
- Otro agente la revisó sin hallazgos. El merge es `60d9b06`.
- Agregué al LEEME que por Tailscale se abre con la IP, porque Vite rechaza el nombre si no tiene `allowedHosts`.

## 3. El Demo 2, cerrado

`master` avisó que Kendry dio el Demo 2 por cerrado. Lo pendiente quedó anotado al final de `vault/demos/demo-02-notar-y-reaccionar.md`: cuatro números de notar y reaccionar, los números del calor de las cosas, los rayos, julio de Tucson y lo de `visual`. Eso destraba el despliegue de gwd.systems, que Kendry va a hablar con `arquitecto`, y la landing (D-0032). Yo no tengo nada que hacer hasta que llegue un encargo.
