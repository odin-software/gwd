// Package crecer es el sistema de crecer y secarse (regla 1 del Demo 3,
// vault/demos/demo-03-reglas-de-comer.md): lo que le pasa a cada mata sin que nadie se la coma.
// Lee el mojado de cada mata (que deja mojarse, sin saber quién) y deja sus dos reservas, verde y
// seca (D-0043), en kilos. Las dos son memoria (A-0009): no salen de la fecha.
//
// Comer las baja: lo hace el sistema de energía, que pasa reserva de la mata al ente (D-0037).
// Este sistema no sabe que hay entes; lee sus reservas de la pizarra como quedaron.
//
// La forma está aquí; los números de cada planta son configuración, y el área de cada mata es del
// lugar (contrato del Demo 3, versión 2; m-0033): el tope sale de las dos.
package crecer

import (
	"fmt"
	"sort"

	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/nombres"
	"gwd/motor/tender"
)

// Los datos de cada mata en la pizarra.
const (
	Verde = "verde" // kilos de lo verde
	Seco  = "seco"  // kilos de lo seco
	Tope  = "tope"  // kilos: el tope de lo verde de la mata (no cambia; para mirar)
)

// Config son los números de crecer.
type Config struct {
	// El nombre del dato de mojado de cada mata ("mojado").
	Mojado  string            `json:"mojado"`
	Plantas map[string]Planta `json:"plantas"`
	// Las matas, por el nombre de su cosa en el lugar: de qué planta es cada una. Su área la trae
	// el lugar.
	Matas map[string]Mata `json:"matas"`
}

// Planta son los números de una clase de planta.
type Planta struct {
	// Tope de lo verde, en kilos por metro cuadrado.
	TopeKgM2 float64 `json:"tope_kg_m2"`
	// Punto 2: con mojado por encima de crece_si_mojado_de, lo verde sube crece_g_m2_dia gramos
	// por m² al día por la parte que le falta para el tope (cada vez más despacio al acercarse).
	CreceSiMojadoDe float64 `json:"crece_si_mojado_de"`
	CreceGM2Dia     float64 `json:"crece_g_m2_dia"`
	// Punto 3: con mojado por debajo de seca_si_mojado_bajo_de, lo verde pasa a seco; dos tercios
	// en a_seco_dos_tercios_dias. Sin esto (0), no se seca.
	SecaSiMojadoBajoDe  float64 `json:"seca_si_mojado_bajo_de"`
	ASecoDosTerciosDias float64 `json:"a_seco_dos_tercios_dias"`
	// Punto 4: lo seco se gasta solo; dos tercios en seco_se_gasta_dos_tercios_dias.
	SecoSeGastaDosTerciosDias float64 `json:"seco_se_gasta_dos_tercios_dias"`
	// Con cuánto nace la mata, en partes del tope.
	AlNacer struct {
		Verde float64 `json:"verde"`
		Seco  float64 `json:"seco"`
	} `json:"al_nacer"`
}

// Mata dice de qué planta es una mata.
type Mata struct {
	Planta string `json:"planta"`
}

// Validar revisa los números contra el lugar: cada mata de crecer es una cosa del lugar de
// clase "mata", con su área, y cada mata del lugar dice de qué planta es.
func (c *Config) Validar(l *lugar.Lugar) error {
	if c.Mojado == "" {
		return fmt.Errorf("crecer: falta el nombre del dato de mojado")
	}
	area := map[string]float64{}
	for _, k := range l.Cosas {
		area[k.Nombre] = k.Area
	}
	for n := range c.Matas {
		if i := l.Indice(n); i < 0 || l.Cosas[i].Clase != "mata" {
			return fmt.Errorf("crecer: %s no es una mata del lugar", n)
		}
	}
	for _, k := range l.Cosas {
		if _, ok := c.Matas[k.Nombre]; k.Clase == "mata" && !ok {
			return fmt.Errorf("crecer: la mata %s no dice de qué planta es", k.Nombre)
		}
	}
	for n, p := range c.Plantas {
		if p.TopeKgM2 <= 0 || p.CreceGM2Dia < 0 || p.ASecoDosTerciosDias < 0 || p.SecoSeGastaDosTerciosDias < 0 {
			return fmt.Errorf("crecer: planta %s: tope_kg_m2 mayor que 0 y lo demás no negativo", n)
		}
		if p.SecaSiMojadoBajoDe > p.CreceSiMojadoDe {
			return fmt.Errorf("crecer: planta %s: seca_si_mojado_bajo_de no puede pasar de crece_si_mojado_de", n)
		}
		if p.AlNacer.Verde < 0 || p.AlNacer.Verde > 1 || p.AlNacer.Seco < 0 || p.AlNacer.Seco > 1 {
			return fmt.Errorf("crecer: planta %s: al_nacer va de 0 a 1", n)
		}
	}
	if len(c.Matas) == 0 {
		return fmt.Errorf("crecer: no hay matas")
	}
	for n, m := range c.Matas {
		a, ok := area[n]
		if !ok {
			return fmt.Errorf("crecer: la mata %s no está en el lugar", n)
		}
		if _, ok := c.Plantas[m.Planta]; !ok {
			return fmt.Errorf("crecer: la mata %s es de %q, que no está en plantas", n, m.Planta)
		}
		if a <= 0 {
			return fmt.Errorf("crecer: la mata %s necesita en el lugar un area mayor que 0", n)
		}
	}
	return nil
}

