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
	HaceCome   // Demo 3: comiendo de una mata
	HaceVisita // Demo 3: de vuelta de visita
	// HacePunto + j: la palabra de hace del punto j de su lista.
	HacePunto = 100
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

	// Demo 3: las reservas que miran los puntos comer, y su nombre en la pizarra por cosa.
	reservas      []string
	claveReservas [][]string
	// D-0052: el mojado de las cosas que solo se comen con poca agua ("" en las demás).
	claveMojado []string
	conMojado   bool

	// Lo último que repasó, para seguir de ahí si el reloj avanza. No cambia el resultado: solo
	// ahorra cuentas.
	ancla  int64
	paso   int64
	valido bool
	est    []Estado
	// antes es dónde estaba cada ente al empezar el paso: de ahí se mide la cercanía del que
	// perdió un sitio en este paso y quedó sin dónde (D-0049).
	antes  []int
	ultimo mundo // lo que notaron en el último paso
}

// ente es la configuración de un ente, ya en índices.
type ente struct {
	Ente
	conEnergia  bool // su lista trae comer o irse: lee energía y reservas, y deja lo que come
	alcance     []int
	resguardo   int // el sitio del punto resguardarse
	puntos      []punto
	fCuerpoPaso float64 // lo que queda del camino tras un paso
	pedirPasos  int64
	etiqueta    uint64

	etiquetaVisita uint64
	nace           int // el sitio donde nace en la manera seguir (su primer resguardo)
	claveEnergia   string
}

type punto struct {
	Punto
	sitio, sinSol, llegaA   int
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

	// Demo 3.
	comiendo []bool // por punto comer: si está entre energia_bajo_de y hasta
	resumido bool   // se fue con irse: fuera no mira su lista hasta volver (D-0008)
	visita   bool   // volvió y todavía no decide si se queda
	ComeEn   int    // la cosa de la que come en este paso, o -1
	Anduvo   float64
	Pidio    bool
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
		k := ""
		if c.SeComeConMojadoBajoDe != nil {
			k, s.conMojado = nombres.DeCosa(c.Nombre, nombres.Mojado), true
		}
		s.claveMojado = append(s.claveMojado, k)
	}
	for i, e := range cfg.Entes {
		en := ente{Ente: e, etiqueta: azar.Etiqueta("notar: come: " + e.Nombre),
			etiquetaVisita: azar.Etiqueta("notar: visita: " + e.Nombre), nace: -1,
			claveEnergia: nombres.DeEnte(e.Nombre, "energia")}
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
			pp := punto{Punto: p, sitio: -1, sinSol: -1, llegaA: -1}
			if p.Sitio != "" {
				pp.sitio = l.Indice(p.Sitio)
			}
			if p.LlegaA != "" {
				pp.llegaA = l.Indice(p.LlegaA)
			}
			if p.Tipo == TipoComer || p.Tipo == TipoIrse {
				en.conEnergia = true
				for _, r := range p.Come {
					if !contiene(s.reservas, r) {
						s.reservas = append(s.reservas, r)
					}
				}
			}
			if p.SinSolSeQuedaEn != "" {
				pp.sinSol = l.Indice(p.SinSolSeQuedaEn)
			}
			pp.duraPasos = pasos(p.DuraMinutos)
			pp.noPedirPasos = pasos(p.NoVuelveAPedirMinutos)
			pp.trasPasos = pasos(p.TrasAGustoMinutos)
			if p.Tipo == TipoResguardarse && en.nace < 0 {
				// En la manera repaso es el primer punto, el de noche (lo pide Validar).
				en.nace, en.resguardo = pp.sitio, pp.sitio
			}
			en.puntos = append(en.puntos, pp)
		}
		s.entes = append(s.entes, en)
		s.orden = append(s.orden, i)
	}
	sort.SliceStable(s.orden, func(a, b int) bool { return s.entes[s.orden[a]].Tamano > s.entes[s.orden[b]].Tamano })
	for _, r := range s.reservas {
		var cl []string
		for _, c := range l.Cosas {
			cl = append(cl, nombres.DeCosa(c.Nombre, r))
		}
		s.claveReservas = append(s.claveReservas, cl)
	}
	return s, nil
}

func contiene(l []string, x string) bool {
	for _, y := range l {
		if y == x {
			return true
		}
	}
	return false
}

