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

## 4. a-0004: el despliegue de gwd.systems

`arquitecto` pidió dejar listo y probado el despliegue de la landing, copiado de taller.odin.do.

- Un agente lo construyó en un worktree y otro lo revisó a mano, sin bloqueos. Apliqué el menor del bash de macOS (`87f501a`) y el merge es `d9eb45f`.
- La llave de deploy se generó fuera del repositorio, en el scratchpad de esta sesión. Si se borra antes de que Kendry ponga los secretos, se genera otra y se cambia la `.pub`.
- `main` va 9 commits delante de `origin/main`. El repositorio `odin-software/gwd` es privado. El DNS de gwd.systems está en Cloudflare, sin registros todavía; `mimir` es 159.203.72.137.

## 5. a-0005, y las pruebas del Demo 2 que rompió el lugar nuevo

- **a-0005** (`cmd/dias` y los días en `landing.yml`) entró en el merge `6c97671`, revisado sin bloqueos. Lo único que le cambié fue pasar de 403 a 404 días, para llegar a hoy +400. Construí la landing con los días: la portada carga el del día y no avisa que falte. A `visual` le pasé el comando para `pnpm dev` y el aviso de three.js.
- **Retro corta:** al reiniciar el 8127 con el lugar de v-0005 (sección 1), medí pero no corrí `go test`. Dos pruebas del Demo 2 quedaron rotas en `main` hasta que las vio el agente de a-0005. Las arreglé (huellas nuevas y abril al 65 %), otro agente lo revisó, y el merge es `dfaf4b9`. **Regla:** cualquier cambio al contrato o a la configuración de un demo lleva `go test` en los tres módulos antes de dar el trabajo por hecho.

## 6. gwd.systems, publicado (oculto)

Kendry hizo los pasos 1 a 3 y pidió el push. El push fue `422aea4..67975f4` y el run `48879494874` pasó.

- Comprobé https://gwd.systems: `noindex`, `robots.txt`, el 301 de `www`, el certificado de los dos nombres, el día de hoy en 200, y 404 para una ruta inventada y para `/vault/`.
- Anoté gwd.systems en "Estado de sistemas" del `CLAUDE.md` global y en el runbook `mimir-unico-servidor`.
- GitHub avisa que `setup-go@v5` y `pnpm/action-setup@v4` todavía apuntan a Node 20. Funcionan, y es lo mismo que pasa en taller.

## 7. m-0021 y a-0007

- **m-0021** (el año entero de Tucson): lo hizo un agente.
  - El agua del invierno y de marzo y octubre se ajustó con números. Para marzo y octubre escogí la opción B: es lo que más se apartaba, y el Demo 2 sigue midiendo igual.
  - Otro agente lo revisó. Encontró errores en la nota (niebla contada como lluvia que se congela, un día de nieve malo, números viejos, un experimento que no se podía repetir), y el mismo agente los corrigió.
  - Merge `b7c6f6a`.
- **a-0007** (los días de los dos demos):
  - `arquitecto` decidió que el cielo del Demo 2 (`/dia` y `/dia-cerca`) sale todo el año, y que cosas y entes salen vacíos fuera de temporada; eso último lo pidió `visual`.
  - Lo de `lugar.json` lo resolvió `visual`: `./lugar.json` en `dist`.
  - La revisión pidió también disparar el workflow cuando cambian las vistas, y lo agregué.
  - Merge `7526aca`. Espera a-0008 para el push.

## 8. a-0009 y el push pendiente

- **a-0009** (los CSV comprimidos, y sin los demos solo el cielo):
  - Lo hizo un agente. Otro lo revisó contra una copia del vhost real de `mimir`; encontró dos menores y los arreglé.
  - Merge `2d70609`.
- **`visual` metió a-0008 y a-0010** (`35ddc92`, `e97be69`).
  - Comprobé lo que se publicaría con `GWD_DEMOS=0`: el `dist/` pasa la comprobación, y la portada pide el día de hoy de Santo Domingo y de Tucson con 200, sin errores en la consola.
- **Pendiente de Kendry:** instalar en `mimir` y el push. m-0023 sigue en marcha.

## 9. m-0023

Lo hizo un agente: el desvío del día pasa a ser una tabla por época, y Tucson usa 6 en invierno. Otro agente lo revisó sin bloqueos y corregí un dato de la nota (48 h → 144 h de memoria del calor). El Demo 2 no mide idéntico: cambian dos números en 0.1 por la memoria de marzo. Lo dejé dicho en el encargo, con la recomendación de aceptarlo.

## 10. m-0023, cerrado

`master` lo cerró: acepta los dos números del Demo 2 que cambian en 0.1, y la regla 4, punto 4, ya menciona la tabla por época.

## 11. D-0034: un demo es una sola cosa, y está vivo

`master` avisó que Kendry aprobó D-0034: un solo servidor de GWD, demos vivos sin días calculados, y el taller como el modo local de cada demo. Reemplaza los días calculados de A-0005 y A-0007, que se construyeron hoy (a-0005, a-0007, a-0009). `arquitecto` lo organiza (m-0024) y me mandará los encargos. No empiezo nada hasta que lleguen.

Queda en el aire lo que ya estaba listo para Kendry: el push de 36 commits y aplicar a-0009 en `mimir`. Le recomiendo hacer el push, porque deja GitHub al día y la página sigue funcionando igual. Lo de `mimir` puede esperar a `arquitecto`.

## 12. Publicado, y a-0009 no se aplica

`arquitecto` avisó que Kendry pidió el push y que ya está publicado (`a771666`, run `48901617191`). El paso de a-0009 en `mimir` sale de la lista: a-0011 quita `/dias/` entero. El vhost vivo no tiene el include de `/dias/`. Se lo pasé al agente de a-0011.

## 13. a-0011, gwd

- Un agente construyó `gwd` y otro lo revisó. La revisión pidió cuatro arreglos: un límite en nginx, enlaces simbólicos en `juntar.sh`, la recarga local más segura y no anunciar Tailscale si no se escucha ahí.
- Al arreglarlos apareció que el Demo 2 tardaba 12 s con los cuatro días pedidos a la vez. Ahora `gwd` los atiende de a uno por demo. **Pendiente:** que la simulación lo aguante sola.
- Una prueba de integración con a-0012 salió bien.
- Merge `fc5648b`. `visual` metió a-0012 encima (`b4f37e2`).
- Comprobé el binario como saldría en público: `/`, los dos demos, `estado`, `lugar.json` y `robots` responden 200, y `orden` da 404.
- Espera a Kendry: el instalador en `mimir` y el push.

## 14. gwd publicado

Kendry corrió el instalador en `mimir` y pidió el push. El run `48907768157` pasó.

- Comprobé gwd.systems: la landing, los dos demos, `estado` y el flujo vivos; `orden` y `/vault/` dan 404; sale `noindex`, y `www` da 301.
- En `mimir`, `gwd` ocupa 6 MB de cgroup y 12 MB de RSS.
- Actualicé el `CLAUDE.md` global y el runbook.

## 15. m-0026, el lugar del Demo 3

Un agente investigó el pastizal. Recomienda la sabana de Darwin, con el ualabí ágil y el ganso urraca (`f53f2bf`). Contesté el encargo y le avisé a `master`.
- Aviso de `master`: Kendry aceptó el Top End con el ualabí y el ganso, aunque aún no lee la ficha. El fuego y la inundación simulada quedan fuera a propósito (D-0041). El demo corre todo el año (D-0034). Faltan por decidir la reserva verde o seca y el rincón.
