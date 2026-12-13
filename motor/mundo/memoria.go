package mundo

// La memoria de un mundo (A-0009, encargo a-0014). Un mundo sin sistemas con memoria sigue como
// siempre: cada instante sale de la fecha (Mundo.En). Un mundo que trae alguno es un mundo vivo:
// solo sabe ir hacia adelante desde donde está, paso a paso, y lo lleva un solo dueño (Vivo).
//
// Qué es memoria lo dice cada sistema:
//   - los datos de la pizarra que pasan de un paso al siguiente (Recuerda): las reservas, lo
//     mojado de cada mata, la energía de cada ente;
//   - y, si los necesita, datos suyos que no están en la pizarra (ConMemoriaPropia): a quién le
//     pide un ente, cuándo vuelve.
//
// Todo se guarda por nombre: lo conocido se toma, lo nuevo nace como dice su configuración y lo
// que ya no existe se deja, anotado. El motor no sabe de disco: dar y recibir la memoria es todo
// lo que hace aquí; guardarla en un archivo es de gwd (servidor/).

import (
	"encoding/json"
	"fmt"
	"math"
	"sort"

	"gwd/motor/comun"
)

// ConMemoria es un sistema que sigue desde lo que llevaba, en vez de salir del instante.
type ConMemoria interface {
	comun.Sistema
	// Recuerda da los datos de la pizarra que son memoria: los que pasan de un paso al
	// siguiente. Los demás datos que deja se vuelven a escribir en cada paso.
	Recuerda() []string
	// Nacer deja en p lo suyo como dice su configuración, y empieza su memoria propia (si la
	// tiene) desde cero. Se llama al nacer el mundo y antes de recordar.
	Nacer(p *comun.Pizarra)
	// Seguir da un paso: lleva lo suyo del instante desde hasta p.Instante. En p están lo que
	// dejaron en este paso los sistemas que corren antes que él y lo recordado del paso anterior.
	// pasado da la pizarra de cualquier instante con los sistemas que salen del instante (el
	// tiempo, el clima, el calor), para quien necesite repasar entre un paso y otro.
	Seguir(p *comun.Pizarra, desde int64, pasado comun.Pasado)
}

// ConMemoriaPropia es un sistema con memoria que además guarda datos que no están en la pizarra.
// Cada dato va bajo un nombre (el de un ente, por ejemplo).
type ConMemoriaPropia interface {
	Memoria() map[string]json.RawMessage
	// Recordar toma lo que conoce y deja lo demás como nació. Da los nombres que no conoce.
	Recordar(m map[string]json.RawMessage) (ajenos []string, err error)
}

// Memoria es lo que un mundo vivo guarda: el instante del último paso, los datos de la pizarra
// que son memoria y la memoria propia de cada sistema, por su nombre.
type Memoria struct {
	Mundo    string                                `json:"mundo"`
	Instante int64                                 `json:"instante"`
	Valores  map[string]float64                    `json:"valores"`
	Sistemas map[string]map[string]json.RawMessage `json:"sistemas,omitempty"`
}

// TieneMemoria dice si el mundo trae algún sistema con memoria.
func (m *Mundo) TieneMemoria() bool {
	for _, s := range m.sistemas {
		if _, ok := s.(ConMemoria); ok {
			return true
		}
	}
	return false
}

// Vivo es un mundo con memoria, que avanza paso a paso. No es seguro usarlo desde dos
// goroutines: tiene un solo dueño, y los demás leen lo que ese dueño les pase.
type Vivo struct {
	m        *Mundo
	pasoMs   int64
	nInst    int // cuántos sistemas salen del instante (los primeros)
	mem      []ConMemoria
	recuerda map[string]bool

	instante int64              // el del último paso
	sigue    map[string]float64 // lo que pasa al paso siguiente (Recuerda)
	ultimo   map[string]float64 // todo lo que dejaron los sistemas con memoria en el último paso
	listas   map[string][]comun.Elemento
}

// NuevoVivo arma un mundo vivo que da un paso cada pasoMs milisegundos. Los sistemas con
// memoria van después de todos los que salen del instante: así lo que se repasa nunca depende
// de la memoria.
func NuevoVivo(m *Mundo, pasoMs int64) (*Vivo, error) {
	if pasoMs <= 0 {
		return nil, fmt.Errorf("mundo vivo: el paso debe ser mayor que 0")
	}
	v := &Vivo{m: m, pasoMs: pasoMs, recuerda: map[string]bool{}}
	for i, s := range m.sistemas {
		cm, ok := s.(ConMemoria)
		if !ok {
			if len(v.mem) > 0 {
				return nil, fmt.Errorf("mundo vivo: %s sale del instante y va después de %s, que tiene memoria", s.Nombre(), v.mem[len(v.mem)-1].Nombre())
			}
			v.nInst = i + 1
			continue
		}
		v.mem = append(v.mem, cm)
		for _, k := range cm.Recuerda() {
			v.recuerda[k] = true
		}
	}
	if len(v.mem) == 0 {
		return nil, fmt.Errorf("mundo vivo: %s no trae ningún sistema con memoria", m.Nombre)
	}
	return v, nil
}

// PasoMs da cada cuántos milisegundos da un paso.
func (v *Vivo) PasoMs() int64 { return v.pasoMs }

// Instante da el instante del último paso.
func (v *Vivo) Instante() int64 { return v.instante }

func (v *Vivo) delInstante(t int64) *comun.Pizarra {
	v.m.mu.Lock()
	defer v.m.mu.Unlock()
	return v.m.hasta(v.nInst, t)
}

