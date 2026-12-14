# Estudio de identidad 01

Maqueta privada para comparar tres signos y recorrer los tres mundos con cámara fija. Con el taller local de GWD en 127.0.0.1, puerto 8120, y las dependencias de landing instaladas, ejecutar desde esta carpeta en la máquina del taller.

```sh
GWD_TAILSCALE=100.97.89.53 python3 mostrar.py
```

Abrir [marcas](http://127.0.0.1:8140/marca.html) o [Energía](http://127.0.0.1:8140/?m=3&ver=guia&s=energia). El logo vuelve al estudio. Esc devuelve la vista general. Fijar datos retiene una lectura y oculta las marcas mientras la escena continúa.

El servidor solo admite GET. Sirve copias en memoria de las vistas, oculta sus controles y añade las coordenadas proyectadas en Tucson y Fogg Dam. Si cambian las variables de cámara o lugar hay que revisar esa proyección. El panel consulta estado cada 2,5 segundos y la escena usa flujo. Puede haber un desfase entre ambos. Las preguntas y reglas están escritas en sistemas.js.

GWD_LANDING permite indicar otra copia local de landing. GWD_THREE admite una carpeta local con three.module.js y los complementos de Three 0.170.0 bajo controls, utils, geometries y math. Si falta algún módulo se conservan las rutas originales de las vistas.

## Experiencia completa

[Abrir la copia de la landing](http://127.0.0.1:8140/inicio.html). Requiere la compilación local en landing/dist. El estudio adapta el encabezado y los enlaces al servir el HTML en memoria. Si se cambia la estructura del encabezado o de la sección Demos, revisar inicio() en mostrar.py y la navegación móvil. El servidor del estudio solo admite GET.

En Mundos, la presentación de día o de noche sigue el sol de Santo Domingo. Cada demo conserva su propia luz. Al cambiar de lugar desde Sistemas se abre la misma ficha si está disponible. Desde Recorrido se empieza el relato del lugar de destino. Mundos vuelve al catálogo y el logo vuelve a Inicio, salvo al comparar marcas.
