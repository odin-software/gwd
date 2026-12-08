package main

// pensarMano es la red escrita a mano para la pregunta 5: arreglos de tamaño
// fijo (sin revisión de límites) y el lazo de las entradas desenrollado. Suma
// en el mismo orden que pensar, así que da el mismo resultado bit a bit.
//
// La activación va en su propio lazo: las 16 divisiones no dependen unas de
// otras y el procesador las encadena. Una primera versión que activaba y sumaba
// la salida en el mismo lazo era más lenta (cada suma esperaba su división).
func pensarMano(ws []float32, ent *[nEnt]float32) (float32, float32) {
	w := (*[nPesos]float32)(ws)
	x0, x1, x2, x3 := ent[0], ent[1], ent[2], ent[3]
	x4, x5, x6, x7 := ent[4], ent[5], ent[6], ent[7]
	var h [nEsc]float32
	for j := 0; j < nEsc; j++ {
		s := w[offB1+j]
		s += mul(w[0*nEsc+j], x0)
		s += mul(w[1*nEsc+j], x1)
		s += mul(w[2*nEsc+j], x2)
		s += mul(w[3*nEsc+j], x3)
		s += mul(w[4*nEsc+j], x4)
		s += mul(w[5*nEsc+j], x5)
		s += mul(w[6*nEsc+j], x6)
		s += mul(w[7*nEsc+j], x7)
		h[j] = s
	}
	for j := range h {
		h[j] = suave(h[j])
	}
	o0, o1 := w[offB2], w[offB2+1]
	for j := 0; j < nEsc; j++ {
		o0 += mul(w[offW2+2*j], h[j])
		o1 += mul(w[offW2+2*j+1], h[j])
	}
	return o0, o1
}
