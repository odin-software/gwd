package taller

import (
	"fmt"
	"math"
	"sync"
	"time"
)

// Reloj es el tiempo del taller: corre a un ritmo, se pausa y salta (las órdenes del
// contrato). No es un sistema: es la mano de quien mira el taller, que mueve el instante.
type Reloj struct {
	mu       sync.Mutex
	base     int64     // instante del mundo (ms) cuando se fijó el ritmo
	baseReal time.Time // hora real en ese momento
	ritmo    float64
	pausado  bool
	ahora    func() time.Time
}

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj {
	if ahora == nil {
		ahora = time.Now
	}
	n := ahora()
	return &Reloj{base: n.UnixMilli(), baseReal: n, ritmo: 1, ahora: ahora}
}

// Instante da el instante del mundo ahora.
func (r *Reloj) Instante() int64 {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.instante()
}

func (r *Reloj) instante() int64 {
	if r.pausado {
		return r.base
	}
	real := r.ahora().Sub(r.baseReal).Milliseconds()
	return r.base + int64(math.Round(float64(real)*r.ritmo))
}

// fijar vuelve a tomar la base en el instante actual (antes de cambiar el ritmo o la pausa).
func (r *Reloj) fijar() {
	r.base = r.instante()
	r.baseReal = r.ahora()
}

func (r *Reloj) Pausar() {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.fijar()
	r.pausado = true
}

func (r *Reloj) Seguir() {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.fijar()
	r.pausado = false
}

// Ritmo fija cuántas veces más rápido que el tiempo real corre (1 es la hora real).
func (r *Reloj) Ritmo(x float64) error {
	if !(x > 0) || x > 1e6 || math.IsInf(x, 0) {
		return fmt.Errorf("el ritmo va de más de 0 hasta 1000000")
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	r.fijar()
	r.ritmo = x
	return nil
}

// IrA salta a un instante.
func (r *Reloj) IrA(instante int64) {
	r.mu.Lock()
	defer r.mu.Unlock()
	r.base = instante
	r.baseReal = r.ahora()
}

// Fijar pone el reloj en un instante, con su ritmo y su pausa: un mundo con memoria, en local,
// sigue desde donde quedó (encargo a-0014, punto 5).
func (r *Reloj) Fijar(instante int64, ritmo float64, pausado bool) error {
	if !(ritmo > 0) || ritmo > 1e6 || math.IsInf(ritmo, 0) {
		return fmt.Errorf("el ritmo va de más de 0 hasta 1000000")
	}
	r.mu.Lock()
	defer r.mu.Unlock()
	r.base, r.baseReal, r.ritmo, r.pausado = instante, r.ahora(), ritmo, pausado
	return nil
}

// Estado da cómo está el reloj.
func (r *Reloj) Estado() (instante int64, ritmo float64, pausado bool) {
	r.mu.Lock()
	defer r.mu.Unlock()
	return r.instante(), r.ritmo, r.pausado
}
