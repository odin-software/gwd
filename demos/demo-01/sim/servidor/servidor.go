// Package servidor deja ver el mundo del Demo 1 por HTTP: los datos del contrato, un flujo que
// los empuja, las órdenes del taller (solo en local) y un día entero en el mismo formato del día
// de ejemplo. gwd (servidor/ en la raíz) lo monta en /demos/demo-1/ y pone la guardia y los
// archivos de la vista. Ver LEEME.md.
package servidor

import (
	"encoding/json"
	"fmt"
	"io"
	"math"
	"mime"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"time"

	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/taller"
)

// Reloj es el reloj del taller, del motor.
type Reloj = taller.Reloj

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj { return taller.NuevoReloj(ahora) }

// Servidor atiende la vista.
type Servidor struct {
	mundo *mundo.Mundo
	reloj *Reloj

	mu     sync.Mutex
	avisos map[chan struct{}]bool
}

// Nuevo arma el servidor.
func Nuevo(m *mundo.Mundo, r *Reloj) *Servidor {
	return &Servidor{mundo: m, reloj: r, avisos: map[chan struct{}]bool{}}
}

// Manejador da las rutas de los datos. POST /orden existe solo con conOrden (gwd -local); sin
// él, esa ruta da 404.
func (s *Servidor) Manejador(conOrden bool) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /estado", s.estado)
	mux.HandleFunc("GET /flujo", s.flujo)
	if conOrden {
		mux.HandleFunc("POST /orden", s.orden)
		mux.HandleFunc("OPTIONS /orden", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) })
	}
	mux.HandleFunc("GET /dia", s.dia)
	mux.HandleFunc("GET /dia-cerca", s.diaCerca)
	return mux
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato (versión 4) en un momento.
type Datos struct {
	Momento       string    `json:"momento"`
	SolAltura     float64   `json:"sol_altura"`
	SolRumbo      float64   `json:"sol_rumbo"`
	LunaAltura    float64   `json:"luna_altura"`
	LunaRumbo     float64   `json:"luna_rumbo"`
	LunaIluminada float64   `json:"luna_iluminada"`
	Lluvia        float64   `json:"lluvia"`
	Nubes         float64   `json:"nubes"`
	Temperatura   float64   `json:"temperatura"`
	VientoFuerza  float64   `json:"viento_fuerza"`
	VientoRumbo   float64   `json:"viento_rumbo"`
	Mojado        float64   `json:"mojado"`
	LluviaCerca   []Cercano `json:"lluvia_cerca"`
	// Rayos es del contrato del Demo 2 (no, lejos o cerca). Solo va si el mundo trae rayos, así
	// el Demo 1 queda igual.
	Rayos string `json:"rayos,omitempty"`
}

type Cercano struct {
	Rumbo     float64 `json:"rumbo"`
	Distancia float64 `json:"distancia"`
	Fuerza    float64 `json:"fuerza"`
}

// RelojJSON dice cómo está el reloj del taller.
type RelojJSON struct {
	Pausado       bool    `json:"pausado"`
	Ritmo         float64 `json:"ritmo"`
	MomentoExacto string  `json:"momento_exacto"`
	InstanteMs    int64   `json:"instante_ms"`
}

// Respuesta es lo que dan /estado, /flujo y /orden.
type Respuesta struct {
	Datos Datos     `json:"datos"`
	Reloj RelojJSON `json:"reloj"`
}

var potencias = [...]float64{1, 10, 100, 1000, 10000}

func redondear(x float64, dec int) float64 {
	f := potencias[dec]
	return math.Round(float64(x*f)) / f
}

// rumboContrato deja un rumbo ya redondeado de 0 a menos de 360: 359.996 se redondea a 360, que
// es el norte.
func rumboContrato(r float64) float64 {
	if r >= 360 {
		return 0
	}
	return r
}

