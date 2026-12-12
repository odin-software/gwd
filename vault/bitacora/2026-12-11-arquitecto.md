# Bitácora de arquitecto — 2026-12-11

## 1. La landing de gwd.systems

`master` pasó un recado de Kendry: la landing que él hizo en otra computadora (`~/Downloads/gwd-landing.zip`), para ver dónde cae. La abrí en el scratchpad, sin meterla al repositorio. Es una página estática con Vite y Three.js 0.187, con su propio cielo, su sol y un clima de mentira, y una copia de los números de Santo Domingo y Tucson.

Propuesta para Kendry: [[propuesta-donde-cae-la-landing|Dónde cae la landing]]. En el repositorio de GWD, en `landing/`; se publica solo lo construido; con el tiempo se alimenta del motor (días calculados al construir) en vez de imitarlo. La dueña de `landing/` queda para Kendry con `master`.

## 2. Los dos cuidados de `master`

`master` le dijo a Kendry que lo de montar gwd.systems es conmigo, y trajo dos cuidados: que no salga nada del vault, y que `mimir` es chico. Los agregué a la propuesta. Medí la simulación del Demo 1 en la Mac: 12 MB al arrancar y 19 MB con 20 personas mirando; cabría en `mimir`. Aun así recomiendo días calculados al construir. Una simulación en vivo, solo de lectura: sin `/orden`, porque en internet cualquiera podría pausar el mundo de todos.

## 3. La landing, aprobada

Kendry: "Sí, apruebo la landing en landing/". Quedó en [[a-0004-la-landing-vive-en-el-repositorio|A-0004]]; encargo [[a-0003-meter-la-landing-en-landing|a-0003]] a `chief-of-staff`. Quién es dueña de `landing/` se lo pasé a `master`. Lo siguiente para Kendry: el remoto en GitHub y la publicación.

## 4. D-0032

`master` y Kendry decidieron ([[d-0032-la-landing-es-de-visual|D-0032]]): `visual` es dueña de `landing/`, el texto llega de `master` por encargo, y no se toca hasta cerrar el Demo 2. Lo anoté en A-0004 y en a-0003, que solo la guarda tal cual. Preparar la publicación espera al Demo 2; el remoto en GitHub, como respaldo, sigue siendo pregunta para Kendry.

## 5. a-0003 hecho

`chief-of-staff` metió la landing en `landing/` (merge `60d9b06`): idéntica al zip, con un LEEME; se construye sin cambios y `dist/` sale limpio. Cerré el encargo y puse al día [[como-esta-organizado-hoy|Cómo está organizado todo hoy]]. Sigue abierta la pregunta del remoto en GitHub.

## 6. GWD en GitHub

Kendry: "Sí, créalo privado en odin-software/gwd". Ya existía, privado, desde el 2026-12-01, y era el `origin` de esta copia; se había subido por última vez el 2026-12-09 (`4338503`). Ese commit está en la historia de `main`, así que el push solo agregó encima: `4338503..c188c57`. Comprobé que `origin/main` quedó igual a `main` y que el repositorio sigue privado. Antes revisé que no hubiera secretos en lo que se sube. Los cambios sin commit de otras sesiones no se subieron.

## 7. ¿Go para la landing?

Kendry propuso rehacer la landing en Go, para renderizar en el servidor y tener buen SEO. Le llevé la contraria: el texto ya está en el HTML, el canvas no se puede renderizar en el servidor, y sería un servicio más en `mimir`. Lo que le falta (etiquetas para compartir, sitemap, canónica) cabe en lo estático. Si un día hacen falta muchas páginas que salen de datos, se generan con Go al construir. Kendry: "ok, dejémoslo estático con Vite."

## 8. Qué se despliega y dónde

Kendry preguntó cómo dividir el despliegue. Propuesta: [[propuesta-que-se-despliega-y-donde|Qué se despliega y dónde]]. Cuatro salidas (taller, página, ventana, terrario); el taller nunca sale; lo público es estático mientras se pueda; un servidor en vivo es el último escalón.

## 9. El Demo 2 cerrado; publicar gwd.systems

`master` avisó que Kendry cerró el Demo 2. Con eso se destraba la publicación. Mandé el encargo [[a-0004-publicar-gwd-systems|a-0004]] a `chief-of-staff`, copiando la manera de taller.odin.do: workflow por `landing/**`, `despliegue/gwd-systems/` en la raíz, comprobación de que nada del vault sale, y oculta a los buscadores hasta que Kendry diga "lanzamiento". De paso, `master` corrigió mi propuesta de la landing: el remoto sí existía. Lo arreglé en la nota.

## 10. a-0004 hecho; D-0033

`chief-of-staff` dejó lista la publicación de gwd.systems (merge `d9eb45f`, sin push), probada. Los pasos de Kendry están en su "Tu lista". La cerré.

`master` y Kendry decidieron [[d-0033-la-portada-es-un-mundo-con-clima-de-verdad|D-0033]]: la portada se queda con su escena, y su cielo sale de la simulación de Santo Domingo. Lo organicé en [[a-0005-los-dias-de-la-portada|A-0005]]: `cmd/dias` en el Demo 1, un CSV por día igual a `/dia`, calculados al construir, un año por delante con cron mensual, y la lista blanca abierta solo para `dias/`. Encargos a-0005 a `chief-of-staff` y a-0006 a `visual`.

