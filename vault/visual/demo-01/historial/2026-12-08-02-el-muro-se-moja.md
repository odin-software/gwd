---
titulo: El muro se moja y se seca
fecha: 2026-12-08
elementos: lluvia
antes: mojado-v0-16h00.jpg
despues: mojado-v1-secandose-tira.jpg
---

# El muro se moja y se seca

Con el dato `mojado` del contrato (versión 2, [[d-0019-mojado-es-un-dato-de-cada-cosa|D-0019]]), que ahora deja la simulación. Kendry escogió las referencias ([[referencias-mojado|referencias]]): "a1, b1, c4, d1".

## Mojándose (mojado 0.25, 0.5 y 1)

![[mojado-v1-mojandose-tira.jpg]]

Primero gotas sueltas que se van uniendo (c4) y franjas que bajan desde el borde de arriba (a1); empapado, el mismo rojo, más oscuro y más intenso (d1).

## Secándose, con la simulación (19 de septiembre de 2026, de 8:30 a 10:15)

![[mojado-v1-secandose-tira.jpg]]

Parches de borde suave (b1), arriba primero; lo último en secarse es la parte baja.

## Cómo se hizo

- **Cada punto del muro tiene su umbral**, y está mojado cuando `mojado` lo pasa. El contrato da un número para todo el lugar; cómo se reparte en el muro lo pone la vista.
- **Mojándose o secándose** lo decide la vista mirando `mojado` diez minutos atrás. Mojándose, el umbral es bajo en las gotas y en las franjas de arriba; secándose, en parches, y más alto arriba.
- **El color mojado** es el mismo, más oscuro y más intenso: el rojo se ahonda, no se agrisa.
- **El borde de arriba**, mojado, lleva un brillo simple del cielo agrisado (Hasui). En la cara del muro no: el azul sobre el rojo oscuro lo volvía morado.
- Sigue a 60 cuadros por segundo en retina.

## Lo que se notó

- **Morado.** Una primera versión ponía un poco de reflejo del cielo en toda la cara del muro: el rojo mojado salía morado. **Regla nueva:** nada azul sobre el rojo mojado.
- **El borde como raya lila.** El brillo del borde era demasiado fuerte y del color del cielo: parecía pintado. Ahora es suave y agrisado.
- **Columnas que se repiten.** El ruido para las franjas era chico y se notaba que se repetía cada dos metros. Ahora son dos muestras a escalas que no se dividen entre sí.
- **El ruido no se reparte parejo**: se midió (el canal r va casi todo de 0.2 a 0.55; el g, de 0.3 a 0.67) y se estiró. Sin eso, el muro se secaba casi de golpe entre 0.54 y 0.42.
- **En la simulación, mojado llega a 1 en minutos** cuando empieza a llover: las gotas y las franjas duran poco. Se ven mejor a ritmo lento.
- `?mojado=0.5&secando=1` fuerza el estado, para comparar.

Estado: aprobado por Kendry ("Sí"), [[v-0010-la-lluvia-se-ve-de-lejos-y-moja-el-muro|V-0010]].