// DatosDe saca los datos del contrato de una pizarra, ya redondeados.
func DatosDe(p *comun.Pizarra) Datos {
	v := p.Valores
	d := Datos{
		Momento:       p.Momento.Format("2006-01-02T15:04"),
		SolAltura:     redondear(v["sol_altura"], 2),
		SolRumbo:      redondear(v["sol_rumbo"], 2),
		LunaAltura:    redondear(v["luna_altura"], 2),
		LunaRumbo:     rumboContrato(redondear(v["luna_rumbo"], 2)),
		LunaIluminada: redondear(v["luna_iluminada"], 3),
		Lluvia:        redondear(v["lluvia"], 2),
		Nubes:         redondear(v["nubes"], 3),
		Temperatura:   redondear(v["temperatura"], 2),
		VientoFuerza:  redondear(v["viento_fuerza"], 2),
		VientoRumbo:   redondear(v["viento_rumbo"], 1),
		Mojado:        redondear(v["mojado"], 3),
		LluviaCerca:   []Cercano{},
	}
	if r, ok := v["rayos"]; ok {
		d.Rayos = clima.NombreRayos(int(r))
	}
	for _, e := range p.Listas["lluvia_cerca"] {
		c := Cercano{Rumbo: redondear(e["rumbo"], 1), Distancia: redondear(e["distancia"], 2), Fuerza: redondear(e["fuerza"], 2)}
		// Ya redondeado tiene que seguir en el contrato: distancia y fuerza mayores que 0, rumbo
		// de 0 a menos de 360.
		if c.Distancia <= 0 || c.Fuerza <= 0 {
			continue
		}
		if c.Rumbo >= 360 {
			c.Rumbo = 0
		}
		d.LluviaCerca = append(d.LluviaCerca, c)
	}
	return d
}

func (s *Servidor) respuesta() Respuesta {
	inst, ritmo, pausado := s.reloj.Estado()
	p := s.mundo.En(inst)
	return Respuesta{
		Datos: DatosDe(p),
		Reloj: RelojJSON{
			Pausado: pausado, Ritmo: ritmo, InstanteMs: inst,
			MomentoExacto: p.Momento.Format("2006-01-02T15:04:05.000"),
		},
	}
}

// ---- Rutas -------------------------------------------------------------------------------

func (s *Servidor) estado(w http.ResponseWriter, r *http.Request) {
	taller.EscribirJSON(w, http.StatusOK, s.respuesta())
}

// flujo empuja la respuesta cada tanto (Server-Sent Events), y enseguida después de cada orden.
func (s *Servidor) flujo(w http.ResponseWriter, r *http.Request) {
	fl, ok := w.(http.Flusher)
	if !ok {
		taller.ErrorJSON(w, http.StatusInternalServerError, "este servidor no puede empujar")
		return
	}
	cada := 1000
	if c := r.URL.Query().Get("cada"); c != "" {
		n, err := strconv.Atoi(c)
		if err != nil || n < 100 || n > 60000 {
			taller.ErrorJSON(w, http.StatusBadRequest, "cada va en milisegundos, de 100 a 60000")
			return
		}
		cada = n
	}
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Connection", "keep-alive")

	aviso := make(chan struct{}, 1)
	s.mu.Lock()
	s.avisos[aviso] = true
	s.mu.Unlock()
	defer func() {
		s.mu.Lock()
		delete(s.avisos, aviso)
		s.mu.Unlock()
	}()

	t := time.NewTicker(time.Duration(cada) * time.Millisecond)
	defer t.Stop()
	for {
		b, _ := json.Marshal(s.respuesta())
		if _, err := fmt.Fprintf(w, "data: %s\n\n", b); err != nil {
			return
		}
		fl.Flush()
		select {
		case <-r.Context().Done():
			return
		case <-t.C:
		case <-aviso:
		}
	}
}

func (s *Servidor) avisar() {
	s.mu.Lock()
	defer s.mu.Unlock()
	for c := range s.avisos {
		select {
		case c <- struct{}{}:
		default:
		}
	}
}

// Orden es lo que manda la vista a /orden.
type Orden struct {
	Orden   string  `json:"orden"`
	Valor   float64 `json:"valor,omitempty"`
	Momento string  `json:"momento,omitempty"`
}

