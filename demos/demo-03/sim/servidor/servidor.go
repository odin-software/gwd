// Package servidor deja ver el mundo vivo del Demo 3 por HTTP con el servidor del motor
// (motor/servir): los datos del contrato (versión 1) en /estado, un flujo que los empuja en
// /flujo y, solo en local, las órdenes del taller en /orden. No sirve días enteros: un mundo con
// memoria no se puede calcular desde la fecha (encargo a-0014, punto 4).
//
// Lo propio del Demo 3 es solo cómo pasa la pizarra a los datos de su contrato (DatosDe). El
// dueño que avanza el mundo y su memoria son del motor (a-0018); gwd (servidor/ en la raíz) lo
// monta en /demos/demo-3/ y guarda su memoria en un archivo.
package servidor

import (
	"fmt"
	"math"

	"gwd/motor/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/notar"
	"gwd/motor/servir"
	"gwd/motor/taller"
)

// Servidor atiende la vista y lleva el mundo: el del motor, con los datos de este contrato.
type Servidor = servir.Servidor[Datos]

// Respuesta es lo que dan /estado, /flujo y /orden.
type Respuesta = servir.Respuesta[Datos]

// Nuevo arma el servidor con un mundo ya nacido o recordado (ver Arrancar). local dice si es gwd
// -local (las órdenes, y el reloj que sigue desde la memoria).
// Da error si al mundo le falta lo que lee el contrato (ver Revisar).
func Nuevo(m *armar.Mundo, v *mundo.Vivo, r *taller.Reloj, local bool) (*Servidor, error) {
	if err := Revisar(m); err != nil {
		return nil, err
	}
	return servir.ConMemoria(v, m.Tiempo.Zona(), r, func(p *comun.Pizarra) Datos { return DatosDe(m, p) },
		servir.Opciones{Nombre: "el Demo 3", Nacimiento: m.Demo.Nacimiento, Local: local}), nil
}

// Revisar comprueba que el mundo lleve lo que DatosDe lee: el tiempo, el lugar, notar y
// reaccionar en la manera seguir y crecer.
func Revisar(m *armar.Mundo) error {
	if m.Tiempo == nil || m.Lugar == nil {
		return fmt.Errorf("el mundo %s no lleva el sistema de tiempo o el lugar", m.Nombre)
	}
	if _, err := armar.Sistema[*notar.QueSigue](m); err != nil {
		return err
	}
	_, err := armar.Sistema[*crecer.Sistema](m)
	return err
}

