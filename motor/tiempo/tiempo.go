// Package tiempo es el sistema de tiempo: lleva la fecha y la hora del lugar y sabe dónde están
// el sol y la luna. No lee nada de la pizarra; deja momento, sol_altura, sol_rumbo,
// luna_altura, luna_rumbo y luna_iluminada. Todo sale de la fecha, la hora y el lugar; nada se
// guarda (A-0009).
package tiempo

import (
	"fmt"
	"math"
	"time"

	"gwd/motor/comun"
	"gwd/motor/cuentas"
)

// Config son los números del lugar para el tiempo.
type Config struct {
	Latitud  float64 `json:"latitud"`
	Longitud float64 `json:"longitud"`
	// Horas respecto a la hora universal (Santo Domingo: -4, todo el año).
	HorasRespectoAUTC float64 `json:"horas_respecto_a_utc"`
}

// Validar revisa que los números tengan sentido.
func (c Config) Validar() error {
	if c.Latitud < -90 || c.Latitud > 90 || c.Longitud < -180 || c.Longitud > 180 {
		return fmt.Errorf("tiempo: latitud o longitud fuera de rango")
	}
	if c.HorasRespectoAUTC < -14 || c.HorasRespectoAUTC > 14 {
		return fmt.Errorf("tiempo: horas_respecto_a_utc fuera de rango")
	}
	return nil
}

// Sistema de tiempo.
type Sistema struct {
	cfg  Config
	zona *time.Location
}

// Nuevo arma el sistema.
func Nuevo(cfg Config) (*Sistema, error) {
	if err := cfg.Validar(); err != nil {
		return nil, err
	}
	return &Sistema{cfg: cfg, zona: cfg.Zona()}, nil
}

// Zona es la hora del lugar que dicen los números (la misma que da el sistema).
func (c Config) Zona() *time.Location {
	seg := int(math.Round(c.HorasRespectoAUTC * 3600))
	return time.FixedZone("local", seg)
}

func (s *Sistema) Nombre() string { return "tiempo" }
func (s *Sistema) Lee() []string  { return nil }
func (s *Sistema) Deja() []string {
	return []string{"momento", "sol_altura", "sol_rumbo", "luna_altura", "luna_rumbo", "luna_iluminada"}
}

// Zona es la hora del lugar.
func (s *Sistema) Zona() *time.Location { return s.zona }

func (s *Sistema) Escribir(p *comun.Pizarra, _ comun.Pasado) {
	p.Momento = time.UnixMilli(p.Instante).In(s.zona)
	alt, rumbo := Sol(p.Instante, s.cfg.Latitud, s.cfg.Longitud)
	p.Valores["sol_altura"] = alt
	p.Valores["sol_rumbo"] = rumbo
	lAlt, lRumbo, lIlum := Luna(p.Instante, s.cfg.Latitud, s.cfg.Longitud)
	p.Valores["luna_altura"] = lAlt
	p.Valores["luna_rumbo"] = lRumbo
	p.Valores["luna_iluminada"] = lIlum
}

const rad = math.Pi / 180

// Las funciones de ángulos son las de cuentas, que dan lo mismo en arm64 y amd64.
func sen(g float64) float64 { return cuentas.Sen(float64(g * rad)) }
func cos(g float64) float64 { return cuentas.Cos(float64(g * rad)) }

// Sol da la altura y el rumbo del sol, en grados, con las fórmulas de NOAA (la hoja de cálculo
// "General Solar Position Calculations"), sin corregir por la refracción del aire. Cada
// producto que se suma va en float64(...) y los ángulos salen de cuentas, para que dé lo
// mismo en arm64 y amd64.
func Sol(instanteMs int64, lat, lon float64) (altura, rumbo float64) {
	dias := float64(instanteMs) / 86400000
	jd := dias + 2440587.5
	t := (jd - 2451545) / 36525

	l0 := math.Mod(280.46646+float64(t*(36000.76983+float64(t*0.0003032))), 360)
	m := 357.52911 + float64(t*(35999.05029-float64(0.0001537*t)))
	e := 0.016708634 - float64(t*(0.000042037+float64(0.0000001267*t)))
	c := float64(sen(m)*(1.914602-float64(t*(0.004817+float64(0.000014*t))))) +
		float64(sen(2*m)*(0.019993-float64(0.000101*t))) +
		float64(sen(3*m)*0.000289)
	verdadera := l0 + c
	omega := 125.04 - float64(1934.136*t)
	lambda := verdadera - 0.00569 - float64(0.00478*sen(omega))
	eps0 := 23 + (26+(21.448-float64(t*(46.815+float64(t*(0.00059-float64(t*0.001813))))))/60)/60
	eps := eps0 + float64(0.00256*cos(omega))
	decl := cuentas.Asen(float64(sen(eps)*sen(lambda))) / rad

	// tan(eps/2) al cuadrado, sin tangente: (1 - cos eps) / (1 + cos eps).
	ce := cos(eps)
	y := (1 - ce) / (1 + ce)
	ecTiempo := float64(4 / rad * (float64(y*sen(2*l0)) -
		float64(2*e*sen(m)) +
		float64(4*e*y*float64(sen(m)*cos(2*l0))) -
		float64(0.5*y*y*sen(4*l0)) -
		float64(1.25*e*e*sen(2*m))))

	minutoUTC := float64(((instanteMs%86400000)+86400000)%86400000) / 60000
	solar := math.Mod(minutoUTC+ecTiempo+float64(4*lon), 1440)
	if solar < 0 {
		solar += 1440
	}
	// float64(...): Go cambia /4 por *0.25 y podría juntarlo con la resta en arm64.
	angulo := float64(solar/4) - 180

	cz := float64(sen(lat)*sen(decl)) + float64(float64(cos(lat)*cos(decl))*cos(angulo))
	cz = math.Max(-1, math.Min(1, cz))
	cenit := cuentas.Acos(cz) / rad
	altura = 90 - cenit

	den := float64(cos(lat) * sen(cenit))
	if den == 0 {
		return altura, 180
	}
	x := (float64(sen(lat)*cos(cenit)) - sen(decl)) / den
	x = math.Max(-1, math.Min(1, x))
	a := cuentas.Acos(x) / rad
	if angulo > 0 {
		rumbo = math.Mod(a+180, 360)
	} else {
		rumbo = math.Mod(540-a, 360)
	}
	return altura, rumbo
}
