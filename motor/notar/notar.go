// Package notar es el sistema de notar y reaccionar (vault/demos/demo-02-reglas-de-notar-y-reaccionar.md):
// el primero que le aplica a un ente. Lee de la pizarra el sol y si llueve, la temperatura del
// aire, y el sol y el calor de cada cosa (que deja el calor de las cosas, sin saber quién); deja
// de cada ente dónde está, qué hace, ante quién, su calor y qué punto de su lista manda.
//
// La forma está aquí; lo que trae cada ente (qué nota, qué le importa, en qué orden, sus
// números y sus palabras) es configuración (D-0022). Este código no sabe de lagartos.
package notar

import (
	"math"
	"sort"
	"time"

	"gwd/motor/azar"
	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/nombres"
	"gwd/motor/tender"
)

// Lo que hace un ente, como número (la palabra la trae cada ente en Hace).
const (
	HaceAlSol = iota
	HaceResguardado
	HacePide
	HaceFuera
)

// Fuera es el valor de donde cuando el ente no está en ninguna cosa; Nadie, el de ante.
const (
	Fuera = -1
	Nadie = -1
)

// Sistema es notar y reaccionar para todos los entes del lugar.
type Sistema struct {
	cfg     Config
	cosas   []lugar.Cosa
	entes   []ente
	orden   []int // los entes de mayor a menor tamaño (regla: si llegan a la vez, el mayor)
	pasoMs  int64
	semilla uint64
	claveS  []string
	claveC  []string

	// Lo último que repasó, para seguir de ahí si el reloj avanza. No cambia el resultado: solo
	// ahorra cuentas.
	ancla  int64
	paso   int64
	valido bool
	est    []Estado
}

// ente es la configuración de un ente, ya en índices.
type ente struct {
	Ente
	alcance     []int
	resguardo   int // el sitio del punto resguardarse
	puntos      []punto
	fCuerpoPaso float64 // lo que queda del camino tras un paso
	pedirPasos  int64
	etiqueta    uint64
}

type punto struct {
	Punto
	sitio, sinSol           int
	duraPasos, noPedirPasos int64
	trasPasos               int64
}

// Estado es cómo está un ente después de decidir en un paso.
type Estado struct {
	Donde int     // índice de la cosa, o Fuera
	Calor float64 // del cuerpo, en el paso
	Manda int     // índice del punto de su lista
	Hace  int     // HaceAlSol, ...
	Ante  int     // índice del otro ente, o Nadie

	meta      float64 // a qué tiende el cuerpo hasta el paso siguiente
	caliente  bool    // regla 6: manda no pasarse de calor hasta bajar lo bastante
	aGusto    int64   // pasos seguidos a gusto
	fueraHast int64   // paso hasta el que sigue fuera comiendo
	pide      int     // la cosa que pide, o -1
	pideAnte  int
	pideDesde int64
	cedioHast int64 // hasta qué paso manda ceder
	cedioAnte int
	noPedir   []int64 // por cosa, hasta qué paso no la vuelve a pedir
	// Maximo es el calor más alto que tuvo el cuerpo desde el reinicio del día. Lo usan la
	// medida y las pruebas (que nunca pase de su máximo).
	Maximo float64
}

// Nuevo arma el sistema. semilla es la del mundo (para sortear cuánto tarda comiendo).
func Nuevo(cfg Config, l *lugar.Lugar, semilla uint64) (*Sistema, error) {
	if err := cfg.Validar(l); err != nil {
		return nil, err
	}
	s := &Sistema{cfg: cfg, cosas: l.Cosas, semilla: semilla}
	s.pasoMs = int64(math.Round(cfg.PasoSegundos * 1000))
	pasos := func(min float64) int64 { return int64(math.Round(float64(min*60000) / float64(s.pasoMs))) }
	for _, c := range l.Cosas {
		s.claveS = append(s.claveS, nombres.DeCosa(c.Nombre, nombres.Sol))
		s.claveC = append(s.claveC, nombres.DeCosa(c.Nombre, nombres.Calor))
	}
	for i, e := range cfg.Entes {
		en := ente{Ente: e, etiqueta: azar.Etiqueta("notar: come: " + e.Nombre)}
		if len(e.Alcance) == 0 {
			for j := range l.Cosas {
				en.alcance = append(en.alcance, j)
			}
		}
		for _, a := range e.Alcance {
			en.alcance = append(en.alcance, l.Indice(a))
		}
		en.fCuerpoPaso = tender.Factor(e.CuerpoDosTerciosMinutos, cfg.PasoSegundos/60)
		en.pedirPasos = pasos(e.Pedir.DuraMinutos)
		for _, p := range e.Lista {
			pp := punto{Punto: p, sitio: -1, sinSol: -1}
			if p.Sitio != "" {
				pp.sitio = l.Indice(p.Sitio)
			}
			if p.SinSolSeQuedaEn != "" {
				pp.sinSol = l.Indice(p.SinSolSeQuedaEn)
			}
			pp.duraPasos = pasos(p.DuraMinutos)
			pp.noPedirPasos = pasos(p.NoVuelveAPedirMinutos)
			pp.trasPasos = pasos(p.TrasAGustoMinutos)
			if p.Tipo == TipoResguardarse && p.DeNoche {
				en.resguardo = pp.sitio
			}
			en.puntos = append(en.puntos, pp)
		}
		s.entes = append(s.entes, en)
		s.orden = append(s.orden, i)
	}
	sort.SliceStable(s.orden, func(a, b int) bool { return s.entes[s.orden[a]].Tamano > s.entes[s.orden[b]].Tamano })
	return s, nil
}

