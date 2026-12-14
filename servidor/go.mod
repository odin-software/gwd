module gwd/servidor

go 1.24

// gwd junta el motor y los demos (A-0008). Ningún demo importa a otro (A-0002). Del Demo 2 y
// del Demo 3 no importa código: los arma el motor con sus archivos (A-0012).
require (
	gwd/demo-01/sim v0.0.0
	gwd/motor v0.0.0
)

replace (
	gwd/demo-01/sim => ../demos/demo-01/sim
	gwd/motor => ../motor
)
