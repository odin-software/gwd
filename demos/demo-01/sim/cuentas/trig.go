package cuentas

// Seno, coseno, arcoseno, arcocoseno y arcotangente que dan los mismos bits en cualquier
// procesador.
//
// Por qué existen: las de la biblioteca de Go (math.Sin, math.Asin, math.Atan2...) dan
// resultados distintos en el último decimal en arm64 y en amd64, porque el compilador junta
// multiplicaciones y sumas (FMA) dentro de la propia biblioteca en arm64. Se comprobó el
// 2026-12-08 con Go 1.24.2. Estas son las mismas fórmulas de la biblioteca (sin.go, asin.go,
// atan.go y atan2.go de Go, licencia BSD, que a su vez vienen de Cephes), con cada producto
// redondeado aparte con float64(...). Solo sirven para ángulos de tamaño normal (menos de
// unos 500 millones de radianes); los que usa la simulación son mucho menores.

import "math"

var (
	coefSen = [...]float64{
		1.58962301576546568060e-10, -2.50507477628578072866e-8, 2.75573136213857245213e-6,
		-1.98412698295895385996e-4, 8.33333333332211858878e-3, -1.66666666666666307295e-1,
	}
	coefCos = [...]float64{
		-1.13585365213876817300e-11, 2.08757008419747316778e-9, -2.75573141792967388112e-7,
		2.48015872888517045348e-5, -1.38888888888730564116e-3, 4.16666666666665929218e-2,
	}
)

// por es a*b redondeado, para que no se junte con una suma.
func por(a, b float64) float64 { return float64(a * b) }

func polinomio(c [6]float64, zz float64) float64 {
	p := c[0]
	for i := 1; i < 6; i++ {
		p = por(p, zz) + c[i]
	}
	return p
}

// reducir lleva x (>= 0) al octante y al resto, como la biblioteca de Go.
func reducir(x float64) (uint64, float64) {
	const (
		pi4a = 7.85398125648498535156e-1
		pi4b = 3.77489470793079817668e-8
		pi4c = 2.69515142907905952645e-15
	)
	j := uint64(por(x, 4/math.Pi))
	y := float64(j)
	if j&1 == 1 {
		j++
		y++
	}
	j &= 7
	z := ((x - por(y, pi4a)) - por(y, pi4b)) - por(y, pi4c)
	return j, z
}

func trozoSen(z float64) float64 {
	zz := por(z, z)
	return z + por(por(z, zz), polinomio(coefSen, zz))
}

func trozoCos(z float64) float64 {
	zz := por(z, z)
	return 1.0 - por(0.5, zz) + por(por(zz, zz), polinomio(coefCos, zz))
}

// Sen es el seno de x en radianes.
func Sen(x float64) float64 {
	if x == 0 || math.IsNaN(x) || math.IsInf(x, 0) {
		return math.Sin(x)
	}
	signo := false
	if x < 0 {
		x, signo = -x, true
	}
	j, z := reducir(x)
	if j > 3 {
		signo = !signo
		j -= 4
	}
	var y float64
	if j == 1 || j == 2 {
		y = trozoCos(z)
	} else {
		y = trozoSen(z)
	}
	if signo {
		return -y
	}
	return y
}

// Cos es el coseno de x en radianes.
func Cos(x float64) float64 {
	if math.IsNaN(x) || math.IsInf(x, 0) {
		return math.NaN()
	}
	signo := false
	j, z := reducir(math.Abs(x))
	if j > 3 {
		j -= 4
		signo = !signo
	}
	if j > 1 {
		signo = !signo
	}
	var y float64
	if j == 1 || j == 2 {
		y = trozoSen(z)
	} else {
		y = trozoCos(z)
	}
	if signo {
		return -y
	}
	return y
}

func xatan(x float64) float64 {
	const (
		p0 = -8.750608600031904122785e-01
		p1 = -1.615753718733365076637e+01
		p2 = -7.500855792314704667340e+01
		p3 = -1.228866684490136173410e+02
		p4 = -6.485021904942025371773e+01
		q0 = +2.485846490142306297962e+01
		q1 = +1.650270098316988542046e+02
		q2 = +4.328810604912902668951e+02
		q3 = +4.853903996359136964868e+02
		q4 = +1.945506571482613964425e+02
	)
	z := por(x, x)
	num := por(por(por(por(p0, z)+p1, z)+p2, z)+p3, z) + p4
	den := por(por(por(por(z+q0, z)+q1, z)+q2, z)+q3, z) + q4
	z = por(z, num) / den
	return por(x, z) + x
}

func satan(x float64) float64 {
	const (
		masBits  = 6.123233995736765886130e-17
		tan3pio8 = 2.41421356237309504880
	)
	if x <= 0.66 {
		return xatan(x)
	}
	if x > tan3pio8 {
		return math.Pi/2 - xatan(1/x) + masBits
	}
	return math.Pi/4 + xatan((x-1)/(x+1)) + 0.5*masBits
}

// Atan es el arcotangente, en radianes.
func Atan(x float64) float64 {
	if x == 0 {
		return x
	}
	if x > 0 {
		return satan(x)
	}
	return -satan(-x)
}

// Asen es el arcoseno, en radianes. x se limita a [-1, 1].
func Asen(x float64) float64 {
	x = Limitar(x, -1, 1)
	if x == 0 {
		return x
	}
	signo := false
	if x < 0 {
		x, signo = -x, true
	}
	t := math.Sqrt(1 - por(x, x)) // la raíz es exacta en todos los procesadores
	if x > 0.7 {
		t = math.Pi/2 - satan(t/x)
	} else {
		t = satan(x / t)
	}
	if signo {
		return -t
	}
	return t
}

// Acos es el arcocoseno, en radianes. x se limita a [-1, 1].
func Acos(x float64) float64 { return math.Pi/2 - Asen(x) }

// Atan2 es el ángulo de (x, y), como math.Atan2, para valores finitos.
func Atan2(y, x float64) float64 {
	switch {
	case y == 0:
		if x >= 0 && !math.Signbit(x) {
			return math.Copysign(0, y)
		}
		return math.Copysign(math.Pi, y)
	case x == 0:
		return math.Copysign(math.Pi/2, y)
	}
	q := Atan(y / x)
	if x < 0 {
		if q <= 0 {
			return q + math.Pi
		}
		return q - math.Pi
	}
	return q
}
