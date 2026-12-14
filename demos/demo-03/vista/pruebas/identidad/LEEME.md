# Estudio de identidad 01

Maqueta privada para comparar tres signos y recorrer los tres mundos con cámara fija. Con el taller local de GWD en 127.0.0.1, puerto 8120, y las dependencias de landing instaladas, ejecutar desde esta carpeta en la máquina del taller.

```sh
GWD_TAILSCALE=100.97.89.53 python3 mostrar.py
```

Abrir [marcas](http://127.0.0.1:8140/marca.html) o [Energía](http://127.0.0.1:8140/?m=3&ver=guia&s=energia). El logo vuelve al estudio. Esc devuelve la vista general. Fijar datos retiene una lectura y oculta las marcas mientras la escena continúa.

El servidor solo admite GET. Sirve copias en memoria de las vistas, oculta sus controles y añade las coordenadas proyectadas en Tucson y Fogg Dam. Si cambian las variables de cámara o lugar hay que revisar esa proyección. El panel consulta estado cada 2,5 segundos y la escena usa flujo. Puede haber un desfase entre ambos. Las preguntas y reglas están escritas en sistemas.js.

GWD_LANDING permite indicar otra copia local de landing. GWD_THREE admite una carpeta local con three.module.js y los complementos de Three 0.170.0 bajo controls, utils, geometries y math. Si falta algún módulo se conservan las rutas originales de las vistas.
