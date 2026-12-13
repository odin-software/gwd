// Package servidor deja ver el mundo vivo del Demo 3 por HTTP: los datos del contrato (versión 1)
// en /estado, un flujo que los empuja en /flujo y, solo en local, las órdenes del taller en
// /orden. No sirve días enteros: un mundo con memoria no se puede calcular desde la fecha
// (encargo a-0014, punto 4).
//
// Un solo dueño avanza el mundo (a-0014, punto 1): una goroutine que, cada tanto, lo lleva hasta
// el instante del reloj y deja una foto de los datos. Los pedidos leen la última foto. gwd
// (servidor/ en la raíz) lo monta en /demos/demo-3/ y guarda su memoria en un archivo.
package servidor

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"math"
	"mime"
	"net/http"
	"runtime/debug"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"gwd/demo-03/sim/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/taller"
)

// GuardarCada es cada cuánto tiempo del mundo se guarda la memoria (A-0009, punto 2).
const GuardarCada = 10 * time.Minute

// PasosPorVuelta es cuántos pasos da el dueño antes de soltar la foto: así, mientras se pone al
// día, el mundo responde con lo último que tiene.
const PasosPorVuelta = 2000

// Servidor atiende la vista y lleva el mundo.
type Servidor struct {
	mundo *armar.Mundo
	vivo  *mundo.Vivo
	reloj *taller.Reloj
	local bool

	// Guardar, si no es nil, recibe la memoria para escribirla (lo pone gwd). Se llama siempre con
	// el candado mu puesto: los guardados van en fila y el último es siempre el más nuevo.
	Guardar func(b []byte)

	mu        sync.Mutex // lo que tocan el dueño y las órdenes: vivo, guardado, congelado
	congelado bool       // en -local, mientras el hijo nuevo arranca: no avanza ni guarda más
	corriendo atomic.Bool
	caido     atomic.Pointer[string] // el dueño entró en pánico: el Demo 3 contesta 503
	foto      sync.RWMutex
	ultima    Respuesta
	guardado  int64 // instante del último guardado
	avisosMu  sync.Mutex
	avisos    map[chan struct{}]bool
	despierta chan struct{}
	parar     chan struct{}
	parado    chan struct{}
	cerrar    sync.Once
}

// Nuevo arma el servidor con un mundo ya nacido o recordado. local dice si es gwd -local (las
// órdenes, y el reloj que sigue desde la memoria).
func Nuevo(m *armar.Mundo, v *mundo.Vivo, r *taller.Reloj, local bool) *Servidor {
	s := &Servidor{mundo: m, vivo: v, reloj: r, local: local, avisos: map[chan struct{}]bool{},
		despierta: make(chan struct{}, 1), parar: make(chan struct{}), parado: make(chan struct{}),
		guardado: v.Instante()}
	s.tomarFoto()
	return s
}

// Empezar pone a correr al dueño.
func (s *Servidor) Empezar() {
	s.corriendo.Store(true)
	go s.correr()
}

// correr es el dueño: avanza el mundo con el reloj hasta que se le pide parar. Si entra en
// pánico, el Demo 3 queda caído (503) y no guarda más, pero gwd y los otros demos siguen.
func (s *Servidor) correr() {
	defer close(s.parado)
	defer func() {
		if r := recover(); r != nil {
			msg := fmt.Sprintf("el Demo 3 se cayó y no guarda más su memoria: %v", r)
			log.Printf("gwd: %s\n%s", msg, debug.Stack())
			s.caido.Store(&msg)
		}
	}()
	t := time.NewTicker(200 * time.Millisecond)
	defer t.Stop()
	for {
		atrasado := s.vuelta()
		if atrasado {
			select {
			case <-s.parar:
				return
			default:
			}
			continue
		}
		select {
		case <-s.parar:
			return
		case <-t.C:
		case <-s.despierta:
		}
	}
}

// vuelta lleva el mundo hacia el instante del reloj, a lo más PasosPorVuelta pasos. Da si quedó
// atrasado.
func (s *Servidor) vuelta() bool {
	atrasado, n := s.avanzar()
	s.tomarFoto()
	if n > 0 {
		s.avisar()
	}
	return atrasado
}

func (s *Servidor) avanzar() (atrasado bool, n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.congelado {
		return false, 0
	}
	// El reloj se lee con el candado puesto: una orden que lo mueve (ir_a, renacer) lo mueve con
	// el candado puesto también, así que el dueño nunca avanza hacia un instante viejo.
	inst := s.reloj.Instante()
	for n < PasosPorVuelta && s.vivo.Instante()+s.vivo.PasoMs() <= inst {
		s.vivo.Paso()
		n++
	}
	if s.vivo.Instante()-s.guardado >= GuardarCada.Milliseconds() {
		s.guardarYa()
	}
	return s.vivo.Instante()+s.vivo.PasoMs() <= inst, n
}

