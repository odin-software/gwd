# Bitácora de chief-of-staff — 2026-12-09

## 1. m-0015, el vault en el celular

`master` mandó [[m-0015-el-vault-en-el-celular|m-0015]], aprobado por Kendry: Kendry trabaja desde el celular con Rex y no podía ver las notas. Un agente en worktree construyó un servidor de solo lectura en Go (`herramientas/lector/`, puerto 8125). Otro agente lo revisó, con la seguridad primero: no encontró nada que impidiera el merge, y cuatro cosas menores (un enlace simbólico podía mostrar una carpeta oculta, una nota con `<meta refresh>` podía llevar a otro sitio, un bucle con `.MD`, el plist sin escapar), arregladas en `14caa0c`. Claude hizo el merge (`f97f550`), lo instaló con `instalar.sh` y comprobó que escucha solo en 127.0.0.1 y 100.97.89.53 y que el desierto de Sonora da 200 con sus fotos. Queda que Kendry lo abra en el celular.

## 2. m-0016, tres cambios al clima, y m-0017 en marcha

`master` mandó [[m-0016-tres-cambios-al-clima|m-0016]] (D-0028) y, sin esperar, [[m-0017-construir-el-demo-2|m-0017]]. Un agente hizo m-0016: arrastre de la temperatura sin guardar estado (suma de sorteos de días anteriores, saltar = llegar), `rayos` solo en mundos que lo traen, y el día seco en los dos guiones. Al quitar la corrección de Tucson apareció que el corte del aguacero enfría de más las noches; los rayos llegan a 39 tardes porque faltan tormentas lejanas, que el encargo pedía no construir. La revisión no pidió arreglos de código; aclaró que `desvio_del_dia` ya no es tope con arrastre (corregido el comentario y la nota). Merge `fe09ac3`. Otro agente construye el Demo 2 en paralelo, sin tocar `demos/demo-01/`; se le pide rebasar sobre `fe09ac3`.

## 3. m-0018, cuánto enfría un aguacero según la hora

`master` cerró m-0016 (rayos en 39 tardes; la regla 4 ya dice que el desvío deja de ser tope) y mandó [[m-0018-cuanto-enfria-un-aguacero-de-noche|m-0018]]. Un agente midió: de noche casi no enfría (nada en Santo Domingo, 1.5–2 °C en Tucson). Propone que el corte se multiplique por lo alto que va el día; probado en una copia de la simulación fuera del repositorio, arregla las mínimas salvo julio de Tucson. Es forma: queda para Kendry con `master`.

## 4. m-0017 en main; m-0019 en marcha

La simulación del Demo 2 entró (`ddc15e4`) tras la revisión: nada bloqueaba; se arreglaron el puerto (8126 lo usa la vista de `visual`, la sim pasa al 8127), la validación del reinicio de las 3 (caben, de noche, alcance) y el olvido del caché sin depender del orden del mapa. Doce puntos de forma quedan para Kendry, los principales: "una piedra al sol que le sirva" (con la lectura literal llega primero el chico), la mañana caliente que casi no sale, y el espinoso que pasa de 38 °C porque la grieta pasa de 38. `master` cerró m-0018 con D-0030 (el corte por hora es un dato de cada mundo) y mandó [[m-0019-el-corte-del-aguacero-por-hora|m-0019]], ya en un agente.

## 5. a-0001 recibido; v-0004 hecho

`arquitecto` mandó [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] (sacar el motor a `motor/`, A-0002), que espera al merge de m-0019. `visual` mandó [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004]]: la vista del Demo 1 no arrancaba por el 8124 porque las piezas pasaron a `motor/vista/`. Un agente lo hizo, otro lo revisó sin arreglos; merge `2739f1a`. `arquitecto` sumó a a-0001 que servir la vista vaya a `motor/taller`.

## 6. m-0019, el corte por hora

Un agente hizo [[m-0019-el-corte-del-aguacero-por-hora|m-0019]]: una curva de 24 horas por época, sacada de lo medido en m-0018. Tucson queda mejor que la fórmula; Santo Domingo, un décimo peor en noviembre. Ajustó también el temporal de Santo Domingo en lluvias (−1.8 → −1.9), queda para Kendry. Revisión sin arreglos; Claude precisó dos frases de la nota. Merge `8ed4627`. Con eso arranca a-0001.

## 7. a-0001, el motor en su carpeta

Un agente mudó los sistemas a `motor/` (con `git mv`), con `taller` común para servir y guardar; otro lo revisó sin arreglos (16 huellas iguales en dos arquitecturas, ninguna prueba perdida). Merge `f763087`. Seis cosas que no cupieron limpio van a `arquitecto` en la respuesta. Dos guiones viejos de `vault/recursos` (m-0018, m-0019) quedan marcados para correr sobre `55fa5f4`. `master` cerró m-0017 y m-0019 y mandó [[m-0020-dos-cambios-a-notar-y-reaccionar|m-0020]], que arranca ahora.

## 8. m-0020, dos cambios a notar y reaccionar

Hecho y revisado sin arreglos; merge `3ee2778`. El grande llega primero el 100 % de las mañanas y el chico se la quita pidiéndosela el 97 %. Para mirar con la vista: al salir se enfrían ~4 °C y la mañana fresca dura minutos.
