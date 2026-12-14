package dias

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/mundo"
	"gwd/motor/servir"
)

func cargar(t *testing.T) (*armar.Mundo, *servir.Lectura) {
	t.Helper()
	m, err := armar.Cargar("../config/demo.json")
	if err != nil {
		t.Fatal(err)
	}
	l, err := servir.CargarContrato(nil, m)
	if err != nil {
		t.Fatal(err)
	}
	return m, l
}

// Los datos del contrato del Demo 2, con sus nombres y rangos, como los arma el motor con
// contrato/datos.json.
func TestDatosTraenElContrato(t *testing.T) {
	m, l := cargar(t)
	j, err := json.Marshal(l.Datos(m.En(time.Date(2026, 6, 15, 7, 0, 0, 0, m.Tiempo.Zona()).UnixMilli())))
	if err != nil {
		t.Fatal(err)
	}
	var crudo map[string]any
	if err := json.Unmarshal(j, &crudo); err != nil {
		t.Fatal(err)
	}
	for _, k := range []string{"momento", "sol_altura", "sol_rumbo", "luna_altura", "luna_rumbo", "luna_iluminada", "lluvia", "nubes", "temperatura", "viento_fuerza", "viento_rumbo", "rayos", "lluvia_cerca", "cosas", "entes"} {
		if _, ok := crudo[k]; !ok {
			t.Errorf("falta %s", k)
		}
	}
	if _, ok := crudo["mojado"]; ok {
		t.Error("mojado no va en este contrato")
	}
	var d struct {
		Momento string `json:"momento"`
		Rayos   string `json:"rayos"`
		Cosas   []struct {
			Nombre string   `json:"nombre"`
			Sol    float64  `json:"sol"`
			Caben  int      `json:"caben"`
			Entes  []string `json:"entes"`
		} `json:"cosas"`
		Entes []struct {
			Donde, Hace, Manda string
		} `json:"entes"`
	}
	if err := json.Unmarshal(j, &d); err != nil {
		t.Fatal(err)
	}
	if d.Momento != "2026-06-15T07:00" {
		t.Errorf("momento %s", d.Momento)
	}
	if d.Rayos != "no" && d.Rayos != "lejos" && d.Rayos != "cerca" {
		t.Errorf("rayos %q", d.Rayos)
	}
	if len(d.Cosas) != 4 || len(d.Entes) != 2 {
		t.Fatalf("%d cosas y %d entes", len(d.Cosas), len(d.Entes))
	}
	nombres := map[string]bool{"fuera": true}
	for _, c := range d.Cosas {
		nombres[c.Nombre] = true
		if c.Sol < 0 || c.Sol > 1 || c.Caben < 1 || len(c.Entes) > c.Caben {
			t.Errorf("cosa fuera de rango: %+v", c)
		}
	}
	hace := map[string]bool{"se_asolea": true, "se_resguarda": true, "despliega": true, "come": true}
	manda := map[string]bool{"resguardarse": true, "no_pasarse_de_calor": true, "no_andar_frio": true, "ceder": true, "lo_demas": true}
	for _, e := range d.Entes {
		if !nombres[e.Donde] || !hace[e.Hace] || !manda[e.Manda] {
			t.Errorf("ente fuera de rango: %+v", e)
		}
	}
}

func TestDiasEnCSV(t *testing.T) {
	m, l := cargar(t)
	serie := map[string]Serie{}
	for _, se := range Series {
		serie[se.Nombre] = se
	}
	dia := func(nombre, fecha string) string {
		t.Helper()
		inicio, err := time.ParseInLocation("2006-01-02", fecha, m.Tiempo.Zona())
		if err != nil {
			t.Fatal(err)
		}
		return serie[nombre].CSV(m, l.Datos, inicio, 60)
	}
	casos := map[string]string{
		"dia":       "momento,sol_altura,sol_rumbo,luna_altura,luna_rumbo,luna_iluminada,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos",
		"dia-cerca": "momento,rumbo,distancia,fuerza",
		"dia-cosas": "momento,nombre,sol,calor,caben,entes",
		"dia-entes": "momento,nombre,donde,hace,ante,calor,manda",
	}
	for nombre, cabeza := range casos {
		if b := dia(nombre, "2026-07-20"); !strings.HasPrefix(b, cabeza+"\n") {
			t.Errorf("%s: %.80s", nombre, b)
		}
	}
	if n := strings.Count(dia("dia-entes", "2026-07-20"), "\n"); n != 1+24*2 {
		t.Errorf("dia-entes: %d líneas", n)
	}
	// Todo sale todo el año, también en enero: nunca solo la cabeza (D-0034).
	if n := strings.Count(dia("dia", "2026-01-20"), "\n"); n != 1+24 {
		t.Errorf("dia en enero: %d líneas", n)
	}
	if b := dia("dia-cerca", "2026-01-20"); !strings.HasPrefix(b, casos["dia-cerca"]+"\n") {
		t.Errorf("dia-cerca en enero: %.80s", b)
	}
	if n := strings.Count(dia("dia-cosas", "2026-01-20"), "\n"); n != 1+24*4 {
		t.Errorf("dia-cosas en enero: %d líneas", n)
	}
	if n := strings.Count(dia("dia-entes", "2026-01-20"), "\n"); n != 1+24*2 {
		t.Errorf("dia-entes en enero: %d líneas", n)
	}
}

// sin arma el mundo de config/demo.json sin el sistema dado.
func sin(t *testing.T, sistema string) *armar.Mundo {
	t.Helper()
	var d armar.Demo
	if err := mundo.LeerJSON("../config/demo.json", &d); err != nil {
		t.Fatal(err)
	}
	var ps []armar.Pieza
	for _, p := range d.Sistemas {
		if p.Sistema != sistema {
			ps = append(ps, p)
		}
	}
	d.Sistemas = ps
	m, err := armar.Armar(nil, "../config", d)
	if err != nil {
		t.Fatal(err)
	}
	return m
}

// Un mundo sin lo que lee el contrato no se deja leer: da error, no un dato vacío más tarde.
func TestSinLoQueLeeElContrato(t *testing.T) {
	for _, s := range []string{"notar", "tiempo"} {
		if _, err := servir.CargarContrato(nil, sin(t, s)); err == nil {
			t.Errorf("sin %s, el contrato no dio error", s)
		}
	}
}
