# La visión nocturna

Kendry pidió primero "un foco controlable con el mouse cuando se haga de noche". A media construcción cambió: "en vez de un foco, creo que night vision sería lo ideal! Maybe post processing o algo así barato, es mejor idea que tuvo Laura". El foco se quitó sin entrar.

**Cómo es** (`vision-nocturna.js`): al oscurecer, la escena se pinta en una textura y una sola pasada la vuelve la imagen de un visor:
- la luz amplificada, con una raíz que levanta las sombras;
- contraste de fósforo: negro abajo y brillo arriba, en verde;
- grano que cambia cada cuadro, más fuerte donde hay poca luz;
- líneas finas y el borde oscuro del ocular.

Entra y sale suave con la claridad del cielo. De día no corre, así que cuesta cero; de noche va a 60 cuadros por segundo. Es del espectador, no del mundo: la simulación no sabe de ella. `?vision=no` la apaga.

**Ajustes medidos en capturas:**
- La primera versión salía casi negra y el ocular se comía el cuadro ancho.
- La segunda, plana y lavada.
- La tercera dejaba las piedras como siluetas negras: un lagarto encima se habría perdido. Se bajó el umbral del negro.

![[vision-nocturna-22h.jpg]]

## Lo que faltaba (Kendry: "dale con todo")

- **Rayas en el cielo:** eran las líneas de barrido, un seno cada ~3.7 píxeles que no caía en filas enteras y hacía moiré. Se quitaron.
- **El grano** va ahora en celdas de 2 píxeles enteros; con 1.5, las celdas alternaban 1 y 2 filas.
- **El parpadeo:** el grano cambia 24 veces por segundo y no en cada cuadro.
- **Un aviso** arriba a la derecha, solo de noche: "● visión nocturna · N para apagar", o "apagada" si está apagada. Un clic en él, o la tecla N, la prende o la apaga, con la misma entrada suave.
- Sigue a 60 cuadros por segundo.

![[vision-nocturna-con-aviso.jpg]]
