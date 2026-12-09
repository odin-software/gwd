// Package servidor deja ver el mundo del Demo 2 por HTTP: los datos del contrato (versión 2), un
// flujo que los empuja, las órdenes del taller y un día entero en CSV. Es el mismo trato que el
// servidor del Demo 1 (mismas rutas y mismas guardias), con los datos de este contrato; el reloj
// del taller es el del Demo 1. Ver LEEME.md.
package servidor

import (
	"encoding/json"
	"fmt"
	"io"
	"math"
	"mime"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"sync"
	"time"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/comun"
	reloj1 "gwd/demo-01/sim/servidor"
	"gwd/demo-02/sim/armar"
	"gwd/demo-02/sim/nombres"
)

// Reloj es el reloj del taller del Demo 1.
type Reloj = reloj1.Reloj

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj { return reloj1.NuevoReloj(ahora) }

// Servidor atiende la vista.
type Servidor struct {
	mundo   *armar.Mundo
	reloj   *Reloj
	carpeta string // demos/demo-02, para servir la vista y el contrato
	hosts   map[string]bool

	mu     sync.Mutex
	avisos map[chan struct{}]bool
}

// Nuevo arma el servidor. carpeta puede ir vacía para no servir archivos. hosts son los nombres
// por los que se le puede hablar (su IP de Tailscale y su nombre de MagicDNS), además de
// 127.0.0.1, localhost y ::1, que valen siempre.
func Nuevo(m *armar.Mundo, r *Reloj, carpeta string, hosts ...string) *Servidor {
	s := &Servidor{mundo: m, reloj: r, carpeta: carpeta, avisos: map[chan struct{}]bool{},
		hosts: map[string]bool{"127.0.0.1": true, "localhost": true, "::1": true}}
	for _, h := range hosts {
		if h = normalizarHost(h); h != "" {
			s.hosts[h] = true
		}
	}
	return s
}

func normalizarHost(h string) string {
	return strings.TrimSuffix(strings.ToLower(strings.Trim(h, "[]")), ".")
}

// Manejador da las rutas.
func (s *Servidor) Manejador() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /estado", s.estado)
	mux.HandleFunc("GET /flujo", s.flujo)
	mux.HandleFunc("POST /orden", s.orden)
	mux.HandleFunc("OPTIONS /orden", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) })
	mux.HandleFunc("GET /dia", s.diaCSV(csvCielo))
	mux.HandleFunc("GET /dia-cerca", s.diaCSV(csvCerca))
	mux.HandleFunc("GET /dia-cosas", s.diaCSV(csvCosas))
	mux.HandleFunc("GET /dia-entes", s.diaCSV(csvEntes))
	if s.carpeta != "" {
		fs := http.FileServer(http.Dir(s.carpeta))
		mux.Handle("GET /vista/", fs)
		mux.Handle("GET /contrato/", fs)
	}
	return s.guardia(mux)
}

// guardia deja pasar solo lo que viene de esta máquina o de los equipos de Kendry, como en el
// Demo 1: el Host tiene que ser uno de los nombres permitidos, y si trae Origin, la página tiene
// que estar servida desde uno de esos nombres (en cualquier puerto).
func (s *Servidor) guardia(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !s.hosts[normalizarHost(hostSinPuerto(r.Host))] {
			errorJSON(w, http.StatusForbidden, "este servidor no atiende ese nombre")
			return
		}
		if o := r.Header.Get("Origin"); o != "" {
			u, err := url.Parse(o)
			if err != nil || !s.hosts[normalizarHost(u.Hostname())] {
				errorJSON(w, http.StatusForbidden, "esa página no puede hablarle a la simulación")
				return
			}
			w.Header().Set("Access-Control-Allow-Origin", o)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
			w.Header().Set("Vary", "Origin")
		}
		h.ServeHTTP(w, r)
	})
}

