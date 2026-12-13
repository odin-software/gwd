module gwd/servidor

go 1.24

// gwd junta el motor y los demos (A-0008). Ningún demo importa a otro (A-0002).
require (
	gwd/demo-01/sim v0.0.0
	gwd/demo-02/sim v0.0.0
	gwd/demo-03/sim v0.0.0
	gwd/motor v0.0.0
)

replace (
	gwd/demo-01/sim => ../demos/demo-01/sim
	gwd/demo-02/sim => ../demos/demo-02/sim
	gwd/motor => ../motor
)

replace gwd/demo-03/sim => ../demos/demo-03/sim
