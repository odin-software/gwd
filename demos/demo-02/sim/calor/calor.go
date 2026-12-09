// Package calor es el sistema del calor de las cosas (vault/demos/demo-02-reglas-del-calor-de-las-cosas.md).
// Es del mundo: no sabe que existen entes. Lee de la pizarra sol_altura, sol_rumbo, nubes,
// lluvia y temperatura, sin saber quién los deja, y le deja a cada cosa del lugar cuánto sol le
// da (sol, de 0 a 1) y qué tan caliente está su superficie (calor, en grados).
//
// La forma está aquí; los números (cuánto suma el sol, los ritmos) vienen de la configuración, y
// dónde está cada cosa y qué le tapa el sol, del archivo del lugar (D-0022).
package calor

import (
	"fmt"
	"math"

	"gwd/demo-01/sim/comun"
	"gwd/demo-01/sim/cuentas"
	"gwd/demo-02/sim/lugar"
	"gwd/demo-02/sim/nombres"
	"gwd/demo-02/sim/tender"
)

// Config son los números del calor de las cosas.
type Config struct {
	// Cuántas horas repasa como mínimo para saber qué tan caliente está una cosa (ver Escribir).
	RepasoHoras float64 `json:"repaso_horas"`
	// Cada cuántos minutos da un paso al repasar.
	PasoMinutos float64 `json:"paso_minutos"`
	Sol         Sol     `json:"sol"`
	// Los materiales, por nombre: lo que no es del lugar sino de la cosa (qué tan gruesa, qué tan
	// oscura), dicho como cuánto suma el sol y a qué ritmo llega.
	Materiales map[string]Material `json:"materiales"`
	// De qué material es cada cosa del lugar, por su nombre.
	Cosas map[string]string `json:"cosas"`
}

// Sol son los números de la regla 1.
type Sol struct {
	// El sol calienta de lleno desde esta altura (grados); más bajo, menos, en proporción.
	LlenoDesdeAltura float64 `json:"lleno_desde_altura"`
	// Con el cielo cubierto del todo (nubes = 1) llega esta parte del sol.
	CubiertoDeja float64 `json:"cubierto_deja"`
}

// Material son los números de las reglas 2, 3 y 4 para un tipo de cosa.
type Material struct {
	// Regla 2: lo que le suma a la temperatura del aire el sol de lleno (sol = 1), en grados.
	SumaSolLleno float64 `json:"suma_sol_lleno"`
	// Regla 3: lo que tarda en recorrer dos tercios del camino, en horas.
	DosTerciosHoras float64 `json:"dos_tercios_horas"`
	// Regla 4: lo mismo mientras llueve, en minutos.
	DosTerciosConLluviaMinutos float64 `json:"dos_tercios_con_lluvia_minutos"`
}

// Validar revisa los números contra el lugar.
func (c *Config) Validar(l *lugar.Lugar) error {
	if c.RepasoHoras <= 0 || c.PasoMinutos <= 0 || c.PasoMinutos > 60 {
		return fmt.Errorf("calor: repaso_horas y paso_minutos (hasta 60) deben ser mayores que 0")
	}
	if c.Sol.LlenoDesdeAltura <= 0 || c.Sol.CubiertoDeja < 0 || c.Sol.CubiertoDeja > 1 {
		return fmt.Errorf("calor: lleno_desde_altura debe ser mayor que 0 y cubierto_deja ir de 0 a 1")
	}
	for n, m := range c.Materiales {
		if m.DosTerciosHoras <= 0 || m.DosTerciosConLluviaMinutos <= 0 {
			return fmt.Errorf("calor: material %s: los ritmos deben ser mayores que 0", n)
		}
	}
	for _, cosa := range l.Cosas {
		mat, ok := c.Cosas[cosa.Nombre]
		if !ok {
			return fmt.Errorf("calor: la cosa %s del lugar no dice de qué material es", cosa.Nombre)
		}
		if _, ok := c.Materiales[mat]; !ok {
			return fmt.Errorf("calor: la cosa %s es de %s, que no está en materiales", cosa.Nombre, mat)
		}
	}
	for n := range c.Cosas {
		if l.Indice(n) < 0 {
			return fmt.Errorf("calor: la cosa %s no está en el lugar", n)
		}
	}
	return nil
}

