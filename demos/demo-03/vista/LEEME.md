# La vista del Demo 3

El rincón del borde de Fogg Dam (encuadre aprobado en `vault/visual/demo-03/encuadre.md`). El mismo servidor entrega Three.js desde `/motor/vista/three/`.

- **Abrirla:** la sirve `gwd` en `/demos/demo-3/` junto con su simulación. Con `gwd -local`: http://127.0.0.1:8120/demos/demo-3/ o, por Tailscale, http://100.97.89.53:8120/demos/demo-3/. En local trae el taller (pausa, ritmo, ir a una fecha: órdenes que mueven el reloj para todos) y la cámara libre; en público, solo la vista entera y el texto.
- `terreno.js` comparte el relieve, la charca y los contornos de las matas con el estudio del Mirador. La vista convierte este en −X y norte en +Z.
- `bosque.js`, `ribera.js` y `sabana.js` dibujan la vegetación. La primera prueba de pasto sigue usando `pasto.js` por separado.
- `escena.js` asigna cada raíz a una mancha, actualiza altura y color con `verde` y `seco` y calcula los puestos. Fuera de las manchas, el pasto es parte del paisaje y no consume reservas.
- `contacto.js` oscurece el terreno bajo cada animal según la altura del cuerpo y de sus apoyos en centímetros. La sombra que proyecta la luz se calcula por separado.
- `main.js`: la cámara, la luz (de `sol_*` y `luna_*`), los entes en la cosa donde están (`donde`) y el texto.
- `pruebas/pasto/`: la prueba del pasto sola, con épocas de ejemplo y controles por mata. No la sirve `gwd`: se abre con cualquier servidor estático desde la raíz del repositorio.
- Parámetros: `?panel=0` (sin texto), `?matas=0` (sin la línea de verde/seco), `?densidad=N` (densidad relativa de la sabana, 11 por defecto).

## Seguir un animal en el taller

Elige un nombre en el selector del Mirador o toca al animal en la escena. Gira y acerca con el ratón o con dos dedos. **Despejar** aparta visualmente el pasto delante del animal sin cambiar sus reservas ni sus sombras. **Datos** muestra el panel. **Volver** o Escape recuperan la cámara anterior. Si el animal sale del lugar, la cámara vuelve sola.

Para abrir directamente un seguimiento local, usa por ejemplo `?seguir=ualabi-1`. La selección y el encuadre son propios de cada navegador. La cámara sigue las posiciones que la vista interpola entre sitios. El contrato no aporta la trayectoria exacta. El modelo `ualabi.js` se comparte con los estudios de paisaje y de movimiento.

El modelo de `ganso.js` se puede ver en `pruebas/ganso/` y seguir en el taller con `?seguir=ganso-1`. La vista lo hace andar entre puestos cercanos y volar si el recorrido supera seis metros. La distancia y el vuelo son decisiones de dibujo. Al salir del lugar termina el seguimiento y el ave se desvanece en vuelo. Si vuelve, aterriza en el puesto recibido. El estudio ensaya además la inmersión del pico. El demo usa el gesto de comer en tierra porque el contrato no distingue la inmersión.

## Luz, clima y estudio local

El taller con `?estudio=alba` ofrece escenas de ejemplo en el navegador. Se puede combinar con `&seguir=ualabi-1`. El selector cambia las entradas de la vista sin conectar al flujo ni habilitar órdenes al reloj. Para ver partir y volver a los gansos, pasa de Mediodía a Salida y después a Regreso. La URL sin `estudio` sigue la partida.

- `luz.js` interpreta altura y rumbo del sol y la luna, fase lunar y nubosidad. La exposición de noche se eligió para poder observar a los animales.
- `clima.js` dibuja la lluvia local y tiñe el terreno de cada mata con sus reservas y humedad. La precipitación mueve el reflejo sin cambiar la extensión de la charca. La dirección del viento se suaviza al llegar a copas, tallos y lluvia.
- El seguimiento muestra la energía y marca el agotamiento según los datos del ente. Los tonos de los tres ualabíes se mantienen por nombre. El paso cansado, el gesto y la despedida del ganso son elecciones de la vista.

## Ver el conjunto

En el taller, **Grupo** encuadra una vez a los animales presentes. Se abre con `?seguir=grupo` o `?estudio=dia&seguir=grupo`. El encuadre cambia en vertical y al cambiar la escena de estudio. No persigue a cada animal. Desde Grupo, toca uno para seguirlo y usa **Volver** para recuperar la vista de grupo. Otro toque en **Volver** restaura el Mirador.

El altavoz del taller habilita una prueba de viento y lluvia con Web Audio, apagada al entrar. Sintetiza ambas capas según el viento y la lluvia que comunica el mundo. No reproduce voces de animales.

## El barro de las juncias

En la franja a la izquierda de la charca, `mojado` oscurece la tierra y `verde` determina la proporción de brotes visibles. Los bulbos están enterrados. Los brotes son una indicación visual de la reserva compartida, sin inventar posiciones de bulbos en la simulación. La cuadrícula de `barro.js` ocupa 60 m² sin quitar superficie a las matas.

En el taller, compara `?estudio=inundado` y `?estudio=bulbos`. Con la misma reserva, el ganso come pasto verde en el primer caso y bulbos en el segundo. Añade `&seguir=ganso-1` para observar el pico. Prueba también `?estudio=pocos` y `?estudio=vacio`. Son ejemplos locales. La visita usa el umbral de humedad de cada cosa en `lugar.json`. La flecha de energía sigue el lugar y la acción del animal. Para ver los datos del mundo abre `/mundos/fogg-dam/?ver=guia&s=pasto&mata=barro&animal=ganso-1`.