func (s *Sistema) Nombre() string { return "notar y reaccionar" }
func (s *Sistema) Lee() []string {
	l := []string{"sol_altura", "lluvia", "temperatura"}
	return append(append(l, s.claveS...), s.claveC...)
}
func (s *Sistema) Deja() []string {
	var d []string
	for _, e := range s.entes {
		for _, k := range []string{nombres.Donde, nombres.Hace, nombres.Ante, nombres.Calor, nombres.Manda} {
			d = append(d, nombres.DeEnte(e.Nombre, k))
		}
	}
	return d
}

// ---- Lo que nota (regla 1) ---------------------------------------------------------------

// mundo es lo que los entes notan en un paso.
type mundo struct {
	noche, llueve bool
	aire          float64
	sol, calor    []float64
}

func (s *Sistema) notar(p *comun.Pizarra) mundo {
	aire := p.ValorO("temperatura", 0)
	m := mundo{
		noche:  p.ValorO("sol_altura", -90) < s.cfg.NocheSiSolBajoDe,
		llueve: p.ValorO("lluvia", 0) > 0,
		aire:   aire,
	}
	for i := range s.cosas {
		m.sol = append(m.sol, p.ValorO(s.claveS[i], 0))
		m.calor = append(m.calor, p.ValorO(s.claveC[i], aire))
	}
	return m
}

// ---- El repaso del día --------------------------------------------------------------------

// Escribir deja lo de cada ente en el instante de la pizarra.
//
// Cómo se sabe dónde está cada ente (D-0020). Un ente tiene memoria: su calor, dónde está, si
// está comiendo. Para que saltar a un momento dé lo mismo que llegar a él, el día se repasa
// siempre desde la misma ancla: la hora de reinicio (de noche), en que todos los entes están en
// su resguardo y su cuerpo tiene el calor de ese sitio. No es un supuesto suelto: de noche la
// lista manda resguardarse, y a esa hora el cuerpo lleva horas en el resguardo, así que su calor
// ya es el del sitio (la diferencia queda por debajo de una billonésima de grado; las pruebas lo
// miran día por día). Desde el ancla, paso a paso, cada ente nota y decide; los sorteos salen de
// la semilla, el ente y el instante del paso.
func (s *Sistema) Escribir(p *comun.Pizarra, pasado comun.Pasado) {
	if p.Momento.IsZero() {
		return
	}
	m := p.Momento
	anc := time.Date(m.Year(), m.Month(), m.Day(), s.cfg.ReinicioHora, 0, 0, 0, m.Location())
	if anc.After(m) {
		anc = anc.AddDate(0, 0, -1)
	}
	ancla := anc.UnixMilli()
	n := (p.Instante - ancla) / s.pasoMs
	if !s.valido || s.ancla != ancla || s.paso > n {
		s.empezar(ancla, pasado)
	}
	for s.paso < n {
		s.paso++
		s.avanzar(s.paso, s.notar(pasado(ancla+s.paso*s.pasoMs)))
	}
	resto := float64(p.Instante-(ancla+n*s.pasoMs)) / 60000
	for i, e := range s.entes {
		st := &s.est[i]
		cuerpo := st.Calor
		if resto > 0 {
			cuerpo = tender.Hacia(st.Calor, st.meta, tender.Factor(e.CuerpoDosTerciosMinutos, resto))
		}
		p.Valores[nombres.DeEnte(e.Nombre, nombres.Donde)] = float64(st.Donde)
		p.Valores[nombres.DeEnte(e.Nombre, nombres.Hace)] = float64(st.Hace)
		p.Valores[nombres.DeEnte(e.Nombre, nombres.Ante)] = float64(st.Ante)
		p.Valores[nombres.DeEnte(e.Nombre, nombres.Calor)] = cuerpo
		p.Valores[nombres.DeEnte(e.Nombre, nombres.Manda)] = float64(st.Manda)
	}
}

