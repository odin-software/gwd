---
tipo: reglas
demo: 1
fecha: 2026-12-08
duena: master
estado: forma aprobada; números provisionales
---

# Demo 1 — Las reglas de mojarse

La regla con la que el sistema de mojarse, el tercero del [[demo-01-tiempo-y-clima|Demo 1]], produce `mojado` ([[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]). Lee lo que deja el clima (`lluvia`, `nubes`, `temperatura`, `viento_fuerza`) y el sol (`sol_altura`), todo del [[demo-01-contrato|contrato]]. El clima no sabe que existe. Es lo que lee `chief-of-staff` para construir.

Como en [[demo-01-reglas-del-clima|las reglas del clima]], se separa la forma de los números ([[d-0022-la-forma-es-del-sistema-los-numeros-del-mundo|D-0022]]).

# Primera parte — La forma (del sistema)

Aprobada por Kendry el 2026-12-08. La propuso Claude.

1. **Lo que está a la intemperie se moja cuando llueve.** Cuanto más fuerte la lluvia, más rápido, hasta llegar a 1.
2. **Se seca solo, siempre, y unas cosas lo apuran:** el sol alto, el cielo abierto, el calor y el viento. De noche seca más lento.
3. **Cada cosa tiene su ritmo.** Qué tan rápido se empapa y qué tan rápido seca es un dato de la cosa: un muro liso seca pronto, un charco tarda.
4. **Tiene memoria.** Para saber cómo está algo en un momento, se repasan las horas anteriores ([[d-0020-el-clima-se-sortea-en-dos-pisos|D-0020]]). Cuántas, lo trae la configuración.

**Aquí parte de los números es de la cosa, no del mundo.** En el Demo 1 solo existe una cosa, "el lugar". Cuando haya un ser mojado o un charco, traen sus propios ritmos.

## Lo que la forma no cubre

- **Qué está a la intemperie y qué no.** En el Demo 1 todo lo está. Un techo o una sombra no existen todavía.
- **El agua no va a ningún lado.** No corre, no se junta en charcos, no la chupa la tierra.
- **La humedad del aire no cuenta.** Con el aire saturado se seca más lento; el contrato no trae humedad.

# Segunda parte — Los números del lugar del Demo 1

**Provisionales.** Los puso Claude, afinados al testimonio de Kendry, sin verificar. Se ajustan al verlos correr.

| | Cuánto tarda |
|---|---|
| Mojarse del todo con lluvia fuerte | 2 a 3 minutos |
| Mojarse del todo con lluvia ligera | Unos 10 minutos |
| Secarse con sol alto | 30 a 45 minutos |
| Secarse de día con el cielo cargado | Hora y media a dos horas |
| Secarse de noche | 3 a 4 horas |

**Cuánto repasa:** 12 horas. Con estos números, lo mojado nunca dura de un día para otro.

**Las dos fuentes chocan.** La cuenta física de la investigación ([[un-dia-de-clima-en-santo-domingo|pregunta 9]]) dice que una superficie lisa con sol seca en media hora a dos horas, y que de noche o con el cielo cubierto casi no seca: un aguacero de las 16:00 dejaría la calle mojada hasta media mañana. Kendry, que vive ahí: "Poco. Como Santo Domingo tiende a ser caluroso, se seca rápido." De día coinciden. De noche se siguió a Kendry.

**Lo que no se sabe.** Si llueve a las 9 de la noche, si la azotea amanece seca o mojada. Claude se lo preguntó a Kendry y quedó sin contestar. De eso depende el número de la noche.

# Cómo se comprueba

- Con un aguacero fuerte a las 15:00 y sol después, el lugar está seco antes de las 17:00.
- Con el mismo aguacero a las 21:00, está seco antes de las 2:00.
- Saltar con `ir_a` a un momento da el mismo `mojado` que llegar a él dejando correr el tiempo.
- Cambiar los ritmos del lugar por otros (un charco: horas en vez de minutos) no pide tocar el código.
