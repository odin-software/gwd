// Package servidor deja ver el mundo del Demo 2 por HTTP: los datos del contrato (versión 2), un
// flujo que los empuja, las órdenes del taller (solo en local) y un día entero en CSV. Es el mismo
// trato que el servidor del Demo 1 (mismas rutas), con los datos de este contrato. gwd
// (servidor/ en la raíz) lo monta en /demos/demo-2/ y pone la guardia y los archivos de la vista.
// El demo corre todo el año (D-0034). Ver LEEME.md.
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

	"gwd/demo-02/sim/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/nombres"
	"gwd/motor/taller"
)

// Reloj es el reloj del taller, del motor.
type Reloj = taller.Reloj

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj { return taller.NuevoReloj(ahora) }

// Servidor atiende la vista.
type Servidor struct {
	mundo *armar.Mundo
	reloj *Reloj

	mu     sync.Mutex
	avisos map[chan struct{}]bool
}

// Nuevo arma el servidor.
func Nuevo(m *armar.Mundo, r *Reloj) *Servidor {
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
	// Un día entero: /dia, /dia-cerca, /dia-cosas y /dia-entes.
	for _, se := range Series {
		mux.HandleFunc("GET /"+se.Nombre, s.diaCSV(se))
	}
	return mux
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato del Demo 2 (versión 4) en un momento.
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
	Rayos         string    `json:"rayos"`
	LluviaCerca   []Cercano `json:"lluvia_cerca"`
	Cosas         []Cosa    `json:"cosas"`
	Entes         []Ente    `json:"entes"`
}

type Cercano struct {
	Rumbo     float64 `json:"rumbo"`
	Distancia float64 `json:"distancia"`
	Fuerza    float64 `json:"fuerza"`
}

// Cosa es lo de cada cosa del contrato.
type Cosa struct {
	Nombre string   `json:"nombre"`
	Sol    float64  `json:"sol"`
	Calor  float64  `json:"calor"`
	Caben  int      `json:"caben"`
	Entes  []string `json:"entes"`
}

// Ente es lo de cada ente del contrato.
type Ente struct {
	Nombre string  `json:"nombre"`
	Donde  string  `json:"donde"`
	Hace   string  `json:"hace"`
	Ante   string  `json:"ante"`
	Calor  float64 `json:"calor"`
	Manda  string  `json:"manda"`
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

// DatosDe saca los datos del contrato de una pizarra del mundo, ya redondeados.
func DatosDe(m *armar.Mundo, p *comun.Pizarra) Datos {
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
		Rayos:         clima.NombreRayos(int(p.ValorO(nombres.Rayos, clima.RayosNo))),
		LluviaCerca:   []Cercano{},
		Cosas:         []Cosa{},
		Entes:         []Ente{},
	}
	for _, e := range p.Listas["lluvia_cerca"] {
		c := Cercano{Rumbo: redondear(e["rumbo"], 1), Distancia: redondear(e["distancia"], 2), Fuerza: redondear(e["fuerza"], 2)}
		if c.Distancia <= 0 || c.Fuerza <= 0 {
			continue
		}
		if c.Rumbo >= 360 {
			c.Rumbo = 0
		}
		d.LluviaCerca = append(d.LluviaCerca, c)
	}
	entes := m.Notar.EnPalabras(p)
	for _, c := range m.Lugar.Cosas {
		cs := Cosa{Nombre: c.Nombre, Caben: c.Caben, Entes: []string{},
			Sol:   redondear(v[nombres.DeCosa(c.Nombre, nombres.Sol)], 3),
			Calor: redondear(v[nombres.DeCosa(c.Nombre, nombres.Calor)], 2)}
		for _, e := range entes {
			if e.Donde == c.Nombre {
				cs.Entes = append(cs.Entes, e.Nombre)
			}
		}
		d.Cosas = append(d.Cosas, cs)
	}
	for _, e := range entes {
		d.Entes = append(d.Entes, Ente{Nombre: e.Nombre, Donde: e.Donde, Hace: e.Hace, Ante: e.Ante,
			Calor: redondear(e.Calor, 2), Manda: e.Manda})
	}
	return d
}

