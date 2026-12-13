package notar

// La manera "seguir" (a-0014, punto 2): sin ancla. En un mundo donde no hay una hora en que todos
// los entes estén en su resguardo (el ualabí come de noche, un ganso pasa semanas fuera), cada
// ente sigue desde su memoria. Decide con las mismas reglas que la manera repaso; lo que cambia
// es cómo pasa el tiempo: un paso del mundo vivo es un paso de decidir, y lo que lleva cada ente
// se guarda (A-0009).

import (
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"strconv"

	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/nombres"
	"gwd/motor/tender"
)

// Los datos de cada ente que la manera seguir deja además, si su lista trae comer o irse: de qué
// cosa come (índice, o -1), cuántos metros anduvo y si pidió un sitio en el paso. Los lee el
// sistema de energía, para cobrar y pasar reserva.
const (
	ComeEn = "come_en"
	Anduvo = "anduvo"
	Pidio  = "pidio"
)

// QueSigue es notar y reaccionar con memoria.
type QueSigue struct {
	*Sistema
	claves [][5]string
	extra  [][3]string
}

// Armar arma notar y reaccionar con la manera de su configuración: *Sistema para repaso,
// *QueSigue para seguir.
func Armar(cfg Config, l *lugar.Lugar, semilla uint64) (comun.Sistema, error) {
	s, err := Nuevo(cfg, l, semilla)
	if err != nil || cfg.Manera != ManeraSeguir {
		return s, err
	}
	q := &QueSigue{Sistema: s}
	for _, e := range s.entes {
		q.claves = append(q.claves, [5]string{nombres.DeEnte(e.Nombre, nombres.Donde), nombres.DeEnte(e.Nombre, nombres.Hace),
			nombres.DeEnte(e.Nombre, nombres.Ante), nombres.DeEnte(e.Nombre, nombres.Calor), nombres.DeEnte(e.Nombre, nombres.Manda)})
		q.extra = append(q.extra, [3]string{nombres.DeEnte(e.Nombre, ComeEn), nombres.DeEnte(e.Nombre, Anduvo), nombres.DeEnte(e.Nombre, Pidio)})
	}
	return q, nil
}

func (q *QueSigue) Deja() []string {
	d := q.Sistema.Deja()
	for i, e := range q.entes {
		if e.conEnergia {
			d = append(d, q.extra[i][:]...)
		}
	}
	return d
}

// Recuerda: nada en la pizarra. Lo que lleva cada ente es memoria propia (Memoria).
func (q *QueSigue) Recuerda() []string { return nil }

// Escribir no hace nada: en un mundo vivo lo deja Seguir.
func (q *QueSigue) Escribir(*comun.Pizarra, comun.Pasado) {}

// Nacer pone a cada ente en su primer resguardo, con el calor de ese sitio y nada pendiente.
func (q *QueSigue) Nacer(p *comun.Pizarra) {
	w := q.notar(p)
	q.est = make([]Estado, len(q.entes))
	for i, e := range q.entes {
		q.est[i] = q.estadoInicial(i, e.nace, w.calor[e.nace])
		q.est[i].meta = w.calor[e.nace]
		q.est[i].Manda = -1
		q.est[i].Hace = HaceResguardado
	}
	q.ultimo = w
	q.dejar(p)
}

// Seguir da un paso: el cuerpo de cada ente va hacia lo que tendía desde el paso anterior, y
// cada ente nota y decide.
func (q *QueSigue) Seguir(p *comun.Pizarra, desde int64, _ comun.Pasado) {
	minutos := float64(p.Instante-desde) / 60000
	for i, e := range q.entes {
		st := &q.est[i]
		st.Calor = tender.Hacia(st.Calor, st.meta, tender.Factor(e.CuerpoDosTerciosMinutos, minutos))
		st.Maximo = math.Max(st.Maximo, st.Calor)
	}
	// k es el paso contado desde 1970: los plazos (ceder, volver) y los sorteos salen del
	// instante, sin ancla.
	q.ancla = 0
	k := p.Instante / q.pasoMs
	q.decidir(k, q.notar(p))
	q.dejar(p)
}

func (q *QueSigue) dejar(p *comun.Pizarra) {
	for i, e := range q.entes {
		st := &q.est[i]
		c := q.claves[i]
		p.Valores[c[0]] = float64(st.Donde)
		p.Valores[c[1]] = float64(st.Hace)
		p.Valores[c[2]] = float64(st.Ante)
		p.Valores[c[3]] = st.Calor
		p.Valores[c[4]] = float64(st.Manda)
		if e.conEnergia {
			x := q.extra[i]
			p.Valores[x[0]] = float64(st.ComeEn)
			p.Valores[x[1]] = st.Anduvo
			pidio := 0.0
			if st.Pidio {
				pidio = 1
			}
			p.Valores[x[2]] = pidio
		}
	}
}

// ---- La memoria ---------------------------------------------------------------------------

// guardado es lo que se guarda de un ente, todo por nombre: las cosas y los otros entes por su
// nombre, los plazos como instantes (ms).
type guardado struct {
	Donde     string           `json:"donde"`
	Calor     float64          `json:"calor"`
	Meta      float64          `json:"meta"`
	Manda     string           `json:"manda,omitempty"`
	Caliente  bool             `json:"caliente,omitempty"`
	AGusto    int64            `json:"a_gusto,omitempty"`
	FueraHast int64            `json:"fuera_hasta,omitempty"`
	Resumido  bool             `json:"resumido,omitempty"`
	Visita    bool             `json:"visita,omitempty"`
	Pide      string           `json:"pide,omitempty"`
	PideAnte  string           `json:"pide_ante,omitempty"`
	PideDesde int64            `json:"pide_desde,omitempty"`
	CedioHast int64            `json:"cedio_hasta,omitempty"`
	CedioAnte string           `json:"cedio_ante,omitempty"`
	NoPedir   map[string]int64 `json:"no_pedir,omitempty"`
	Comiendo  []string         `json:"comiendo,omitempty"` // los puntos comer que están mandando
	Maximo    float64          `json:"maximo"`
}