func hostSinPuerto(h string) string {
	if host, _, err := net.SplitHostPort(h); err == nil {
		return host
	}
	return h
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato del Demo 2 (versión 2) en un momento.
type Datos struct {
	Momento      string    `json:"momento"`
	SolAltura    float64   `json:"sol_altura"`
	SolRumbo     float64   `json:"sol_rumbo"`
	Lluvia       float64   `json:"lluvia"`
	Nubes        float64   `json:"nubes"`
	Temperatura  float64   `json:"temperatura"`
	VientoFuerza float64   `json:"viento_fuerza"`
	VientoRumbo  float64   `json:"viento_rumbo"`
	Rayos        string    `json:"rayos"`
	LluviaCerca  []Cercano `json:"lluvia_cerca"`
	Cosas        []Cosa    `json:"cosas"`
	Entes        []Ente    `json:"entes"`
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

// DatosDe saca los datos del contrato de una pizarra del mundo, ya redondeados.
func DatosDe(m *armar.Mundo, p *comun.Pizarra) Datos {
	v := p.Valores
	d := Datos{
		Momento:      p.Momento.Format("2006-01-02T15:04"),
		SolAltura:    redondear(v["sol_altura"], 2),
		SolRumbo:     redondear(v["sol_rumbo"], 2),
		Lluvia:       redondear(v["lluvia"], 2),
		Nubes:        redondear(v["nubes"], 3),
		Temperatura:  redondear(v["temperatura"], 2),
		VientoFuerza: redondear(v["viento_fuerza"], 2),
		VientoRumbo:  redondear(v["viento_rumbo"], 1),
		Rayos:        clima.NombreRayos(int(p.ValorO(nombres.Rayos, clima.RayosNo))),
		LluviaCerca:  []Cercano{},
		Cosas:        []Cosa{},
		Entes:        []Ente{},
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

// enTemporada deja el reloj dentro de los meses del demo: si se salió (corriendo pasó del último
// mes), salta al primer día de la temporada siguiente.
func (s *Servidor) enTemporada() {
	inst, _, _ := s.reloj.Estado()
	t := s.mundo.Demo.Temporada
	m := time.UnixMilli(inst).In(s.mundo.Tiempo.Zona())
	if t.Dentro(m) {
		return
	}
	s.reloj.IrA(InicioDeTemporada(s.mundo, m).UnixMilli())
}

// InicioDeTemporada da el primer momento de la temporada que sigue a m (o m si ya está dentro).
func InicioDeTemporada(mu *armar.Mundo, m time.Time) time.Time {
	t := mu.Demo.Temporada
	if t.Dentro(m) {
		return m
	}
	anio := m.Year()
	if int(m.Month()) > t.HastaMes {
		anio++
	}
	return time.Date(anio, time.Month(t.DesdeMes), 1, 0, 0, 0, 0, mu.Tiempo.Zona())
}

func (s *Servidor) respuesta() Respuesta {
	s.enTemporada()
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

func escribirJSON(w http.ResponseWriter, codigo int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(codigo)
	_ = json.NewEncoder(w).Encode(v)
}

func errorJSON(w http.ResponseWriter, codigo int, msg string) {
	escribirJSON(w, codigo, map[string]string{"error": msg})
}

// ---- Rutas -------------------------------------------------------------------------------

func (s *Servidor) estado(w http.ResponseWriter, r *http.Request) {
	escribirJSON(w, http.StatusOK, s.respuesta())
}

// flujo empuja la respuesta cada tanto (Server-Sent Events), y enseguida después de cada orden.
func (s *Servidor) flujo(w http.ResponseWriter, r *http.Request) {
	fl, ok := w.(http.Flusher)
	if !ok {
		errorJSON(w, http.StatusInternalServerError, "este servidor no puede empujar")
		return
	}
	cada := 1000
	if c := r.URL.Query().Get("cada"); c != "" {
		n, err := strconv.Atoi(c)
		if err != nil || n < 100 || n > 60000 {
			errorJSON(w, http.StatusBadRequest, "cada va en milisegundos, de 100 a 60000")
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
		errorJSON(w, http.StatusUnsupportedMediaType, "la orden va en JSON, con Content-Type: application/json")
		return
	}
	var o Orden
	d := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096))
	d.DisallowUnknownFields()
	if err := d.Decode(&o); err != nil {
		errorJSON(w, http.StatusBadRequest, "la orden no se entiende: "+err.Error())
		return
	}
	if _, err := d.Token(); err != io.EOF {
		errorJSON(w, http.StatusBadRequest, "después de la orden no va nada más")
		return
	}
	switch o.Orden {
	case "pausar":
		s.reloj.Pausar()
	case "seguir":
		s.reloj.Seguir()
	case "ritmo":
		if err := s.reloj.Ritmo(o.Valor); err != nil {
			errorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
	case "ir_a":
		t, err := s.leerMomento(o.Momento)
		if err != nil {
			errorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
		if !s.mundo.Demo.Temporada.Dentro(t) {
			errorJSON(w, http.StatusBadRequest, s.fueraDeTemporada())
			return
		}
		s.reloj.IrA(t.UnixMilli())
	default:
		errorJSON(w, http.StatusBadRequest, "órdenes que hay: pausar, seguir, ritmo, ir_a")
		return
	}
	s.avisar()
	escribirJSON(w, http.StatusOK, s.respuesta())
}

func (s *Servidor) fueraDeTemporada() string {
	t := s.mundo.Demo.Temporada
	return fmt.Sprintf("el demo corre del mes %d al %d", t.DesdeMes, t.HastaMes)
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

// formaCSV es la cabeza de un CSV y cómo se escriben las filas de un momento.
type formaCSV struct {
	cabeza string
	fila   func(b *strings.Builder, d Datos)
}

var (
	csvCielo = formaCSV{"momento,sol_altura,sol_rumbo,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos\n", func(b *strings.Builder, d Datos) {
		fmt.Fprintf(b, "%s,%g,%g,%g,%g,%g,%g,%g,%s\n", d.Momento, d.SolAltura, d.SolRumbo, d.Lluvia,
			d.Nubes, d.Temperatura, d.VientoFuerza, d.VientoRumbo, d.Rayos)
	}}
	csvCerca = formaCSV{"momento,rumbo,distancia,fuerza\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.LluviaCerca {
			fmt.Fprintf(b, "%s,%g,%g,%g\n", d.Momento, c.Rumbo, c.Distancia, c.Fuerza)
		}
	}}
	csvCosas = formaCSV{"momento,nombre,sol,calor,caben,entes\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.Cosas {
			fmt.Fprintf(b, "%s,%s,%g,%g,%d,%s\n", d.Momento, c.Nombre, c.Sol, c.Calor, c.Caben, strings.Join(c.Entes, ";"))
		}
	}}
	csvEntes = formaCSV{"momento,nombre,donde,hace,ante,calor,manda\n", func(b *strings.Builder, d Datos) {
		for _, e := range d.Entes {
			fmt.Fprintf(b, "%s,%s,%s,%s,%s,%g,%s\n", d.Momento, e.Nombre, e.Donde, e.Hace, e.Ante, e.Calor, e.Manda)
		}
	}}
)

// diaCSV da un día entero (?fecha=AAAA-MM-DD&paso=minutos) como CSV.
func (s *Servidor) diaCSV(forma formaCSV) http.HandlerFunc {
	cabeza, fila := forma.cabeza, forma.fila
	return func(w http.ResponseWriter, r *http.Request) {
		q := r.URL.Query()
		f := q.Get("fecha")
		if f == "" {
			errorJSON(w, http.StatusBadRequest, "falta fecha=AAAA-MM-DD")
			return
		}
		inicio, err := time.ParseInLocation("2006-01-02", f, s.mundo.Tiempo.Zona())
		if err != nil {
			errorJSON(w, http.StatusBadRequest, "fecha debe ser como 2026-08-15")
			return
		}
		if !s.mundo.Demo.Temporada.Dentro(inicio) {
			errorJSON(w, http.StatusBadRequest, s.fueraDeTemporada())
			return
		}
		paso := 10
		if p := q.Get("paso"); p != "" {
			paso, err = strconv.Atoi(p)
			if err != nil || paso < 1 || paso > 60 {
				errorJSON(w, http.StatusBadRequest, "paso va en minutos, de 1 a 60")
				return
			}
		}
		var b strings.Builder
		b.WriteString(cabeza)
		for m := 0; m < 1440; m += paso {
			fila(&b, DatosDe(s.mundo, s.mundo.En(inicio.Add(time.Duration(m)*time.Minute).UnixMilli())))
		}
		w.Header().Set("Content-Type", "text/csv; charset=utf-8")
		_, _ = w.Write([]byte(b.String()))
	}
}
