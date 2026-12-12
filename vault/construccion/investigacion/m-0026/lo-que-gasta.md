---
tipo: investigacion
encargo: m-0026
parte: lo que gasta (punto 6)
fecha: 2026-12-11
trajo: agente hijo de chief-of-staff (Claude Opus)
estado: terminado
---

# m-0026 — Lo que gasta cada candidato

Detalle del punto 6 del [[m-0026-un-pastizal-con-epoca-seca|encargo m-0026]]: cuánta energía gasta cada animal quieto, andando y quitándose el calor o el frío, y cuánto aprovecha de lo que come. Las cuentas están en `datos/energia.py` → `datos/resultado-energia.md`.

Casi nada de esto está medido en las especies del Top End. Lo que hay son mediciones en parientes cercanos (canguros rojos y grises para el ualabí; ganado para el búfalo) y ecuaciones que dan el gasto o el consumo a partir del peso. Cada número dice de dónde sale.

## Cómo se mide el gasto, en llano

- **Basal:** lo que gasta el cuerpo en reposo, en ayunas y sin frío ni calor. Es el piso.
- **Mantenimiento:** lo que necesita para no perder peso en un corral, moviéndose poco.
- **En el campo:** lo que gasta en libertad, buscando comida, andando y todo lo demás. Se mide con agua marcada (agua doblemente marcada).

En los grandes herbívoros, estas tres cosas se escriben en kJ por kg^0,75 al día: el gasto crece menos que el peso, y un animal diez veces más pesado gasta unas 5,6 veces más, no diez.

## El ualabí ágil (canguros como referencia)

Pahl (2019) [1] juntó lo medido en macrópodos (canguros y ualabíes) y en ganado:

| | Macrópodos | Ganado | Ovejas |
|---|---|---|---|
| Basal | 213 | 353 | 239 |
| Mantenimiento | 411 (canguros rojos y euros) | 472 | 345 |
| En el campo, pastando | 455–531, unos 480 | 764 | 363–598 en corral; 858–1 126 en el campo |

(kJ por kg^0,75 al día.) Los marsupiales tienen un basal de 20 a 30 % más bajo que los mamíferos placentarios del mismo tamaño [2][3].

Con eso, un ualabí (cuenta de Claude):

| | Hembra de 12 kg | Macho de 20 kg |
|---|---|---|
| Basal | 1,4 MJ/día | 2,0 MJ/día |
| Mantenimiento | 2,7 MJ/día | 3,9 MJ/día |
| En el campo | 3,1 MJ/día | 4,5 MJ/día |

**Andar.** El costo mínimo de moverse, en mamíferos y aves de 7 g a 260 kg, es de 10,7 × M^-0,32 julios por kilo y por metro (M en kg) [4]. Para el ualabí: unos 60 a 80 kJ por kilómetro, menos del 2 % de lo que gasta en un día. Los canguros tienen una rareza medida: al saltar más rápido no gastan más; el oxígeno sube con la velocidad hasta unos 6 km/h (andando a cuatro patas y la cola) y luego, saltando de 7 a 22 km/h, baja un poco [5]. Para un rincón chico, andar casi no cuesta.

**Calor y frío.** Medido en canguros rojos y grises en cámara [3]: entre 15 y 45 °C de aire el gasto **no cambia**; por debajo de 15 °C sube. Con frío no se medía por debajo de 15; en invierno el canguro rojo empieza a gastar más por debajo de 11–12 °C [3]. Con calor no gasta energía de más: suelta el calor evaporando agua, jadeando y **lamiéndose los antebrazos** [3]. A 45 °C, la evaporación se lleva todo el calor que produce [3]. En Darwin la mínima media nunca baja de 19 °C y la máxima nunca ha llegado a 40 ([[construccion/investigacion/m-0026/lugar-y-clima|el clima]]): **al ualabí de Darwin el clima le cuesta agua, no energía**.

**Lo que aprovecha.** Para un herbívoro que fermenta (canguro, vaca), Nagy (2001) [6] usa 11,5 kJ aprovechables por gramo de materia seca de planta. La energía bruta del pasto ronda 18,4 kJ/g [7]. Con pasto bueno, el ualabí aprovecha unos **dos tercios** (11,5 de 18,4, cuenta de Claude). Con pasto seco y viejo baja mucho: un heno de pasto alto de mala calidad da 6,7 kJ/g [7], poco más de un tercio.

