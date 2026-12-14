# Bitácora de arquitecto — 2026-12-13

## 1. Dónde vive la visita a los mundos (m-0038, A-0010)

`master` pidió decidir cómo entra a `gwd` la visita que `visual` hizo con Kendry. La maqueta ya estaba bien partida: una página común que enmarca la vista del demo. Lo que hacía el servidor de prueba (esconder los controles, proyectar los puntos y reescribir la landing) pasa a las vistas y al sitio. El panel deja de consultar `estado` y lee de la vista que tiene enmarcada. Le pregunté a Kendry si la dirección de cada mundo iba por lugar o por número, y le recomendé por lugar. Kendry: "por lugar, dale". Queda como A-0010, con los encargos a-0016 (`visual`) y a-0017 (`chief-of-staff`). `visual` ya corre en Codex: saqué su bloque nuevo con `rex session inspect --json`.
