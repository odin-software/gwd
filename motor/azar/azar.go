// Package azar da números al azar que dependen solo de una llave: la semilla del mundo, una
// etiqueta y unos contadores (el año, el día, la hora...). No hay un chorro compartido que
// avance: pedir el mismo número dos veces da lo mismo, en cualquier orden y en cualquier
// máquina. Así una fecha da siempre el mismo día (D-0020).
//
// Todo es aritmética de enteros hasta el final, y el paso a decimal es exacto: no depende del
// procesador.
package azar

// mezclar es el final de SplitMix64: revuelve bien los bits de un entero.
func mezclar(x uint64) uint64 {
	x += 0x9e3779b97f4a7c15
	x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9
	x = (x ^ (x >> 27)) * 0x94d049bb133111eb
	return x ^ (x >> 31)
}

// Etiqueta convierte un nombre en un número fijo (FNV-1a), para separar los sorteos.
func Etiqueta(nombre string) uint64 {
	h := uint64(14695981039346656037)
	for i := 0; i < len(nombre); i++ {
		h ^= uint64(nombre[i])
		h *= 1099511628211
	}
	return h
}

// Llave junta la semilla y las partes en un solo número.
func Llave(semilla uint64, partes ...uint64) uint64 {
	h := mezclar(semilla)
	for _, p := range partes {
		h = mezclar(h ^ mezclar(p))
	}
	return h
}

// Uniforme da un número en [0, 1) a partir de la llave. La conversión es exacta.
func Uniforme(llave uint64) float64 {
	return float64(float64(mezclar(llave)>>11) * (1.0 / 9007199254740992.0))
}

// U es Uniforme de la llave hecha con la semilla y las partes.
func U(semilla uint64, partes ...uint64) float64 {
	return Uniforme(Llave(semilla, partes...))
}

// Normal da un número que se reparte casi como una normal de media 0 y desvío 1, sumando
// cuatro uniformes (no usa logaritmos ni senos, que pueden variar entre procesadores). Nunca
// pasa de ±3.46.
func Normal(semilla uint64, partes ...uint64) float64 {
	k := Llave(semilla, partes...)
	s := Uniforme(k ^ 1)
	s += Uniforme(k ^ 2)
	s += Uniforme(k ^ 3)
	s += Uniforme(k ^ 4)
	return float64((s - 2) * 1.7320508075688772)
}

// Entero pasa un número con signo a una parte de la llave.
func Entero(n int64) uint64 { return uint64(n) }