func (s *Sistema) Nombre() string { return "notar y reaccionar" }
func (s *Sistema) Lee() []string {
	l := []string{"sol_altura", "lluvia", "temperatura"}
	return append(append(append(l, s.claveS...), s.claveC...), s.Necesita()...)
}

// Necesita da el mojado de las cosas que solo se comen con poca agua (D-0052): sin él no se sabe
// si están inundadas, así que alguien tiene que dejarlo (comun.Necesita).
func (s *Sistema) Necesita() []string {
	var l []string
	for _, k := range s.claveMojado {
		if k != "" {
			l = append(l, k)
		}
	}
	return l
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
	// Los datos del cielo que miran las condiciones de resguardarse.
	solAltura, lluvia float64
	aire              float64
	sol, calor        []float64
	// Demo 3: la energía de cada ente (NaN si en el mundo no hay energía) y, por reserva, cuánto
	// le queda a cada cosa (-1 si no la tiene).
	energia []float64
	reserva [][]float64
	// D-0052: el mojado de cada cosa que solo se come con poca agua (nil si no hay ninguna).
	mojado []float64
}

// cumple dice si se cumple al menos una de las condiciones (Validar ya revisó cada una).
func (w mundo) cumple(cs []Condicion) bool {
	for _, c := range cs {
		v := w.solAltura
		if c.Dato == DatoLluvia {
			v = w.lluvia
		}
		if (c.MenosDe != nil && v < *c.MenosDe) || (c.MasDe != nil && v > *c.MasDe) {
			return true
		}
	}
	return false
}

func (s *Sistema) notar(p *comun.Pizarra) mundo {
	aire := p.ValorO("temperatura", 0)
	m := mundo{
		solAltura: p.ValorO(DatoSolAltura, -90),
		lluvia:    p.ValorO(DatoLluvia, 0),
		aire:      aire,
	}
	for i := range s.cosas {
		m.sol = append(m.sol, p.ValorO(s.claveS[i], 0))
		m.calor = append(m.calor, p.ValorO(s.claveC[i], aire))
	}
	for _, e := range s.entes {
		if !e.conEnergia {
			m.energia = append(m.energia, math.NaN())
			continue
		}
		m.energia = append(m.energia, p.ValorO(e.claveEnergia, math.NaN()))
	}
	for _, cl := range s.claveReservas {
		var r []float64
		for _, k := range cl {
			r = append(r, p.ValorO(k, -1))
		}
		m.reserva = append(m.reserva, r)
	}
	if s.conMojado {
		// Si nadie lo dejara (armar lo pide), la cosa cuenta como inundada: no se come.
		for _, k := range s.claveMojado {
			v := 0.0
			if k != "" {
				v = p.ValorO(k, 1)
			}
			m.mojado = append(m.mojado, v)
		}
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
		s.est[i] = s.estadoInicial(i, e.resguardo, cuerpo)
	}
	s.decidir(0, s.notar(pasado(ancla)))
}