// guardarYa guarda la memoria como está. Con el candado mu puesto.
func (s *Servidor) guardarYa() {
	if s.congelado || s.caido.Load() != nil {
		return // congelado, ya guardó; caído, lo que tiene puede estar a medias
	}
	s.guardado = s.vivo.Instante()
	if s.Guardar == nil {
		return
	}
	if mem, err := s.memoria(); err == nil {
		s.Guardar(mem)
	} else {
		log.Printf("gwd: no pude armar la memoria del Demo 3: %v", err)
	}
}

// Congelar guarda la memoria y deja de avanzar y de guardar: en gwd -local, el hijo de antes lo
// hace antes de que arranque el nuevo, que lee esa memoria. Sigue contestando con la última foto.
func (s *Servidor) Congelar() {
	s.mu.Lock()
	defer s.mu.Unlock()
	if !s.congelado {
		s.guardarYa()
		s.congelado = true
	}
}

// Descongelar vuelve a avanzar (el hijo nuevo no arrancó).
func (s *Servidor) Descongelar() {
	s.mu.Lock()
	s.congelado = false
	s.mu.Unlock()
	s.despertar()
}

func (s *Servidor) despertar() {
	select {
	case s.despierta <- struct{}{}:
	default:
	}
}

// Cerrar para al dueño y guarda la memoria (al apagarse bien). Espera a que el dueño termine su
// vuelta, por larga que sea: guardar a mitad de una vuelta guardaría otra cosa.
func (s *Servidor) Cerrar() { s.cerrar.Do(s.cerrarYa) }

