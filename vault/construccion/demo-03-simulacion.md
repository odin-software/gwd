---
tipo: construccion
sesion: chief-of-staff
encargos: m-0032, a-0014, m-0033
---

# La simulación del Demo 3

Hecha el 2026-12-12 por un subagente de `chief-of-staff`, en la rama `worktree-agent-af1c763e8bbd37eb1`, para [[m-0032-construir-el-demo-3|m-0032]] y [[a-0014-la-memoria-del-demo-3|a-0014]]. Falta la revisión de otro agente y el merge. El código está en `demos/demo-03/sim/` (cómo se usa: su `LEEME.md`), y las salidas crudas y los guiones están en `investigacion/m-0032/`.

## Qué hay

**En el motor** (sirve a cualquier mundo):

- `mundo.Vivo`: un mundo con memoria ([[a-0009-la-memoria-de-un-mundo|A-0009]]). Nace, da pasos y entrega y recibe su memoria por nombre. Los sistemas sin memoria (el sol, el clima) siguen siendo cuentas del instante.
- `crecer`: lo verde y lo seco de cada mata.
- `energia`: un sistema que puede faltar. El Demo 2 no lo lleva y corre igual.
- `mojarse` y `notar` tienen una segunda manera, `"manera": "seguir"`, que avanza desde su memoria. La de siempre se llama `repaso`, y con ella los demos 1 y 2 no cambian.
- `notar` con `seguir` trae lo nuevo del encargo:
  - renglones `comer` repetidos, con `energia_bajo_de`/`hasta`;
  - `irse` y volver, con visitas;
  - `de_dia`/`de_noche`, para decir cuándo se resguarda cada clase;
  - pedir sitio por energía;
  - con más de dos entes, se le pide al más chico.
- `taller.Reloj.Fijar`: en local, el reloj sigue desde donde quedó.
- `lugar`: una cosa puede tener `clase` y `junto_al_agua` (ya venían en el `lugar.json` de `visual`).

**En el demo:** la configuración (`config/`), el armado, el servidor (`estado`, `flujo` y, con `-local`, `orden`; sin `/dia`), la huella y las cuentas.

**En `gwd`:** monta `/demos/demo-3/` y guarda la memoria en `demo-3.snapshot.json` (hasta a-0015 se llamaba `demo-3.json`; si solo está ese, lo lee y lo pasa al nombre nuevo):

- en la Mac, en `.gwd/`, que git ignora y que `juntar.sh` no copia;
- en `mimir`, en `/var/lib/gwd/`, con `StateDirectory=gwd`; el respaldo diario la toma por el nombre (`*.snapshot.json`);
- con `-memoria` se escoge otra carpeta.

Guarda cada 10 minutos del mundo, al recibir SIGTERM o Ctrl-C, y al cambiar de hijo en `-local`. El archivo se escribe aparte (termina en `.snapshot.json.tmp`) y se le cambia el nombre al final.

**Renacer con un commit** (a-0015, 2026-12-12): `config/demo.json` lleva `nacimiento` (`"2026-12-12"`) y la memoria guarda con cuál nació. Si al arrancar la configuración dice otro, el mundo renace en el instante del reloj y lo anota en el registro; si dice el mismo, o la memoria no trae ninguno, sigue. Mientras el Demo 3 no tenga vista, `/demos/demo-3/` da una página mínima con los enlaces a sus datos. Esa página la genera `gwd`; no se escribió nada en `vista/`.

## Huellas

| Qué | Huella |
|---|---|
| Demo 3, 30 días desde el 2026-01-01 | `0812308e…bbee`: igual en arm64 y en amd64 (Rosetta), y apagando cada 13, 997 o 1000 pasos |
| Demo 3, 120 días desde el 2026-06-01 | `175fd76d…0b8e`: igual de un tirón, apagando cada 37 pasos y en amd64 |
| Demo 2, 2026 | `27dde199…207c` exacta, `bc3d36ba…2245` redondeada: igual que antes |
| Demo 1, Santo Domingo | `95db1ad9…1740`: igual que antes |
| Demo 1, Tucson | `8755d3cd…6a8b`: igual que antes |
| Demo 1, inventado | `ef3ffd77…fd19`: igual que antes |

