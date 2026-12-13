# La vista del Demo 3

El rincón del borde de Fogg Dam (encuadre aprobado en `vault/visual/demo-03/encuadre.md`). Three.js por CDN, como la del Demo 2.

- **Abrirla:** la sirve `gwd` en `/demos/demo-3/` junto con su simulación. Con `gwd -local`: http://127.0.0.1:8120/demos/demo-3/ o, por Tailscale, http://100.97.89.53:8120/demos/demo-3/. En local trae el taller (pausa, ritmo, ir a una fecha: órdenes que mueven el reloj para todos) y la cámara libre; en público, solo la vista entera y el texto.
- `terreno.js` comparte el relieve, la charca y los contornos de las matas con el estudio del Mirador. La vista convierte este en −X y norte en +Z.
- `bosque.js`, `ribera.js` y `sabana.js` dibujan la vegetación. La primera prueba de pasto sigue usando `pasto.js` por separado.
- `escena.js` asigna cada raíz a una mancha, actualiza altura y color con `verde` y `seco`, calcula los puestos y dibuja el ganso provisional. Fuera de las manchas, el pasto es parte del paisaje y no consume reservas.
- `main.js`: la cámara, la luz (de `sol_*` y `luna_*`), los entes en la cosa donde están (`donde`) y el texto.
- `pruebas/pasto/`: la prueba del pasto sola, con épocas de ejemplo y controles por mata. No la sirve `gwd`: se abre con cualquier servidor estático desde la raíz del repositorio.
- Parámetros: `?panel=0` (sin texto), `?matas=0` (sin la línea de verde/seco), `?densidad=N` (densidad relativa de la sabana, 11 por defecto).

## Seguir un animal en el taller

Elige un nombre en **Seguir animal** o toca al animal en la escena. Gira y acerca con el ratón o con dos dedos. **Despejar** aparta visualmente el pasto delante del animal sin cambiar sus reservas ni sus sombras. **Datos** muestra el panel. **Volver** o Escape recuperan la cámara anterior. Si el animal sale del lugar, la cámara vuelve sola.

Para abrir directamente un seguimiento local, usa por ejemplo `?seguir=ualabi-1`. La selección y el encuadre son propios de cada navegador. La cámara sigue las posiciones que la vista interpola entre sitios. El contrato no aporta la trayectoria exacta. El modelo `ualabi.js` se comparte con los estudios de paisaje y de movimiento.