func (s *Servidor) cerrarYa() {
	close(s.parar)
	if s.corriendo.Load() {
		<-s.parado
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.guardarYa()
}

// ---- La memoria ---------------------------------------------------------------------------

// Archivo es lo que se guarda: el nacimiento con el que nació el mundo, su memoria y, para
// local, cómo estaba el reloj.
type Archivo struct {
	// Nacimiento es el de la configuración cuando el mundo nació (a-0015). Una memoria de antes de
	// a-0015 no lo trae: se toma como si tuviera el de la configuración.
	Nacimiento string         `json:"nacimiento,omitempty"`
	Reloj      *RelojGuardado `json:"reloj,omitempty"`
	Memoria    mundo.Memoria  `json:"memoria"`
}

// RelojGuardado es el reloj del taller como quedó.
type RelojGuardado struct {
	Instante int64   `json:"instante"`
	Ritmo    float64 `json:"ritmo"`
	Pausado  bool    `json:"pausado"`
}

func (s *Servidor) memoria() ([]byte, error) {
	a := Archivo{Nacimiento: s.mundo.Demo.Nacimiento, Memoria: s.vivo.Memoria()}
	if s.local {
		inst, ritmo, pausado := s.reloj.Estado()
		a.Reloj = &RelojGuardado{Instante: inst, Ritmo: ritmo, Pausado: pausado}
	}
	return json.MarshalIndent(a, "", " ")
}

// Memoria da el archivo de la memoria como está ahora.
func (s *Servidor) Memoria() ([]byte, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.memoria()
}

// LeerArchivo lee un archivo de memoria sin aceptar nombres que no conoce.
func LeerArchivo(b []byte) (Archivo, error) {
	var a Archivo
	d := json.NewDecoder(strings.NewReader(string(b)))
	d.DisallowUnknownFields()
	if err := d.Decode(&a); err != nil {
		return a, err
	}
	if a.Memoria.Valores == nil {
		return a, fmt.Errorf("la memoria no trae valores")
	}
	return a, nil
}

// Arrancar arma el mundo vivo desde un archivo de memoria (b), o lo hace nacer si b es nil. En
// local, el reloj sigue desde donde quedó; en público, el reloj es la hora real. Da avisos de lo
// que quedó sin usar. Si la memoria no se puede leer, da error y no toca nada.
//
// Si la memoria nació con otro nacimiento que el de la configuración, el mundo renace en el
// instante del reloj, como con la orden renacer, y lo dice en los avisos (a-0015): es una orden
// escrita en la configuración, no una memoria dañada. Aun así, la memoria tiene que leerse bien.
func Arrancar(m *armar.Mundo, b []byte, r *taller.Reloj, local bool) (*mundo.Vivo, []string, error) {
	v, err := m.Vivo()
	if err != nil {
		return nil, nil, err
	}
	if b == nil {
		v.Nacer(r.Instante())
		return v, nil, nil
	}
	a, err := LeerArchivo(b)
	if err != nil {
		return nil, nil, fmt.Errorf("memoria dañada: %w", err)
	}
	if local && a.Reloj != nil {
		if err := r.Fijar(a.Reloj.Instante, a.Reloj.Ritmo, a.Reloj.Pausado); err != nil {
			return nil, nil, fmt.Errorf("memoria dañada: %w", err)
		}
	}
	if a.Nacimiento != "" && a.Nacimiento != m.Demo.Nacimiento {
		v.Nacer(r.Instante())
		return v, []string{fmt.Sprintf("renace: la configuración dice nacimiento %q y la memoria nació con %q",
			m.Demo.Nacimiento, a.Nacimiento)}, nil
	}
	avisos, err := v.Recordar(a.Memoria)
	if err != nil {
		return nil, nil, fmt.Errorf("memoria dañada: %w", err)
	}
	return v, avisos, nil
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato del Demo 3 (versión 1) en un momento.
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

// Cosa es lo de cada cosa del contrato. mojado, verde y seco solo en las matas.
type Cosa struct {
	Nombre string   `json:"nombre"`
	Sol    float64  `json:"sol"`
	Calor  float64  `json:"calor"`
	Caben  int      `json:"caben"`
	Entes  []string `json:"entes"`
	Mojado *float64 `json:"mojado,omitempty"`
	Verde  *float64 `json:"verde,omitempty"`
	Seco   *float64 `json:"seco,omitempty"`
}

// Ente es lo de cada ente del contrato.
type Ente struct {
	Nombre  string  `json:"nombre"`
	Clase   string  `json:"clase"`
	Tamano  float64 `json:"tamano"`
	Donde   string  `json:"donde"`
	Hace    string  `json:"hace"`
	Ante    string  `json:"ante"`
	Calor   float64 `json:"calor"`
	Energia float64 `json:"energia"`
	Agotado bool    `json:"agotado"`
	Manda   string  `json:"manda"`
}

// RelojJSON dice cómo está el reloj del taller y si el mundo está al día con él.
type RelojJSON struct {
	Pausado       bool    `json:"pausado"`
	Ritmo         float64 `json:"ritmo"`
	MomentoExacto string  `json:"momento_exacto"`
	InstanteMs    int64   `json:"instante_ms"`
	// El mundo va detrás del reloj (se está poniendo al día): los datos son del último paso.
	PoniendoseAlDia bool `json:"poniendose_al_dia"`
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

func rumboContrato(r float64) float64 {
	if r >= 360 {
		return 0
	}
	return r
}

// DatosDe saca los datos del contrato de una pizarra del mundo vivo, ya redondeados.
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
	frac := func(x float64) *float64 {
		r := redondear(math.Max(0, math.Min(1, x)), 3)
		return &r
	}
	for _, c := range m.Lugar.Cosas {
		cs := Cosa{Nombre: c.Nombre, Caben: c.Caben, Entes: []string{},
			Sol:   redondear(v[nombres.DeCosa(c.Nombre, nombres.Sol)], 3),
			Calor: redondear(v[nombres.DeCosa(c.Nombre, nombres.Calor)], 2)}
		if tope := m.Crecer.Tope(c.Nombre); tope > 0 {
			cs.Mojado = frac(v[nombres.DeCosa(c.Nombre, "mojado")])
			cs.Verde = frac(v[nombres.DeCosa(c.Nombre, crecer.Verde)] / tope)
			cs.Seco = frac(v[nombres.DeCosa(c.Nombre, crecer.Seco)] / tope)
		}
		for _, e := range entes {
			if e.Donde == c.Nombre {
				cs.Entes = append(cs.Entes, e.Nombre)
			}
		}
		d.Cosas = append(d.Cosas, cs)
	}
	tamanos := map[string]float64{}
	for _, e := range m.Notar.Config().Entes {
		tamanos[e.Nombre] = e.Tamano
	}
	for _, e := range entes {
		d.Entes = append(d.Entes, Ente{Nombre: e.Nombre, Clase: m.Clases[e.Nombre], Tamano: tamanos[e.Nombre],
			Donde: e.Donde, Hace: e.Hace, Ante: e.Ante, Calor: redondear(e.Calor, 2),
			Energia: redondear(v[nombres.DeEnte(e.Nombre, energia.Energia)], 3),
			Agotado: v[nombres.DeEnte(e.Nombre, energia.Agotado)] > 0, Manda: e.Manda})
	}
	return d
}

// tomarFoto deja la respuesta del instante del reloj: el cielo de ese instante y lo de los
// sistemas con memoria como quedó en el último paso.
func (s *Servidor) tomarFoto() {
	inst, ritmo, pausado := s.reloj.Estado()
	p, atrasado := func() (*comun.Pizarra, bool) {
		s.mu.Lock()
		defer s.mu.Unlock()
		return s.vivo.En(inst), s.vivo.Instante()+2*s.vivo.PasoMs() <= inst
	}()
	r := Respuesta{
		Datos: DatosDe(s.mundo, p),
		Reloj: RelojJSON{Pausado: pausado, Ritmo: ritmo, InstanteMs: inst, PoniendoseAlDia: atrasado,
			MomentoExacto: p.Momento.Format("2006-01-02T15:04:05.000")},
	}
	s.foto.Lock()
	s.ultima = r
	s.foto.Unlock()
}

func (s *Servidor) respuesta() Respuesta {
	s.foto.RLock()
	defer s.foto.RUnlock()
	return s.ultima
}

// ---- Rutas -------------------------------------------------------------------------------

// Manejador da las rutas de los datos. POST /orden existe solo con conOrden (gwd -local).
func (s *Servidor) Manejador(conOrden bool) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /estado", func(w http.ResponseWriter, r *http.Request) {
		taller.EscribirJSON(w, http.StatusOK, s.respuesta())
	})
	mux.HandleFunc("GET /flujo", s.flujo)
	if conOrden {
		mux.HandleFunc("POST /orden", s.orden)
		mux.HandleFunc("OPTIONS /orden", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) })
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if msg := s.caido.Load(); msg != nil {
			taller.ErrorJSON(w, http.StatusServiceUnavailable, *msg)
			return
		}
		mux.ServeHTTP(w, r)
	})
}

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
	s.avisosMu.Lock()
	s.avisos[aviso] = true
	s.avisosMu.Unlock()
	defer func() {
		s.avisosMu.Lock()
		delete(s.avisos, aviso)
		s.avisosMu.Unlock()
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
			// Después de una orden se empuja enseguida; los pasos del dueño esperan al tictac.
		}
	}
}