// Sistema es el calor de las cosas para todas las cosas del lugar.
type Sistema struct {
	cfg    Config
	cosas  []lugar.Cosa
	mat    []Material
	claveS []string // nombre en la pizarra del sol de cada cosa
	claveC []string // y de su calor
	fSeco  []float64
	fLluv  []float64

	pasoMs, repaso, medio int64
	tramos                map[int64]*tramo // lo ya repasado, por ancla
}

// tramo es lo repasado desde un ancla: el calor de cada cosa en cada paso.
type tramo struct {
	ancla int64
	vals  []float64 // paso i, cosa j: vals[i*len(cosas)+j]
}

// Nuevo arma el sistema.
func Nuevo(cfg Config, l *lugar.Lugar) (*Sistema, error) {
	if err := cfg.Validar(l); err != nil {
		return nil, err
	}
	s := &Sistema{cfg: cfg, cosas: l.Cosas, tramos: map[int64]*tramo{}}
	for _, c := range l.Cosas {
		m := cfg.Materiales[cfg.Cosas[c.Nombre]]
		s.mat = append(s.mat, m)
		s.claveS = append(s.claveS, nombres.DeCosa(c.Nombre, nombres.Sol))
		s.claveC = append(s.claveC, nombres.DeCosa(c.Nombre, nombres.Calor))
		s.fSeco = append(s.fSeco, tender.Factor(float64(m.DosTerciosHoras*60), cfg.PasoMinutos))
		s.fLluv = append(s.fLluv, tender.Factor(m.DosTerciosConLluviaMinutos, cfg.PasoMinutos))
	}
	s.pasoMs = int64(math.Round(cfg.PasoMinutos * 60000))
	s.repaso = int64(math.Round(cfg.RepasoHoras*3600000)) / s.pasoMs
	s.medio = max(s.repaso/2, 1)
	return s, nil
}

func (s *Sistema) Nombre() string { return "el calor de las cosas" }
func (s *Sistema) Lee() []string {
	return []string{"sol_altura", "sol_rumbo", "nubes", "lluvia", "temperatura"}
}
func (s *Sistema) Deja() []string {
	return append(append([]string{}, s.claveS...), s.claveC...)
}

// entradas es lo que el sistema lee en un momento.
type entradas struct {
	altura, rumbo, nubes, lluvia, aire float64
}

func leer(p *comun.Pizarra) (entradas, bool) {
	aire, ok := p.Valor("temperatura")
	if !ok {
		return entradas{}, false
	}
	return entradas{
		altura: p.ValorO("sol_altura", -90),
		rumbo:  p.ValorO("sol_rumbo", 0),
		nubes:  p.ValorO("nubes", 1),
		lluvia: p.ValorO("lluvia", 0),
		aire:   aire,
	}, true
}

// solDe es la regla 1: cuánto sol le da a una cosa, de 0 a 1.
func (s *Sistema) solDe(c *lugar.Cosa, e entradas) float64 {
	// Mientras llueve, nada; de noche, nada; y nada si algo lo tapa por ese lado.
	if e.lluvia > 0 || e.altura <= 0 || c.Tapado(e.rumbo, e.altura) {
		return 0
	}
	// Qué tan de frente le pega: el coseno entre el sol y la cara (0 es acostada, mirando al
	// cielo; mira es el rumbo hacia donde se inclina).
	frente := float64(float64(cuentas.Coseno(e.altura)*cuentas.Seno(c.Inclinacion))*cuentas.Coseno(e.rumbo-c.Mira)) +
		float64(cuentas.Coseno(c.Inclinacion)*cuentas.Seno(e.altura))
	if frente <= 0 {
		return 0
	}
	// Qué tan alto está el sol.
	alto := math.Min(1, e.altura/s.cfg.Sol.LlenoDesdeAltura)
	// Cuánta nube hay: con el cielo cubierto del todo llega cubierto_deja.
	abierto := 1 - float64(cuentas.Limitar(e.nubes, 0, 1)*(1-s.cfg.Sol.CubiertoDeja))
	return cuentas.Limitar(float64(float64(frente*alto)*abierto), 0, 1)
}