// Arrancar arma el mundo vivo desde un archivo de memoria (b), o lo hace nacer si b es nil (ver
// servir.Arrancar). Si la memoria no se puede leer, da error y no toca nada.
func Arrancar(m *armar.Mundo, b []byte, r *taller.Reloj, local bool) (*mundo.Vivo, []string, error) {
	if err := Revisar(m); err != nil {
		return nil, nil, err
	}
	v, err := m.Vivo()
	if err != nil {
		return nil, nil, err
	}
	avisos, err := servir.Arrancar(v, m.Demo.Nacimiento, b, r, local)
	if err != nil {
		return nil, nil, err
	}
	return v, avisos, nil
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato del Demo 3 (versión 1) en un momento.
type Datos struct {
	Momento       string    `json:"momento"`
	SolAltura     float64   `json:"sol_altura"`
	SolRumbo      float64   `json:"sol_rumbo"`
	LunaAltura    float64   `json:"luna_altura"`
	LunaRumbo     float64   `json:"luna_rumbo"`
	LunaIluminada float64   `json:"luna_iluminada"`
	Lluvia        float64   `json:"lluvia"`
	Nubes         float64   `json:"nubes"`
	Temperatura   float64   `json:"temperatura"`
	VientoFuerza  float64   `json:"viento_fuerza"`
	VientoRumbo   float64   `json:"viento_rumbo"`
	Rayos         string    `json:"rayos"`
	LluviaCerca   []Cercano `json:"lluvia_cerca"`
	Cosas         []Cosa    `json:"cosas"`
	Entes         []Ente    `json:"entes"`
}

type Cercano struct {
	Rumbo     float64 `json:"rumbo"`
	Distancia float64 `json:"distancia"`
	Fuerza    float64 `json:"fuerza"`
}

// Cosa es lo de cada cosa del contrato. mojado, verde y seco solo en las matas.
type Cosa struct {
	Nombre string   `json:"nombre"`
	Sol    float64  `json:"sol"`
	Calor  float64  `json:"calor"`
	Caben  int      `json:"caben"`
	Entes  []string `json:"entes"`
	Mojado *float64 `json:"mojado,omitempty"`
	Verde  *float64 `json:"verde,omitempty"`
	Seco   *float64 `json:"seco,omitempty"`
}

// Ente es lo de cada ente del contrato.
type Ente struct {
	Nombre  string  `json:"nombre"`
	Clase   string  `json:"clase"`
	Tamano  float64 `json:"tamano"`
	Donde   string  `json:"donde"`
	Hace    string  `json:"hace"`
	Ante    string  `json:"ante"`
	Calor   float64 `json:"calor"`
	Energia float64 `json:"energia"`
	Agotado bool    `json:"agotado"`
	Manda   string  `json:"manda"`
}

var potencias = [...]float64{1, 10, 100, 1000, 10000}

func redondear(x float64, dec int) float64 {
	f := potencias[dec]
	return math.Round(float64(x*f)) / f
}

func rumboContrato(r float64) float64 {
	if r >= 360 {
		return 0
	}
	return r
}

// DatosDe saca los datos del contrato de una pizarra del mundo vivo, ya redondeados.
func DatosDe(m *armar.Mundo, p *comun.Pizarra) Datos {
	v := p.Valores
	d := Datos{
		Momento:       p.Momento.Format("2006-01-02T15:04"),
		SolAltura:     redondear(v["sol_altura"], 2),
		SolRumbo:      redondear(v["sol_rumbo"], 2),
		LunaAltura:    redondear(v["luna_altura"], 2),
		LunaRumbo:     rumboContrato(redondear(v["luna_rumbo"], 2)),
		LunaIluminada: redondear(v["luna_iluminada"], 3),
		Lluvia:        redondear(v["lluvia"], 2),
		Nubes:         redondear(v["nubes"], 3),
		Temperatura:   redondear(v["temperatura"], 2),
		VientoFuerza:  redondear(v["viento_fuerza"], 2),
		VientoRumbo:   redondear(v["viento_rumbo"], 1),
		Rayos:         clima.NombreRayos(int(p.ValorO(nombres.Rayos, clima.RayosNo))),
		LluviaCerca:   []Cercano{},
		Cosas:         []Cosa{},
		Entes:         []Ente{},
	}
	for _, e := range p.Listas["lluvia_cerca"] {
		c := Cercano{Rumbo: redondear(e["rumbo"], 1), Distancia: redondear(e["distancia"], 2), Fuerza: redondear(e["fuerza"], 2)}
		if c.Distancia <= 0 || c.Fuerza <= 0 {
			continue
		}
		if c.Rumbo >= 360 {
			c.Rumbo = 0
		}
		d.LluviaCerca = append(d.LluviaCerca, c)
	}
	// Revisar (en Nuevo y Arrancar) ya comprobó que están.
	nt, _ := armar.Uno[*notar.QueSigue](m.Sistemas())
	cr, _ := armar.Uno[*crecer.Sistema](m.Sistemas())
	entes := nt.EnPalabras(p)
	frac := func(x float64) *float64 {
		r := redondear(math.Max(0, math.Min(1, x)), 3)
		return &r
	}
	for _, c := range m.Lugar.Cosas {
		cs := Cosa{Nombre: c.Nombre, Caben: c.Caben, Entes: []string{},
			Sol:   redondear(v[nombres.DeCosa(c.Nombre, nombres.Sol)], 3),
			Calor: redondear(v[nombres.DeCosa(c.Nombre, nombres.Calor)], 2)}
		if tope := cr.Tope(c.Nombre); tope > 0 {
			cs.Mojado = frac(v[nombres.DeCosa(c.Nombre, "mojado")])
			cs.Verde = frac(v[nombres.DeCosa(c.Nombre, crecer.Verde)] / tope)
			cs.Seco = frac(v[nombres.DeCosa(c.Nombre, crecer.Seco)] / tope)
		}
		for _, e := range entes {
			if e.Donde == c.Nombre {
				cs.Entes = append(cs.Entes, e.Nombre)
			}
		}
		d.Cosas = append(d.Cosas, cs)
	}
	tamanos, clases := map[string]float64{}, map[string]string{}
	for _, e := range nt.Config().Entes {
		tamanos[e.Nombre], clases[e.Nombre] = e.Tamano, e.Clase
	}
	for _, e := range entes {
		d.Entes = append(d.Entes, Ente{Nombre: e.Nombre, Clase: clases[e.Nombre], Tamano: tamanos[e.Nombre],
			Donde: e.Donde, Hace: e.Hace, Ante: e.Ante, Calor: redondear(e.Calor, 2),
			Energia: redondear(v[nombres.DeEnte(e.Nombre, energia.Energia)], 3),
			Agotado: v[nombres.DeEnte(e.Nombre, energia.Agotado)] > 0, Manda: e.Manda})
	}
	return d
}