// Sistema es crecer y secarse para todas las matas.
type Sistema struct {
	cfg   Config
	matas []mata
}

type mata struct {
	nombre                         string
	planta                         Planta
	tope                           float64 // kilos
	claveM, claveV, claveS, claveT string
}

// Nuevo arma el sistema con las cosas del lugar: las matas van en el orden del lugar, y el tope de
// cada una es su área por los kilos por metro de su planta.
func Nuevo(cfg Config, l *lugar.Lugar) (*Sistema, error) {
	if err := cfg.Validar(l); err != nil {
		return nil, err
	}
	s := &Sistema{cfg: cfg}
	for _, k := range l.Cosas {
		n := k.Nombre
		m, ok := cfg.Matas[n]
		if !ok {
			continue
		}
		pl := cfg.Plantas[m.Planta]
		s.matas = append(s.matas, mata{nombre: n, planta: pl, tope: float64(pl.TopeKgM2 * k.Area),
			claveM: nombres.DeCosa(n, cfg.Mojado), claveV: nombres.DeCosa(n, Verde),
			claveS: nombres.DeCosa(n, Seco), claveT: nombres.DeCosa(n, Tope)})
	}
	return s, nil
}

func (s *Sistema) Nombre() string { return "crecer" }
func (s *Sistema) Lee() []string {
	var l []string
	for _, m := range s.matas {
		l = append(l, m.claveM)
	}
	return l
}
func (s *Sistema) Deja() []string {
	var l []string
	for _, m := range s.matas {
		l = append(l, m.claveV, m.claveS, m.claveT)
	}
	return l
}

// Recuerda: lo verde y lo seco de cada mata (punto 5).
func (s *Sistema) Recuerda() []string {
	var l []string
	for _, m := range s.matas {
		l = append(l, m.claveV, m.claveS)
	}
	sort.Strings(l)
	return l
}

// Escribir no hace nada: en un mundo vivo las reservas las deja Seguir.
func (s *Sistema) Escribir(*comun.Pizarra, comun.Pasado) {}

// Nacer deja cada mata como dice su planta.
func (s *Sistema) Nacer(p *comun.Pizarra) {
	for _, m := range s.matas {
		p.Valores[m.claveV] = float64(m.planta.AlNacer.Verde * m.tope)
		p.Valores[m.claveS] = float64(m.planta.AlNacer.Seco * m.tope)
		p.Valores[m.claveT] = m.tope
	}
}

// Seguir lleva cada mata de desde a p.Instante, con el mojado de ahora.
func (s *Sistema) Seguir(p *comun.Pizarra, desde int64, _ comun.Pasado) {
	dias := float64(p.Instante-desde) / 86400000
	for _, m := range s.matas {
		v := p.ValorO(m.claveV, 0)
		sc := p.ValorO(m.claveS, 0)
		v, sc = m.paso(v, sc, p.ValorO(m.claveM, 0), dias)
		p.Valores[m.claveV] = v
		p.Valores[m.claveS] = sc
		p.Valores[m.claveT] = m.tope
	}
}

// paso es la regla 1 para una mata en dias días.
func (m *mata) paso(v, sc, mojado, dias float64) (float64, float64) {
	pl := m.planta
	// Punto 4: lo seco se gasta solo.
	if pl.SecoSeGastaDosTerciosDias > 0 {
		sc = float64(sc * tender.Factor(pl.SecoSeGastaDosTerciosDias, dias))
	}
	switch {
	case mojado > pl.CreceSiMojadoDe:
		// Punto 2: sube por la parte que le falta, como acercarse a un valor (si estuviera vacía,
		// sube crece_g_m2_dia).
		if pl.CreceGM2Dia > 0 && v < m.tope {
			// dv/dt = r·(1 − v/tope) se resuelve exacto: tope − (tope − v)·e^(−r·t/tope).
			r := float64(pl.CreceGM2Dia/1000) / pl.TopeKgM2 // partes del tope por día
			v = m.tope - float64((m.tope-v)*tender.Exp(-float64(r*dias)))
		}
	case mojado < pl.SecaSiMojadoBajoDe && pl.ASecoDosTerciosDias > 0:
		// Punto 3: lo verde pasa a seco.
		queda := float64(v * tender.Factor(pl.ASecoDosTerciosDias, dias))
		sc += v - queda
		v = queda
	}
	return v, sc
}

// Tope da el tope de lo verde de una mata, en kilos, o 0 si no es mata.
func (s *Sistema) Tope(nombre string) float64 {
	for _, m := range s.matas {
		if m.nombre == nombre {
			return m.tope
		}
	}
	return 0
}

// Fijo da el tope de lo verde de cada mata, en kilos, con el nombre que lleva en la pizarra
// ("cosa:mata-01:tope") (comun.Fijos). Sale de la configuración y el lugar, así que está desde
// que el sistema se arma, aunque la pizarra todavía no lo traiga.
func (s *Sistema) Fijo(nombre string) (any, bool) {
	for _, m := range s.matas {
		if m.claveT == nombre {
			return m.tope, true
		}
	}
	return nil, false
}