**Ponerse al día cuesta unos 13 s por año del mundo** (10 años en 129 s, Mac Studio, 2026-12-12). Mientras tanto, `estado` y `flujo` contestan con lo último y el reloj dice `"poniendose_al_dia": true`.

## Las siete cuentas

Diez años, de 2026 a 2035, con el mundo nacido el 1 de enero de 2025, sobre el lugar de `visual`: doce manchas de sabana y la orilla en `[-8,-1,0]`. La salida entera está en `investigacion/m-0032/medida-2026-2035.md`.

1. **Las matas.** Se ponen amarillas entre el 23 de abril y el 19 de mayo, y verdes otra vez entre el 1 de noviembre y el 20 de diciembre. Lo verde llega a lo más en marzo y abril, a 0.36–0.39 del tope, y nunca lo llena. De junio a octubre no queda verde.
2. **A qué hora come cada clase.** El ualabí come de 19 a 06; eso era lo esperado. El ganso come de 07 a 18, parejo y con más en la mañana: **no come en las dos puntas del día**. Ninguna regla lo manda a descansar al mediodía.
3. **La energía.** Los dos ualabíes grandes y los gansos se quedan entre 0.80 y 0.86 todo el año. **El ualabí más chico (ualabi-3) baja a 0.36–0.39 de julio a septiembre**, con un mínimo de 0.17 en noviembre, porque pierde los pedidos. No hubo un solo día `agotado` en los diez años.
4. **Los gansos.**
   - **ganso-2** se va entre fines de junio y julio, y vuelve del todo entre noviembre y diciembre. Por año: 4.6 idas, 2.7 visitas en que se vuelve a ir y 4.4 en que se queda.
   - **ganso-1, el grande, casi nunca se va** (una vez en diez años): siempre le gana la orilla y la mata del agua al otro.
5. **Pedidos.** Al revés de lo esperado: **en la seca es cuando más se pide**. El ualabí pide unas 280 veces por mes de julio a septiembre y de 2 a 4 en las lluvias. Eso pasa porque en la seca solo la mata del agua tiene verde, y todos van a ella. Casi siempre cede un ualabí ante otro (unas 150 veces al mes); un ganso cede ante un ualabí menos de una vez al mes.
6. **La mata del agua en la seca.** Tiene casi nada de verde: 0.01 del tope, unos 0.2 kg. Se la comen apenas crece: los ualabíes unos 14 kg al mes y los gansos de 4 a 5 kg.
7. **Sí sobra pasto en las lluvias.** De enero a abril hay de 78 a 135 kg de verde en la sabana, y se comen de 23 a 26 kg al mes. En la seca se come lo seco, unos 20 kg al mes de julio a octubre.

## Lo que no cupo, y lo que tiene que decidir `master`

1. **El área de cada mancha no está en `lugar.json`.** Está en `crecer.json`, a 95 m² cada una, como pedía la actualización del encargo. Si es del lugar, es un cambio de forma del contrato.
2. **Ganso a mediodía.** Para que coma en las dos puntas hace falta un renglón que lo resguarde con calor o con sol alto. Se puede escribir en la configuración, pero es forma de la lista y no lo probé.
3. **Los pedidos en la seca** contradicen la expectativa. Las reglas dan eso porque solo hay una mata con verde. Si la expectativa vale, falta una regla: por ejemplo, no pedir sitio cuando no hay verde, o comer seco sin pedir.
4. **El ualabí más chico es el único al que le pega la seca.** Los dos grandes no bajan: lo seco les alcanza. Si se quiere que todos bajen en la seca, son números de energía (el rinde de lo seco), no forma.
5. **"Se le pide al más chico"** quedó en general: vale también para el Demo 2, aunque allí nunca hay más de dos en una cosa, así que las pruebas y la huella no cambiaron.
6. **El viaje de `lo_demas` del Demo 2 e `irse` comparten el sorteo**, pero no son lo mismo: el del Demo 2 sigue mirando su lista mientras está fuera; `irse` queda resumido hasta la visita.
7. **El ganso fuera** sale con `hace = "come"`. Nadie lo ve, pero es la palabra del contrato.
8. **Números de Claude, provisionales:** `hasta: 0.4` del renglón urgente, `minimo_kg: 0.2` y los bocados.
9. **`seco` en partes del tope** podría pasar de 1 en teoría (verde que se seca sobre un seco lleno). En los diez años no pasó; el servidor lo corta a 1.
10. **Del clima de Darwin** (lo trabajó otro agente, `clima-de-darwin.md`): los años salen demasiado parecidos entre sí, y eso pide una variante, no un número; los días con ≥0.2 mm salen un 7 % de más.
11. **El respaldo.** Resuelto en a-0015 sin tocar `dotfiles`: el archivo pasó a llamarse `demo-3.snapshot.json`, y el guion de respaldos de `mimir` ya copia y revisa todo `*.snapshot.json` de `/var/lib/private`.
12. **En público, si la memoria va por delante de la hora real**, el mundo espera a que la hora lo alcance, y lo anota en el registro. Solo pasaría si alguien copia a `mimir` una memoria hecha en local con ritmo alto.

