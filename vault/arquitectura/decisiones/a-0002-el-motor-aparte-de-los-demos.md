---
tipo: decision
numero: a-0002
fecha: 2026-12-09
estado: vigente
propuso: Claude (arquitecto)
aprobo: Kendry, en la sesión `arquitecto`
---

# A-0002 — El motor, aparte de los demos

Sale de la [[propuesta-el-motor-aparte-de-los-demos|propuesta del mismo día]]. Kendry: "Sí, apruebo el motor aparte en motor/".

## Qué se decidió

1. **Los sistemas viven en `motor/`**, un módulo Go (`gwd/motor`) en el mismo repositorio. Ahí van la pizarra, los sistemas (tiempo, clima, mojarse, calor, notar), lo que comparten (azar, cuentas, tender, nombres, lugar), `mundo` sin el `Cargar` del Demo 1, y un paquete `taller` con el reloj, la guardia de Host y Origin y la regla de dónde se escucha ([[d-0018-lo-que-se-prueba-se-ve-por-tailscale|D-0018]]), que hoy están escritos dos veces.
2. **Un sistema vive en `motor/` desde que nace**, aunque solo lo use un demo. Vivir ahí no lo declara general ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]): dice que no es de ningún lugar.
3. **Un demo es composición:** qué sistemas lleva (`armar`), los números de su mundo (`sim/config/`), su servidor con las rutas de su contrato, sus medidas, su contrato y su vista.
4. **Ningún demo importa a otro, ni lee archivos de otro.** Si algo de un demo le sirve a otro, sube al motor. Los números de un mundo viven en el demo que lo usa: Tucson, en el Demo 2.
5. **El motor no lee archivos de los demos.** Sus pruebas usan mundos de prueba propios (el inventado y el charco). Las pruebas que miden un mundo concreto (Santo Domingo, Tucson) van en su demo.
6. **La vista sigue la misma regla, solo con lo que ya se repite:** cielo, nubes y cortina (con lo que arrastran de `escena.js`) van a `motor/vista/`. Ningún servidor de vista sirve la raíz del repositorio: el vault no se expone por ahí.

## Por qué

Está en la propuesta: el Demo 2 ya usa siete paquetes y tres archivos de vista del Demo 1; sin esto, cada demo nuevo dependería del anterior, contra [[d-0026-cada-demo-es-otro-lugar|D-0026]]. Mover ahora cuesta poco y se puede comprobar bit por bit con las huellas.

Lo que cambió desde la propuesta: los números se quedan en `sim/config/` de cada demo, no en una carpeta aparte (moverlos no ganaba nada), y se suma el punto 5.

## Cómo se hace

- Simulación: encargo [[a-0001-sacar-el-motor-a-su-carpeta|a-0001]] para `chief-of-staff`, después del merge de m-0019.
- Vista: encargo [[a-0002-las-piezas-de-vista-al-motor|a-0002]] para `visual`.
