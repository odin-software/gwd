package servir

// El dueño de un mundo con memoria (A-0009, encargo a-0014, punto 1): una goroutine que, cada
// tanto, lo lleva hasta el instante del reloj y deja una foto de los datos. Los pedidos leen la
// última foto. La memoria sale y entra como bytes (Memoria, Arrancar); dónde se escribe lo decide
// quien pone Guardar.

import (
	"encoding/json"
	"fmt"
	"log"
	"runtime/debug"
	"strings"
	"time"

	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/taller"
)

// GuardarCada es cada cuánto tiempo del mundo se guarda la memoria (A-0009, punto 2).
const GuardarCada = 10 * time.Minute

// PasosPorVuelta es cuántos pasos da el dueño antes de soltar la foto: así, mientras se pone al
// día, el mundo responde con lo último que tiene.
const PasosPorVuelta = 2000

// Opciones de un mundo con memoria.
type Opciones struct {
	// Nombre es cómo se nombra el mundo en los mensajes: "el Demo 3".
	Nombre string
	// Nacimiento es el de la configuración (a-0015): va en cada memoria que se guarda.
	Nacimiento string
	// Local es gwd -local: la memoria guarda también cómo está el reloj, para seguir desde ahí.
	Local bool
}

// ConMemoria arma el servidor de un mundo con memoria, ya nacido o recordado (ver Arrancar). Su
// dueño no corre hasta Empezar.
func ConMemoria[D any](v *mundo.Vivo, zona *time.Location, r *taller.Reloj, datosDe func(*comun.Pizarra) D, op Opciones) *Servidor[D] {
	s := &Servidor[D]{datosDe: datosDe, zona: zona, reloj: r, conMemoria: true, vivo: v, op: op,
		avisos: map[chan struct{}]bool{}, despierta: make(chan struct{}, 1), parar: make(chan struct{}),
		parado: make(chan struct{}), guardado: v.Instante()}
	s.tomarFoto()
	return s
}

// Empezar pone a correr al dueño. En un mundo sin memoria no hace nada.
func (s *Servidor[D]) Empezar() {
	if !s.conMemoria {
		return
	}
	s.corriendo.Store(true)
	go s.correr()
}

