package servidor

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"gwd/demo-02/sim/armar"
)

func armarServidor(t *testing.T) (*Servidor, http.Handler) {
	t.Helper()
	m, err := armar.Cargar("../config/demo.json")
	if err != nil {
		t.Fatal(err)
	}
	fijo := time.Date(2026, 6, 15, 7, 0, 0, 0, m.Tiempo.Zona())
	r := NuevoReloj(func() time.Time { return fijo })
	r.IrA(fijo.UnixMilli())
	s := Nuevo(m, r, "", "100.101.102.103")
	return s, s.Manejador()
}

func pedir(h http.Handler, metodo, ruta, cuerpo string, cabeceras map[string]string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(metodo, "http://127.0.0.1:8127"+ruta, strings.NewReader(cuerpo))
	for k, v := range cabeceras {
		if k == "Host" {
			req.Host = v
			continue
		}
		req.Header.Set(k, v)
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, req)
	return w
}

var jsonCT = map[string]string{"Content-Type": "application/json"}

// /estado trae todo lo del contrato, con sus nombres y rangos.
func TestEstadoTraeElContrato(t *testing.T) {
	_, h := armarServidor(t)
	w := pedir(h, "GET", "/estado", "", nil)
	if w.Code != 200 {
		t.Fatalf("código %d: %s", w.Code, w.Body)
	}
	var crudo map[string]map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &crudo); err != nil {
		t.Fatal(err)
	}
	for _, k := range []string{"momento", "sol_altura", "sol_rumbo", "lluvia", "nubes", "temperatura", "viento_fuerza", "viento_rumbo", "rayos", "lluvia_cerca", "cosas", "entes"} {
		if _, ok := crudo["datos"][k]; !ok {
			t.Errorf("falta %s", k)
		}
	}
	if _, ok := crudo["datos"]["mojado"]; ok {
		t.Error("mojado no va en este contrato")
	}
	var r Respuesta
	_ = json.Unmarshal(w.Body.Bytes(), &r)
	d := r.Datos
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

func TestOrdenes(t *testing.T) {
	_, h := armarServidor(t)
	w := pedir(h, "POST", "/orden", `{"orden":"ir_a","momento":"2026-08-15T15:40"}`, jsonCT)
	if w.Code != 200 || !strings.Contains(w.Body.String(), `"momento":"2026-08-15T15:40"`) {
		t.Fatalf("ir_a: %d %s", w.Code, w.Body)
	}
	// Fuera de abril a septiembre no se puede ir.
	if w := pedir(h, "POST", "/orden", `{"orden":"ir_a","momento":"2026-12-15T15:40"}`, jsonCT); w.Code != 400 {
		t.Errorf("ir_a a diciembre: %d", w.Code)
	}
	if w := pedir(h, "POST", "/orden", `{"orden":"ritmo","valor":600}`, jsonCT); w.Code != 200 {
		t.Errorf("ritmo: %d", w.Code)
	}
	if w := pedir(h, "POST", "/orden", `{"orden":"pausar"}`, nil); w.Code != 415 {
		t.Errorf("sin Content-Type: %d", w.Code)
	}
	if w := pedir(h, "POST", "/orden", `{"orden":"pausar"} {}`, jsonCT); w.Code != 400 {
		t.Errorf("con algo después: %d", w.Code)
	}
	if w := pedir(h, "POST", "/orden", `{"orden":"volar"}`, jsonCT); w.Code != 400 {
		t.Errorf("orden desconocida: %d", w.Code)
	}
}

// Al pasar del último mes, el reloj salta al principio de la temporada siguiente.
func TestLaTemporadaDaLaVuelta(t *testing.T) {
	s, h := armarServidor(t)
	zona := s.mundo.Tiempo.Zona()
	s.reloj.IrA(time.Date(2026, 10, 1, 0, 5, 0, 0, zona).UnixMilli())
	var r Respuesta
	_ = json.Unmarshal(pedir(h, "GET", "/estado", "", nil).Body.Bytes(), &r)
	if r.Datos.Momento != "2027-04-01T00:00" {
		t.Errorf("después de septiembre: %s", r.Datos.Momento)
	}
}