func (s *Servidor) orden(w http.ResponseWriter, r *http.Request) {
	// Solo JSON: un formulario de otra página no puede mandar este tipo sin pedir permiso antes.
	if tipo, _, err := mime.ParseMediaType(r.Header.Get("Content-Type")); err != nil || tipo != "application/json" {
		taller.ErrorJSON(w, http.StatusUnsupportedMediaType, "la orden va en JSON, con Content-Type: application/json")
		return
	}
	var o Orden
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096))
	d.DisallowUnknownFields()
	if err := d.Decode(&o); err != nil {
		taller.ErrorJSON(w, http.StatusBadRequest, "la orden no se entiende: "+err.Error())
		return
	}
	if _, err := d.Token(); err != io.EOF {
		taller.ErrorJSON(w, http.StatusBadRequest, "después de la orden no va nada más")
		return
	}
	switch o.Orden {
	case "pausar":
		s.reloj.Pausar()
	case "seguir":
		s.reloj.Seguir()
	case "ritmo":
		if err := s.reloj.Ritmo(o.Valor); err != nil {
			taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
	case "ir_a":
		t, err := s.leerMomento(o.Momento)
		if err != nil {
			taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
		s.reloj.IrA(t.UnixMilli())
	default:
		taller.ErrorJSON(w, http.StatusBadRequest, "órdenes que hay: pausar, seguir, ritmo, ir_a")
		return
	}
	s.avisar()
	taller.EscribirJSON(w, http.StatusOK, s.respuesta())
}

// leerMomento lee una fecha y hora del lugar: "2026-08-15T15:40", con segundos o sin hora.
func (s *Servidor) leerMomento(texto string) (time.Time, error) {
	zona := s.mundo.Tiempo.Zona()
	for _, f := range []string{"2006-01-02T15:04", "2006-01-02T15:04:05", "2006-01-02"} {
		if t, err := time.ParseInLocation(f, strings.TrimSpace(texto), zona); err == nil {
			return t, nil
		}
	}
	return time.Time{}, fmt.Errorf("momento debe ser como 2026-08-15T15:40")
}

// diaPedido lee ?fecha=AAAA-MM-DD&paso=minutos.
func (s *Servidor) diaPedido(r *http.Request) (time.Time, int, error) {
	q := r.URL.Query()
	f := q.Get("fecha")
	if f == "" {
		return time.Time{}, 0, fmt.Errorf("falta fecha=AAAA-MM-DD")
	}
	t, err := time.ParseInLocation("2006-01-02", f, s.mundo.Tiempo.Zona())
	if err != nil {
		return time.Time{}, 0, fmt.Errorf("fecha debe ser como 2026-08-15")
	}
	paso := 10
	if p := q.Get("paso"); p != "" {
		paso, err = strconv.Atoi(p)
		if err != nil || paso < 1 || paso > 60 {
			return time.Time{}, 0, fmt.Errorf("paso va en minutos, de 1 a 60")
		}
	}
	return t, paso, nil
}

// dia da un día entero como CSV, con las mismas columnas del día de ejemplo del contrato.
func (s *Servidor) dia(w http.ResponseWriter, r *http.Request) {
	inicio, paso, err := s.diaPedido(r)
	if err != nil {
		taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	_, _ = w.Write([]byte(DiaCSV(s.mundo, inicio, paso)))
}

// DiaCSV es el día que empieza en inicio (medianoche del lugar), una fila cada paso minutos,
// con las columnas del día de ejemplo del contrato. Lo da /dia.
func DiaCSV(m *mundo.Mundo, inicio time.Time, paso int) string {
	var b strings.Builder
	// La columna rayos va solo si el mundo trae rayos (Demo 2), al final.
	_, conRayos := m.En(inicio.UnixMilli()).Valores["rayos"]
	b.WriteString("momento,sol_altura,sol_rumbo,luna_altura,luna_rumbo,luna_iluminada,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,mojado")
	if conRayos {
		b.WriteString(",rayos")
	}
	b.WriteString("\n")
	for minuto := 0; minuto < 1440; minuto += paso {
		d := DatosDe(m.En(inicio.Add(time.Duration(minuto) * time.Minute).UnixMilli()))
		fmt.Fprintf(&b, "%s,%g,%g,%g,%g,%g,%g,%g,%g,%g,%g,%g", d.Momento, d.SolAltura, d.SolRumbo, d.LunaAltura, d.LunaRumbo, d.LunaIluminada, d.Lluvia,
			d.Nubes, d.Temperatura, d.VientoFuerza, d.VientoRumbo, d.Mojado)
		if conRayos {
			b.WriteString("," + d.Rayos)
		}
		b.WriteString("\n")
	}
	return b.String()
}

// diaCerca da la lluvia de cerca de un día, como dia-de-ejemplo-lluvia-cerca.csv.
func (s *Servidor) diaCerca(w http.ResponseWriter, r *http.Request) {
	inicio, paso, err := s.diaPedido(r)
	if err != nil {
		taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	_, _ = w.Write([]byte(DiaCercaCSV(s.mundo, inicio, paso)))
}

// DiaCercaCSV es la lluvia de cerca del día que empieza en inicio, una fila por nube cercana cada
// paso minutos. Lo da /dia-cerca.
func DiaCercaCSV(m *mundo.Mundo, inicio time.Time, paso int) string {
	var b strings.Builder
	b.WriteString("momento,rumbo,distancia,fuerza\n")
	for minuto := 0; minuto < 1440; minuto += paso {
		d := DatosDe(m.En(inicio.Add(time.Duration(minuto) * time.Minute).UnixMilli()))
		for _, c := range d.LluviaCerca {
			fmt.Fprintf(&b, "%s,%g,%g,%g\n", d.Momento, c.Rumbo, c.Distancia, c.Fuerza)
		}
	}
	return b.String()
}
