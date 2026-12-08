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
// linux/amd64 el 2026-12-08; se volvió a sacar el mismo día, en las tres, cuando m-0009 cambió
// los números del clima. Si esta prueba falla en otra máquina, una fecha no da el mismo día
// ahí; si falla en todas, cambió el clima (y hay que sacar la huella de nuevo a propósito).
const huellaEnero2026 = "082b32ca3a1b8336ec14a9e2c06377f7f6aba88ac69fb3eba57d92c1f3d1d7f1"

// La de agosto de 2026 pasa por la época de lluvias: aguaceros con lo fuerte, mojado y lluvia
// de cerca. Se sacó igual, en las tres máquinas.
const huellaAgosto2026 = "e23f600579002cae983dfe6949f4f5b37ebd1d0e36ce0381b38c2e2484abd35e"

func TestHuellaDeEnero(t *testing.T) {
	if got, _, _ := huella(t, 1); got != huellaEnero2026 {
		t.Errorf("huella de enero de 2026: %s, esperada %s", got, huellaEnero2026)
	}
}

func TestHuellaDeAgosto(t *testing.T) {
	got, fuertes, cercanos := huella(t, 8)
	if fuertes == 0 || cercanos == 0 {
		t.Fatalf("agosto de 2026 no pasó por lo fuerte (%d) o por la lluvia de cerca (%d)", fuertes, cercanos)
	}
	if got != huellaAgosto2026 {
		t.Errorf("huella de agosto de 2026: %s, esperada %s", got, huellaAgosto2026)
	}
}

// huella saca el hash de un mes de 2026, cada 30 minutos, y cuenta los momentos con lluvia
// fuerte (más de 20 mm/h) y con lluvia de cerca.
func huella(t *testing.T, mes time.Month) (string, int, int) {
	t.Helper()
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
	fuertes, cercanos := 0, 0
	for t0 := time.Date(2026, mes, 1, 0, 0, 0, 0, zona); t0.Month() == mes; t0 = t0.Add(30 * time.Minute) {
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
		if p.Valores["lluvia"] > 20 {
			fuertes++
		}
		if len(p.Listas["lluvia_cerca"]) > 0 {
			cercanos++
		}
	}
	return fmt.Sprintf("%x", h.Sum(nil)), fuertes, cercanos
}