## 11. Las cuatro salidas, aprobadas; el DNS de gwd.systems

Kendry: "si, aprobado". Quedó en [[a-0006-que-se-despliega-y-donde|A-0006]]. Pidió la IP y los registros de gwd.systems. Lo comprobé con `dig`: `mimir` es 159.203.72.137, sin IPv6. gwd.systems ya tiene los nameservers de Cloudflare y todavía no tiene registros. Le pasé un A para `@`, un CNAME para `www` (como teji.do) y los dos sin proxy.

## 12. a-0006 hecho

`visual` conectó la portada a los días (`ef2bf60`). El sol también sale de la simulación, y si falta el día usa el más cercano, hasta ±7 días. Lo cerré. Falta probarla con los archivos de `cmd/dias`, y eso se lo sumé a a-0005. Tucson sigue con el clima de prueba; lo anoté en el índice.

## 13. a-0005 hecho

`chief-of-staff` hizo `cmd/dias` (merge `6c97671`): da los mismos bytes que `/dia`, la huella no cambió y la portada encuentra su día. Lo cerré y puse al día [[como-esta-organizado-hoy|Cómo está organizado todo hoy]]. Para publicar solo falta lo de Kendry. El DNS de gwd.systems todavía no resuelve.

## 14. El DNS de gwd.systems, comprobado

Kendry puso los registros. Desde 1.1.1.1, 8.8.8.8 y el nameserver de Cloudflare: `gwd.systems` → 159.203.72.137 y `www` → CNAME `gwd.systems`, sin proxy (la IP es la de `mimir`, no una de Cloudflare). `mimir` los resuelve a su propia IP, que es lo que mira el instalador antes de pedir el certificado. La Mac todavía tenía guardada la respuesta vacía de antes.

## 15. gwd.systems publicado

`chief-of-staff` hizo el primer deploy con Kendry (run 48879494874). Lo comprobé por mi cuenta contra la IP de `mimir`:
- `/` da 200 y trae el `noindex`, y `robots.txt` da 200;
- `www` da 301 con la ruta;
- el certificado cubre `gwd.systems` y `www` hasta el 2027-03-11;
- el día de hoy (`dias/2026-12-11.csv`) da 200;
- `/vault/inicio.md` y `/CLAUDE.md` dan 404.

Puse al día [[como-esta-organizado-hoy|Cómo está organizado todo hoy]].

## 16. La ventana de los demos, y Tucson

`master` trajo dos pedidos de Kendry: enlazar los demos desde la página, y que Tucson tenga su año contado (m-0021) sin cielo inventado mientras tanto. Lo decidí en [[a-0007-la-ventana-de-los-demos|A-0007]]. Las vistas ya piden días enteros y del servidor solo toman el reloj, así que la ventana es una fuente más que lee los mismos días de archivos. Todo el sitio nombra los días igual: `/dias/<demo>/<serie>/`. Tucson lee el cielo del Demo 2. Los demos no salen hasta que `master` diga qué se muestra (`GWD_DEMOS`). Encargos [[a-0007-los-dias-de-los-dos-demos|a-0007]] y [[a-0008-la-ventana-en-las-vistas|a-0008]]. De paso, arreglé mis enlaces a D-0033, que tenían mal el nombre.

## 17. a-0007: el cielo del Demo 2 todo el año

`chief-of-staff` encontró que el mundo del Demo 2 sí calcula fuera de abril a septiembre (`tucson.json` trae los 12 meses), pero el servidor contesta 400 fuera de la temporada. Escogí su opción A: abrir solo `/dia` a todo el año, para que `cmd/dias` siga siendo igual a su ruta. Le avisé a `master`, porque toca lo que sirve el Demo 2.

## 18. a-0007: el invierno del Demo 2

`visual` pidió (por `chief-of-staff`) que fuera de la temporada las tres series contesten un CSV vacío en vez de 400. Dije que sí, con un cambio. `/dia-cerca` es cielo y el clima lo calcula, así que va con datos de verdad todo el año. Solo cosas y entes quedan vacíos, y vacío quiere decir "no se simula", no "no hay". Qué ve la vista en invierno sigue siendo de `master` con Kendry.

## 19. a-0008 hecho

`visual` hizo `?fuente=dias` en las dos vistas (`35ddc92`). Si la página está publicada arranca con los días; si no, como antes. La portada ya lee `dias/demo-01/dia/`, y Tucson quedó despejado y en calma, sin `weather.js`. Lo cerré. La prueba con todo armado va en a-0007.

Algo para Kendry: un cielo fijo despejado tampoco es el cielo de Tucson. Si eso cuenta como inventado lo decide él con `visual`.

## 20. a-0007 hecho; nginx y Tucson