// correr es el dueño: avanza el mundo con el reloj hasta que se le pide parar. Si entra en
// pánico, el mundo queda caído (503) y no guarda más, pero los demás siguen.
func (s *Servidor[D]) correr() {
	defer close(s.parado)
	defer func() {
		if r := recover(); r != nil {
			msg := fmt.Sprintf("%s se cayó y no guarda más su memoria: %v", s.op.Nombre, r)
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
func (s *Servidor[D]) vuelta() bool {
	atrasado, n := s.avanzar()
	s.tomarFoto()
	if n > 0 {
		s.avisar()
	}
	return atrasado
}

func (s *Servidor[D]) avanzar() (atrasado bool, n int) {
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
func (s *Servidor[D]) guardarYa() {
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
		log.Printf("gwd: no pude armar la memoria de %s: %v", s.op.Nombre, err)
	}
}

// Congelar guarda la memoria y deja de avanzar y de guardar: en gwd -local, el hijo de antes lo
// hace antes de que arranque el nuevo, que lee esa memoria. Sigue contestando con la última foto.
// En un mundo sin memoria no hace nada.
func (s *Servidor[D]) Congelar() {
	if !s.conMemoria {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if !s.congelado {
		s.guardarYa()
		s.congelado = true
	}
}

// Descongelar vuelve a avanzar (el hijo nuevo no arrancó).
func (s *Servidor[D]) Descongelar() {
	if !s.conMemoria {
		return
	}
	s.mu.Lock()
	s.congelado = false
	s.mu.Unlock()
	s.despertar()
}

func (s *Servidor[D]) despertar() {
	select {
	case s.despierta <- struct{}{}:
	default:
	}
}

// Cerrar para al dueño y guarda la memoria (al apagarse bien). Espera a que el dueño termine su
// vuelta, por larga que sea: guardar a mitad de una vuelta guardaría otra cosa.
func (s *Servidor[D]) Cerrar() {
	if s.conMemoria {
		s.cerrar.Do(s.cerrarYa)
	}
}

func (s *Servidor[D]) cerrarYa() {
	close(s.parar)
	if s.corriendo.Load() {
		<-s.parado
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	s.guardarYa()
}

// Renacer hace nacer el mundo de nuevo en un instante (o, si es negativo, en el del reloj), como
// dice su configuración. En un mundo sin memoria no hace nada.
func (s *Servidor[D]) Renacer(instante int64) {
	if !s.conMemoria {
		return
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	if instante < 0 {
		instante = s.reloj.Instante()
	}
	s.renacer(instante)
}

// renacer, con el candado puesto: nace el mundo, mueve el reloj y guarda.
func (s *Servidor[D]) renacer(instante int64) {
	s.vivo.Nacer(instante)
	s.reloj.IrA(instante)
	s.guardarYa()
}

// tomarFoto deja la respuesta del instante del reloj: el cielo de ese instante y lo de los
// sistemas con memoria como quedó en el último paso.
func (s *Servidor[D]) tomarFoto() {
	inst, ritmo, pausado := s.reloj.Estado()
	p, atrasado := func() (*comun.Pizarra, bool) {
		s.mu.Lock()
		defer s.mu.Unlock()
		return s.vivo.En(inst), s.vivo.Instante()+2*s.vivo.PasoMs() <= inst
	}()
	r := Respuesta[D]{
		Datos: s.datosDe(p),
		Reloj: RelojJSON{Pausado: pausado, Ritmo: ritmo, InstanteMs: inst, PoniendoseAlDia: &atrasado,
			MomentoExacto: p.Momento.Format("2006-01-02T15:04:05.000")},
	}
	b, err := enJSON(r)
	if err != nil {
		log.Printf("servir: %s: no pude escribir la foto en JSON: %v", s.op.Nombre, err)
	}
	s.foto.Lock()
	s.ultima, s.ultimaJSON, s.errJSON = r, b, err
	s.foto.Unlock()
}

// ---- La memoria, en bytes -------------------------------------------------------------------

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

func (s *Servidor[D]) memoria() ([]byte, error) {
	a := Archivo{Nacimiento: s.op.Nacimiento, Memoria: s.vivo.Memoria()}
	if s.op.Local {
		inst, ritmo, pausado := s.reloj.Estado()
		a.Reloj = &RelojGuardado{Instante: inst, Ritmo: ritmo, Pausado: pausado}
	}
	return json.MarshalIndent(a, "", " ")
}

// Memoria da el archivo de la memoria como está ahora. Un mundo sin memoria no tiene.
func (s *Servidor[D]) Memoria() ([]byte, error) {
	if !s.conMemoria {
		return nil, fmt.Errorf("este mundo no tiene memoria")
	}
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

// Arrancar deja el mundo vivo v (recién armado) como dice un archivo de memoria (b), o lo hace
// nacer en el instante del reloj si b es nil. nacimiento es el de la configuración. En local, el
// reloj sigue desde donde quedó; en público, el reloj es la hora real. Da avisos de lo que quedó
// sin usar. Si la memoria no se puede leer, da error y el mundo no sirve.
//
// Si la memoria nació con otro nacimiento que el de la configuración, el mundo renace en el
// instante del reloj, como con la orden renacer, y lo dice en los avisos (a-0015): es una orden
// escrita en la configuración, no una memoria dañada. Aun así, la memoria tiene que leerse bien.
func Arrancar(v *mundo.Vivo, nacimiento string, b []byte, r *taller.Reloj, local bool) ([]string, error) {
	if b == nil {
		v.Nacer(r.Instante())
		return nil, nil
	}
	a, err := LeerArchivo(b)
	if err != nil {
		return nil, fmt.Errorf("memoria dañada: %w", err)
	}
	if local && a.Reloj != nil {
		if err := r.Fijar(a.Reloj.Instante, a.Reloj.Ritmo, a.Reloj.Pausado); err != nil {
			return nil, fmt.Errorf("memoria dañada: %w", err)
		}
	}
	if a.Nacimiento != "" && a.Nacimiento != nacimiento {
		v.Nacer(r.Instante())
		return []string{fmt.Sprintf("renace: la configuración dice nacimiento %q y la memoria nació con %q",
			nacimiento, a.Nacimiento)}, nil
	}
	avisos, err := v.Recordar(a.Memoria)
	if err != nil {
		return nil, fmt.Errorf("memoria dañada: %w", err)
	}
	return avisos, nil
}
