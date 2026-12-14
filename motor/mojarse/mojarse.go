// Package mojarse es el sistema de mojarse (D-0019; vault/demos/demo-01-reglas-de-mojarse.md).
// Lee de la pizarra lluvia, nubes, temperatura, viento_fuerza y sol_altura, sin saber quién
// los deja, y deja qué tan mojada está una cosa. Si alguno de esos datos no está, sigue con un
// valor neutro: sin lluvia no se moja, sin sol seca como de noche.
package mojarse

import (
	"fmt"
	"math"

	"gwd/motor/comun"
	"gwd/motor/cuentas"
	"gwd/motor/lugar"
	"gwd/motor/nombres"
)

// Config son los ritmos de una cosa (regla 3: cada cosa tiene su ritmo).
type Config struct {
	Nombre string `json:"nombre"`
	// El nombre del dato que deja en la pizarra; en el Demo 1, "mojado".
	Dato string `json:"dato"`
	// Cuántas horas repasa como mínimo para saber cómo está (regla 4).
	RepasoHoras float64 `json:"repaso_horas"`
	// Cada cuántos minutos da un paso al repasar.
	PasoMinutos float64 `json:"paso_minutos"`
	// Tabla [lluvia en mm/h, minutos para empaparse del todo empezando seca].
	Empaparse [][2]float64 `json:"empaparse"`
	// Qué tan rápido seca, en "partes por hora" (1 es secarse del todo en una hora):
	// base + sol * seno(altura del sol) * (1 - nubes) + viento * km/h + calor * grados sobre calor_desde.
	Secado Secado `json:"secado"`

	// La manera (A-0001): "repaso" (la de siempre, si falta) repasa las horas anteriores desde
	// un ancla; "seguir" sigue desde su memoria (A-0009, a-0014), para cosas que secan en
	// semanas, como el suelo de una mata del Demo 3.
	Manera string `json:"manera,omitempty"`
	// Lo mojado no baja de aquí (0 si falta). Una mata junto al agua tiene 1: no se seca nunca
	// (regla 1 del Demo 3: es un número, no otra clase de planta).
	NoBajaDe float64 `json:"no_baja_de,omitempty"`
	// Solo con "seguir": qué tan mojada nace la cosa.
	AlNacer float64 `json:"al_nacer,omitempty"`
}

// Las maneras de mojarse.
const (
	ManeraRepaso = "repaso"
	ManeraSeguir = "seguir"
)

// Secado son los números de qué tan rápido seca una cosa.
type Secado struct {
	BasePorHora   float64 `json:"base_por_hora"`
	Sol           float64 `json:"sol"`
	VientoPorKmh  float64 `json:"viento_por_kmh"`
	CalorPorGrado float64 `json:"calor_por_grado"`
	CalorDesde    float64 `json:"calor_desde"`
}

// Validar revisa los números.
func (c Config) Validar() error {
	if c.Dato == "" {
		return fmt.Errorf("mojarse: falta el nombre del dato que deja")
	}
	if c.RepasoHoras <= 0 || c.PasoMinutos <= 0 || c.PasoMinutos > 60 {
		return fmt.Errorf("mojarse: repaso_horas y paso_minutos (hasta 60) deben ser mayores que 0")
	}
	if len(c.Empaparse) == 0 {
		return fmt.Errorf("mojarse: falta la tabla empaparse")
	}
	for i, f := range c.Empaparse {
		if f[1] <= 0 || (i > 0 && f[0] <= c.Empaparse[i-1][0]) {
			return fmt.Errorf("mojarse: la tabla empaparse va ordenada por lluvia y con minutos mayores que 0")
		}
	}
	if c.Secado.BasePorHora <= 0 {
		return fmt.Errorf("mojarse: base_por_hora debe ser mayor que 0, o lo mojado nunca seca")
	}
	switch c.Manera {
	case "", ManeraRepaso, ManeraSeguir:
	default:
		return fmt.Errorf("mojarse: manera %q no existe (hay repaso y seguir)", c.Manera)
	}
	if c.NoBajaDe < 0 || c.NoBajaDe > 1 || c.AlNacer < 0 || c.AlNacer > 1 {
		return fmt.Errorf("mojarse: no_baja_de y al_nacer van de 0 a 1")
	}
	return nil
}

