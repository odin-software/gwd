// Package energia es el sistema de energía (regla 2 del Demo 3, D-0036 a D-0039): gastar y comer.
// Cada ente tiene una reserva, su energía; estar vivo la gasta (con una curva por el calor del
// cuerpo) y hacer cosas también (caminar, pedir un sitio). Comer es pasar reserva de una cosa al
// ente, convertida con un número por cada pareja de quién come y de qué reserva (D-0037, D-0043).
//
// Es un sistema que puede faltar (D-0038): un mundo sin él no trae energía en sus entes, y notar
// y reaccionar no le cobra a nadie. Lee de la pizarra lo que deja notar y reaccionar (dónde está
// cada ente, de qué mata come, cuánto anduvo, si pidió) y las reservas de las cosas; deja la
// energía de cada ente, en partes de su tope, y baja las reservas que se comió.
package energia

import (
	"fmt"
	"math"
	"sort"

	"gwd/motor/comun"
	"gwd/motor/cuentas"
	"gwd/motor/nombres"
)

// Config son los números de la energía.
type Config struct {
	Entes []Ente `json:"entes"`
}

// Ente son los números de un ente. La energía va en megajulios (MJ); las reservas de las cosas,
// en kilos.
type Ente struct {
	Nombre string `json:"nombre"`
	// El tope de la energía (punto 5: al llegar a él deja de comer).
	TopeMJ float64 `json:"tope_mj"`
	// Punto 1: estar vivo gasta esto al día, por el factor de la curva según el calor del cuerpo
	// (tabla [calor, factor]; si falta, 1).
	VivirMJDia    float64      `json:"vivir_mj_dia"`
	CurvaPorCalor [][2]float64 `json:"curva_por_calor,omitempty"`
	// Punto 2: caminar cuesta por kilómetro, y pedir un sitio, cada vez.
	CaminarMJKm float64 `json:"caminar_mj_km"`
	PedirMJ     float64 `json:"pedir_mj"`
	// Puntos 3 y 4: de qué reserva puede comer, con su bocado y lo que le rinde. En orden de
	// preferencia: come de la primera que la mata tenga.
	Come []Comida `json:"come"`
	// Regla 4: fuera del rincón el ente queda resumido, con la energía en esta parte del tope.
	FueraEnergia float64 `json:"fuera_energia"`
	// Con cuánta energía nace, en partes del tope.
	AlNacer float64 `json:"al_nacer"`
}

// Comida es una reserva que un ente puede comer.
type Comida struct {
	Reserva string `json:"reserva"` // el dato de la cosa: "verde", "seco"
	// Lo que le saca a la mata en una hora comiendo (kilos).
	BocadoKgHora float64 `json:"bocado_kg_hora"`
	// Lo que gana por kilo que la mata pierde (MJ por kilo).
	RindeMJKg float64 `json:"rinde_mj_kg"`
}

// Los datos de cada ente que deja este sistema.
const (
	Energia = "energia" // partes del tope, de 0 a 1
	Agotado = "agotado" // 1 si está en cero
	// Comio es lo que sacó de cada reserva en el paso, en kilos: "comio:verde". Para mirar.
	Comio = "comio"
)

// Los datos de cada ente que lee, que deja notar y reaccionar.
const (
	ComeEn = "come_en" // índice de la cosa de la que come, o -1
	Anduvo = "anduvo"  // metros que caminó en el paso
	Pidio  = "pidio"   // 1 si pidió un sitio en el paso
)