func (s *Servidor) avisar() {
	s.avisosMu.Lock()
	defer s.avisosMu.Unlock()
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
	s.mu.Lock()
	congelado := s.congelado
	s.mu.Unlock()
	if congelado {
		taller.ErrorJSON(w, http.StatusServiceUnavailable, "gwd está cambiando de servidor; prueba en un momento")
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
		s.IrA(t.UnixMilli())
	case "renacer":
		s.Renacer(-1)
	default:
		taller.ErrorJSON(w, http.StatusBadRequest, "órdenes que hay: pausar, seguir, ritmo, ir_a, renacer")
		return
	}
	s.tomarFoto()
	s.avisar()
	s.despertar()
	taller.EscribirJSON(w, http.StatusOK, s.respuesta())
}

// IrA lleva el reloj a un instante. Hacia adelante, el dueño pone al mundo al día; hacia atrás no
// hay de dónde sacar lo que pasó, así que es renacer en ese instante (A-0009, punto 5).
func (s *Servidor) IrA(instante int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if instante >= s.vivo.Instante() {
		s.reloj.IrA(instante)
		return
	}
	s.renacer(instante)
}

// Renacer hace nacer el mundo de nuevo en un instante (o, si es negativo, en el del reloj), como
// dice su configuración.
func (s *Servidor) Renacer(instante int64) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if instante < 0 {
		instante = s.reloj.Instante()
	}
	s.renacer(instante)
}

// renacer, con el candado puesto: nace el mundo, mueve el reloj y guarda.
func (s *Servidor) renacer(instante int64) {
	s.vivo.Nacer(instante)
	s.reloj.IrA(instante)
	s.guardarYa()
}

func (s *Servidor) leerMomento(texto string) (time.Time, error) {
	zona := s.mundo.Tiempo.Zona()
	for _, f := range []string{"2006-01-02T15:04", "2006-01-02T15:04:05", "2006-01-02"} {
		if t, err := time.ParseInLocation(f, strings.TrimSpace(texto), zona); err == nil {
			return t, nil
		}
	}
	return time.Time{}, fmt.Errorf("momento debe ser como 2026-08-15T15:40")
}
