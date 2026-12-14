package contrato_test

import (
	"testing"
	"time"

	"gwd/motor/comun"
	"gwd/motor/servir"
)

// pizarra300 da la pizarra del Demo 3 después de 300 pasos desde que nace.
func pizarra300(b *testing.B) (*servir.Lectura, *comun.Pizarra) {
	b.Helper()
	m, l := cargar(b)
	v, err := m.Vivo()
	if err != nil {
		b.Fatal(err)
	}
	v.Nacer(time.Date(2026, 6, 1, 0, 0, 0, 0, m.Tiempo.Zona()).UnixMilli())
	for range 300 {
		v.Paso()
	}
	return l, v.En(v.Instante())
}

// go test -bench . -benchmem ./pruebas/contrato/
func BenchmarkDatos(b *testing.B) {
	l, p := pizarra300(b)
	b.ReportAllocs()
	for b.Loop() {
		_ = l.Datos(p)
	}
}

func BenchmarkMarshal(b *testing.B) {
	l, p := pizarra300(b)
	d := l.Datos(p)
	b.ReportAllocs()
	for b.Loop() {
		if _, err := d.MarshalJSON(); err != nil {
			b.Fatal(err)
		}
	}
}
