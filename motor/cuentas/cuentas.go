// Package cuentas tiene las cuentas chicas que usan los sistemas: mezclar dos valores, leer
// una tabla por tramos, escoger de una lista con pesos y mover ángulos.
//
// Sobre las máquinas: en arm64 Go junta "a*b + c" en una sola instrucción (FMA), que redondea
// una vez y no dos; en amd64 no. Para que una fecha dé el mismo día en las dos, cada producto
// que se suma va dentro de float64(...), que obliga a redondearlo antes (lo dice la
// especificación de Go). Quien escriba cuentas nuevas en los sistemas debe hacer lo mismo.
package cuentas

import "math"

// Mezcla va de a (f=0) a b (f=1) en línea recta.
func Mezcla(a, b, f float64) float64 {
	return a + float64((b-a)*f)
}

// Limitar deja x entre lo y hi.
func Limitar(x, lo, hi float64) float64 {
	if x < lo {
		return lo
	}
	if x > hi {
		return hi
	}
	return x
}

// Tabla lee una tabla de puntos [x, y] ordenada por x, con rectas entre puntos. Fuera de la
// tabla da el primer o el último valor. Sirve también para una tabla de cuantiles: con x la
// parte (0 a 1) y una uniforme, da un valor sorteado con ese reparto.
func Tabla(puntos [][2]float64, x float64) float64 {
	n := len(puntos)
	if n == 0 {
		return 0
	}
	if x <= puntos[0][0] {
		return puntos[0][1]
	}
	for i := 1; i < n; i++ {
		if x <= puntos[i][0] {
			a, b := puntos[i-1], puntos[i]
			if b[0] == a[0] {
				return b[1]
			}
			return Mezcla(a[1], b[1], (x-a[0])/(b[0]-a[0]))
		}
	}
	return puntos[n-1][1]
}

// Escoger devuelve el índice que toca a u (0 a 1) en una lista de pesos que no hace falta que
// sumen 1. Si todos los pesos son 0, devuelve -1.
func Escoger(pesos []float64, u float64) int {
	total := 0.0
	for _, p := range pesos {
		total += p
	}
	if total <= 0 {
		return -1
	}
	meta := float64(u * total)
	suma := 0.0
	ultimo := -1
	for i, p := range pesos {
		if p <= 0 {
			continue
		}
		suma += p
		ultimo = i
		if meta < suma {
			return i
		}
	}
	return ultimo
}

// Rumbo deja un ángulo entre 0 y 360.
func Rumbo(a float64) float64 {
	a = math.Mod(a, 360)
	if a < 0 {
		a += 360
	}
	return a
}

// GiroPor va del rumbo a al rumbo b (f de 0 a 1) sin cruzar nunca el rumbo opuesto al de
// paso: si el camino corto lo cruza, va por el largo. Regla 5, punto 2.
func GiroPor(a, b, paso, f float64) float64 {
	a, b = Rumbo(a), Rumbo(b)
	opuesto := Rumbo(paso + 180)
	// Giro en el sentido del reloj (sumando) y en el contrario (restando).
	horario := Rumbo(b - a)
	contrario := horario - 360
	usar := horario
	if horario > 180 {
		usar = contrario
	}
	if cruza(a, usar, opuesto) {
		if usar == horario {
			usar = contrario
		} else {
			usar = horario
		}
	}
	return Rumbo(a + float64(usar*f))
}

// cruza dice si, saliendo de a y girando d grados, se pasa por el rumbo x (sin contar las puntas).
func cruza(a, d, x float64) bool {
	if d == 0 {
		return false
	}
	if d > 0 {
		r := Rumbo(x - a)
		return r > 0 && r < d
	}
	r := Rumbo(a - x)
	return r > 0 && r < -d
}

// Seno y Coseno en grados.
func Seno(g float64) float64   { return Sen(float64(g * (math.Pi / 180))) }
func Coseno(g float64) float64 { return Cos(float64(g * (math.Pi / 180))) }
