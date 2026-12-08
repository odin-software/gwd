//go:build fma

package main

// Variante para medir: deja que el compilador fusione x*y+z en FMA. El
// resultado deja de coincidir bit a bit con Rust.
func mul(a, b float32) float32 { return a * b }

// variante sale en la línea de resultados.
const variante = "fma"
