---
tipo: visual-ahora
demo: 2
fecha: 2026-12-11
---

# Demo 2 — Lo visual, ahora

Empieza con el encargo [[m-0013-como-se-ve-el-demo-2|m-0013]] de `master`: la dirección visual del [[demo-02-notar-y-reaccionar|Demo 2]] y el archivo del lugar (`demos/demo-02/contrato/lugar.json`). El archivo va primero, porque la simulación lo espera, y sale del encuadre.

## Aprobado

- El encuadre: un rincón de unos 6 m, a ras de piedra, mirando a 25°, hacia las Catalinas ([[v-0012-el-encuadre-del-demo-2|V-0012]]). Kendry, 2026-12-09: "a1, a4, b2, c1, d3, d4. Lo demás está bien."
- El rincón junto, con las caras hacia la cámara y la cámara más cerca ([[v-0015-el-rincon-junto|V-0015]]). Kendry, 2026-12-11: "Dale, obviamente luego tendremos que cambiar muchas cosas, pero ok". Al contrato, con el encargo [[v-0005-el-rincon-junto-al-contrato|v-0005]] a `master`.
- Los lagartos con esqueleto ([[v-0014-los-lagartos|V-0014]]).
- El aspecto: casi plano, con la luz y la paleta de Dixon, y los lagartos con esqueleto ([[v-0013-el-aspecto-del-demo-2|V-0013]]).

## Ahora

**Las piedras.** Kendry, 2026-12-11: "lo proximo seria revisar las piedras y que en verdad parezcan piedras, y que tengan la geometria que los lagartos puedan cursar bien". Los lagartos traspasan la laja y hacen un desorden en la boca de la grieta. La causa y lo que sigue están en el [[2026-12-11-01-los-lagartos-traspasan-las-piedras|historial]]. Se están juntando las referencias.

La luz y el cielo quedan para después.

**Después del Demo 2:** la landing (`landing/`) es de `visual` ([[d-0032-la-landing-es-de-visual|D-0032]]), y lo que dice de GWD llega de `master` por encargo. No se toca hasta cerrar el Demo 2.

## Por decidir

1. ~~Que el rincón tenga más sentido, y desde dónde se mira.~~ Resuelto con [[v-0015-el-rincon-junto|V-0015]]. Lo que decía: Con los lagartos provisionales se vio que desde 1.15 m casi no se ven: las caras están en lo alto de las piedras. Lectura de Claude: hoy son bolas sueltas sobre arena plana, y la laja del abrigo parece un hongo. En Signal Hill (b1, b2) es un montón de peñascos apoyados unos en otros, que sale de una ladera de grava. Recomendación: rehacerlo así, con las cuatro cosas en el mismo sitio, después de los lagartos.
2. **Cómo se deja ver qué tan caliente está cada piedra**: en la escena, en el panel del taller o en los dos.
3. **La visión nocturna, lo que falta** (Kendry, 2026-12-11, anotado para después):
   - algo en pantalla que diga que está prendida;
   - parpadea un poco: revisar si es el grano o la entrada y salida con la claridad del cielo;
   - una manera de apagarla desde la vista, no solo con `?vision=no`.
   - rayas horizontales en el cielo: son las líneas finas del visor (un seno cada ~3.7 píxeles), que no caen en filas enteras de píxeles y hacen moiré; el grano, en celdas de 1.5 px, las marca más. Probado quitándolas: sin líneas, las rayas desaparecen. Arreglo: líneas cada 2 o 3 filas enteras (o ninguna) y grano en celdas enteras. Puede ser parte del parpadeo.
4. **Los rayos**: construidos el 2026-12-11 como se propuso ([[2026-12-11-08-rayos|historial]]). Falta que Kendry los mire en vivo y diga si aprueba.
