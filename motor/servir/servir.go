// Package servir deja ver un mundo por HTTP, el mismo trato para todos los demos (A-0011,
// encargo a-0018): los datos del contrato en /estado, un flujo que los empuja en /flujo y, solo
// en local, las órdenes del taller en /orden. No conoce a ningún demo: los datos de cada uno los
// arma con el archivo de su contrato (contrato.go; A-0012, punto 3) y, si tiene, le agrega sus
// rutas propias (Ruta).
//
// Un mundo sin memoria sale del instante: cada pedido lo calcula a la hora del reloj (Nuevo). Un
// mundo con memoria lo lleva un solo dueño que lo avanza y deja una foto; los pedidos leen la
// última foto (ConMemoria, dueno.go). Guardar la memoria en un archivo no es de aquí: el motor da
// y recibe los bytes, y gwd (servidor/) los escribe (A-0009).
package servir

import (
	"encoding/json"
	"fmt"
	"io"
	"log"
	"mime"
	"net/http"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"

	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/taller"
)

// Respuesta es lo que dan /estado, /flujo y /orden: los datos del contrato de un demo y el reloj.
type Respuesta[D any] struct {
	Datos D         `json:"datos"`
	Reloj RelojJSON `json:"reloj"`
}

// RelojJSON dice cómo está el reloj del taller.
type RelojJSON struct {
	Pausado       bool    `json:"pausado"`
	Ritmo         float64 `json:"ritmo"`
	MomentoExacto string  `json:"momento_exacto"`
	InstanteMs    int64   `json:"instante_ms"`
	// PoniendoseAlDia va solo en un mundo con memoria: el mundo va detrás del reloj (se está
	// poniendo al día) y los datos son del último paso.
	PoniendoseAlDia *bool `json:"poniendose_al_dia,omitempty"`
}

// Servidor atiende la vista de un mundo. D son los datos del contrato del demo.
type Servidor[D any] struct {
	datosDe func(*comun.Pizarra) D
	zona    *time.Location
	reloj   *taller.Reloj
	rutas   []ruta

	// Sin memoria: la pizarra de cualquier instante.
	en func(instante int64) *comun.Pizarra

	// Con memoria (dueno.go).
	conMemoria bool
	vivo       *mundo.Vivo
	op         Opciones

	// Guardar, si no es nil, recibe la memoria para escribirla (lo pone gwd). Se llama siempre con
	// el candado mu puesto: los guardados van en fila y el último es siempre el más nuevo. En un
	// mundo sin memoria no se llama nunca.
	Guardar func(b []byte)

	mu        sync.Mutex // lo que tocan el dueño y las órdenes: vivo, guardado, congelado
	congelado bool       // en -local, mientras el hijo nuevo arranca: no avanza ni guarda más
	corriendo atomic.Bool
	caido     atomic.Pointer[string] // el dueño entró en pánico: el mundo contesta 503
	foto      sync.RWMutex
	ultima    Respuesta[D]
	// ultimaJSON es ultima en JSON (o errJSON, si no se pudo), para los flujos.
	ultimaJSON []byte
	errJSON    error
	guardado   int64 // instante del último guardado
	despierta  chan struct{}
	parar      chan struct{}
	parado     chan struct{}
	cerrar     sync.Once

	avisosMu sync.Mutex
	avisos   map[chan struct{}]bool
}

type ruta struct {
	patron string
	h      http.HandlerFunc
}

// Nuevo arma el servidor de un mundo sin memoria: en da la pizarra de un instante, zona es la del
// lugar (para leer los momentos de ir_a) y datosDe pasa la pizarra a los datos del contrato (en
// un demo, Lectura.Datos).
func Nuevo[D any](en func(instante int64) *comun.Pizarra, zona *time.Location, r *taller.Reloj, datosDe func(*comun.Pizarra) D) *Servidor[D] {
	return &Servidor[D]{datosDe: datosDe, zona: zona, reloj: r, en: en, avisos: map[chan struct{}]bool{}}
}

// Ruta agrega una ruta propia del demo (por ejemplo "GET /dia"), con el patrón de
// http.ServeMux. Se agrega antes de pedir el Manejador.
func (s *Servidor[D]) Ruta(patron string, h http.HandlerFunc) {
	s.rutas = append(s.rutas, ruta{patron, h})
}

// Manejador da las rutas de los datos. POST /orden existe solo con conOrden (gwd -local); sin
// él, esa ruta da 404.
func (s *Servidor[D]) Manejador(conOrden bool) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /estado", func(w http.ResponseWriter, r *http.Request) {
		s.escribirRespuesta(w)
	})
	mux.HandleFunc("GET /flujo", s.flujo)
	if conOrden {
		mux.HandleFunc("POST /orden", s.orden)
		mux.HandleFunc("OPTIONS /orden", func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusNoContent) })
	}
	for _, r := range s.rutas {
		mux.HandleFunc(r.patron, r.h)
	}
	if !s.conMemoria {
		return mux
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if msg := s.caido.Load(); msg != nil {
			taller.ErrorJSON(w, http.StatusServiceUnavailable, *msg)
			return
		}
		mux.ServeHTTP(w, r)
	})
}

// respuesta da lo que se contesta ahora: sin memoria, el mundo en el instante del reloj; con
// memoria, la última foto del dueño.
func (s *Servidor[D]) respuesta() Respuesta[D] {
	if s.conMemoria {
		s.foto.RLock()
		defer s.foto.RUnlock()
		return s.ultima
	}
	inst, ritmo, pausado := s.reloj.Estado()
	p := s.en(inst)
	return Respuesta[D]{
		Datos: s.datosDe(p),
		Reloj: RelojJSON{
			Pausado: pausado, Ritmo: ritmo, InstanteMs: inst,
			MomentoExacto: p.Momento.Format("2006-01-02T15:04:05.000"),
		},
	}
}

