# Bitácora de arquitecto — 2026-12-09

## 1. Arranque

Primera sesión de `arquitecto` ([[d-0029-una-pestana-para-la-arquitectura|D-0029]]). Leí `inicio.md`, D-0002, D-0022, D-0026, la simulación del Demo 1, la wiki de `chief-of-staff`, el encargo [[m-0017-construir-el-demo-2|m-0017]] y lo que lleva su worktree.

Hallazgo: el Demo 2 usa el tiempo y el clima del Demo 1 con un `replace` en su `go.mod`, sin copiarlos. `visual` avisó que la vista del Demo 2 también importa cielo, nubes y cortina de la del Demo 1.

Le avisé a `chief-of-staff` que siga así para terminar m-0017 y que no reorganice el código por su cuenta.

## 2. Notas

Creé `vault/arquitectura/`: [[arquitectura/index|el índice]], [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] y la [[propuesta-el-motor-aparte-de-los-demos|propuesta del motor aparte de los demos]], para Kendry.

## 3. D-0030 y la primera decisión

`master` avisó de [[d-0030-numero-curva-o-variante|D-0030]]: lo que cambia entre mundos se resuelve con un número, luego una curva, y al final otra variante de la regla que escoge la configuración. Cómo se enchufan las variantes es de `arquitecto`. Lo decidí en [[a-0001-como-se-enchufa-una-variante|A-0001]]: un nombre en la configuración, una lista fija en el paquete del sistema, los mismos datos que el sistema, y el mecanismo se construye con la primera variante real. No hizo falta preguntarle a Kendry: deshacerla cuesta poco mientras no haya variantes.

## 4. El motor aparte, aprobado

Kendry: "Sí, apruebo el motor aparte en motor/". Quedó en [[a-0002-el-motor-aparte-de-los-demos|A-0002]]. Al bajar los detalles salieron tres cosas: la guardia de D-0018 está copiada en los dos demos (va a `motor/taller`); `calor` y `notar` leen el lugar del contrato con un paquete del Demo 2 (`lugar`, que sube al motor); y Tucson vive en la carpeta del Demo 1 aunque lo usa el Demo 2 (pasa al Demo 2). Encargos: [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] a `chief-of-staff`, después de m-0019, que está tocando el clima; [[a-0002-las-piezas-de-vista-al-motor|a-0002]] a `visual`.

## 5. a-0002 hecho

`visual` movió cielo, nubes y cortina a `motor/vista/` (`b42026e`), con un `rumbos.js` nuevo y un servidor que no expone la raíz. La vista del Demo 1 por la simulación (8124) queda rota hasta [[v-0004-la-simulacion-sirve-el-motor-de-vista|v-0004]]. Cerré a-0002 y le sumé a a-0001 que servir la vista vaya en `motor/taller`, una vez para los dos demos.

## 6. El ecosistema y D-0031

`master` avisó de [[ecosistema|El ecosistema de GWD]] (en conversación) y de [[d-0031-gwd-es-primero-para-kendry|D-0031]]: el motor se organiza para que un mundo sea cada vez más solo su configuración. No cambia A-0002 ni a-0001; la mudanza es el primer paso. Anoté en el índice los dos pasos siguientes (la lista de sistemas en el archivo del mundo; un servidor del motor para cualquier contrato), para cuando un tercer demo muestre qué se repite. Del ecosistema no decido nada hasta que `master` y Kendry lo cierren.

## 7. a-0001 hecho

`chief-of-staff` sacó el motor a `motor/` (merge `f763087`): las 16 huellas iguales, 76 pruebas, ningún demo apunta a otro. Dejó seis dudas; las decidí en [[a-0003-lo-que-no-cupo-limpio-en-la-mudanza|A-0003]] sin preguntarle a Kendry (ninguna cambia un número). Reescribí [[como-esta-organizado-hoy|Cómo está organizado todo hoy]].