func (s *Servidor) respuesta() Respuesta {
	inst, ritmo, pausado := s.reloj.Estado()
	p := s.mundo.En(inst)
	return Respuesta{
		Datos: DatosDe(s.mundo, p),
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

// ---- Un día entero en CSV ---------------------------------------------------------------

// Serie es una de las rutas de un día entero: su nombre (el de la ruta, sin la barra), su
// cabeza y cómo se escriben las filas de un momento. Todas salen todo el año.
type Serie struct {
	Nombre string
	cabeza string
	fila   func(b *strings.Builder, d Datos)
}

// Series son las rutas de un día entero, en este orden: dia, dia-cerca, dia-cosas, dia-entes.
var Series = []Serie{
	{"dia", "momento,sol_altura,sol_rumbo,luna_altura,luna_rumbo,luna_iluminada,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos\n", func(b *strings.Builder, d Datos) {
		fmt.Fprintf(b, "%s,%g,%g,%g,%g,%g,%g,%g,%g,%g,%g,%s\n", d.Momento, d.SolAltura, d.SolRumbo, d.LunaAltura, d.LunaRumbo, d.LunaIluminada, d.Lluvia,
			d.Nubes, d.Temperatura, d.VientoFuerza, d.VientoRumbo, d.Rayos)
	}},
	{"dia-cerca", "momento,rumbo,distancia,fuerza\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.LluviaCerca {
			fmt.Fprintf(b, "%s,%g,%g,%g\n", d.Momento, c.Rumbo, c.Distancia, c.Fuerza)
		}
	}},
	{"dia-cosas", "momento,nombre,sol,calor,caben,entes\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.Cosas {
			fmt.Fprintf(b, "%s,%s,%g,%g,%d,%s\n", d.Momento, c.Nombre, c.Sol, c.Calor, c.Caben, strings.Join(c.Entes, ";"))
		}
	}},
	{"dia-entes", "momento,nombre,donde,hace,ante,calor,manda\n", func(b *strings.Builder, d Datos) {
		for _, e := range d.Entes {
			fmt.Fprintf(b, "%s,%s,%s,%s,%s,%g,%s\n", d.Momento, e.Nombre, e.Donde, e.Hace, e.Ante, e.Calor, e.Manda)
		}
	}},
}

// CSV es el día de la serie que empieza en inicio (medianoche del lugar), una muestra cada paso
// minutos.
func (se Serie) CSV(m *armar.Mundo, inicio time.Time, paso int) string {
	var b strings.Builder
	b.WriteString(se.cabeza)
	for minuto := 0; minuto < 1440; minuto += paso {
		se.fila(&b, DatosDe(m, m.En(inicio.Add(time.Duration(minuto)*time.Minute).UnixMilli())))
	}
	return b.String()
}

// diaCSV da un día entero de la serie (?fecha=AAAA-MM-DD&paso=minutos) como CSV.
func (s *Servidor) diaCSV(se Serie) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		f := q.Get("fecha")
		if f == "" {
			taller.ErrorJSON(w, http.StatusBadRequest, "falta fecha=AAAA-MM-DD")
			return
		}
		inicio, err := time.ParseInLocation("2006-01-02", f, s.mundo.Tiempo.Zona())
		if err != nil {
			taller.ErrorJSON(w, http.StatusBadRequest, "fecha debe ser como 2026-08-15")
			return
		}
		paso := 10
		if p := q.Get("paso"); p != "" {
			paso, err = strconv.Atoi(p)
			if err != nil || paso < 1 || paso > 60 {
				taller.ErrorJSON(w, http.StatusBadRequest, "paso va en minutos, de 1 a 60")
				return
			}
		}
		w.Header().Set("Content-Type", "text/csv; charset=utf-8")
		_, _ = w.Write([]byte(se.CSV(s.mundo, inicio, paso)))
	}
}
