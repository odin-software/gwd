---
tipo: decision
numero: a-0008
fecha: 2026-12-11
estado: vigente
propuso: Claude (arquitecto), por D-0034 (encargo m-0024)
aprobo: Kendry, en la sesión `arquitecto` ("Sí, aprobado, reparte los encargos")
---

# A-0008 — Un servidor de GWD

Baja [[d-0034-un-demo-es-una-sola-cosa-y-esta-vivo|D-0034]] al código. Sale de la [[propuesta-un-servidor-de-gwd|propuesta del mismo día]].

## Qué se decidió

1. **Hay un solo programa, `gwd`.** Sirve la landing en `/`, el Demo 1 en `/demos/demo-1/` y el Demo 2 en `/demos/demo-2/`. Vive en `servidor/` (módulo Go `gwd/servidor`), que junta el motor y los demos. Ningún demo usa a otro ([[a-0002-el-motor-aparte-de-los-demos|A-0002]]).
2. **Cada demo corre vivo adentro**, a la hora de su lugar, con un solo "ahora" para todos. Bajo su ruta sirve su vista y lo que la vista le pide hoy (`estado`, `flujo`, `dia`…).
3. **El interruptor es `gwd -local`.** Con él, cada demo acepta órdenes (pausar, ritmo, ir a una fecha, cambiar números) y `gwd` se recarga solo al guardar un archivo: si cambia Go, se recompila y se reinicia; si cambia una vista o la landing, la página se recarga. Sin `-local`, ninguna orden existe: solo se mira.
4. **La landing mira a los mundos que corren.** Su portada lee Santo Domingo de `/demos/demo-1/` y Tucson de `/demos/demo-2/`. No tiene cielo ni números propios.
5. **El Demo 2 corre todo el año**, con los entes igual que en verano (decisión de `master` con Kendry). No tiene temporada.
6. **En `mimir` corre el mismo `gwd` como servicio**, sin `-local`, detrás de nginx, con su memoria medida antes de abrir. Se publica con un push a `main`.
7. **Nada del vault sale.** `gwd` sirve solo lo que le toca servir.

## Lo que reemplaza

- [[a-0005-los-dias-de-la-portada|A-0005]] (los días de la portada), entera.
- [[a-0007-la-ventana-de-los-demos|A-0007]] (la ventana de los demos), entera.
- [[a-0006-que-se-despliega-y-donde|A-0006]], puntos 1 a 3: ya no hay taller aparte ni ventana, y lo público no es estático. Siguen el 5 y el 6: cada cosa con su llave limitada en `mimir`, y nada del vault sale. El terrario sigue como visión.
- La [[propuesta-que-se-despliega-y-donde|propuesta de las cuatro salidas]] queda como historia.

## Por qué

Kendry: "un demo corriendo con su configuración, otro demo corriendo con su configuración y landing corriendo a un lado". La recomendación de días calculados era un argumento de costo, y de ahí salieron piezas de más (D-0034, "Por qué").

## Cómo se hace

- [[a-0011-el-servidor-gwd|a-0011]], para `chief-of-staff`: `gwd`, lo que se quita y `mimir`.
- [[a-0012-las-vistas-y-la-landing-en-gwd|a-0012]], para `visual`: las vistas y la landing servidas por `gwd`, y la portada mirando a los mundos vivos.