// respuestaJSON da la respuesta en JSON. Con memoria, la foto ya escrita: se escribe una vez por
// foto, no una por cada flujo abierto.
func (s *Servidor[D]) respuestaJSON() ([]byte, error) {
	if s.conMemoria {
		s.foto.RLock()
		defer s.foto.RUnlock()
		return s.ultimaJSON, s.errJSON
	}
	return enJSON(s.respuesta())
}

// escribirRespuesta contesta la respuesta en JSON, como taller.EscribirJSON: las mismas
// cabeceras y el mismo texto, con su salto de línea al final. Si no se puede escribir, contesta
// 500.
func (s *Servidor[D]) escribirRespuesta(w http.ResponseWriter) {
	b, err := s.respuestaJSON()
	if err != nil {
		log.Printf("servir: no pude escribir la respuesta en JSON: %v", err)
		taller.ErrorJSON(w, http.StatusInternalServerError, "no pude escribir los datos")
		return
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(append(b[:len(b):len(b)], '\n'))
}

// agregador lo tiene un D que se escribe solo en JSON, en un buffer (Datos): así la respuesta
// no pasa por encoding/json, que relee y compacta lo que da un MarshalJSON.
type agregador interface {
	agregar(b []byte) ([]byte, error)
}

// enJSON escribe la respuesta en JSON, igual byte por byte que json.Marshal.
func enJSON[D any](r Respuesta[D]) ([]byte, error) {
	a, ok := any(r.Datos).(agregador)
	if !ok {
		return json.Marshal(r)
	}
	reloj, err := json.Marshal(r.Reloj)
	if err != nil {
		return nil, err
	}
	b := make([]byte, 0, 4096)
	b = append(b, `{"datos":`...)
	if b, err = a.agregar(b); err != nil {
		return nil, err
	}
	b = append(b, `,"reloj":`...)
	b = append(b, reloj...)
	return append(b, '}'), nil
}

// flujo empuja la respuesta cada tanto (Server-Sent Events), y enseguida después de cada orden.
func (s *Servidor[D]) flujo(w http.ResponseWriter, r *http.Request) {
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
		// Si la respuesta no se puede escribir en JSON, no se manda una línea vacía: se dice en
		// el log y se espera a la próxima.
		if b, err := s.respuestaJSON(); err != nil {
			log.Printf("servir: no pude escribir la respuesta en JSON: %v", err)
		} else {
			if _, err := fmt.Fprintf(w, "data: %s\n\n", b); err != nil {
				return
			}
			fl.Flush()
		}
		select {
		case <-r.Context().Done():
			return
		case <-t.C:
		case <-aviso:
			// Después de una orden se empuja enseguida; los pasos del dueño esperan al tictac.
		}
	}
}

// avisar les dice a los flujos abiertos que empujen ya.
func (s *Servidor[D]) avisar() {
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

func (s *Servidor[D]) orden(w http.ResponseWriter, r *http.Request) {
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
	if s.conMemoria {
		s.mu.Lock()
		congelado := s.congelado
		s.mu.Unlock()
		if congelado {
			taller.ErrorJSON(w, http.StatusServiceUnavailable, "gwd está cambiando de servidor; prueba en un momento")
			return
		}
	}
	switch {
	case o.Orden == "pausar":
		s.reloj.Pausar()
	case o.Orden == "seguir":
		s.reloj.Seguir()
	case o.Orden == "ritmo":
		if err := s.reloj.Ritmo(o.Valor); err != nil {
			taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
	case o.Orden == "ir_a":
		t, err := s.leerMomento(o.Momento)
		if err != nil {
			taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
			return
		}
		s.IrA(t.UnixMilli())
	case o.Orden == "renacer" && s.conMemoria:
		s.Renacer(-1)
	case s.conMemoria:
		taller.ErrorJSON(w, http.StatusBadRequest, "órdenes que hay: pausar, seguir, ritmo, ir_a, renacer")
		return
	default:
		taller.ErrorJSON(w, http.StatusBadRequest, "órdenes que hay: pausar, seguir, ritmo, ir_a")
		return
	}
	if s.conMemoria {
		s.tomarFoto()
	}
	s.avisar()
	if s.conMemoria {
		s.despertar()
	}
	s.escribirRespuesta(w)
}

// leerMomento lee una fecha y hora del lugar: "2026-08-15T15:40", con segundos o sin hora.
func (s *Servidor[D]) leerMomento(texto string) (time.Time, error) {
	for _, f := range []string{"2006-01-02T15:04", "2006-01-02T15:04:05", "2006-01-02"} {
		if t, err := time.ParseInLocation(f, strings.TrimSpace(texto), s.zona); err == nil {
			return t, nil
		}
	}
	return time.Time{}, fmt.Errorf("momento debe ser como 2026-08-15T15:40")
}

// IrA lleva el reloj a un instante. En un mundo con memoria, hacia adelante el dueño pone al
// mundo al día; hacia atrás no hay de dónde sacar lo que pasó, así que es renacer en ese instante
// (A-0009, punto 5).
func (s *Servidor[D]) IrA(instante int64) {
	if !s.conMemoria {
		s.reloj.IrA(instante)
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if instante >= s.vivo.Instante() {
		s.reloj.IrA(instante)
		return
	}
	s.renacer(instante)
}
