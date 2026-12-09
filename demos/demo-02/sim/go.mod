module gwd/demo-02/sim

go 1.24

// El tiempo y el clima son el mismo código del Demo 1 (D-0026). Se usan desde su carpeta, sin
// copiarlos: lo que cambie allá (m-0016) llega aquí al compilar.
require gwd/demo-01/sim v0.0.0

replace gwd/demo-01/sim => ../../demo-01/sim