// Validar revisa los números.
func (c *Config) Validar() error {
	vistos := map[string]bool{}
	for _, e := range c.Entes {
		if e.Nombre == "" || vistos[e.Nombre] {
			return fmt.Errorf("energia: cada ente lleva un nombre, y no se repite (%q)", e.Nombre)
		}
		vistos[e.Nombre] = true
		if e.TopeMJ <= 0 || e.VivirMJDia < 0 || e.CaminarMJKm < 0 || e.PedirMJ < 0 {
			return fmt.Errorf("energia: %s: tope_mj mayor que 0 y los gastos no negativos", e.Nombre)
		}
		if e.FueraEnergia < 0 || e.FueraEnergia > 1 || e.AlNacer < 0 || e.AlNacer > 1 {
			return fmt.Errorf("energia: %s: fuera_energia y al_nacer van de 0 a 1", e.Nombre)
		}
		for _, f := range e.CurvaPorCalor {
			if f[1] < 0 {
				return fmt.Errorf("energia: %s: la curva no puede ser negativa", e.Nombre)
			}
		}
		for _, k := range e.Come {
			if k.Reserva == "" || k.BocadoKgHora <= 0 || k.RindeMJKg <= 0 {
				return fmt.Errorf("energia: %s: cada comida lleva reserva, bocado y rinde mayores que 0", e.Nombre)
			}
		}
	}
	return nil
}

// Sistema es la energía de todos los entes.
type Sistema struct {
	cfg   Config
	cosas []Cosa
	entes []ente
}

// Cosa es lo que el sistema necesita saber de cada cosa del lugar: su nombre y dónde está.
type Cosa struct {
	Nombre string
}

type ente struct {
	Ente
	claveE, claveA, claveDonde, claveCome, claveAnduvo, claveCalor, clavePidio string
	comidas                                                                    []comida
}

type comida struct {
	Comida
	claves []string // por cosa: el nombre de la reserva en la pizarra
	comio  string   // el dato del ente: cuánto sacó de esta reserva en el paso
}

// Nuevo arma el sistema. cosas son los nombres de las cosas del lugar, en orden (el índice que
// deja notar y reaccionar en come_en es el de esta lista).
func Nuevo(cfg Config, cosas []string) (*Sistema, error) {
	if err := cfg.Validar(); err != nil {
		return nil, err
	}
	s := &Sistema{cfg: cfg}
	for _, n := range cosas {
		s.cosas = append(s.cosas, Cosa{Nombre: n})
	}
	for _, e := range cfg.Entes {
		en := ente{Ente: e,
			claveE: nombres.DeEnte(e.Nombre, Energia), claveA: nombres.DeEnte(e.Nombre, Agotado),
			claveDonde: nombres.DeEnte(e.Nombre, nombres.Donde), claveCome: nombres.DeEnte(e.Nombre, ComeEn),
			claveAnduvo: nombres.DeEnte(e.Nombre, Anduvo), claveCalor: nombres.DeEnte(e.Nombre, nombres.Calor),
			clavePidio: nombres.DeEnte(e.Nombre, Pidio)}
		for _, k := range e.Come {
			c := comida{Comida: k, comio: nombres.DeEnte(e.Nombre, Comio+":"+k.Reserva)}
			for _, n := range cosas {
				c.claves = append(c.claves, nombres.DeCosa(n, k.Reserva))
			}
			en.comidas = append(en.comidas, c)
		}
		s.entes = append(s.entes, en)
	}
	return s, nil
}

func (s *Sistema) Nombre() string { return "energía" }
func (s *Sistema) Lee() []string {
	var l []string
	for _, e := range s.entes {
		l = append(l, e.claveDonde, e.claveCome, e.claveAnduvo, e.claveCalor, e.clavePidio)
		for _, c := range e.comidas {
			l = append(l, c.claves...)
		}
	}
	return l
}
func (s *Sistema) Deja() []string {
	var l []string
	for _, e := range s.entes {
		l = append(l, e.claveE, e.claveA)
		for _, c := range e.comidas {
			l = append(l, c.comio)
		}
	}
	return l
}

// Recuerda: la energía de cada ente (punto 7).
func (s *Sistema) Recuerda() []string {
	var l []string
	for _, e := range s.entes {
		l = append(l, e.claveE)
	}
	sort.Strings(l)
	return l
}