const fuera = "fuera"

func (q *QueSigue) cosaNombre(c int) string {
	if c < 0 {
		return ""
	}
	return q.cosas[c].Nombre
}

func (q *QueSigue) enteNombre(i int) string {
	if i < 0 {
		return ""
	}
	return q.entes[i].Nombre
}

// llavePunto nombra un punto de la lista: su palabra, y su lugar si la palabra se repite.
func (q *QueSigue) llavePunto(i, j int) string {
	pal := q.entes[i].puntos[j].Palabra()
	for jj, p := range q.entes[i].puntos {
		if jj != j && p.Palabra() == pal {
			return pal + "#" + strconv.Itoa(j)
		}
	}
	return pal
}

// Memoria da lo de cada ente, bajo su nombre.
func (q *QueSigue) Memoria() map[string]json.RawMessage {
	r := map[string]json.RawMessage{}
	ms := q.pasoMs
	for i := range q.entes {
		st := &q.est[i]
		g := guardado{Donde: fuera, Calor: st.Calor, Meta: st.meta, Caliente: st.caliente, AGusto: st.aGusto,
			Resumido: st.resumido, Visita: st.visita, Maximo: st.Maximo}
		if st.Donde >= 0 {
			g.Donde = q.cosaNombre(st.Donde)
		}
		if st.Manda >= 0 {
			g.Manda = q.llavePunto(i, st.Manda)
		}
		if st.fueraHast != 0 {
			g.FueraHast = st.fueraHast * ms
		}
		if st.pide >= 0 {
			g.Pide, g.PideAnte, g.PideDesde = q.cosaNombre(st.pide), q.enteNombre(st.pideAnte), st.pideDesde*ms
		}
		if st.cedioHast != 0 {
			g.CedioHast, g.CedioAnte = st.cedioHast*ms, q.enteNombre(st.cedioAnte)
		}
		for c, h := range st.noPedir {
			if h >= 0 {
				if g.NoPedir == nil {
					g.NoPedir = map[string]int64{}
				}
				g.NoPedir[q.cosaNombre(c)] = h * ms
			}
		}
		for j, c := range st.comiendo {
			if c {
				g.Comiendo = append(g.Comiendo, q.llavePunto(i, j))
			}
		}
		b, _ := json.Marshal(g)
		r[q.entes[i].Nombre] = b
	}
	return r
}

// Recordar toma lo de cada ente que conoce; los que no están en la memoria quedan como nacieron.
// Lo que nombra una cosa, un ente o un punto que ya no existe se deja como al nacer.
func (q *QueSigue) Recordar(m map[string]json.RawMessage) ([]string, error) {
	idx := map[string]int{}
	for i, e := range q.entes {
		idx[e.Nombre] = i
	}
	cosa := func(n string) int {
		for c := range q.cosas {
			if q.cosas[c].Nombre == n {
				return c
			}
		}
		return -1
	}
	punto := func(i int, n string) int {
		for j := range q.entes[i].puntos {
			if q.llavePunto(i, j) == n {
				return j
			}
		}
		return -1
	}
	pasos := func(t int64) int64 { return t / q.pasoMs }
	var ajenos []string
	nuevos := make([]Estado, len(q.est))
	copy(nuevos, q.est)
	for nombre, raw := range m {
		i, ok := idx[nombre]
		if !ok {
			ajenos = append(ajenos, nombre)
			continue
		}
		var g guardado
		if err := json.Unmarshal(raw, &g); err != nil {
			return nil, fmt.Errorf("ente %s: %w", nombre, err)
		}
		if math.IsNaN(g.Calor) || math.IsInf(g.Calor, 0) || math.IsNaN(g.Meta) || math.IsInf(g.Meta, 0) {
			return nil, fmt.Errorf("ente %s: el calor no es un número", nombre)
		}
		st := q.estadoInicial(i, q.entes[i].nace, g.Calor)
		st.Donde = Fuera
		if g.Donde != fuera {
			if c := cosa(g.Donde); c >= 0 {
				st.Donde = c
			} else {
				st.Donde = q.entes[i].nace
				ajenos = append(ajenos, nombre+": la cosa "+g.Donde)
			}
		}
		st.meta, st.caliente, st.aGusto, st.Maximo = g.Meta, g.Caliente, g.AGusto, g.Maximo
		st.resumido, st.visita = g.Resumido, g.Visita
		st.Manda = -1
		if g.Manda != "" {
			st.Manda = punto(i, g.Manda)
		}
		st.fueraHast = pasos(g.FueraHast)
		if g.Pide != "" {
			if c, o := cosa(g.Pide), idx[g.PideAnte]; c >= 0 {
				if _, ok := idx[g.PideAnte]; ok {
					st.pide, st.pideAnte, st.pideDesde = c, o, pasos(g.PideDesde)
				}
			}
		}
		if g.CedioHast != 0 {
			st.cedioHast = pasos(g.CedioHast)
			if o, ok := idx[g.CedioAnte]; ok {
				st.cedioAnte = o
			}
		}
		for n, h := range g.NoPedir {
			if c := cosa(n); c >= 0 {
				st.noPedir[c] = pasos(h)
			}
		}
		for _, n := range g.Comiendo {
			if j := punto(i, n); j >= 0 {
				st.comiendo[j] = true
			}
		}
		nuevos[i] = st
	}
	q.est = nuevos
	sort.Strings(ajenos)
	return ajenos, nil
}
