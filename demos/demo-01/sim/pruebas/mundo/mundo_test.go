package mundo_test

import (
	"math"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/clima/medida"
)

const rutaDemo = "../../config/demo.json"

// inventado es un mundo armado solo con archivos del motor: el clima inventado y un charco.
func inventado(t *testing.T) *armar.Mundo {
	t.Helper()
	m, err := armar.Armar(nil, "../../../../../motor/config/pruebas", armar.Demo{Mundo: "inventado.json",
		Sistemas: []armar.Pieza{{Sistema: "tiempo"}, {Sistema: "clima"}, {Sistema: "mojarse", Config: "charco.json"}}})
	if err != nil {
		t.Fatal(err)
	}
	return m
}

// Saltar a un momento da lo mismo que llegar a él dejando correr el tiempo (D-0020), también
// para mojado, que tiene memoria. Se busca una tarde con aguacero y se llega a varios momentos
// de ella paso a paso (con pasos de 37 s, que no caen en el minuto) y de un salto.
func TestSaltarDaLoMismoQueLlegar(t *testing.T) {
	llegando, err := armar.Cargar(rutaDemo)
	if err != nil {
		t.Fatal(err)
	}
	zona := llegando.Tiempo.Zona()
	var inicio time.Time
	for d := time.Date(2026, 8, 1, 0, 0, 0, 0, zona); d.Month() == 8; d = d.AddDate(0, 0, 1) {
		if p := llegando.Clima.PlanDelDia(d.Year(), int(d.Month()), d.Day()); len(p.Aqui) > 0 {
			inicio = d
			break
		}
	}
	if inicio.IsZero() {
		t.Fatal("no hubo aguacero en agosto de 2026")
	}
	desde := inicio.Add(6 * time.Hour).UnixMilli()
	hasta := inicio.Add(30 * time.Hour).UnixMilli()
	revisados, mojados, conCerca := 0, 0, 0
	for i, ms := 0, desde; ms < hasta; i, ms = i+1, ms+37_000 {
		a := llegando.En(ms)
		if i%20 != 0 {
			continue
		}
		saltando, _ := armar.Cargar(rutaDemo)
		b := saltando.En(ms)
		if !a.Momento.Equal(b.Momento) || len(a.Valores) != len(b.Valores) {
			t.Fatalf("%v: momento o valores distintos", time.UnixMilli(ms).In(zona))
		}
		for k, v := range a.Valores {
			if b.Valores[k] != v {
				t.Fatalf("%v: %s llegando %v, saltando %v", time.UnixMilli(ms).In(zona), k, v, b.Valores[k])
			}
		}
		la, lb := a.Listas["lluvia_cerca"], b.Listas["lluvia_cerca"]
		if len(la) != len(lb) {
			t.Fatalf("%v: lluvia_cerca llegando %d, saltando %d", time.UnixMilli(ms).In(zona), len(la), len(lb))
		}
		for j := range la {
			for k, v := range la[j] {
				if lb[j][k] != v {
					t.Fatalf("%v: lluvia_cerca[%d].%s llegando %v, saltando %v", time.UnixMilli(ms).In(zona), j, k, v, lb[j][k])
				}
			}
		}
		revisados++
		if a.Valores["mojado"] > 0 {
			mojados++
		}
		if len(la) > 0 {
			conCerca++
		}
	}
	if mojados == 0 || conCerca == 0 {
		t.Fatalf("en %d momentos revisados, mojado %d y con lluvia cerca %d: la prueba no prueba todo", revisados, mojados, conCerca)
	}
}

// Una configuración inventada (otro lugar, dos ánimos, tres épocas, otras tablas) y un charco
// en vez del lugar corren sin tocar el código (D-0022).
func TestConfiguracionInventada(t *testing.T) {
	m := inventado(t)
	c := m.Clima.Config()
	if len(c.Animos) != 2 || len(c.Epocas) != 3 {
		t.Fatalf("la configuración inventada debería tener dos ánimos y tres épocas")
	}
	zona := m.Tiempo.Zona()
	if _, off := time.Date(2026, 1, 1, 0, 0, 0, 0, zona).Zone(); off != 3600 {
		t.Errorf("la hora del lugar inventado debería ir una hora adelante de la universal")
	}
	r := medida.Correr(m.Clima, zona, 2000, 2029, 30)
	for a := range c.Animos {
		dias := 0
		for mes := 0; mes < 12; mes++ {
			dias += r.DiasMesAnimo[mes][a]
		}
		if dias == 0 {
			t.Errorf("el ánimo %s nunca salió", c.Animos[a])
		}
	}
	// El reparto sigue la tabla en los meses de pegado parejo (marzo a mayo, 50/50).
	if s := medida.Parte(r.DiasMesAnimo[3][0], r.DiasMes[3]); math.Abs(s-0.5) > 0.1 {
		t.Errorf("abril inventado: %.2f de días secos, la tabla dice 0.5", s)
	}
	// Hay lluvia, lluvia de cerca, frío de invierno y un charco que se moja.
	llovio, cerca, frio, mojado := false, false, false, false
	for ms := time.Date(2026, 1, 1, 0, 0, 0, 0, zona).UnixMilli(); ms < time.Date(2026, 2, 1, 0, 0, 0, 0, zona).UnixMilli(); ms += 30 * 60000 {
		p := m.En(ms)
		v := p.Valores
		llovio = llovio || v["lluvia"] > 0
		cerca = cerca || len(p.Listas["lluvia_cerca"]) > 0
		frio = frio || v["temperatura"] < 0
		mojado = mojado || v["mojado"] > 0
		if v["nubes"] < 0 || v["nubes"] > 1 || v["mojado"] < 0 || v["mojado"] > 1 {
			t.Fatalf("fuera de rango: %v", v)
		}
	}
	if !llovio || !cerca || !frio || !mojado {
		t.Errorf("en enero inventado: llovió %v, lluvia de cerca %v, bajo cero %v, charco mojado %v", llovio, cerca, frio, mojado)
	}
}

// Un error de tipeo en la configuración se nota al cargar.
func TestConfiguracionConErrores(t *testing.T) {
	if _, err := armar.Cargar("no-existe.json"); err == nil {
		t.Error("cargar un archivo que no existe debería fallar")
	}
}