// alPaso lleva un instante al paso que le toca (hacia abajo).
func (v *Vivo) alPaso(t int64) int64 {
	q := t / v.pasoMs
	if t%v.pasoMs != 0 && t < 0 {
		q--
	}
	return q * v.pasoMs
}

// Nacer hace nacer el mundo en el paso de ese instante, como dice su configuración.
func (v *Vivo) Nacer(instante int64) {
	v.instante = v.alPaso(instante)
	p := v.delInstante(v.instante)
	for _, s := range v.mem {
		s.Nacer(p)
	}
	v.tomar(p)
}

// tomar guarda lo que quedó en p después de un paso.
func (v *Vivo) tomar(p *comun.Pizarra) {
	v.sigue = map[string]float64{}
	v.ultimo = map[string]float64{}
	for _, s := range v.mem {
		for _, k := range s.Deja() {
			if x, ok := p.Valores[k]; ok {
				v.ultimo[k] = x
			}
		}
	}
	for k := range v.recuerda {
		if x, ok := p.Valores[k]; ok {
			v.sigue[k] = x
		}
	}
	v.listas = map[string][]comun.Elemento{}
	for k, l := range p.Listas {
		v.listas[k] = l
	}
}

// Paso da un paso.
func (v *Vivo) Paso() {
	desde := v.instante
	t := desde + v.pasoMs
	p := v.delInstante(t)
	for k, x := range v.sigue {
		p.Valores[k] = x
	}
	for _, s := range v.mem {
		s.Seguir(p, desde, v.delInstante)
	}
	v.instante = t
	v.tomar(p)
}

// Avanzar da pasos hasta el último que no pasa de hasta. Si hasta queda atrás, no hace nada:
// un mundo vivo no vuelve (volver es renacer).
func (v *Vivo) Avanzar(hasta int64) int {
	n := 0
	for v.instante+v.pasoMs <= hasta {
		v.Paso()
		n++
	}
	return n
}

// En da la pizarra para mirar en un instante: lo del instante (el cielo, el calor de las cosas)
// en ese instante, y lo de los sistemas con memoria como quedó en el último paso.
func (v *Vivo) En(instante int64) *comun.Pizarra {
	p := v.delInstante(instante)
	for k, x := range v.ultimo {
		p.Valores[k] = x
	}
	return p
}

// Ultima da la pizarra del último paso, con lo de los sistemas con memoria.
func (v *Vivo) Ultima() *comun.Pizarra { return v.En(v.instante) }

// Memoria da lo que el mundo tiene que guardar para seguir igual después.
func (v *Vivo) Memoria() Memoria {
	mem := Memoria{Mundo: v.m.Nombre, Instante: v.instante, Valores: map[string]float64{}}
	for k, x := range v.sigue {
		mem.Valores[k] = x
	}
	for _, s := range v.mem {
		if cp, ok := s.(ConMemoriaPropia); ok {
			if mem.Sistemas == nil {
				mem.Sistemas = map[string]map[string]json.RawMessage{}
			}
			mem.Sistemas[s.Nombre()] = cp.Memoria()
		}
	}
	return mem
}

// Recordar sigue desde una memoria guardada. Lo que el mundo conoce, lo toma; lo nuevo nace como
// dice su configuración; lo que ya no existe se deja, y sale en avisos. Un dato que no es un
// número de verdad (NaN, infinito) hace la memoria inválida: entonces no toca nada y da error.
func (v *Vivo) Recordar(mem Memoria) (avisos []string, err error) {
	if mem.Instante%v.pasoMs != 0 {
		return nil, fmt.Errorf("memoria: el instante %d no cae en un paso de %d ms", mem.Instante, v.pasoMs)
	}
	for k, x := range mem.Valores {
		if math.IsNaN(x) || math.IsInf(x, 0) {
			return nil, fmt.Errorf("memoria: %s no es un número", k)
		}
	}
	// Todo nace primero como dice la configuración; después se pisa con lo recordado.
	p := v.delInstante(mem.Instante)
	for _, s := range v.mem {
		s.Nacer(p)
	}
	nombres := map[string]bool{}
	for _, s := range v.mem {
		nombres[s.Nombre()] = true
		cp, ok := s.(ConMemoriaPropia)
		if !ok {
			continue
		}
		ajenos, err := cp.Recordar(mem.Sistemas[s.Nombre()])
		if err != nil {
			// La memoria propia de un sistema no se pudo leer: el mundo vuelve a nacer limpio
			// para no quedar a medias, y se da el error.
			for _, s := range v.mem {
				s.Nacer(p)
			}
			return nil, fmt.Errorf("memoria de %s: %w", s.Nombre(), err)
		}
		for _, a := range ajenos {
			avisos = append(avisos, fmt.Sprintf("%s: %s ya no existe; se deja", s.Nombre(), a))
		}
	}
	for n := range mem.Sistemas {
		if !nombres[n] {
			avisos = append(avisos, fmt.Sprintf("el sistema %s ya no existe; su memoria se deja", n))
		}
	}
	for k, x := range mem.Valores {
		if v.recuerda[k] {
			p.Valores[k] = x
		} else {
			avisos = append(avisos, fmt.Sprintf("%s ya no existe; se deja", k))
		}
	}
	for k := range v.recuerda {
		if _, ok := mem.Valores[k]; !ok {
			avisos = append(avisos, fmt.Sprintf("%s no estaba en la memoria; nace como dice la configuración", k))
		}
	}
	sort.Strings(avisos)
	v.instante = mem.Instante
	v.tomar(p)
	return avisos, nil
}