## Lo que se arregló en el camino

- **El ualabí saltaba de mata en mata.** Se arregló con `minimo_kg` (0.05 → 0.2).
- **El renglón `comer` nunca se apagaba,** porque la energía no llegaba exactamente a 1. Ahora la energía gasta primero y come después, y queda en el tope cuando lo que la limita es el lugar que le cabe.
- **Con el dueño corriendo, un `ir_a` hacia atrás llevaba el mundo renacido de vuelta al instante viejo.** El dueño leía el reloj antes de tomar el candado. Ahora el reloj se lee y se mueve con el candado puesto. Lo cubre una prueba con `-race`.

## 2026-12-12 — El área al lugar y el ganso al mediodía (m-0033)

Lo hizo un subagente de `chief-of-staff` para [[m-0033-el-area-al-lugar-y-el-ganso-al-mediodia|m-0033]], en el commit `162a4d2` y el siguiente. Falta la revisión y el merge.

**El área sale del lugar** (punto 1 de "Lo que no cupo"). `demos/demo-03/contrato/lugar.json` trae `area` en cada mata: 95 m² de `mata-01` a `mata-12` y 60 en `mata-del-agua`, los mismos números que antes estaban en `crecer.json`. `lugar` la lee, y la pide mayor que 0 en una cosa de clase `mata` y nunca negativa. Los lugares sin `area` se leen igual, como el del Demo 2. `crecer.Nuevo` recibe el lugar y saca el tope del área de cada mata por los kilos por metro de su planta; `crecer.json` ya solo dice de qué planta es cada mata. Como los números son los de antes, ninguna huella cambia: Demo 3 `0812308e…bbee`, igual en arm64, en amd64 y apagando cada 13 pasos; Demo 2 `27dde199…207c`; Demo 1 `95db1ad9…1740`. Una memoria guardada sirve igual, porque el área no está en ella.

**El ganso al mediodía, con un número** (punto 2): no sale. Las cuentas están en [[ganso-al-mediodia|El ganso al mediodía, con un número]], hechas con `cmd/ganso-calor`, cinco años por número.

- Bajar el margen de `no_pasarse_de_calor` del ganso sí lo saca de la mata con el sol alto, desde 38 / 36. Se va a la `sombra`, que es más fresca que la `orilla`. Pero en ningún número vuelve a comer al atardecer: la tarde de Darwin es más caliente que la mañana, en la sombra el cuerpo baja solo hasta el aire (32-34 °C), y a la puesta del sol el renglón de la noche lo manda a la orilla.
- Con 34 / 33 o menos se queda en la sombra hasta casi la noche: `ganso-1` empieza a irse (de 0.2 veces por año a 2.8 con 34 / 33, y a 5 con 33 / 32), y con 33 / 32 la energía de los gansos baja hasta 0.18. `ganso-2` y las idas no cambian con los números razonables.
- `config/entes.json` se queda en 40 / 36, y no se agregó forma. Para tener las dos puntas haría falta forma, y eso lo decide `master`: por ejemplo, un renglón que mande con el sol alto y no con el calor del cuerpo, o un hambre que dependa de la hora.