// empezar pone a los entes como están en el ancla: en su resguardo, con su calor.
//
// El calor del resguardo sigue bajando de noche y el cuerpo lo sigue con un pequeño atraso, así
// que el cuerpo no tiene justo el calor del sitio. Para dar lo mismo que la noche que ya pasó, el
// cuerpo se repasa en el resguardo desde doce veces su ritmo antes del ancla (lo que se inventa
// al empezar queda en menos de dos millonésimas de lo que era).
func (s *Sistema) empezar(ancla int64, pasado comun.Pasado) {
	s.ancla, s.paso, s.valido = ancla, 0, true
	s.est = make([]Estado, len(s.entes))
	for i, e := range s.entes {
		previos := int64(math.Ceil(float64(12*e.CuerpoDosTerciosMinutos*60000) / float64(s.pasoMs)))
		w := s.notar(pasado(ancla - previos*s.pasoMs))
		cuerpo := w.calor[e.resguardo]
		for k := -previos; k < 0; k++ {
			cuerpo = tender.Hacia(cuerpo, w.calor[e.resguardo], e.fCuerpoPaso)
			w = s.notar(pasado(ancla + (k+1)*s.pasoMs))
		}
		s.est[i] = Estado{Donde: e.resguardo, Calor: cuerpo, Ante: Nadie, pide: -1,
			cedioAnte: Nadie, noPedir: make([]int64, len(s.cosas)), Maximo: cuerpo}
		for k := range s.est[i].noPedir {
			s.est[i].noPedir[k] = -1
		}
	}
	s.decidir(0, s.notar(pasado(ancla)))
}

// avanzar lleva el cuerpo de cada ente al paso k (regla 2) y lo hace decidir.
func (s *Sistema) avanzar(k int64, w mundo) {
	for i, e := range s.entes {
		st := &s.est[i]
		st.Calor = tender.Hacia(st.Calor, st.meta, e.fCuerpoPaso)
		st.Maximo = math.Max(st.Maximo, st.Calor)
	}
	s.decidir(k, w)
}

// Estados da cómo quedó cada ente en el último paso repasado (para la medida y las pruebas).
func (s *Sistema) Estados() []Estado { return append([]Estado(nil), s.est...) }

// ---- Cómo decide (reglas 3 a 6) ----------------------------------------------------------

func (s *Sistema) ocupan(cosa int) []int {
	var r []int
	for i := range s.est {
		if s.est[i].Donde == cosa {
			r = append(r, i)
		}
	}
	return r
}

func (s *Sistema) puedePedir(i int) bool { return s.est[i].Calor >= s.entes[i].Pedir.Desde }

// pierde dice quién cede entre el que pide (a) y el que está (o), regla 5: cede el que no
// está en condición de pedir; si los dos lo están, el de menor tamaño. Con el mismo tamaño se
// queda el que está.
func (s *Sistema) pierde(a, o int) int {
	if !s.puedePedir(o) {
		return o
	}
	if s.entes[o].Tamano < s.entes[a].Tamano {
		return o
	}
	return a
}

