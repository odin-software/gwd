package armar_test

import (
	"crypto/sha256"
	"encoding/binary"
	"fmt"
	"math"
	"sort"
	"testing"
	"time"

	"gwd/demo-01/sim/armar"
)

// La huella de enero de 2026 (una muestra cada 30 minutos, todos los valores bit por bit) es la
// misma en cualquier máquina. Se sacó en darwin/arm64 y dio lo mismo en darwin/amd64 y en
// linux/amd64 el 2026-12-08; se volvió a sacar el mismo día, en las tres, cuando m-0009 cambió
// los números del clima, y otra vez el 2026-12-09 con m-0016 (la mínima y la máxima pasaron a
// ser las de un día seco), y con m-0019 (el corte del aguacero por hora, 2026-12-09; igual en
// darwin/arm64 y darwin/amd64). Si esta prueba falla en otra máquina, una fecha no da el mismo día
// ahí; si falla en todas, cambió el clima (y hay que sacar la huella de nuevo a propósito).
// Cambió con m-0029 (2026-12-12), junto con la de agosto, solo porque la pizarra ganó
// luna_altura, luna_rumbo y luna_iluminada: sin esas tres daban las de antes (735e3dba… y
// b1c44237…); iguales en darwin/arm64 y darwin/amd64.
const huellaEnero2026 = "e1f78e2aa117f8ebede51e18d4b9ef2a45dc175b76eff2fd9af26817c1350e12"

// La de agosto de 2026 pasa por la época de lluvias: aguaceros con lo fuerte, mojado y lluvia
// de cerca. Se sacó igual, en las tres máquinas. Volvió a cambiar con m-0011 (el agua del mes,
// 2026-12-08), y dio lo mismo en darwin/arm64 y darwin/amd64; la de enero no cambió, porque enero
// tiene agua 1. Cambió las dos con m-0016 (2026-12-09), como la de enero, y otra vez con m-0019.
const huellaAgosto2026 = "17c2a241a41567ae518e24d16cb27d0ecf743980964a11991ec9d31b037e35e0"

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
	m, err := armar.Cargar(rutaSD, rutaLugar)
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
