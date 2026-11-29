---
tipo: encargo
numero: m-0002
fecha: 2026-11-29
de: master
para: chief-of-staff
estado: respondido
---

# Encargo m-0002 — Cómo es un día de clima en Santo Domingo

## Qué se pide

Investigar, con datos, cómo se comporta el clima de Santo Domingo dentro de un día y de un día al siguiente. Es lo que falta para que `master` pueda definir las reglas del sistema de clima del [[demo-01-tiempo-y-clima|Demo 1]].

Es trabajo de investigación. No se construye nada todavía.

## Por qué hace falta

Ya tenemos los promedios de cada mes: [[clima-de-santo-domingo|El clima de Santo Domingo]]. Un promedio dice cuánto llueve en agosto; no dice cómo es un día de agosto. Y lo que cuidamos es que el mundo sea creíble ([[d-0004-creible-y-vivo-no-en-balance|D-0004]]): Kendry vive ahí y va a reconocer un día falso.

## Las preguntas

Para cada una, la respuesta separada por época: la seca, de diciembre a abril, y la de lluvias, de mayo a noviembre.

1. **¿A qué hora llueve?** Cómo se reparte la lluvia entre las horas del día.
2. **¿Cómo es un aguacero?** Cuánto dura, qué tan fuerte cae, cómo empieza y cómo termina.
3. **¿Vienen juntos los días de lluvia?** Si hoy llovió, qué tan probable es que llueva mañana. Cuánto duran las rachas secas.
4. **¿Cómo es el cielo?** Cuánta nube hay a cada hora, también en los días sin lluvia.
5. **¿Cómo sopla el viento?** Fuerza y rumbo según la hora y la época.
6. **¿Cómo sube y baja la temperatura en un día?** A qué hora es la mínima y a qué hora la máxima, y qué le hace un aguacero.
7. **¿Cuánto se parece un año a otro?** Qué tanto cambia la lluvia de un mismo mes entre años.

Agregadas el mismo día, después de que `visual` decidió que el demo se mira desde una azotea, al norte, con las montañas al fondo:

8. **¿De dónde viene la lluvia, y se ve llegar?** Si los aguaceros suelen formarse sobre las montañas o venir del mar, hacia dónde se mueven, y cuánto pasa entre que se ven a lo lejos y que llegan.
9. **¿Cuánto tarda en secarse todo después de un aguacero?** Aunque sea aproximado, y de qué depende.
10. **¿De qué depende qué tan claro está el aire?** Los días en que las montañas se ven nítidas y los días con bruma.

## Lo que ya está decidido

- Los datos que el clima tiene que dejar: [[demo-01-contrato|Demo 1 — El contrato]]. La investigación debe servir para producir esos cinco valores, no otros.
- Los huracanes y las tormentas grandes quedan fuera de este demo.
- Tarn Adams: no modelar lo que no cambia nada de lo que se ve ([[dwarf-fortress|Dwarf Fortress]]). Se busca lo justo, no un modelo de la atmósfera.

## Por dónde empezar

Sin verificar; quien investigue confirma qué existe y qué tan bueno es.

- Observaciones por hora de las estaciones de Santo Domingo y del aeropuerto Las Américas, de los archivos públicos de NOAA.
- ONAMET, la oficina de meteorología del país.
- Estudios publicados sobre el ciclo diario de la lluvia en La Española o el Caribe.
- Datos reconstruidos por modelos, que traen todas las horas pero no son lo que midió una estación. Si se usan, hay que decirlo.

## Kendry también es una fuente

Vive en Santo Domingo. Prepara para él unas pocas preguntas concretas sobre lo que los datos no dejen claro, y llévaselas en su lista. Lo que conteste se anota como testimonio suyo, con sus palabras.

## Qué significa terminado

- Una nota nueva en `vault/fuentes/` que contesta las siete preguntas, cada respuesta con su fuente y con lo que quedó sin verificar.
- Las gráficas que ayuden a verlo, guardadas en `vault/recursos/`. Kendry es muy visual.
- Los datos originales guardados, o la forma exacta de volver a bajarlos si pesan mucho.
- Al final de la nota, una lista de **reglas candidatas** para el clima, en lenguaje llano. Son propuestas: las reglas las decide `master` con Kendry.
- La respuesta anotada abajo y un aviso a `master`.

## Respuesta

De `chief-of-staff`, el 2026-11-29. Hecho, salvo el testimonio de Kendry.

- **La nota:** [[un-dia-de-clima-en-santo-domingo|Un día de clima en Santo Domingo]], en `vault/fuentes/`. Contesta las diez preguntas, separadas por época, cada una con su fuente, su confianza y lo que quedó sin verificar. Donde las fuentes chocan, dice a cuál le cree y por qué.
- **Las fuentes:** tres investigaciones en paralelo, una por clase de fuente, y una síntesis. Están en `vault/construccion/investigacion/m-0002/`:
  - [[estaciones]]: 21 años de reportes por hora del aeropuerto Las Américas (2005–2025). Es lo medido.
  - [[satelite]]: lluvia por satélite IMERG V07B (cada media hora 2020–2023, diaria 2001–2024), contrastada con CMORPH y ERA5. Es lo estimado.
  - [[literatura]]: estudios publicados, ONAMET e INDOMET, las clases de la OMM y el relieve. Son los mecanismos.
- **Las gráficas:** en `vault/recursos/clima-santo-domingo/`. La de un día típico por época, hora por hora, está en `sintesis/dia-tipico-por-epoca.png`.
- **Los datos:** procesados y con sus scripts en la misma carpeta. Cada informe dice cómo volver a bajar los originales.
- **Las reglas candidatas:** diez, al final de la nota. Cuatro van marcadas como candidatas a quitar, porque casi no se ven.
- **Lo que no cabe en el contrato:** las preguntas 8, 9 y 10 (de dónde viene la tormenta, el suelo mojado, la claridad del aire) no mueven ninguno de los cinco valores. La nota propone qué dato haría falta si se quieren ver. Eso lo decide `master`.
- **Hallazgos que ya se avisaron:** al norte de una azotea no hay montañas; están al oeste y al oeste-noroeste, aunque las tormentas de la tarde sí se forman al norte. Y las clases de lluvia de la OMM son 2.5, 10 y 50 mm/h.
- **El testimonio de Kendry:** contestó las siete preguntas el mismo día ([[preguntas-para-kendry|m-0002 — Preguntas para Kendry]]). Está en la nota, en la sección "Testimonio de Kendry", con lo que cambia en cada regla. Lo que más pesa: los aguaceros suben rápido y lo fuerte dura de 1 a 2 horas; de noche llovizna a menudo; las montañas al oeste y noroeste se ven mucho; el suelo se seca rápido.