func (s *Sistema) decidir(k int64, w mundo) {
	// Primero se resuelven los pedidos que ya duraron lo suyo (regla 5).
	for _, a := range s.orden {
		st := &s.est[a]
		if st.pide < 0 || k-st.pideDesde < s.entes[a].pedirPasos {
			continue
		}
		cosa, o := st.pide, st.pideAnte
		st.pide = -1
		if s.est[o].Donde != cosa || !s.puedePedir(a) {
			continue
		}
		perdedor, ganador := s.pierde(a, o), a
		if perdedor == a {
			ganador = o
		}
		s.ceder(perdedor, ganador, cosa, k)
		if perdedor == o {
			s.est[o].Donde = Fuera // se va; decide abajo a dónde
			s.est[a].Donde = cosa
		}
	}
	for _, i := range s.orden {
		s.decidirUno(i, k, w)
	}
	for i := range s.entes {
		st := &s.est[i]
		switch {
		case st.pide >= 0:
			st.Hace, st.Ante = HacePide, st.pideAnte
		case st.Donde == Fuera:
			st.Hace, st.Ante = HaceFuera, Nadie
		case w.sol[st.Donde] > 0:
			st.Hace, st.Ante = HaceAlSol, Nadie
		default:
			st.Hace, st.Ante = HaceResguardado, Nadie
		}
		if st.pide < 0 && k < st.cedioHast {
			st.Ante = st.cedioAnte
		}
		if st.Donde == Fuera {
			st.meta = w.aire
		} else {
			st.meta = w.calor[st.Donde]
		}
	}
}

// ceder: el perdedor no vuelve a pedir ese sitio en un rato y, mientras, manda ceder.
func (s *Sistema) ceder(perdedor, ganador, cosa int, k int64) {
	st := &s.est[perdedor]
	st.cedioAnte = ganador
	for _, p := range s.entes[perdedor].puntos {
		if p.Tipo == TipoCeder {
			st.cedioHast = k + p.duraPasos
			st.noPedir[cosa] = k + p.noPedirPasos
		}
	}
}

// aplica dice si el punto manda ahora.
func (s *Sistema) aplica(i int, p *punto, k int64, w mundo) bool {
	st := &s.est[i]
	switch p.Tipo {
	case TipoResguardarse:
		return (p.DeNoche && w.noche) || (p.ConLluvia && w.llueve)
	case TipoNoPasarseDeCalor:
		return st.caliente
	case TipoNoAndarFrio:
		return st.Calor < p.BajoDe
	case TipoCeder:
		return k < st.cedioHast
	}
	return true // lo_demas aplica siempre
}

func (s *Sistema) decidirUno(i int, k int64, w mundo) {
	e, st := &s.entes[i], &s.est[i]
	// Regla 6: no pasarse de calor empieza a un calor y deja de mandar a otro, más bajo.
	for _, p := range e.puntos {
		if p.Tipo == TipoNoPasarseDeCalor {
			if !st.caliente && st.Calor >= p.EmpiezaA {
				st.caliente = true
			} else if st.caliente && st.Calor <= p.BajaHasta {
				st.caliente = false
			}
		}
		if p.Tipo == TipoLoDemas {
			if st.Calor >= p.AGusto[0] && st.Calor <= p.AGusto[1] {
				st.aGusto++
			} else {
				st.aGusto = 0
			}
		}
	}
	// Regla 3: manda el primero que aplica. El sitio lo escoge el primero que aplica sin contar
	// ceder: el que perdió un sitio escoge con su lista entre los demás ("Lo que está flojo").
	manda, escoge := -1, -1
	for j := range e.puntos {
		if !s.aplica(i, &e.puntos[j], k, w) {
			continue
		}
		if manda < 0 {
			manda = j
		}
		if e.puntos[j].Tipo != TipoCeder {
			escoge = j
			break
		}
	}
	st.Manda = manda
	p := &e.puntos[escoge]
	if p.Tipo != TipoLoDemas {
		st.fueraHast = 0 // si estaba comiendo, deja de comer
	}

	// Regla 4: los sitios que le sirven, del mejor al peor, con cuánto sirve cada uno.
	var lista []int
	var vale func(c int) float64 // más es mejor
	switch p.Tipo {
	case TipoResguardarse:
		lista = []int{p.sitio}
	case TipoNoPasarseDeCalor:
		vale = func(c int) float64 { return -w.calor[c] }
		lista = append(lista, e.alcance...)
	case TipoNoAndarFrio:
		// Sale cuando hay una cosa a la que le dé el sol, sin comparar su calor con el del cuerpo
		// (Kendry, 2026-12-09, m-0020); entre esas, la más caliente.
		vale = func(c int) float64 { return w.calor[c] }
		for _, c := range e.alcance {
			if w.sol[c] > 0 {
				lista = append(lista, c)
			}
		}
		if len(lista) == 0 {
			lista, vale = []int{p.sinSol}, nil
		}
	case TipoLoDemas:
		switch {
		case st.fueraHast > k:
			s.irA(i, Fuera)
			return
		case st.Donde != Fuera && st.aGusto >= p.trasPasos:
			// A gusto un rato: se va a comer (es lo que deja libre el sitio).
			u := azar.U(s.semilla, e.etiqueta, uint64(s.ancla+k*s.pasoMs))
			min := p.FueraMinutos[0] + float64(u*(p.FueraMinutos[1]-p.FueraMinutos[0]))
			st.fueraHast = k + int64(math.Round(float64(min*60000)/float64(s.pasoMs)))
			st.aGusto = 0
			s.irA(i, Fuera)
			return
		case st.Donde != Fuera:
			s.irA(i, st.Donde) // se queda donde está
			return
		}
		// Vuelve de comer: al sitio que lo deja más a gusto.
		centro := float64((p.AGusto[0] + p.AGusto[1]) / 2)
		vale = func(c int) float64 { return -math.Abs(w.calor[c] - centro) }
		lista = append(lista, e.alcance...)
	}
	if vale != nil {
		sort.SliceStable(lista, func(a, b int) bool { return vale(lista[a]) > vale(lista[b]) })
		// Regla 6 para el sitio: si donde está le sirve casi como el mejor, se queda.
		if st.Donde != Fuera && e.MargenParaCambiar > 0 {
			for _, c := range lista {
				if c == st.Donde && vale(lista[0])-vale(c) <= e.MargenParaCambiar {
					s.irA(i, c)
					return
				}
			}
		}
	}
	for _, c := range lista {
		if c == st.Donde {
			s.irA(i, c)
			return
		}
		ocup := s.ocupan(c)
		if len(ocup) < s.cosas[c].Caben {
			s.irA(i, c)
			return
		}
		// Regla 5: lo pide, si puede pedir y no lo cedió hace poco.
		if s.puedePedir(i) && k >= st.noPedir[c] {
			o := ocup[0]
			for _, x := range ocup {
				if s.pierde(i, x) == x {
					o = x
					break
				}
			}
			if st.pide != c || st.pideAnte != o {
				st.pide, st.pideAnte, st.pideDesde = c, o, k
			}
			return // espera donde está mientras pide
		}
	}
	// Nada le sirve con sitio: se queda donde está.
	s.irA(i, st.Donde)
}

