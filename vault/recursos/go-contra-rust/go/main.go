// Prueba de carga del encargo m-0006: muchos vehículos sobre un mapa, cada uno
// con una red neuronal pequeña que en cada paso lee lo que tiene cerca y decide
// girar y acelerar. La versión de Rust (../rust) hace exactamente lo mismo y
// tiene que dar la misma suma de control.
//
// Datos: estructura de arreglos (un arreglo por campo), doble búfer para el
// estado, y una rejilla uniforme rehecha en cada paso con un ordenamiento por
// conteo. Al rehacerla se copian las posiciones en el orden de las celdas, así
// que la búsqueda de vecinos lee memoria seguida.
//
// Uso: gwdcarga -n 10000 -pasos 300 -hilos 1 [-red mano] [-cpuprofile f]
package main

import (
	"flag"
	"fmt"
	"math"
	"os"
	"runtime"
	"runtime/pprof"
	"sync"
	"sync/atomic"
	"time"
)

// Tamaño de la red: 8 sensores, 16 neuronas escondidas, 2 salidas.
const (
	nEnt = 8
	nEsc = 16
	nSal = 2
	// Pesos por vehículo: w1 (entrada mayor: w1[k*nEsc+j]), b1, w2 (w2[j*nSal+o]), b2.
	nPesos = nEnt*nEsc + nEsc + nEsc*nSal + nSal
	offB1  = nEnt * nEsc
	offW2  = offB1 + nEsc
	offB2  = offW2 + nEsc*nSal
)

// Parámetros del mundo. Cada constante es un solo literal para que Go y Rust
// redondeen igual (Go calcula las expresiones constantes con precisión exacta).
const (
	dt         float32 = 1.0 / 30 // paso de 30 Hz
	areaPorVeh float32 = 100      // m² por vehículo: la densidad no cambia con n
	radio      float32 = 15       // lo que cada vehículo ve, en metros
	radio2     float32 = 225
	invRadio   float32 = 1.0 / 15
	vMax       float32 = 20
	invVMax    float32 = 1.0 / 20
	acelMax    float32 = 10
	giroMax    float32 = 2 // rad/s
	trozo              = 1024
)

// splitmix64: generador con semilla, idéntico en las dos versiones.
type rng struct{ s uint64 }

func (r *rng) next() uint64 {
	r.s += 0x9E3779B97F4A7C15
	z := r.s
	z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9
	z = (z ^ (z >> 27)) * 0x94D049BB133111EB
	return z ^ (z >> 31)
}

// unif da un float32 en [0, 1) con 24 bits, exacto.
func (r *rng) unif() float32 { return float32(r.next()>>40) * (1.0 / 16777216) }

type estado struct {
	x, y, hx, hy, vel []float32 // posición, rumbo (vector unitario), rapidez
}

func nuevoEstado(n int) estado {
	return estado{
		x: make([]float32, n), y: make([]float32, n),
		hx: make([]float32, n), hy: make([]float32, n),
		vel: make([]float32, n),
	}
}

type rejilla struct {
	g      int     // celdas por lado
	invCel float32 // celdas por metro
	inicio []int32 // inicio[c]..inicio[c+1] son los vehículos de la celda c
	cursor []int32
	celda  []int32 // celda de cada vehículo
	// Copia del estado en el orden de las celdas.
	sx, sy, svx, svy []float32
	sid              []int32
}

type mundo struct {
	n        int
	lado     float32
	act, sig estado
	pesos    []float32
	r        rejilla
	pensar   func(w []float32, ent *[nEnt]float32) (float32, float32)
}

func nuevoMundo(n int, semilla uint64) *mundo {
	m := &mundo{n: n}
	m.lado = float32(math.Sqrt(float64(float32(n) * areaPorVeh)))
	g := int(m.lado / radio)
	if g < 3 {
		g = 3
	}
	m.r = rejilla{
		g: g, invCel: float32(g) / m.lado,
		inicio: make([]int32, g*g+1), cursor: make([]int32, g*g),
		celda: make([]int32, n),
		sx:    make([]float32, n), sy: make([]float32, n),
		svx: make([]float32, n), svy: make([]float32, n),
		sid: make([]int32, n),
	}
	m.act, m.sig = nuevoEstado(n), nuevoEstado(n)
	m.pesos = make([]float32, n*nPesos)
	m.pensar = pensar

	r := rng{semilla}
	for i := 0; i < n; i++ {
		m.act.x[i] = r.unif() * m.lado
		m.act.y[i] = r.unif() * m.lado
		var hx, hy, d2 float32
		for {
			hx = mul(2, r.unif()) - 1
			hy = mul(2, r.unif()) - 1
			d2 = mul(hx, hx) + mul(hy, hy)
			if d2 > 0.01 && d2 <= 1 {
				break
			}
		}
		inv := 1 / sqrt32(d2)
		m.act.hx[i], m.act.hy[i] = hx*inv, hy*inv
		m.act.vel[i] = r.unif() * vMax
	}
	for k := range m.pesos {
		m.pesos[k] = mul(2, r.unif()) - 1
	}
	return m
}

