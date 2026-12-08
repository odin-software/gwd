package main

import (
	"fmt"
	"time"
)

// pasoFases hace lo mismo que paso en un solo hilo, pero en tres pasadas
// separadas sobre todos los vehículos (sentir, pensar, mover) para medir cada
// fase con reloj. Da el mismo resultado que paso. Sirve para comparar fase por
// fase con Rust, que no tiene pprof.
func (m *mundo) pasoFases(t *[4]time.Duration, ent [][nEnt]float32, sal [][2]float32) {
	a := time.Now()
	m.rehacerRejilla()
	b := time.Now()
	for i := 0; i < m.n; i++ {
		m.sentir(i, &ent[i])
	}
	c := time.Now()
	for i := 0; i < m.n; i++ {
		sal[i][0], sal[i][1] = m.pensar(m.pesos[i*nPesos:i*nPesos+nPesos], &ent[i])
	}
	d := time.Now()
	for i := 0; i < m.n; i++ {
		m.mover(i, sal[i][0], sal[i][1])
	}
	e := time.Now()
	m.act, m.sig = m.sig, m.act
	t[0] += b.Sub(a)
	t[1] += c.Sub(b)
	t[2] += d.Sub(c)
	t[3] += e.Sub(d)
}

func correrFases(m *mundo, pasos int, red string) {
	ent := make([][nEnt]float32, m.n)
	sal := make([][2]float32, m.n)
	var t [4]time.Duration
	for k := 0; k < pasos; k++ {
		m.pasoFases(&t, ent, sal)
	}
	ms := func(d time.Duration) float64 { return d.Seconds() * 1000 / float64(pasos) }
	fmt.Printf("lang=go red=%s-%s n=%d fases=1 rejilla=%.4f sentir=%.4f pensar=%.4f mover=%.4f suma=%016x\n",
		red, variante, m.n, ms(t[0]), ms(t[1]), ms(t[2]), ms(t[3]), m.sumaControl())
}
