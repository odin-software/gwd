//go:build !fma

package main

// mul multiplica y redondea a float32 antes de cualquier suma. La especificación
// de Go deja que el compilador junte x*y+z en una sola instrucción FMA (en arm64
// lo hace), que redondea una vez en vez de dos y cambia el último bit. Rust nunca
// las junta solo. La conversión explícita lo impide y deja las dos versiones
// iguales bit a bit. Con la etiqueta "fma" (mul_fma.go) se deja fusionar, para
// medir lo que cuesta.
func mul(a, b float32) float32 { return float32(a * b) }

// variante sale en la línea de resultados.
const variante = "sin-fma"
