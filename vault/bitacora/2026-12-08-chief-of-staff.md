---
tipo: bitacora
sesion: chief-of-staff
fecha: 2026-12-08
---

# 2026-12-08 — chief-of-staff

## 1. Estado de la simulación

Kendry preguntó cómo iba la simulación. Claude contestó que no había código todavía: espera a las reglas del clima, que son de `master` con Kendry.

## 2. Encargo m-0003

`master` mandó [[m-0003-los-animos-del-dia|m-0003]]: clasificar los días del aeropuerto en tres ánimos y contar. Se lanzó un agente, `animos`. La definición de partida salió inservible por el CB (en lluvias daba 72 % Cargado), y el agente usó una sin CB. Resultado en [[animos-del-dia|Los ánimos del día, contados]]. Claude comprobó contra `dias_animo.csv` el reparto, los dudosos y los Cargados sin lluvia, y contestó el encargo.

## 3. Encargo m-0004

`master` mandó [[m-0004-las-nubes-por-animo-y-hora|m-0004]]: la nube por ánimo y hora. Se lanzó un agente, `nubes`. Los datos confirman lo que dijo Kendry: un día Cargado amanece como uno Tranquilo y se separa desde las 11 h. Resultado en [[nubes-por-animo-y-hora|Las nubes por ánimo y hora]]. Claude comprobó varias horas de las curvas contra el CSV y contestó el encargo.

## 4. Encargos m-0005, m-0006 y m-0007

`master` mandó m-0005 (construir la simulación del Demo 1 en Go) y m-0006 (Go contra Rust, medido). Se lanzaron dos agentes en paralelo, cada uno en su worktree. El mismo día m-0005 cambió (D-0024: los aguaceros son de la zona, contrato v3 con `lluvia_cerca`), y se le reenvió el cambio al agente. Llegó m-0007 (la lluvia en las cercanías) y lo resolvió el agente `cercanias`. Resultado en [[lluvia-en-las-cercanias|La lluvia en las cercanías]]. Claude comprobó contra el CSV las cifras por ánimo y contestó el encargo.

## 5. m-0006 terminado, m-0005 en revisión

`bench` terminó m-0006 después de dos entregas a medias. Claude comprobó que Go y Rust dan el mismo checksum, hizo el merge (`aa1cd40`) y contestó el encargo: Go es 1.8–1.9 veces más lento en un núcleo, y la diferencia está en las redes, no en buscar vecinos. `sim` terminó m-0005. Un revisor aparte no encontró nada que bloquee el merge y pidió cinco arreglos, que se le devolvieron a `sim`.

## 6. m-0005 en main

`sim` arregló lo de la revisión (`63f3928`). Claude corrió las pruebas, comprobó que el servidor no arranca en `0.0.0.0` e hizo el merge (`d6bba2f`). Contestó el encargo con cuatro cosas por decidir (duración de los aguaceros, lluvia que falta en julio a septiembre, máxima del temporal, junio y diciembre) y le avisó a `master`, que le pasa a `visual` cómo conectar la vista.

## 7. m-0009, los cuatro ajustes

`master` mandó [[m-0009-cuatro-ajustes-a-la-simulacion|m-0009]], con los cuatro ajustes aprobados por Kendry. Lo hizo el agente `ajustes`. La revisión pidió arreglar dos pruebas que pasaban solo con los años sorteados de hoy. Claude corrió las pruebas e hizo el merge (`b07c95c`). Siguen secos julio a septiembre (72–74 % de su normal): queda para `master` con Kendry.

## 8. m-0010, julio a septiembre

`master` cerró m-0009 (el reparto por mes pasa a 4 puntos, y 6 en junio y diciembre; la prueba se ajusta la próxima vez que se toque la simulación) y mandó [[m-0010-por-que-julio-a-septiembre-salen-secos|m-0010]]. El agente `julio-sep` encontró que es la regla: en julio a septiembre cada aguacero deja unas 1.3 veces más agua; la diferencia entre estaciones queda descartada. Queda para `master` con Kendry si el factor es ×1.3 o ×1.2 (sin tormentas tropicales).

## 9. m-0011, el agua de cada aguacero por mes

`master` cerró m-0010 con ×1.2 y mandó [[m-0011-el-agua-de-cada-aguacero-por-mes|m-0011]]. Lo hizo el agente `agua-mes`. La revisión encontró una prueba que nunca se ejecutaba y se arregló. Claude corrió las pruebas en `main` e hizo el merge (`39c9343`). Julio a septiembre quedan en 87.5 % de su normal y el año en 96 %. Para `master`: el techo de 50 mm/h y el paso gradual entre meses.

## 10. m-0012, el desierto de Sonora

`master` mandó [[m-0012-el-desierto-de-sonora|m-0012]], investigación para el Demo 2, aprobada por Kendry. Dos agentes en paralelo: uno el lugar y el clima (puntos 1–3), otro los seres y la piedra (4–6); el segundo juntó las dos partes en [[el-desierto-de-sonora|El desierto de Sonora]], la nota que Kendry lee. Claude corrigió una línea (KTUS tiene partes desde 1928 en el archivo, pero solo se comprobaron completos desde 1995). Recomendado: Tucson Mountains con KTUS; chuckwalla y lagarto espinoso. desertmuseum.org bloqueó las lecturas automáticas: queda para leer a mano.

## 11. m-0014, el clima de Tucson contado

`master` cerró m-0012 (Kendry aprobó Tucson Mountains y chuckwalla + espinoso, y dejó un comentario en la nota, commit `ba01208`) y mandó [[m-0014-el-clima-de-tucson-contado|m-0014]]. Un agente en worktree bajó KTUS 2005–2025, armó `armar_tucson.py` → `tucson.json` sin tocar Go, y escribió [[clima-de-tucson|El clima de Tucson]]. Revisó otro agente: sin errores de cálculo; partes de IEM a las :55 de 2005–2007 mal clasificados y frases de la nota que no cuadraban; arreglado sin cambiar números principales. El skill `code-review` corrió desde la carpeta principal y no vio la rama: el revisor lo hizo a mano. Claude hizo el merge (`a28c614`); pruebas pasan y la huella de 2026 sigue en `689263b7…8c23`.