// ParaCosa da la configuración de una cosa del lugar, cuando mojarse va uno por cada cosa
// (por_cada, A-0012): se llama como la cosa y deja su dato de esa cosa ("cosa:<id>:mojado"). La
// cosa que el lugar dice junto al agua no baja de 1 (regla 1 del Demo 3: es un número, no otra
// clase de planta).
func (c Config) ParaCosa(k lugar.Cosa) Config {
	c.Nombre = k.Nombre
	c.Dato = nombres.DeCosa(k.Nombre, c.Dato)
	if k.JuntoAlAgua {
		c.NoBajaDe = 1
	}
	return c
}

// Entradas es lo que mojarse lee en un momento.
type Entradas struct {
	Lluvia, Nubes, Temperatura, Viento, SolAltura float64
}

// Leer saca las entradas de una pizarra, con valores neutros donde falte algo.
func (c Config) Leer(p *comun.Pizarra) Entradas {
	return Entradas{
		Lluvia:      p.ValorO("lluvia", 0),
		Nubes:       p.ValorO("nubes", 1),
		Temperatura: p.ValorO("temperatura", c.Secado.CalorDesde),
		Viento:      p.ValorO("viento_fuerza", 0),
		SolAltura:   p.ValorO("sol_altura", -90),
	}
}

// Paso avanza lo mojado dt minutos con las entradas de ese rato (reglas 1 y 2).
func (c Config) Paso(m float64, e Entradas, dt float64) float64 {
	if e.Lluvia > 0 {
		minutos := cuentas.Tabla(c.Empaparse, e.Lluvia)
		return math.Min(1, m+dt/minutos)
	}
	return math.Max(c.NoBajaDe, m-float64(c.Secado.porHora(e)*dt)/60)
}

// SecadoPorHora dice qué parte se seca en una hora con esas entradas.
func (c Config) SecadoPorHora(e Entradas) float64 { return c.Secado.porHora(e) }

func (s Secado) porHora(e Entradas) float64 {
	sol := math.Max(0, cuentas.Seno(e.SolAltura))
	abierto := cuentas.Limitar(1-e.Nubes, 0, 1)
	v := s.BasePorHora
	v += float64(float64(s.Sol*sol) * abierto)
	v += float64(s.VientoPorKmh * math.Max(0, e.Viento))
	v += float64(s.CalorPorGrado * math.Max(0, e.Temperatura-s.CalorDesde))
	return v
}

// Sistema es mojarse aplicado a una cosa.
type Sistema struct {
	cfg Config
	// Lo último que repasó, para seguir de ahí si el reloj avanza (no cambia el resultado,
	// solo ahorra cuentas).
	ancla, minuto int64
	m             float64
	valido        bool
}

// Nuevo arma el sistema para una cosa, con la manera de siempre (repaso).
func Nuevo(cfg Config) (*Sistema, error) {
	if err := cfg.Validar(); err != nil {
		return nil, err
	}
	if cfg.Manera == ManeraSeguir {
		return nil, fmt.Errorf("mojarse %s: la manera seguir se arma con Armar", cfg.Nombre)
	}
	return &Sistema{cfg: cfg}, nil
}

// Armar arma el sistema con la manera que diga la configuración.
func Armar(cfg Config) (comun.Sistema, error) {
	if cfg.Manera == ManeraSeguir {
		if err := cfg.Validar(); err != nil {
			return nil, err
		}
		return &QueSigue{cfg: cfg}, nil
	}
	return Nuevo(cfg)
}

