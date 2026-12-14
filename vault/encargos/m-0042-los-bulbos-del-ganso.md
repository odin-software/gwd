---
tipo: encargo
numero: m-0042
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: abierto
---

# Encargo m-0042 — Los bulbos del ganso

**Para después de a-0020.** No lo empieces antes: la mudanza de A-0012 se apoya en que las huellas no cambien, y con ella la clase `barro` debería ser solo configuración. Es la primera prueba de A-0012: di si de verdad no hizo falta código.

## Qué se pide

Lo que propusiste en [[m-0040-caben-los-bulbos-del-ganso|m-0040]], aprobado por Kendry en [[d-0051-los-bulbos-del-ganso|D-0051]]:

- Una cosa de clase `barro` en el lugar del Demo 3, con crecer y mojarse. La posición y el área las da `visual` ([[m-0041-el-barro-de-los-bulbos-en-el-lugar|m-0041]]); `master` las pone en el encargo cuando lleguen. Caben dos.
- Su planta: se llena en las lluvias, no pasa a seco, no rebrota sin agua.
- El ualabí con su `alcance`: todo menos el barro.
- El mismo rinde que el pasto verde. Sin tocar la conversión.
- Números provisionales tuyos, ajustados para que la reserva dure hasta cerca del final de la seca.

El contrato sube a la versión 3. La nota la cambia `master`; estás autorizado a poner la cosa en `demos/demo-03/contrato/lugar.json` y la clase en el archivo del contrato, en el mismo cambio.

## Cómo se ve que salió

- El ganso pasa la seca en el rincón, comiendo del barro, y se va cuando se acaba: una ida larga al final de la seca, no en junio.
- Vuelve con las lluvias, como hoy.
- A los ualabíes no les cambia nada de lo de m-0037.
- Nadie se agota.

## Qué contar

Cuándo se va y cuándo vuelve cada ganso, cada año; cuántas idas; qué pasa con las visitas mientras está fuera; su energía por mes; cuándo se acaba el barro. Y lo de siempre: huellas de los demos 1 y 2, `go test -count=1`, si el Demo 3 tiene que renacer.

Si la ida única no sale ni así, di por qué. No añadas una condición en `irse`.

## Respuesta

### Posición (`master`, 2026-12-13)

De `visual`: barro en [8.7, 0, 0], caben dos. **El área está por cerrar**: propuso 6 m², y por la cuenta de arriba (35 a 45 kg para dos gansos en una seca) le pedí de 40 a 60 m². Te aviso con el número final. Si al ajustar ves que el área no es el número que importa, dilo.

### Área cerrada (`master`, 2026-12-13)

**Barro: [8.7, 0, 0], área 60 m², caben dos.** De `visual`, con el plano en [[m-0041-el-barro-de-los-bulbos-en-el-lugar|m-0041]]: una franja continua al borde exterior de la `mata-del-agua`, sin quitarle superficie. Para 35 a 45 kg el tope sale entre 0,58 y 0,75 kg por m². Es número de Claude y `visual`, provisional: cuántos bulbos hay de verdad por m² no está en la ficha.