func sqrt32(x float32) float32 { return float32(math.Sqrt(float64(x))) }

// suave es la activación x/(1+|x|): sin funciones trascendentes, para que las
// dos versiones den el mismo resultado bit a bit.
func suave(x float32) float32 {
	a := x
	if a < 0 {
		a = -a
	}
	return x / (1 + a)
}

// celdaDe ubica una posición en la rejilla.
func (r *rejilla) celdaDe(x, y float32) int32 {
	cx, cy := int(x*r.invCel), int(y*r.invCel)
	if cx >= r.g {
		cx = r.g - 1
	}
	if cy >= r.g {
		cy = r.g - 1
	}
	return int32(cy*r.g + cx)
}

// rehacerRejilla ordena los vehículos por celda (ordenamiento por conteo, estable).
func (m *mundo) rehacerRejilla() {
	r, e := &m.r, &m.act
	clear(r.inicio)
	for i := 0; i < m.n; i++ {
		c := r.celdaDe(e.x[i], e.y[i])
		r.celda[i] = c
		r.inicio[c+1]++
	}
	for c := 1; c < len(r.inicio); c++ {
		r.inicio[c] += r.inicio[c-1]
	}
	copy(r.cursor, r.inicio[:len(r.cursor)])
	for i := 0; i < m.n; i++ {
		c := r.celda[i]
		p := r.cursor[c]
		r.cursor[c]++
		r.sx[p], r.sy[p] = e.x[i], e.y[i]
		r.svx[p], r.svy[p] = mul(e.hx[i], e.vel[i]), mul(e.hy[i], e.vel[i])
		r.sid[p] = int32(i)
	}
}

// sentir busca los vecinos de i en las 9 celdas de alrededor y arma los 8 sensores.
func (m *mundo) sentir(i int, ent *[nEnt]float32) {
	r, e := &m.r, &m.act
	x, y, hx, hy := e.x[i], e.y[i], e.hx[i], e.hy[i]
	lado, mitad := m.lado, m.lado*0.5
	g := r.g
	c := int(r.celda[i])
	cx, cy := c%g, c/g

	var cuenta int
	var sdx, sdy, svx, svy float32
	mejor := radio2
	var ndx, ndy float32
	for oy := -1; oy <= 1; oy++ {
		yy := cy + oy
		if yy < 0 {
			yy += g
		} else if yy >= g {
			yy -= g
		}
		for ox := -1; ox <= 1; ox++ {
			xx := cx + ox
			if xx < 0 {
				xx += g
			} else if xx >= g {
				xx -= g
			}
			cc := yy*g + xx
			for p := r.inicio[cc]; p < r.inicio[cc+1]; p++ {
				if int(r.sid[p]) == i {
					continue
				}
				dx := r.sx[p] - x
				if dx > mitad {
					dx -= lado
				} else if dx < -mitad {
					dx += lado
				}
				dy := r.sy[p] - y
				if dy > mitad {
					dy -= lado
				} else if dy < -mitad {
					dy += lado
				}
				d2 := mul(dx, dx) + mul(dy, dy)
				if d2 >= radio2 {
					continue
				}
				cuenta++
				sdx += dx
				sdy += dy
				svx += r.svx[p]
				svy += r.svy[p]
				if d2 < mejor {
					mejor, ndx, ndy = d2, dx, dy
				}
			}
		}
	}

	*ent = [nEnt]float32{}
	ent[0] = float32(cuenta) * 0.125
	ent[7] = e.vel[i] * invVMax
	if cuenta == 0 {
		return
	}
	// Todo en el marco del vehículo: adelante (hx, hy) y a la izquierda (-hy, hx).
	ent[1] = (mul(ndx, hx) + mul(ndy, hy)) * invRadio
	ent[2] = (mul(ndy, hx) - mul(ndx, hy)) * invRadio
	inv := 1 / float32(cuenta)
	mx, my := sdx*inv, sdy*inv
	ent[3] = (mul(mx, hx) + mul(my, hy)) * invRadio
	ent[4] = (mul(my, hx) - mul(mx, hy)) * invRadio
	vx, vy := svx*inv, svy*inv
	ent[5] = (mul(vx, hx) + mul(vy, hy)) * invVMax
	ent[6] = (mul(vy, hx) - mul(vx, hy)) * invVMax
}

// pensar corre la red escrita como la escribiría cualquiera: lazos sobre rebanadas.
func pensar(w []float32, ent *[nEnt]float32) (float32, float32) {
	var h [nEsc]float32
	copy(h[:], w[offB1:offB1+nEsc])
	for k := 0; k < nEnt; k++ {
		xk := ent[k]
		fila := w[k*nEsc : k*nEsc+nEsc]
		for j := range h {
			h[j] += mul(fila[j], xk)
		}
	}
	for j := range h {
		h[j] = suave(h[j])
	}
	o0, o1 := w[offB2], w[offB2+1]
	for j := 0; j < nEsc; j++ {
		o0 += mul(w[offW2+j*nSal], h[j])
		o1 += mul(w[offW2+j*nSal+1], h[j])
	}
	return o0, o1
}