**Lo que come.** Macrópodos con forraje bueno: 0,084 × LW^0,588 kg de materia seca al día; con forraje malo, 0,065 × LW^0,537 [1]. Con forraje malo comen de 35 a 50 % menos [1], porque el pasto fibroso tarda en pasar.

**La cuenta que importa para el demo** (de Claude, con los números de arriba):

- **En la lluvia**, una hembra de 12 kg come 0,36 kg de pasto bueno y saca 4,2 MJ; gasta 3,1. Le sobra.
- **En la seca**, si solo hubiera pasto seco, comería 0,25 kg y sacaría 1,7 MJ: **la mitad de lo que gasta**. Tendría que vivir de su reserva.

Es una cuenta gruesa (el ualabí escoge lo mejor que queda y amplía la dieta), pero dice lo mismo que Stirrat midió en Darwin: en la seca el ualabí pierde condición y su sangre muestra que está gastando reserva ([[construccion/investigacion/m-0026/quien-come|Quién come]], fuente 2). El demo tiene la forma correcta si en la seca el pasto le da menos de lo que gasta.

## El ganso urraca

Un ave come más que un mamífero de su peso: un ave de 1 kg, 72 g de materia seca al día, contra 55 g un mamífero [6]. Los gansos aprovechan mal las hojas: los gansos nivales sacaron el 46 % de la energía de alfalfa en pellets [8], y en otro estudio con alfalfa digerían el 26 % de la materia seca, con la comida pasando por el cuerpo en 1,3 horas [8]. Por eso comen mucho y buscan lo más rico: los bulbos de castaña de agua en la seca ([[construccion/investigacion/m-0026/quien-come|Quién come]]). Un ganso de 2,5 kg que come unos 150 g de materia seca al día, aprovechando el 46 %, saca unos 1,3 MJ (cuenta de Claude, gruesa).

No se encontró cuánto gasta un ganso urraca quieto, andando, ni con calor.

## El búfalo

Con los números del ganado [1]: uno de 500 kg gasta unos 37 MJ al día en basal, 50 en mantenimiento y 81 pastando en el campo. Come unos 10 kg de materia seca de forraje bueno o 5,5 de malo [1], cerca de los 5,8 kg medidos en un pantano del Top End ([[construccion/investigacion/m-0026/quien-come|Quién come]]). Andar le cuesta poco por kilómetro (0,7 MJ), pero recorre 14 km al día: unos 10 MJ, una octava parte de su gasto.

## La rata oscura

Con la ecuación de todos los mamíferos (Nagy 2001 [6]), una rata de 150 g come unos 13 g de materia seca al día, del orden de 150 kJ. Andar 1 km le cuesta 3 kJ, 2 % del día. Un animal chico gasta mucho más por kilo: la rata necesita cerca de 9 % de su peso en comida seca al día, el ualabí cerca de 3 % y el búfalo cerca de 1 % [1][6].

## Lo que Claude dijo de memoria: el animal de sangre fría

> Que un animal de sangre fría gasta más energía mientras más caliente tiene el cuerpo, y cuánto más.

**Es cierto.** Gillooly y otros (2001) [9] mostraron que, entre 0 y 40 °C, el gasto en reposo de microbios, plantas, animales de sangre fría y de sangre caliente sigue la misma ley de la química: sube como e^(−E/kT), con una E medida de 0,41 a 0,74 eV y una media de 0,62 eV. Con esa media (cuenta de Claude):

| El cuerpo pasa de | El gasto se multiplica por |
|---|---|
| 10 a 20 °C | 2,4 (entre 1,8 y 2,8) |
| 20 a 30 °C | 2,3 (entre 1,7 y 2,6) |
| 30 a 40 °C | 2,1 (entre 1,7 y 2,5) |

Más o menos **el doble por cada 10 °C**. Y en general, un reptil de 1 kg come solo 1/8 de lo que come un mamífero de 1 kg [6]. Para el chuckwalla del Demo 2: al pasar de 25 a 37 °C de cuerpo, su gasto se multiplica por unas 2,6 veces. Los candidatos del Demo 3 son todos de sangre caliente, así que esto no entra al demo; queda para cuando un ente de sangre fría tenga energía.

