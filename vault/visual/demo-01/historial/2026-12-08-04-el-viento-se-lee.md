---
titulo: Los árboles como masas, y el viento que se lee
fecha: 2026-12-08
elementos: viento
antes: arboles-v0-v1-mismo-encuadre.jpg
despues: viento-v1-13h00.jpg
---

# Los árboles como masas, y el viento que se lee

Kendry escogió las referencias ([[referencias-viento|nota]]): Gauguin para los árboles, y la ropa, las bandas que corren y la palma de Homer para el viento. "No sobre uses la palmera."

## Los árboles: antes (arriba) y después (abajo), 10:00

![[arboles-v0-v1-mismo-encuadre.jpg]]

**Qué se veía mal:** bolas facetadas de un solo verde, con las caras planas a la vista; al lado del cielo, de otro juego.

**Qué se cambió:**
- **Cuatro formas**, como los árboles de la ciudad: redondo (mango), cúpula ancha (flamboyán, almendro), alto (laurel) y ralo, con huecos.
- **Muchos grupos de hojas** chicos en vez de pocas bolas grandes, con normales de esfera: sin facetas.
- **La luz cae a manchas y en dos o tres tonos** (Gauguin): cada grupo de hojas mira a su lado, y el paso de luz a sombra es corto.
- **El borde se quiebra en grupos**: donde la copa se ve de canto, se recorta con un ruido.
- **Diez verdes** entre un árbol y otro (oscuros, oliva, azulados, alguno amarillento), y dentro de cada copa, manchas más amarillas y más azules.
- **Palmas: de 8 a 3.5 de cada 100 árboles.**

## El viento

| | |
|---|---|
| ![[rafagas-v1-sin-y-con-viento.jpg]] | ![[palmas-v1-sin-y-con-viento.jpg]] |
| Ráfagas (c2): sin viento y a 25 km/h. Las manchas corren con el viento y aclaran el lado de la copa de donde sopla. En quieto se ve poco: es para verlo moverse. | Palmas peinadas (d4): sin viento y a 25 km/h. Las pencas se van hacia donde sopla; las del otro lado pasan por encima del cogollo. |
| ![[ropa-v1-calma-y-15kmh.jpg]] | |
| Ropa tendida (a1): en calma cuelga; a 15 km/h se abre a un lado y aletea. En una de cada dos azoteas cercanas, más o menos. | |

## Lo que se notó

- **Las primeras copas bajaron a 41 cuadros por segundo** en retina: muchas bolas con muchas caras. Con bolas de menos caras y normales de esfera se ven igual de redondas, y volvió a 60.
- **Las "sombrilla" parecían pinos japoneses en capas** y las "altas", cipreses: ninguno es de aquí. Se hicieron cúpula ancha y óvalo.
- **Las manchas oscuras salían como piel de leopardo**: los grupos de hojas eran chicos y torcían mucho la luz. Más grandes y más suaves.
- **La ropa no se movía**: `main.js` les pone a todos los materiales las sombras de las nubes, y eso borraba el parche de la ropa. **Regla:** todo parche de shader se encadena después de las sombras.
- **Con el viento a lo largo de la cuerda la ropa no hacía nada**, y en el día de ejemplo el viento viene del este, a lo largo de casi todas las cuerdas. Ahora lo que corre a lo largo la corre de lado y la hace aletear.
- **A 20 km/h la ropa quedaba casi horizontal.** Bajó a unos 45°, como en la foto de Cornwall.
- `?viento=25` fuerza el viento en copas, palmas y ropa, para comparar; `?copas=viejas`, las copas sin pintar.
- Sigue a 60 cuadros por segundo en retina.

Estado: aprobado por Kendry, [[v-0011-el-viento-se-ve-en-la-forma|V-0011]].