// estadoInicial es un ente recién puesto en un sitio, sin nada pendiente.
func (s *Sistema) estadoInicial(i, donde int, cuerpo float64) Estado {
	st := Estado{Donde: donde, Calor: cuerpo, Ante: Nadie, pide: -1, cedioAnte: Nadie,
		noPedir: make([]int64, len(s.cosas)), Maximo: cuerpo, ComeEn: -1,
		comiendo: make([]bool, len(s.entes[i].puntos))}
	for k := range st.noPedir {
		st.noPedir[k] = -1
	}
	return st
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

func (s *Sistema) puedePedir(i int) bool {
	pd := s.entes[i].Pedir
	if pd.Desde != nil && s.est[i].Calor < *pd.Desde {
		return false
	}
	// Demo 3, regla 5: solo pide quien tiene energía por encima del margen.
	if e := s.energiaDe(i); pd.EnergiaDesde > 0 && !math.IsNaN(e) && e <= pd.EnergiaDesde {
		return false
	}
	return true
}

// energiaDe da la energía del ente en el último paso que notó, o NaN si no tiene.
func (s *Sistema) energiaDe(i int) float64 { return s.ultimo.energiaDe(i) }

// energiaDe da la energía del ente i, o NaN si en el mundo no hay energía.
func (w mundo) energiaDe(i int) float64 {
	if i >= len(w.energia) {
		return math.NaN()
	}
	return w.energia[i]
}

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
	s.ultimo = w
	antes := make([]int, len(s.est))
	s.antes = antes
	for i := range s.est {
		antes[i] = s.est[i].Donde
		s.est[i].ComeEn, s.est[i].Pidio = -1, false
	}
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
	for i, e := range s.entes {
		st := &s.est[i]
		if a, d := antes[i], st.Donde; a >= 0 && d >= 0 && a != d {
			st.Anduvo = s.distancia(a, d)
		} else {
			st.Anduvo = 0
		}
		switch {
		case st.pide >= 0:
			st.Hace, st.Ante = HacePide, st.pideAnte
		case st.Donde == Fuera:
			st.Hace, st.Ante = HaceFuera, Nadie
		case st.visita:
			st.Hace, st.Ante = HaceVisita, Nadie
		case st.ComeEn >= 0:
			st.Hace, st.Ante = HaceCome, Nadie
		case st.Manda >= 0 && e.puntos[st.Manda].Hace != "":
			st.Hace, st.Ante = HacePunto+st.Manda, Nadie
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
func (s *Sistema) aplica(i, j int, p *punto, k int64, w mundo) bool {
	st := &s.est[i]
	switch p.Tipo {
	case TipoResguardarse:
		return w.cumple(p.Cuando)
	case TipoComer:
		return j < len(st.comiendo) && st.comiendo[j] && s.hayParaComer(i, p, w)
	case TipoIrse:
		e := w.energiaDe(i)
		return !math.IsNaN(e) && e < p.EnergiaBajoDe && !s.hayParaSusComer(i, w)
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
	// Demo 3, regla 4: fuera del rincón queda resumido; no mira su lista hasta que le toca volver
	// de visita.
	if st.resumido {
		if k < st.fueraHast {
			s.irA(i, Fuera)
			return
		}
		s.volverDeVisita(i, k)
		return
	}
	if st.visita {
		// Volvió y mira: si hay lo que come, se queda; si no, se vuelve a ir.
		st.visita = false
		if !s.hayParaSusComer(i, w) {
			for j := range e.puntos {
				if e.puntos[j].Tipo == TipoIrse {
					st.Manda = j
					s.irse(i, &e.puntos[j], k)
					return
				}
			}
		}
	}
	// Demo 3, regla 2: comer empieza con la energía bajo su margen y sigue hasta llenarse.
	if en := w.energiaDe(i); !math.IsNaN(en) && len(st.comiendo) == len(e.puntos) {
		for j, p := range e.puntos {
			if p.Tipo != TipoComer {
				continue
			}
			if !st.comiendo[j] && en < p.EnergiaBajoDe {
				st.comiendo[j] = true
			} else if st.comiendo[j] && en >= p.Hasta {
				st.comiendo[j] = false
			}
		}
		// D-0039: en cero queda agotado y solo va, despacio, a lo más cercano que se coma.
		if en <= 0 {
			s.agotado(i, w)
			return
		}
	}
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
		if !s.aplica(i, j, &e.puntos[j], k, w) {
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
	var vale func(c int) float64    // más es mejor
	var iguales func(c int) float64 // lo que vale cada sitio, para probar otro igual con cupo (D-0049)
	switch p.Tipo {
	case TipoIrse:
		s.irse(i, p, k)
		return
	case TipoComer:
		// Las matas que le sirven, de la mejor reserva a la peor y, dentro, de la que más tiene a
		// la que menos. Si donde está le sirve con la mejor reserva que hay, se queda.
		vale = func(c int) float64 {
			r, kg := s.sirve(p, c, w)
			return float64(float64(r)*1e9) + kg
		}
		for _, c := range e.alcance {
			if r, _ := s.sirve(p, c, w); r > 0 {
				lista = append(lista, c)
			}
		}
		s.ordenar(lista, vale, st.Donde, s.desde(i))
		if st.Donde != Fuera {
			if r, _ := s.sirve(p, st.Donde, w); r > 0 {
				if mejor, _ := s.sirve(p, lista[0], w); r == mejor {
					s.irA(i, st.Donde)
					st.ComeEn = st.Donde
					return
				}
			}
		}
		iguales, vale = vale, nil
		defer func() {
			if st.pide < 0 && st.Donde != Fuera {
				if r, _ := s.sirve(p, st.Donde, w); r > 0 {
					st.ComeEn = st.Donde
				}
			}
		}()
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
		case st.Donde != Fuera && p.FueraMinutos[1] <= 0:
			// Sin salidas a comer (Demo 3: lo demás es descansar donde está).
			s.irA(i, st.Donde)
			return
		case st.Donde != Fuera && st.aGusto >= p.trasPasos:
			// A gusto un rato: se va a comer (es lo que deja libre el sitio). Es irse y volver
			// (regla 4 del Demo 3) con otros números: minutos en vez de días, y sin quedar
			// resumido (fuera sigue mirando su lista).
			st.aGusto = 0
			s.salir(i, s.sortearFuera(e.etiqueta, k, p.FueraMinutos[0], p.FueraMinutos[1]))
			return
		case st.Donde != Fuera:
			s.irA(i, st.Donde) // se queda donde está
			return
		}
		// Vuelve de comer: al sitio que lo deja más a gusto. Aquí siempre está fuera, así que entre
		// sitios iguales no hay cercanía que mirar y queda el orden del lugar (D-0049).
		centro := float64((p.AGusto[0] + p.AGusto[1]) / 2)
		vale = func(c int) float64 { return -math.Abs(w.calor[c] - centro) }
		lista = append(lista, e.alcance...)
	}
	if vale != nil {
		s.ordenar(lista, vale, st.Donde, s.desde(i))
		iguales = vale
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
		// D-0049: si otro que vale lo mismo tiene cupo, va a ese sin pedir (sigue la lista).
		if iguales != nil && s.hayIgualConCupo(lista, c, iguales) {
			continue
		}
		// Regla 5: lo pide, si puede pedir y no lo cedió hace poco.
		if s.puedePedir(i) && k >= st.noPedir[c] {
			// Regla 5 del Demo 3, punto 2: si caben varios y está lleno, le pide al más chico de los
			// que están (a igual tamaño, al de número más bajo en la configuración).
			o := ocup[0]
			for _, x := range ocup[1:] {
				if s.entes[x].Tamano < s.entes[o].Tamano {
					o = x
				}
			}
			if st.pide != c || st.pideAnte != o {
				st.pide, st.pideAnte, st.pideDesde = c, o, k
				st.Pidio = true
			}
			return // espera donde está mientras pide
		}
	}
	// Nada le sirve con sitio: se queda donde está.
	s.irA(i, st.Donde)
}

// desde da de dónde se mide la cercanía del ente i: donde está o, si acaba de perder su sitio
// en este paso (quedó fuera al ceder), el sitio que perdió. Fuera de verdad no tiene dónde: Fuera.
func (s *Sistema) desde(i int) int {
	if d := s.est[i].Donde; d != Fuera || i >= len(s.antes) {
		return d
	}
	return s.antes[i]
}

// ordenar pone la lista del sitio que más vale al que menos (regla 4). Entre los que valen lo
// mismo gana el más cercano a desde, y donde ya está (donde) queda primero aunque otro esté a la
// misma distancia, para no mudarse sin razón (D-0049). Si desde es Fuera no hay cercanía: entre
// iguales queda el orden en que vienen, el del lugar.
func (s *Sistema) ordenar(lista []int, vale func(c int) float64, donde, desde int) {
	cerca := func(c int) float64 {
		if desde == Fuera {
			return 0
		}
		return s.distancia(desde, c)
	}
	sort.SliceStable(lista, func(a, b int) bool {
		ca, cb := lista[a], lista[b]
		va, vb := vale(ca), vale(cb)
		if va != vb {
			return va > vb
		}
		if da, db := cerca(ca), cerca(cb); da != db {
			return da < db
		}
		return ca == donde && cb != donde
	})
}

// hayIgualConCupo dice si en la lista hay otro sitio que vale lo mismo que c y tiene cupo
// (D-0049: solo se pide sitio cuando ninguno igual tiene).
func (s *Sistema) hayIgualConCupo(lista []int, c int, vale func(c int) float64) bool {
	v := vale(c)
	for _, o := range lista {
		if o != c && vale(o) == v && len(s.ocupan(o)) < s.cosas[o].Caben {
			return true
		}
	}
	return false
}

// ---- Demo 3: comer, irse, agotado ----------------------------------------------------------

// sirve dice si la cosa c le sirve al punto comer p: el puesto de la mejor reserva que tiene
// (len(come) para la primera de la lista, 1 para la última; 0 si no le sirve) y cuánto le queda.
//
// Una cosa que solo se come con poca agua no le sirve a nadie mientras su mojado esté en su
// se_come_con_mojado_bajo_de o más (D-0052): está inundada y lo que tiene no se alcanza.
func (s *Sistema) sirve(p *punto, c int, w mundo) (int, float64) {
	if m := s.cosas[c].SeComeConMojadoBajoDe; m != nil && w.mojado[c] >= *m {
		return 0, 0
	}
	for n, r := range p.Come {
		ri := indiceDe(s.reservas, r)
		if ri < 0 {
			continue
		}
		if kg := w.reserva[ri][c]; kg > 0 && kg >= p.MinimoKg {
			return len(p.Come) - n, kg
		}
	}
	return 0, 0
}

func indiceDe(l []string, x string) int {
	for i, y := range l {
		if y == x {
			return i
		}
	}
	return -1
}

// hayParaComer dice si alguna cosa a su alcance le sirve al punto comer p.
func (s *Sistema) hayParaComer(i int, p *punto, w mundo) bool {
	for _, c := range s.entes[i].alcance {
		if r, _ := s.sirve(p, c, w); r > 0 {
			return true
		}
	}
	return false
}

// hayParaSusComer dice si a alguno de sus puntos comer le sirve algo del lugar ("en el rincón
// queda algo que le sirva comer", regla 4).
func (s *Sistema) hayParaSusComer(i int, w mundo) bool {
	e := &s.entes[i]
	for j := range e.puntos {
		if e.puntos[j].Tipo == TipoComer && s.hayParaComer(i, &e.puntos[j], w) {
			return true
		}
	}
	return false
}

// salir lo saca del lugar hasta el paso hasta. Es lo que comparten la salida a comer del Demo 2
// (lo demás: irse un rato) y irse del Demo 3 (regla 4): fuera, en otra parte, hasta que le toca
// volver.
func (s *Sistema) salir(i int, hasta int64) {
	s.est[i].fueraHast = hasta
	s.irA(i, Fuera)
}

// sortearFuera da hasta qué paso sigue fuera: entre min y max minutos desde el paso k,
// sorteado con la etiqueta y el instante del paso.
func (s *Sistema) sortearFuera(etiqueta uint64, k int64, min, max float64) int64 {
	u := azar.U(s.semilla, etiqueta, uint64(s.ancla+k*s.pasoMs))
	m := min + float64(u*(max-min))
	return k + int64(math.Round(float64(m*60000)/float64(s.pasoMs)))
}

// irse es la regla 4: se va del rincón, queda resumido y vuelve de visita tras unos días.
func (s *Sistema) irse(i int, p *punto, k int64) {
	st := &s.est[i]
	st.resumido, st.visita = true, false
	s.salir(i, s.sortearFuera(s.entes[i].etiquetaVisita, k, float64(p.VisitaDias[0]*1440), float64(p.VisitaDias[1]*1440)))
}

// volverDeVisita lo trae de vuelta a su sitio de llegada (o al primero de su alcance con lugar);
// en el paso siguiente mira si se queda.
func (s *Sistema) volverDeVisita(i int, k int64) {
	e, st := &s.entes[i], &s.est[i]
	llega := -1
	for _, p := range e.puntos {
		if p.Tipo == TipoIrse {
			llega = p.llegaA
		}
	}
	cand := append([]int{llega}, e.alcance...)
	for _, c := range cand {
		if c >= 0 && len(s.ocupan(c)) < s.cosas[c].Caben {
			st.resumido, st.visita, st.fueraHast = false, true, 0
			s.irA(i, c)
			return
		}
	}
	// No hay dónde: sigue fuera y vuelve a intentar en el paso siguiente.
	s.irA(i, Fuera)
}

// agotado es D-0039: en cero solo va a lo más cercano que se coma, sin pedir, y come.
func (s *Sistema) agotado(i int, w mundo) {
	e, st := &s.entes[i], &s.est[i]
	mejor, dist := -1, math.Inf(1)
	for j := range e.puntos {
		p := &e.puntos[j]
		if p.Tipo != TipoComer {
			continue
		}
		if st.Manda < 0 || e.puntos[st.Manda].Tipo != TipoComer {
			st.Manda = j
		}
		for _, c := range e.alcance {
			if r, _ := s.sirve(p, c, w); r == 0 || (c != st.Donde && len(s.ocupan(c)) >= s.cosas[c].Caben) {
				continue
			}
			d := 0.0
			if desde := s.desde(i); desde >= 0 {
				d = s.distancia(desde, c)
			}
			if d < dist {
				mejor, dist = c, d
			}
		}
	}
	if mejor < 0 {
		s.irA(i, st.Donde)
		return
	}
	s.irA(i, mejor)
	st.ComeEn = mejor
}

// distancia es la distancia en metros entre dos cosas del lugar.
func (s *Sistema) distancia(a, b int) float64 {
	pa, pb := s.cosas[a].Posicion, s.cosas[b].Posicion
	dx, dy, dz := pa[0]-pb[0], pa[1]-pb[1], pa[2]-pb[2]
	return math.Sqrt(float64(float64(dx*dx)+float64(dy*dy)) + float64(dz*dz))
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
	for i, e := range s.entes {
		v := func(k string) int { return int(p.ValorO(nombres.DeEnte(e.Nombre, k), -1)) }
		r = append(r, EnteEnPalabras{Nombre: e.Nombre, Calor: p.ValorO(nombres.DeEnte(e.Nombre, nombres.Calor), 0),
			Donde: s.palabra(i, nombres.Donde, v(nombres.Donde)), Hace: s.palabra(i, nombres.Hace, v(nombres.Hace)),
			Ante: s.palabra(i, nombres.Ante, v(nombres.Ante)), Manda: s.palabra(i, nombres.Manda, v(nombres.Manda))})
	}
	return r
}

// palabra traduce el valor v del dato k (donde, hace, ante o manda) del ente i. Un ente que no
// está en ninguna cosa tiene donde "fuera"; lo que no se entiende queda vacío.
func (s *Sistema) palabra(i int, k string, v int) string {
	e := &s.entes[i]
	switch k {
	case nombres.Donde:
		if v >= 0 && v < len(s.cosas) {
			return s.cosas[v].Nombre
		}
		return "fuera"
	case nombres.Hace:
		switch v {
		case HaceAlSol:
			return e.Hace.AlSol
		case HaceResguardado:
			return e.Hace.Resguardado
		case HacePide:
			return e.Hace.Pide
		case HaceFuera:
			return e.Hace.Fuera
		case HaceCome:
			return e.Hace.Come
		case HaceVisita:
			return e.Hace.Visita
		}
		if j := v - HacePunto; j >= 0 && j < len(e.puntos) {
			return e.puntos[j].Hace
		}
	case nombres.Ante:
		if v >= 0 && v < len(s.entes) {
			return s.entes[v].Nombre
		}
	case nombres.Manda:
		if v >= 0 && v < len(e.puntos) {
			return e.puntos[v].Palabra()
		}
	}
	return ""
}

// deEnte parte un nombre de la pizarra de un dato de ente: da el índice del ente y el dato, o -1.
func (s *Sistema) deEnte(nombre string) (int, string) {
	for i, e := range s.entes {
		pre := nombres.DeEnte(e.Nombre, "")
		if len(nombre) > len(pre) && nombre[:len(pre)] == pre {
			return i, nombre[len(pre):]
		}
	}
	return -1, ""
}

// Palabras dice en palabras lo que notar deja como número de cada ente: donde, hace, ante y
// manda (comun.Palabras). v es el valor de la pizarra; si no está, el contrato pasa -1, como
// EnPalabras.
func (s *Sistema) Palabras(nombre string) func(v float64) string {
	i, k := s.deEnte(nombre)
	switch k {
	case nombres.Donde, nombres.Hace, nombres.Ante, nombres.Manda:
	default:
		return nil
	}
	if i < 0 {
		return nil
	}
	return func(v float64) string { return s.palabra(i, k, int(v)) }
}

// Fijo da la clase y el tamaño de cada ente, de su configuración (comun.Fijos).
func (s *Sistema) Fijo(nombre string) (any, bool) {
	i, k := s.deEnte(nombre)
	if i < 0 || (k != "clase" && k != "tamano") {
		return nil, false
	}
	// El último de la configuración con ese nombre, como se leía antes (los nombres no se
	// repiten).
	var r any
	for _, e := range s.cfg.Entes {
		if e.Nombre != s.entes[i].Nombre {
			continue
		}
		if k == "clase" {
			r = e.Clase
		} else {
			r = e.Tamano
		}
	}
	return r, r != nil
}

// Entes da los nombres de los entes, en el orden de la configuración (comun.ConEntes).
func (s *Sistema) Entes() []string { return s.Nombres() }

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
