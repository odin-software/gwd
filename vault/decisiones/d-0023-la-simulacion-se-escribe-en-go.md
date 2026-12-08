---
tipo: decision
numero: 23
fecha: 2026-12-08
estado: vigente, a prueba
propuso: Claude (Go y la prueba medida); Kendry (que se tomara en serio, y el tamaño que GWD puede tener)
aprobo: Kendry, en la sesión `master`
---

# D-0023 — La simulación se escribe en Go

## Qué se decidió

- **Los sistemas de GWD se escriben en Go**, desde el Demo 1.
- **La simulación corre como servidor** y la vista, que es una página web ([[d-0015-el-demo-1-se-ve-en-una-pagina-web|D-0015]]), se conecta a él. Cómo viajan los datos lo resuelve `chief-of-staff` respetando el contrato.
- **La decisión queda a prueba.** El encargo [[m-0006-go-contra-rust-medido|m-0006]] mide la misma carga en Go y en Rust. Si Go queda dentro de dos o tres veces de Rust, se confirma. Si queda mucho más lejos, se vuelve a decidir, con solo tres sistemas pequeños escritos.
- **Las redes pequeñas de los vehículos se miran de nuevo cuando toque transporte.** Kendry: "el día que en verdad estemos trabajando en transporte y vehículos, esa red neuronal que tendrán, 100 % tenemos que verlo bien."

## Por qué

Claude había recomendado TypeScript en el navegador, pensando solo en el Demo 1. Kendry lo corrigió: GWD "eventualmente va a ser muy grande, porque van a ser muchos sistemas", con transporte, gente y vehículos que se comportan con una red neuronal pequeña cada uno (la idea le viene del canal Coding with Radu), todo corriendo en un servidor. "Necesitamos algo eficiente." Puso sobre la mesa Rust, C y C++, y dijo dos cosas que pesan: no le gusta que Rust compile lento, "porque a mí me gusta iterar mucho", y no necesita leer el código, porque lo prueba.

Lo que Claude argumentó. Los números de velocidad son de memoria, **sin verificar**; por eso existe la prueba.

- **C y C++ quedan fuera porque nadie va a leer el código.** Sus errores de memoria no siempre fallan en las pruebas: pueden tumbar un mundo a las semanas de correr, o dañarlo sin avisar. En una pieza cuyo valor es que el mundo sigue vivo, es el peor fallo.
- **Rust es la alternativa seria:** la velocidad de C sin ese riesgo. En contra: compila lento, y es estricto con quién toca qué dato, así que cada cambio de diseño cuesta más. GWD va a cambiar de diseño muchas veces.
- **TypeScript no sirve para ese tamaño**, y escribir los sistemas dos veces sería peor que construir la conexión ahora.
- **Go alcanza, se cree.** En cálculo puro sería de 1.5 a 3 veces más lento que C. Pero el tamaño que aguanta un mundo lo deciden sobre todo dos cosas de diseño: qué se simula con detalle y qué queda resumido ([[d-0008-lo-que-nadie-mira-queda-resumido|D-0008]]), y cómo se guardan los datos en memoria. Además el mundo corre al ritmo real; la velocidad solo aprieta al adelantar el tiempo o al ponerse al día.
- **Todo lo de Kendry ya es Go.** [[inisherin|Inisherin]] tiene esta misma forma, simulación en servidor y vista en la web, y sus despliegues ya manejan binarios de Go. Compila en segundos.
- **Dónde Go puede quedarse corto:** en muchas cuentas iguales seguidas, como las redes de los vehículos, que C y Rust aceleran solos y Go no. Dos atenuantes: una red así es poco trabajo por vehículo, y como los sistemas no se conocen entre sí ([[d-0002-un-sistema-aplica-donde-existe-lo-que-necesita|D-0002]]), uno pesado se puede reescribir solo.

## Lo que queda abierto

- El resultado de la prueba.
- Que una misma fecha dé el mismo día en dos máquinas distintas, no solo en la misma. Go puede hacer ciertas cuentas con decimales de forma distinta según el procesador (sin verificar). `chief-of-staff` lo comprueba al construir el Demo 1.