func TestGuardias(t *testing.T) {
	_, h := armarServidor(t)
	if w := pedir(h, "GET", "/estado", "", map[string]string{"Host": "malo.example:8127"}); w.Code != 403 {
		t.Errorf("Host ajeno: %d", w.Code)
	}
	if w := pedir(h, "GET", "/estado", "", map[string]string{"Host": "100.101.102.103:8127"}); w.Code != 200 {
		t.Errorf("Host de Tailscale: %d", w.Code)
	}
	if w := pedir(h, "GET", "/estado", "", map[string]string{"Origin": "http://malo.example"}); w.Code != 403 {
		t.Errorf("Origin ajeno: %d", w.Code)
	}
	w := pedir(h, "GET", "/estado", "", map[string]string{"Origin": "http://localhost:8123"})
	if w.Code != 200 || w.Header().Get("Access-Control-Allow-Origin") != "http://localhost:8123" {
		t.Errorf("Origin de la vista: %d", w.Code)
	}
}

func TestDiasEnCSV(t *testing.T) {
	_, h := armarServidor(t)
	casos := map[string]string{
		"/dia?fecha=2026-07-20&paso=60":       "momento,sol_altura,sol_rumbo,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos",
		"/dia-cerca?fecha=2026-07-20&paso=60": "momento,rumbo,distancia,fuerza",
		"/dia-cosas?fecha=2026-07-20&paso=60": "momento,nombre,sol,calor,caben,entes",
		"/dia-entes?fecha=2026-07-20&paso=60": "momento,nombre,donde,hace,ante,calor,manda",
	}
	for ruta, cabeza := range casos {
		w := pedir(h, "GET", ruta, "", nil)
		if w.Code != 200 || !strings.HasPrefix(w.Body.String(), cabeza+"\n") {
			t.Errorf("%s: %d %.80s", ruta, w.Code, w.Body)
		}
	}
	if n := strings.Count(pedir(h, "GET", "/dia-entes?fecha=2026-07-20&paso=60", "", nil).Body.String(), "\n"); n != 1+24*2 {
		t.Errorf("dia-entes: %d líneas", n)
	}
	// El cielo sale todo el año; cosas y entes, fuera de la temporada, van vacíos: solo la
	// cabeza, porque no se simulan (A-0007).
	if w := pedir(h, "GET", "/dia?fecha=2026-01-20&paso=60", "", nil); w.Code != 200 || strings.Count(w.Body.String(), "\n") != 1+24 {
		t.Errorf("dia en enero: %d %.80s", w.Code, w.Body)
	}
	if w := pedir(h, "GET", "/dia-cerca?fecha=2026-01-20&paso=60", "", nil); w.Code != 200 || !strings.HasPrefix(w.Body.String(), casos["/dia-cerca?fecha=2026-07-20&paso=60"]+"\n") {
		t.Errorf("dia-cerca en enero: %d %.80s", w.Code, w.Body)
	}
	for _, ruta := range []string{"/dia-cosas", "/dia-entes"} {
		w := pedir(h, "GET", ruta+"?fecha=2026-01-20", "", nil)
		if w.Code != 200 || w.Body.String() != casos[ruta+"?fecha=2026-07-20&paso=60"]+"\n" {
			t.Errorf("%s en enero: %d %q", ruta, w.Code, w.Body)
		}
	}
	if w := pedir(h, "GET", "/dia?fecha=2026-07-20&paso=0", "", nil); w.Code != 400 {
		t.Errorf("paso 0: %d", w.Code)
	}
}

// Sirve la vista, el contrato y /motor/vista/ (motor/taller, como el Demo 1), y nada de fuera de
// esas carpetas: una ruta con ".." da 404 (v-0004).
func TestArchivosDeLaVista(t *testing.T) {
	m, err := armar.Cargar("../config/demo.json")
	if err != nil {
		t.Fatal(err)
	}
	// Desde aquí (sim/servidor), la carpeta del demo es ../.. y motor/vista, ../../../../motor/vista.
	h := Nuevo(m, NuevoReloj(time.Now), "../..").ConMotorVista("../../../../motor/vista").Manejador()
	for _, ruta := range []string{"/motor/vista/cielo.js", "/vista/main.js", "/contrato/lugar.json"} {
		if w := pedir(h, "GET", ruta, "", nil); w.Code != 200 {
			t.Errorf("%s: %d", ruta, w.Code)
		}
	}
	for _, ruta := range []string{"/motor/vista/%2e%2e/%2e%2e/CLAUDE.md", "/motor/vista/..%2f..%2fCLAUDE.md", "/CLAUDE.md", "/vault/inicio.md"} {
		if w := pedir(h, "GET", ruta, "", nil); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d (esperaba 404)", ruta, w.Code)
		}
	}
}