func (s *Sistema) Nombre() string { return "mojarse: " + s.cfg.Nombre }
func (s *Sistema) Lee() []string {
	return []string{"lluvia", "nubes", "temperatura", "viento_fuerza", "sol_altura"}
}
func (s *Sistema) Deja() []string { return []string{s.cfg.Dato} }

// Escribir repasa las horas anteriores y deja lo mojado del instante.
//
// Cómo se repasa: se empieza seco en un ancla y se avanza paso a paso hasta el instante. El
// ancla depende solo del instante (cae cada medio repaso, al menos repaso_horas antes), así
// que llegar a un momento y saltar a él dan exactamente lo mismo: los dos repasan desde la
// misma ancla con los mismos pasos. Se repasa entre repaso_horas y 1.5 veces eso.
func (s *Sistema) Escribir(p *comun.Pizarra, pasado comun.Pasado) {
	pasoMs := int64(math.Round(s.cfg.PasoMinutos * 60000))
	repaso := int64(math.Round(s.cfg.RepasoHoras*3600000)) / pasoMs // en pasos
	medio := max(repaso/2, 1)
	n := floorDiv(p.Instante, pasoMs) // el paso en que cae el instante
	ancla := floorDiv(n-repaso, medio) * medio

	if !s.valido || s.ancla != ancla || s.minuto > n {
		s.ancla, s.minuto, s.m, s.valido = ancla, ancla, 0, true
	}
	for ; s.minuto < n; s.minuto++ {
		e := s.cfg.Leer(pasado(s.minuto * pasoMs))
		s.m = s.cfg.Paso(s.m, e, s.cfg.PasoMinutos)
	}
	m := s.m
	if resto := p.Instante - n*pasoMs; resto > 0 {
		sig := s.cfg.Paso(m, s.cfg.Leer(pasado(n*pasoMs)), s.cfg.PasoMinutos)
		m = cuentas.Mezcla(m, sig, float64(resto)/float64(pasoMs))
	}
	p.Valores[s.cfg.Dato] = m
}

func floorDiv(a, b int64) int64 {
	q := a / b
	if (a%b != 0) && ((a < 0) != (b < 0)) {
		q--
	}
	return q
}

// ---- La manera "seguir" ----------------------------------------------------------------------

// QueSigue es mojarse con memoria (A-0009): lo mojado de la cosa es memoria y sigue de un paso
// al otro, sin ancla. Lee y deja lo mismo que la manera de siempre.
type QueSigue struct{ cfg Config }

func (s *QueSigue) Nombre() string     { return "mojarse: " + s.cfg.Nombre }
func (s *QueSigue) Lee() []string      { return (&Sistema{}).Lee() }
func (s *QueSigue) Deja() []string     { return []string{s.cfg.Dato} }
func (s *QueSigue) Recuerda() []string { return []string{s.cfg.Dato} }

// Escribir no hace nada: en un mundo vivo lo mojado lo deja Seguir.
func (s *QueSigue) Escribir(*comun.Pizarra, comun.Pasado) {}

// Nacer deja lo mojado con que nace la cosa.
func (s *QueSigue) Nacer(p *comun.Pizarra) {
	p.Valores[s.cfg.Dato] = math.Max(s.cfg.NoBajaDe, s.cfg.AlNacer)
}

// Seguir lleva lo mojado de desde a p.Instante, con pasos de paso_minutos, leyendo el cielo de
// cada paso en el pasado.
func (s *QueSigue) Seguir(p *comun.Pizarra, desde int64, pasado comun.Pasado) {
	m := p.ValorO(s.cfg.Dato, s.cfg.NoBajaDe)
	pasoMs := int64(math.Round(s.cfg.PasoMinutos * 60000))
	for t := desde; t < p.Instante; t += pasoMs {
		dt := min(pasoMs, p.Instante-t)
		m = s.cfg.Paso(m, s.cfg.Leer(pasado(t)), float64(dt)/60000)
	}
	p.Valores[s.cfg.Dato] = m
}