// irA lo deja en un sitio (o fuera), sin pedido pendiente.
func (s *Sistema) irA(i, cosa int) {
	s.est[i].Donde = cosa
	s.est[i].pide = -1
}

// ---- Lo que ve la vista -------------------------------------------------------------------

// EnteEnPalabras es lo de un ente en palabras, como lo dice el contrato.
type EnteEnPalabras struct {
	Nombre string  `json:"nombre"`
	Donde  string  `json:"donde"`
	Hace   string  `json:"hace"`
	Ante   string  `json:"ante"`
	Calor  float64 `json:"calor"`
	Manda  string  `json:"manda"`
}

// EnPalabras traduce lo que este sistema dejó en una pizarra. Un ente que no está en ninguna
// cosa tiene donde "fuera", como dice el contrato.
func (s *Sistema) EnPalabras(p *comun.Pizarra) []EnteEnPalabras {
	var r []EnteEnPalabras
	for _, e := range s.entes {
		v := func(k string) int { return int(p.ValorO(nombres.DeEnte(e.Nombre, k), -1)) }
		ep := EnteEnPalabras{Nombre: e.Nombre, Donde: "fuera", Calor: p.ValorO(nombres.DeEnte(e.Nombre, nombres.Calor), 0)}
		if d := v(nombres.Donde); d >= 0 && d < len(s.cosas) {
			ep.Donde = s.cosas[d].Nombre
		}
		switch v(nombres.Hace) {
		case HaceAlSol:
			ep.Hace = e.Hace.AlSol
		case HaceResguardado:
			ep.Hace = e.Hace.Resguardado
		case HacePide:
			ep.Hace = e.Hace.Pide
		case HaceFuera:
			ep.Hace = e.Hace.Fuera
		}
		if a := v(nombres.Ante); a >= 0 && a < len(s.entes) {
			ep.Ante = s.entes[a].Nombre
		}
		if m := v(nombres.Manda); m >= 0 && m < len(e.puntos) {
			ep.Manda = e.puntos[m].Palabra()
		}
		r = append(r, ep)
	}
	return r
}

// Nombres da los nombres de los entes, en el orden de la configuración.
func (s *Sistema) Nombres() []string {
	var r []string
	for _, e := range s.entes {
		r = append(r, e.Nombre)
	}
	return r
}

// Config da la configuración con que se armó.
func (s *Sistema) Config() Config { return s.cfg }
