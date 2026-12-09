module gwd/demo-01/sim

go 1.24

// Los sistemas son los del motor (A-0002): este demo solo los compone.
require gwd/motor v0.0.0

replace gwd/motor => ../../../motor
