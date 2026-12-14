// Package servidor deja ver el mundo del Demo 2 por HTTP con el servidor del motor
// (motor/servir): los datos del contrato (versión 2), un flujo que los empuja y las órdenes del
// taller (solo en local). gwd (servidor/ en la raíz) lo monta en /demos/demo-2/ y pone la guardia
// y los archivos de la vista. El demo corre todo el año (D-0034). Ver LEEME.md.
//
// gwd ya no sirve días enteros del Demo 2: su vista lee del flujo (A-0011, punto 2). Los días en
// CSV (Series) se quedan para las herramientas de la simulación.
package servidor

import (
	"fmt"
	"math"
	"strings"
	"time"

	"gwd/motor/armar"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/nombres"
	"gwd/motor/notar"
	"gwd/motor/servir"
	"gwd/motor/taller"
)

// Reloj es el reloj del taller, del motor.
type Reloj = taller.Reloj

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj { return taller.NuevoReloj(ahora) }

// Servidor atiende la vista: el del motor, con los datos de este contrato.
type Servidor = servir.Servidor[Datos]

// Respuesta es lo que dan /estado, /flujo y /orden.
type Respuesta = servir.Respuesta[Datos]

// Nuevo arma el servidor. Da error si al mundo le falta lo que lee el contrato (ver Revisar).
func Nuevo(m *armar.Mundo, r *Reloj) (*Servidor, error) {
	if err := Revisar(m); err != nil {
		return nil, err
	}
	return servir.Nuevo(m.En, m.Tiempo.Zona(), r, func(p *comun.Pizarra) Datos { return DatosDe(m, p) }), nil
}

// Revisar comprueba que el mundo lleve lo que DatosDe lee: el tiempo, el lugar y notar y
// reaccionar (manera repaso).
func Revisar(m *armar.Mundo) error {
	if m.Tiempo == nil || m.Lugar == nil {
		return fmt.Errorf("el mundo %s no lleva el sistema de tiempo o el lugar", m.Nombre)
	}
	_, err := armar.Sistema[*notar.Sistema](m)
	return err
}

// ---- Lo que viaja -----------------------------------------------------------------------

// Datos son los valores del contrato del Demo 2 (versión 4) en un momento.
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

// Cosa es lo de cada cosa del contrato.
type Cosa struct {
	Nombre string   `json:"nombre"`
	Sol    float64  `json:"sol"`
	Calor  float64  `json:"calor"`
	Caben  int      `json:"caben"`
	Entes  []string `json:"entes"`
}

// Ente es lo de cada ente del contrato.
type Ente struct {
	Nombre string  `json:"nombre"`
	Donde  string  `json:"donde"`
	Hace   string  `json:"hace"`
	Ante   string  `json:"ante"`
	Calor  float64 `json:"calor"`
	Manda  string  `json:"manda"`
}

var potencias = [...]float64{1, 10, 100, 1000, 10000}

func redondear(x float64, dec int) float64 {
	f := potencias[dec]
	return math.Round(float64(x*f)) / f
}

// rumboContrato deja un rumbo ya redondeado de 0 a menos de 360: 359.996 se redondea a 360, que
// es el norte.
func rumboContrato(r float64) float64 {
	if r >= 360 {
		return 0
	}
	return r
}

// DatosDe saca los datos del contrato de una pizarra del mundo, ya redondeados.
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
	var entes []notar.EnteEnPalabras
	if n, ok := armar.Uno[*notar.Sistema](m.Sistemas()); ok {
		entes = n.EnPalabras(p)
	}
	for _, c := range m.Lugar.Cosas {
		cs := Cosa{Nombre: c.Nombre, Caben: c.Caben, Entes: []string{},
			Sol:   redondear(v[nombres.DeCosa(c.Nombre, nombres.Sol)], 3),
			Calor: redondear(v[nombres.DeCosa(c.Nombre, nombres.Calor)], 2)}
		for _, e := range entes {
			if e.Donde == c.Nombre {
				cs.Entes = append(cs.Entes, e.Nombre)
			}
		}
		d.Cosas = append(d.Cosas, cs)
	}
	for _, e := range entes {
		d.Entes = append(d.Entes, Ente{Nombre: e.Nombre, Donde: e.Donde, Hace: e.Hace, Ante: e.Ante,
			Calor: redondear(e.Calor, 2), Manda: e.Manda})
	}
	return d
}

// ---- Un día entero en CSV ---------------------------------------------------------------

// Serie es uno de los días enteros en CSV: su nombre (el de la ruta que gwd servía hasta
// a-0018), su cabeza y cómo se escriben las filas de un momento. Todas salen todo el año.
type Serie struct {
	Nombre string
	cabeza string
	fila   func(b *strings.Builder, d Datos)
}

// Series son los días enteros, en este orden: dia, dia-cerca, dia-cosas, dia-entes.
var Series = []Serie{
	{"dia", "momento,sol_altura,sol_rumbo,luna_altura,luna_rumbo,luna_iluminada,lluvia,nubes,temperatura,viento_fuerza,viento_rumbo,rayos\n", func(b *strings.Builder, d Datos) {
		fmt.Fprintf(b, "%s,%g,%g,%g,%g,%g,%g,%g,%g,%g,%g,%s\n", d.Momento, d.SolAltura, d.SolRumbo, d.LunaAltura, d.LunaRumbo, d.LunaIluminada, d.Lluvia,
			d.Nubes, d.Temperatura, d.VientoFuerza, d.VientoRumbo, d.Rayos)
	}},
	{"dia-cerca", "momento,rumbo,distancia,fuerza\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.LluviaCerca {
			fmt.Fprintf(b, "%s,%g,%g,%g\n", d.Momento, c.Rumbo, c.Distancia, c.Fuerza)
		}
	}},
	{"dia-cosas", "momento,nombre,sol,calor,caben,entes\n", func(b *strings.Builder, d Datos) {
		for _, c := range d.Cosas {
			fmt.Fprintf(b, "%s,%s,%g,%g,%d,%s\n", d.Momento, c.Nombre, c.Sol, c.Calor, c.Caben, strings.Join(c.Entes, ";"))
		}
	}},
	{"dia-entes", "momento,nombre,donde,hace,ante,calor,manda\n", func(b *strings.Builder, d Datos) {
		for _, e := range d.Entes {
			fmt.Fprintf(b, "%s,%s,%s,%s,%s,%g,%s\n", d.Momento, e.Nombre, e.Donde, e.Hace, e.Ante, e.Calor, e.Manda)
		}
	}},
}

// CSV es el día de la serie que empieza en inicio (medianoche del lugar), una muestra cada paso
// minutos.
func (se Serie) CSV(m *armar.Mundo, inicio time.Time, paso int) string {
	var b strings.Builder
	b.WriteString(se.cabeza)
	for minuto := 0; minuto < 1440; minuto += paso {
		se.fila(&b, DatosDe(m, m.En(inicio.Add(time.Duration(minuto)*time.Minute).UnixMilli())))
	}
	return b.String()
}