// Escribir no hace nada: en un mundo vivo la energía la deja Seguir.
func (s *Sistema) Escribir(*comun.Pizarra, comun.Pasado) {}

// Nacer deja a cada ente con la energía con que nace.
func (s *Sistema) Nacer(p *comun.Pizarra) {
	for _, e := range s.entes {
		p.Valores[e.claveE] = e.AlNacer
		p.Valores[e.claveA] = agotado(e.AlNacer)
	}
}

func agotado(f float64) float64 {
	if f <= 0 {
		return 1
	}
	return 0
}

// Seguir lleva la energía de cada ente de desde a p.Instante: come lo que le toca, gasta por
// estar vivo y por lo que hizo.
func (s *Sistema) Seguir(p *comun.Pizarra, desde int64, _ comun.Pasado) {
	horas := float64(p.Instante-desde) / 3600000
	for _, e := range s.entes {
		frac := p.ValorO(e.claveE, e.AlNacer)
		for _, k := range e.comidas {
			p.Valores[k.comio] = 0
		}
		if p.ValorO(e.claveDonde, 0) < 0 {
			// Regla 4, punto 2: fuera del rincón queda resumido: come en otra parte y su
			// energía se queda en un nivel cómodo.
			p.Valores[e.claveE] = e.FueraEnergia
			p.Valores[e.claveA] = agotado(e.FueraEnergia)
			continue
		}
		E := float64(frac * e.TopeMJ)
		// Punto 1: estar vivo.
		factor := 1.0
		if len(e.CurvaPorCalor) > 0 {
			factor = cuentas.Tabla(e.CurvaPorCalor, p.ValorO(e.claveCalor, 0))
		}
		E -= float64(float64(e.VivirMJDia*factor) * horas / 24)
		// Punto 2: hacer.
		E -= float64(e.CaminarMJKm * p.ValorO(e.claveAnduvo, 0) / 1000)
		E -= float64(e.PedirMJ * p.ValorO(e.clavePidio, 0))
		E = math.Max(0, E)
		// Puntos 3 a 5: comer pasa reserva de la mata al ente, hasta llenarse. Va después del gasto
		// para que el ente pueda llegar al tope y el renglón de comer deje de tocarle.
		if c := int(p.ValorO(e.claveCome, -1)); c >= 0 && c < len(s.cosas) {
			for _, k := range e.comidas {
				hay := p.ValorO(k.claves[c], 0)
				if hay <= 0 {
					continue
				}
				// La mata pierde el bocado entero; el ente gana lo que le rinde, sin pasar del tope.
				saca := math.Min(float64(k.BocadoKgHora*horas), hay)
				lleno := false
				if cabe := (e.TopeMJ - E) / k.RindeMJKg; cabe <= saca {
					saca, lleno = cabe, true
				}
				if saca > 0 {
					p.Valores[k.claves[c]] = hay - saca
					p.Valores[k.comio] = saca
					E += float64(saca * k.RindeMJKg)
				}
				if lleno {
					E = e.TopeMJ
				}
				break // punto 4: come de la primera reserva que la mata tenga
			}
		}
		// Punto 6: en cero queda agotado.
		frac = cuentas.Limitar(E/e.TopeMJ, 0, 1)
		p.Valores[e.claveE] = frac
		p.Valores[e.claveA] = agotado(frac)
	}
}

// Topes da el tope de cada ente en MJ, por nombre (para medir).
func (s *Sistema) Topes() map[string]float64 {
	r := map[string]float64{}
	for _, e := range s.entes {
		r[e.Nombre] = e.TopeMJ
	}
	return r
}

// CaminarMJKm da lo que le cuesta a cada ente caminar un kilómetro, por nombre (para medir).
func (s *Sistema) CaminarMJKm() map[string]float64 {
	r := map[string]float64{}
	for _, e := range s.entes {
		r[e.Nombre] = e.CaminarMJKm
	}
	return r
}
