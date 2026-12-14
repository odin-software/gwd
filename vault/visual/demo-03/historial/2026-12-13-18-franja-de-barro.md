# 18 · Superficie de barro para los dos gansos

[[m-0041-el-barro-de-los-bulbos-en-el-lugar|m-0041]] · [[d-0051-los-bulbos-del-ganso|D-0051]]

Los 6 m² iniciales consideraban el espacio de los animales. Al incorporar la cantidad de bulbos necesaria para pasar la seca, visual recomienda 60 m² en el mismo punto. Este plano mide el espacio disponible. El aspecto del barro se trabajará con Kendry cuando la simulación entregue la reserva.

![[barro-60-m2.png]]

## Cómo se midió

Se usó la cuadrícula de `zonas()` de la vista, con celdas de 10 cm. Se descartaron el agua y todas las matas, además de dos celdas de margen alrededor. Se conservó la superficie conectada con el centro por los lados. Se limitó la búsqueda al este entre 3,5 y 13,45 m, dejando libres 2,6 m alrededor del centro de sombra-agua.

Para reproducir el contorno de prueba, en coordenadas del lugar, E es este y N es norte en metros. La vista usa x = −E y z = N. Se ordenaron los centros de celda por el valor siguiente, de menor a mayor.

```
hypot(E, 1.12*N) + 0.20*N² + 0.34*N + 3*max(0, 5.3-E)
```

Las primeras 6000 celdas forman una sola pieza, comprobada por vecindad de cuatro lados. Su centro medio, redondeado al decímetro, es [8.7, 0, 0]. El eje más largo sigue la orilla oriental. La forma se ajustará en la vista. El sistema solo recibe el centro, el área y la capacidad.

La franja ocupa suelo junto al anillo de vegetación. Los 60 m² de la mata del agua permanecen entre el barro y el agua. Si en el futuro hiciera falta contacto directo con el agua, habría que redistribuir parte del anillo.
