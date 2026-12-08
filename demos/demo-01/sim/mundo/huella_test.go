package mundo_test

import (
	"crypto/sha256"
	"encoding/binary"
	"fmt"
	"math"
	"sort"
	"testing"
	"time"

	"gwd/demo-01/sim/mundo"
)

// La huella de enero de 2026 (una muestra cada 30 minutos, todos los valores bit por bit) es la
// misma en cualquier máquina. Se sacó en darwin/arm64 y dio lo mismo en darwin/amd64 y en
// linux/amd64 el 2026-12-08. Si esta prueba falla en otra máquina, una fecha no da el mismo día
// ahí; si falla en todas, cambió el clima (y hay que sacar la huella de nuevo a propósito).
const huellaEnero2026 = "12c6baa05c69508f1f566f5b3e2ab8fdcba230d83e90a59059b1904c1d3575f7"

func TestHuellaDeEnero(t *testing.T) {
	m, err := mundo.Cargar(rutaSD, rutaLugar)
	if err != nil {
		t.Fatal(err)
	}
	zona := m.Tiempo.Zona()
	h := sha256.New()
	var b [8]byte
	escribir := func(x float64) {
		binary.LittleEndian.PutUint64(b[:], math.Float64bits(x))
		h.Write(b[:])
	}
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Month() == 1; t0 = t0.Add(30 * time.Minute) {
		p := m.En(t0.UnixMilli())
		var nombres []string
		for k := range p.Valores {
			nombres = append(nombres, k)
		}
		sort.Strings(nombres)
		for _, k := range nombres {
			escribir(p.Valores[k])
		}
		for _, e := range p.Listas["lluvia_cerca"] {
			escribir(e["rumbo"])
			escribir(e["distancia"])
			escribir(e["fuerza"])
		}
	}
	if got := fmt.Sprintf("%x", h.Sum(nil)); got != huellaEnero2026 {
		t.Errorf("huella de enero de 2026: %s, esperada %s", got, huellaEnero2026)
	}
}