// Meta es la regla 2: a qué temperatura quiere llegar la cosa i con esas entradas y ese sol.
func (s *Sistema) meta(i int, e entradas, sol float64) float64 {
	return e.aire + float64(sol*s.mat[i].SumaSolLleno)
}

// Escribir deja el sol y el calor de cada cosa en el instante de la pizarra.
//
// Cómo sabe el calor (reglas 3 y 4, que tienen memoria): repasa paso a paso desde un ancla,
// empezando con cada cosa a la temperatura del aire. Como mojarse en el Demo 1, el ancla
// depende solo del instante (cae cada medio repaso, al menos repaso_horas antes), así que saltar
// a un momento y llegar a él dan exactamente lo mismo (D-0020). Con el repaso largo (seis días),
// lo que se inventó al empezar ya no se nota: la grieta, la más lenta, guarda menos de una
// diezmilésima de esa diferencia.
func (s *Sistema) Escribir(p *comun.Pizarra, pasado comun.Pasado) {
	e, ok := leer(p)
	if !ok {
		return
	}
	for i := range s.cosas {
		p.Valores[s.claveS[i]] = s.solDe(&s.cosas[i], e)
	}
	n := floorDiv(p.Instante, s.pasoMs)
	ancla := floorDiv(n-s.repaso, s.medio) * s.medio
	t := s.repasar(ancla, n+1, pasado)
	nc := len(s.cosas)
	a := (n - ancla) * int64(nc)
	f := float64(p.Instante-n*s.pasoMs) / float64(s.pasoMs)
	for i := range s.cosas {
		p.Valores[s.claveC[i]] = cuentas.Mezcla(t.vals[a+int64(i)], t.vals[a+int64(nc)+int64(i)], f)
	}
}

// repasar da el tramo de un ancla, repasado al menos hasta el paso hasta.
func (s *Sistema) repasar(ancla, hasta int64, pasado comun.Pasado) *tramo {
	t := s.tramos[ancla]
	if t == nil {
		if len(s.tramos) >= 4 {
			// Se olvida el tramo más lejos del que se pide (si empatan, el más viejo). No depende
			// del orden del mapa, y nunca es el que se pide, que todavía no está.
			olvidar, lejos := int64(0), int64(-1)
			for k := range s.tramos {
				d := k - ancla
				if d < 0 {
					d = -d
				}
				if d > lejos || (d == lejos && k < olvidar) {
					olvidar, lejos = k, d
				}
			}
			delete(s.tramos, olvidar)
		}
		t = &tramo{ancla: ancla}
		e, _ := leer(pasado(ancla * s.pasoMs))
		for range s.cosas {
			t.vals = append(t.vals, e.aire)
		}
		s.tramos[ancla] = t
	}
	nc := len(s.cosas)
	for k := ancla + int64(len(t.vals)/nc) - 1; k < hasta; k++ {
		e, _ := leer(pasado(k * s.pasoMs))
		base := (k - ancla) * int64(nc)
		for i := range s.cosas {
			sol := s.solDe(&s.cosas[i], e)
			f := s.fSeco[i]
			if e.lluvia > 0 {
				f = s.fLluv[i]
			}
			t.vals = append(t.vals, tender.Hacia(t.vals[base+int64(i)], s.meta(i, e, sol), f))
		}
	}
	return t
}

func floorDiv(a, b int64) int64 {
	q := a / b
	if (a%b != 0) && ((a < 0) != (b < 0)) {
		q--
	}
	return q
}