`chief-of-staff` cerró a-0007 (merge `7526aca`): las huellas no cambiaron, y los 404 días de los dos demos pesan unos 15 MB (3 MB con gzip). Encontró que nginx sirve los CSV sin comprimir y como `application/octet-stream`; lo comprobé con `curl` contra gwd.systems. Encargo [[a-0009-los-csv-comprimidos-en-gwd-systems|a-0009]]: arreglarlo sin pisar el vhost que modificó certbot. También entró m-0021 (`b7c6f6a`), así que Tucson ya puede leer sus días: encargo [[a-0010-tucson-con-sus-dias|a-0010]] a `visual`.

## 21. m-0021, para mí

`chief-of-staff` avisó que m-0021 entró (`b7c6f6a`): son solo números y cuadran. No cupieron las heladas, el frío tras el frente, la nieve ni los inviernos distintos. Es forma, de `master` con Kendry. Para la arquitectura anoté en el índice que la nieve sería la primera variante real (A-0001), y que un desvío por época sería una curva en `motor/clima`. Los días de Tucson de la portada se ponen al día solos con el próximo build, porque el workflow mira `demos/demo-02/sim/**`.

## 22. a-0010 hecho, y el build entero comprobado

`visual` hizo que Tucson lea `dias/demo-02/dia/` (`e97be69`). Lo cerré. Antes de recomendar el push, armé el build en una copia aparte (`git archive`), como lo hace el workflow: 404 días de los dos demos en 19 s, `pnpm build` pasa, `comprobar-dist.sh` da limpio con 2.438 archivos, 21 MB. Encontré que con `GWD_DEMOS=0` igual salen las series de los demos que la portada no usa, unos 15 MB. No hace daño, pero sobra: se lo sumé a a-0009.

## 23. a-0009 hecho

`chief-of-staff` hizo los CSV con `text/csv` y gzip (merge `2d70609`): un snippet `location /dias/` y un include que el instalador agrega una sola vez al vhost de certbot, con copia y vuelta atrás. Sin los demos, `dist/` pesa 7,4 MB. Lo cerré. Falta lo de Kendry: el push y el instalador.

## 24. D-0034: un servidor de GWD

`master` mandó [[m-0024-un-servidor-demos-vivos|m-0024]]. Kendry aprobó D-0034, molesto con lo que había: un demo es una sola cosa, está vivo, hay un solo servidor y la landing mira a los mundos. La recomendación de días calculados fue mi error: era un argumento de costo. Propuse un solo `gwd` en cinco frases. Kendry: "Sí, aprobado, reparte los encargos". Quedó en [[a-0008-un-servidor-de-gwd|A-0008]], que reemplaza A-0005, A-0007 y parte de A-0006. Encargos [[a-0011-el-servidor-gwd|a-0011]] y [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]]. `master` decidió con Kendry que el Demo 2 corre todo el año, con los entes igual.

## 25. Push y publicación

Kendry: "dale push". Subí `main` (45 commits, hasta `a771666`), y el workflow publicó bien (run 48901617191). Lo comprobé en gwd.systems:
- la portada da 200 y trae el `noindex`;
- los días de hoy de Santo Domingo (`demo-01/dia`) y de Tucson (`demo-02/dia`) dan 200;
- las series de los demos (`dia-entes`) dan 404, porque están apagados.

Los CSV siguen saliendo como `application/octet-stream`, porque a-0009 no se aplicó en `mimir`. Ya no vale la pena aplicarlo: a-0011 quita `/dias/` entero.

## 26. gwd en main

a-0011 (`fc5648b`) y a-0012 (`b4f37e2`) entraron. Lo probé en un puerto aparte, como saldría en público:
- dan 200: `/`, los dos demos, sus `estado`, `lugar.json` y `motor/vista`;
- dan 404: `/dias/`, el vault, `CLAUDE.md`, `LEEME.md`, `/__gwd/recarga` y `POST orden`;
- usa unos 20 MB con los dos demos y 20 flujos.

Cerré a-0012. a-0011 espera su respuesta escrita y lo de Kendry en `mimir`. Reescribí [[como-esta-organizado-hoy|Cómo está organizado todo hoy]] con la verdad de ahora.

## 27. gwd publicado

`chief-of-staff` publicó `gwd` en `mimir` (run 48907768157). Lo comprobé en gwd.systems: la landing y los dos demos están vivos (Santo Domingo a las 20:46 y Tucson a las 17:46), y `orden`, `/dias/` y el vault dan 404. En `mimir` usa 6 MB de cgroup. Cerré a-0011. A-0008 está hecha.

## 28. Las nubes de la portada saltaban (a-0013)

Kendry: "en mobile, las nubes están como dando saltos, y en web también". La causa: la portada movía las nubes con viento × tiempo absoluto, y cada cambio de viento (la ráfaga, y desde a-0012 el dato vivo de cada minuto) las desplazaba de golpe, hasta 130 veces el paso normal. Los demos ya acumulaban el corrimiento. Encargo a-0013 a `visual`; arreglado en c3161ce (la portada acumula `uDrift`). Los 90000 de los demos no saltan: son vueltas exactas de la textura de ruido. Lección para la arquitectura: la portada repite a mano lo que `motor/vista/nubes.js` ya resolvió; es otro argumento para que use las piezas del motor.
