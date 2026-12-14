package dias

// Lo propio del Demo 2 en el servidor del motor (motor/servir) con su contrato: que corre todo
// el año (D-0034). Las órdenes en general se prueban en el motor.

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"gwd/motor/servir"
	"gwd/motor/taller"
)

type respuesta struct {
	Datos struct {
		Momento string            `json:"momento"`
		Entes   []json.RawMessage `json:"entes"`
	} `json:"datos"`
}

func servidor(t *testing.T) (*taller.Reloj, http.Handler, *time.Location) {
	t.Helper()
	m, l := cargar(t)
	fijo := time.Date(2026, 6, 15, 7, 0, 0, 0, m.Tiempo.Zona())
	r := taller.NuevoReloj(func() time.Time { return fijo })
	r.IrA(fijo.UnixMilli())
	return r, servir.Nuevo(m.En, m.Tiempo.Zona(), r, l.Datos).Manejador(true), m.Tiempo.Zona()
}

// Se puede ir a diciembre, y ahí están los dos entes.
func TestIrADiciembre(t *testing.T) {
	_, h, _ := servidor(t)
	q := httptest.NewRequest("POST", "/orden", strings.NewReader(`{"orden":"ir_a","momento":"2026-12-15T15:40"}`))
	q.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, q)
	var r respuesta
	if err := json.Unmarshal(w.Body.Bytes(), &r); w.Code != 200 || err != nil || r.Datos.Momento != "2026-12-15T15:40" || len(r.Datos.Entes) != 2 {
		t.Errorf("ir_a a diciembre: %d %.200s", w.Code, w.Body)
	}
}

// Corriendo, el reloj pasa de septiembre a octubre sin saltar: no hay temporada.
func TestNoHayTemporada(t *testing.T) {
	reloj, h, zona := servidor(t)
	reloj.IrA(time.Date(2026, 10, 1, 0, 5, 0, 0, zona).UnixMilli())
	w := httptest.NewRecorder()
	h.ServeHTTP(w, httptest.NewRequest("GET", "/estado", nil))
	var r respuesta
	_ = json.Unmarshal(w.Body.Bytes(), &r)
	if r.Datos.Momento != "2026-10-01T00:05" || len(r.Datos.Entes) != 2 {
		t.Errorf("después de septiembre: %s, %d entes", r.Datos.Momento, len(r.Datos.Entes))
	}
}
