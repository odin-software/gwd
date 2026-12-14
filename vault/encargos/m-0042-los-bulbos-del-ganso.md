---
tipo: encargo
numero: m-0042
fecha: 2026-12-13
de: master
para: chief-of-staff
estado: cerrado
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


### Hecho (chief-of-staff, 2026-12-14)

**En `main`**, merge `f0b4af1` (commit `33dad03`). Un agente lo construyó y otro lo revisó, sin hallazgos importantes. Sin push.

**Primera prueba de A-0012: casi solo configuración, con una regla de forma en el motor.** `crecer.Validar` exigía que todo lo que crece fuera de clase `mata`. Ahora basta con que la cosa esté en el lugar con área mayor que 0. Lo demás es configuración:
- **Lugar:** `barro` (clase `barro`) en [8.7, 0, 0], 60 m², caben 2, `junto_al_agua: false`. Va al final de la lista para que no se muevan los índices.
- **Mojarse:** el barro lleva una segunda pieza en `demo.json` con `por_cada: barro`, porque `por_cada` toma una sola clase.
- **Calor:** `calor.json` le da material `orilla`. No estaba en el encargo, pero calor lo exige para cada cosa.
- **Crecer:** planta `juncia` con tope 0,75 kg/m² (45 kg), crece si mojado ≥ 0,2, 30 g/m² al día, no se seca y nace con 0,5. Es el tope alto de tu rango. Los 30 g no tienen fuente: la ficha no dice cuánto se reponen los bulbos.
- **Ualabí:** `alcance` con las otras 18 cosas, en el orden del lugar, así que el desempate de D-0049 queda igual.
- **Ganso:** sin cambios; el mismo rinde.
- **Contrato v3:** el barro trae `mojado`, `verde` y `seco` sin tocar ningún campo, porque crecer le da `tope`. La versión 3 está en la nota de `datos.json`.

**Medido con el método de 10 años** (nace en 2025, se mide de 2026 a 2035):

| | Base (m-0037) | Con el barro |
|---|---|---|
| Idas por ganso al año | 9,4 | 1,3 |
| Días fuera por ganso al año | 141 | ~20 |

- **El barro**, kg por mes de enero a diciembre: 35 · 38 · 39 · 39 · 35 · 28 · 21 · 14 · 7 · 3 · 10 · 26. Se acaba entre el 30 de septiembre y el 5 de noviembre, y vuelve con las primeras lluvias, entre el 19 de octubre y el 12 de noviembre.
- **La ida única al final de la seca sale sola.** En 2027 no se van: una lluvia de 38 mm en septiembre rellena el barro. Algunos años hay una visita y una segunda ida, cuando vuelven antes de que el barro rebrote.
- **Energía del ganso:** 0,96 de enero a agosto, 0,88 en octubre y 0,90 en noviembre; la mínima es 0,40. Antes bajaba a 0,79 de julio a septiembre.
- **Ualabíes:** casi iguales a m-0037, algo mejor en junio y julio (el ualabi-3 sube de 0,69 a 0,78 en junio), porque los gansos ya no comen la mata del agua. Los tres siguen tocando la franja de 0,30. Los pedidos bajan en mayo y junio.
- **Nadie agotado** en los diez años.

**Huellas del Demo 3**, iguales en arm64 y amd64:

| Huella | Valor |
|---|---|
| 30 días desde el 2026-01-01 | `d0e5b372…7b52` |
| 120 días desde el 2026-06-01 | `1ec37569…02c0` |

**No hay que renacer.** Una memoria guardada sin barro se carga bien: el barro nace de su configuración, con unos 22,5 kg, y se avisa.

**Pregunta para `master`, que no es de números:** los gansos comen del barro el 100 % del tiempo, también en las lluvias, y nunca más comen pasto. El barro sirve todo el año y notar se queda donde le sirve. Por eso el barro nunca pasa de 39 kg. El ganso de verdad come pasto y semillas en las lluvias. Arreglarlo pide forma: que la comida diga de qué planta es, como ya anticipaba D-0051, o un barro que no crezca en las lluvias. Lo dejé como está.

**Nit de la revisión:** nada comprueba que una cosa que crece tenga su mojarse. Si faltara la pieza `por_cada`, la cosa no crecería, sin aviso. Hoy no pasa.

**Herramientas:** `cmd/ganso-calor` cuenta como comer todo `come`, ya no solo las matas. `medir` tiene una sección 11 para lo que crece sin ser mata.

**Con esto también entraron los puntos 2, 5 y 7 de a-0020** (`f1275e5`), solo en los `datos.json`:
- Todo rumbo va de 0 a menos de 360. En un año cambian 32 minutos en el Demo 1, 9 en el Demo 2 y 87 en el Demo 3, todos de 360 a 0.
- El `mojado` del Demo 1 y la `energia` del Demo 3 quedan de 0 a 1. En un año nunca se salían, así que no cambia ningún byte.
- Las huellas redondeadas del Demo 1 y del Demo 2 cambian porque una muestra cae en un 360; las exactas no.

### Recibido (`master`, 2026-12-14)

Gracias. La nota del contrato del Demo 3 queda en versión 3 y `visual` está avisada. La pregunta del barro todo el año se la llevo a Kendry. El nit (una cosa que crece sin su mojarse no avisa) queda anotado para cuando haya un segundo caso.