## Sin verificar

- La ecuación del costo de andar (10,7 × M^-0,32) se leyó en un trabajo que cita a Taylor y otros (1982), no en el original [4].
- Que los ualabíes de 10–20 kg también saltan sin gastar más al ir más rápido: está medido en canguros rojos de 18–28 kg [5]; en ualabíes más chicos no se buscó.
- El límite de frío y la evaporación del ualabí ágil: medidos en canguros rojos y grises [3], no en el ualabí ágil. El ualabí vive en un clima más caliente y húmedo; con humedad alta, evaporar cuesta más.
- Cuánto aprovecha el ualabí del pasto seco del Top End: los 6,7 kJ/g son de un solo heno de pasto alto de mala calidad [7]. La calidad del pasto del lugar está en [[construccion/investigacion/m-0026/plantas|Lo que crece]].
- El gasto en el campo de 480 kJ/kg^0,75 es de canguros rojos, grises y euros en el árido; no se encontró una medición en ualabí ágil.
- Todo lo del ganso urraca es de otros gansos.
- Las ratas y el frío: un roedor chico con noches de 19 °C probablemente gasta algo para calentarse; no se buscó.

## Fuentes

1. Pahl, L. 2019. "Macropods, feral goats, sheep and cattle. 1. Equivalency in how much they eat". *The Rangeland Journal* 41: 497–518. Texto completo leído. https://era.dpi.qld.gov.au/id/eprint/7470/1/RJ19044.pdf
2. Dawson, T. J. y A. J. Hulbert. 1970. "Standard metabolism, body temperature, and surface areas of Australian marsupials". *American Journal of Physiology* 218. Citado en [1] y [3], no leído.
3. Dawson, T. J., C. E. Blaney, A. J. Munn, A. Krockenberger y S. K. Maloney. 2000. "Thermoregulation by kangaroos from mesic and arid habitats". *Physiological and Biochemical Zoology* 73(3): 374–381. Texto completo leído. https://researchonline.jcu.edu.au/27493/1/27493_Dawson_etal_2000.pdf
4. Taylor, C. R., N. C. Heglund y G. M. O. Maloiy. 1982. *Journal of Experimental Biology* 97. Citado como CoTmin = 10,7 Mb^-0,32 en un trabajo de 2015 sobre la locomoción de pollos. https://pmc.ncbi.nlm.nih.gov/articles/PMC4296200
5. Dawson, T. J. y C. R. Taylor. 1973. "Energetic cost of locomotion in kangaroos". *Nature* 246: 313–314. Leído por fragmentos del buscador. https://courses.grainger.illinois.edu/ME481/sp2023/Dawson1973.pdf
6. Nagy, K. A. 2001. "Food requirements of wild animals: predictive equations for free-living mammals, reptiles, and birds". *Nutrition Abstracts and Reviews, Series B* 71: 21R–31R. Texto leído (las tablas son imagen). https://escholarship.org/uc/item/18s7d943
7. Feedipedia (INRAE, CIRAD, AFZ y FAO): heno de dáctilo (energía bruta 18,0–18,4 MJ/kg MS) y heno de pasto de Ravena (18,4 de bruta y 6,7 de metabolizable). Leídas por el buscador. https://feedipedia.review.fao.org/node/11990 y https://feedipedia.review.fao.org/node/12505
8. Sedinger, J. S. y otros. 1995. "Metabolizability and partitioning of energy and protein in green plants by yearling lesser snow geese". *The Condor* 97: 116–122. https://sora.unm.edu/sites/default/files/journals/condor/v097n01/p0116-p0122.pdf ; y un estudio con alfalfa (26 % de la materia seca, 1,3 h de paso) leído solo por el buscador: https://publish.csiro.au/zo/ZO9700257
9. Gillooly, J. F., J. H. Brown, G. B. West, V. M. Savage y E. L. Charnov. 2001. "Effects of size and temperature on metabolic rate". *Science* 293: 2248–2251. Texto completo leído. https://biology.kenyon.edu/courses/biol470/Metabolism/size-temp.pdf
