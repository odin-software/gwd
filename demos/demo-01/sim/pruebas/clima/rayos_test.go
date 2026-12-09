package clima_test

// Regla 2, punto 7 (el de los rayos): un dato rayos, no, lejos o cerca, que sale de los
// aguaceros que el clima ya sortea.

import (
	"testing"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/mundo"
)

// conRayos arma el clima de Santo Domingo con rayos en esa parte de los aguaceros.
func conRayos(t *testing.T, parte float64) *clima.Clima {
	t.Helper()
	var cfg mundo.Config
	if err := mundo.LeerJSON(rutaSD, &cfg); err != nil {
		t.Fatal(err)
	}
	r := &clima.Rayos{CercaKm: 16, Parte: map[string]map[string]float64{}}
	for _, a := range cfg.Clima.Animos {
		r.Parte[a] = map[string]float64{}
		for _, e := range cfg.Clima.Epocas {
			r.Parte[a][e.Nombre] = parte
		}
	}
	cfg.Clima.Lluvia.Rayos = r
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	return c
}

func momentosDeAgosto() []time.Time {
	var ms []time.Time
	for t0 := time.Date(2026, 8, 1, 0, 0, 0, 0, time.UTC); t0.Month() == 8; t0 = t0.Add(10 * time.Minute) {
		ms = append(ms, t0)
	}
	return ms
}

// Un mundo sin rayos (Santo Domingo) no los deja en la pizarra: el Demo 1 no los tiene.
func TestSinRayosNoHayDato(t *testing.T) {
	m, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	for _, n := range m.Clima.Deja() {
		if n == "rayos" {
			t.Fatal("Santo Domingo dice que deja rayos")
		}
	}
	for _, t0 := range momentosDeAgosto() {
		p := comun.Nueva(0)
		p.Momento = t0
		m.Clima.Escribir(p, nil)
		if _, ok := p.Valores["rayos"]; ok {
			t.Fatal("Santo Domingo dejó rayos en la pizarra")
		}
		if m.Clima.Estado(t0).Rayos != clima.RayosNo {
			t.Fatal("Santo Domingo dio rayos")
		}
	}
}

// Poner rayos no cambia nada de lo demás: la misma lluvia, nubes, temperatura, viento y lista
// de cerca en cada momento.
func TestRayosNoCambianLoDemas(t *testing.T) {
	sin, err := armar.Cargar(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	con := conRayos(t, 0.5)
	vistos := 0
	for _, t0 := range momentosDeAgosto() {
		a, b := sin.Clima.Estado(t0), con.Estado(t0)
		if b.Rayos != clima.RayosNo {
			vistos++
		}
		b.Rayos = clima.RayosNo
		if !igual(a, b) {
			t.Fatalf("%v: con rayos cambió otra cosa", t0)
		}
	}
	if vistos == 0 {
		t.Fatal("agosto con la mitad de los aguaceros con rayos no dio ningún rayo")
	}
}

// Con todos los aguaceros con rayos: cerca si llueve aquí o si hay uno a menos de 16 km; lejos si
// todo lo que se ve está más allá; no si no hay nada. Con ninguno, nunca hay rayos.
func TestRayosCercaYLejos(t *testing.T) {
	todos, ninguno := conRayos(t, 1), conRayos(t, 0)
	cuenta := map[int]int{}
	for _, t0 := range momentosDeAgosto() {
		e := todos.Estado(t0)
		cuenta[e.Rayos]++
		masCerca := -1.0
		if len(e.LluviaCerca) > 0 {
			masCerca = e.LluviaCerca[0].Distancia // la lista va de la más cerca a la más lejos
		}
		var quiere int
		switch {
		case e.Lluvia > 0 || (masCerca >= 0 && masCerca < 16):
			quiere = clima.RayosCerca
		case masCerca >= 16:
			quiere = clima.RayosLejos
		default:
			quiere = clima.RayosNo
		}
		if e.Rayos != quiere {
			t.Fatalf("%v: rayos %s, se esperaba %s (lluvia %.2f, lo más cerca %.1f km)", t0,
				clima.NombreRayos(e.Rayos), clima.NombreRayos(quiere), e.Lluvia, masCerca)
		}
		if ninguno.Estado(t0).Rayos != clima.RayosNo {
			t.Fatalf("%v: con parte 0 hubo rayos", t0)
		}
	}
	if cuenta[clima.RayosCerca] == 0 || cuenta[clima.RayosLejos] == 0 {
		t.Fatalf("agosto no pasó por cerca y por lejos: %v", cuenta)
	}
}

// Saltar es llegar también para los rayos.
func TestRayosSaltarEsLlegar(t *testing.T) {
	a, b := conRayos(t, 0.5), conRayos(t, 0.5)
	b.Estado(time.Date(2091, 3, 1, 0, 0, 0, 0, time.UTC))
	ms := momentosDeAgosto()
	ida := make([]int, len(ms))
	for i, t0 := range ms {
		ida[i] = a.Estado(t0).Rayos
	}
	for i := len(ms) - 1; i >= 0; i-- {
		if b.Estado(ms[i]).Rayos != ida[i] {
			t.Fatalf("%v: rayos distinto según el orden", ms[i])
		}
	}
}

// Una configuración de rayos incompleta no se acepta.
func TestRayosMalConfigurados(t *testing.T) {
	var cfg mundo.Config
	if err := mundo.LeerJSON(rutaSD, &cfg); err != nil {
		t.Fatal(err)
	}
	cfg.Clima.Lluvia.Rayos = &clima.Rayos{CercaKm: 16, Parte: map[string]map[string]float64{}}
	if _, err := clima.Nuevo(cfg.Clima, cfg.Semilla); err == nil {
		t.Error("rayos sin parte aceptado")
	}
}