// mover aplica la decisión y escribe el estado siguiente.
func (m *mundo) mover(i int, o0, o1 float32) {
	e, s := &m.act, &m.sig
	giro := suave(o0) * giroMax
	acel := suave(o1) * acelMax
	v := e.vel[i] + mul(acel, dt)
	if v < 0 {
		v = 0
	} else if v > vMax {
		v = vMax
	}
	// Girar el rumbo un ángulo a pequeño: cos a ≈ 1 - a²/2, sen a ≈ a, y renormalizar.
	a := giro * dt
	c := 1 - mul(mul(0.5, a), a)
	hx := mul(e.hx[i], c) - mul(e.hy[i], a)
	hy := mul(e.hx[i], a) + mul(e.hy[i], c)
	inv := 1 / sqrt32(mul(hx, hx)+mul(hy, hy))
	hx, hy = hx*inv, hy*inv
	paso := v * dt
	x := e.x[i] + mul(hx, paso)
	y := e.y[i] + mul(hy, paso)
	if x < 0 {
		x += m.lado
	} else if x >= m.lado {
		x -= m.lado
	}
	if y < 0 {
		y += m.lado
	} else if y >= m.lado {
		y -= m.lado
	}
	s.x[i], s.y[i], s.hx[i], s.hy[i], s.vel[i] = x, y, hx, hy, v
}

func (m *mundo) rango(a, b int) {
	var ent [nEnt]float32
	for i := a; i < b; i++ {
		m.sentir(i, &ent)
		o0, o1 := m.pensar(m.pesos[i*nPesos:i*nPesos+nPesos], &ent)
		m.mover(i, o0, o1)
	}
}

func (m *mundo) paso(hilos int) {
	m.rehacerRejilla()
	if hilos <= 1 {
		m.rango(0, m.n)
	} else {
		// Los hilos toman trozos de 1024 vehículos de un contador común: el M2 Max
		// tiene núcleos rápidos y lentos, y un reparto fijo esperaría al más lento.
		var sigTrozo atomic.Int64
		var wg sync.WaitGroup
		for t := 0; t < hilos; t++ {
			wg.Add(1)
			go func() {
				defer wg.Done()
				for {
					a := int(sigTrozo.Add(1)-1) * trozo
					if a >= m.n {
						return
					}
					m.rango(a, min(a+trozo, m.n))
				}
			}()
		}
		wg.Wait()
	}
	m.act, m.sig = m.sig, m.act
}

// sumaControl: FNV-1a sobre los bits del estado final, en orden.
func (m *mundo) sumaControl() uint64 {
	h := uint64(0xcbf29ce484222325)
	for i := 0; i < m.n; i++ {
		for _, v := range [5]float32{m.act.x[i], m.act.y[i], m.act.hx[i], m.act.hy[i], m.act.vel[i]} {
			h ^= uint64(math.Float32bits(v))
			h *= 0x100000001b3
		}
	}
	return h
}

func main() {
	n := flag.Int("n", 10000, "vehículos")
	pasos := flag.Int("pasos", 300, "pasos medidos")
	calentar := flag.Int("calentar", 10, "pasos sin medir antes")
	hilos := flag.Int("hilos", 1, "hilos (1 = sin goroutines)")
	semilla := flag.Uint64("semilla", 42, "semilla")
	red := flag.String("red", "lazo", "lazo | mano")
	perfil := flag.String("cpuprofile", "", "archivo de pprof")
	fases := flag.Bool("fases", false, "medir cada fase por separado (un hilo)")
	flag.Parse()
	runtime.GOMAXPROCS(*hilos)

	m := nuevoMundo(*n, *semilla)
	if *red == "mano" {
		m.pensar = pensarMano
	}
	for k := 0; k < *calentar; k++ {
		m.paso(*hilos)
	}
	if *fases {
		correrFases(m, *pasos, *red)
		return
	}
	if *perfil != "" {
		f, err := os.Create(*perfil)
		if err != nil {
			panic(err)
		}
		pprof.StartCPUProfile(f)
		defer pprof.StopCPUProfile()
	}
	t0 := time.Now()
	for k := 0; k < *pasos; k++ {
		m.paso(*hilos)
	}
	seg := time.Since(t0).Seconds()
	msPaso := seg * 1000 / float64(*pasos)
	fmt.Printf("lang=go red=%s-%s n=%d hilos=%d pasos=%d ms_paso=%.4f veces_real=%.2f suma=%016x\n",
		*red, variante, *n, *hilos, *pasos, msPaso, 1000.0/30/msPaso, m.sumaControl())
}
