// Package lugar lee el archivo del lugar de un mundo (un JSON con la lista de cosas): qué cosas
// hay, dónde están, hacia dónde miran, qué les tapa el sol y cuántos entes caben en cada una. El
// archivo lo trae el contrato del mundo; la simulación solo lo lee.
package lugar

import (
	"encoding/json"
	"fmt"
	"io/fs"

	"gwd/motor/mundo"
	"gwd/motor/nombres"
)

// Lugar son las cosas del lugar, en el orden del archivo.
type Lugar struct {
	// Cielo es lo que el contrato dice del cielo del lugar (hoy, su brillo de noche). La
	// simulación lo deja pasar entero sin revisarlo, para que un dato nuevo del cielo no obligue
	// a tocarla (m-0031).
	Cielo json.RawMessage `json:"cielo,omitempty"`
	Cosas []Cosa          `json:"cosas"`
}

// Cosa es un sitio donde un ente puede estar.
type Cosa struct {
	Nombre      string     `json:"nombre"`
	Caben       int        `json:"caben"`
	Posicion    [3]float64 `json:"posicion"`
	Mira        float64    `json:"mira"`
	Inclinacion float64    `json:"inclinacion"`
	Tapa        []Tramo    `json:"tapa"`
	// Qué clase de cosa es ("mata", "sombra", "resguardo") y, de una mata, si está junto al agua
	// (no baja de mojado). Son opcionales: un lugar que no los necesita no los trae.
	Clase       string `json:"clase,omitempty"`
	JuntoAlAgua bool   `json:"junto_al_agua,omitempty"`
	// Cuánto suelo cubre una mata, en metros cuadrados (m-0033). Es del lugar; crecer saca de ahí
	// el tope de pasto. Una mata lo lleva mayor que 0; las demás cosas, y los lugares sin matas,
	// no lo traen.
	Area float64 `json:"area,omitempty"`
	// Hasta qué tan mojada se deja comer una cosa (D-0052): con su mojado en este número o más
	// está inundada y lo que tiene no se alcanza, así que no le sirve a ningún punto comer. Va
	// de más de 0 a 1. Si falta, se come mojada o seca, como siempre. Quien la trae necesita que
	// alguien deje el mojado de la cosa (lo revisa notar al armarse).
	SeComeConMojadoBajoDe *float64 `json:"se_come_con_mojado_bajo_de,omitempty"`
}

// Tramo es un pedazo del horizonte que tapa el sol por debajo de una altura.
type Tramo struct {
	Desde  float64 `json:"desde"`
	Hasta  float64 `json:"hasta"`
	Altura float64 `json:"altura"`
}

// Leer lee y revisa el archivo.
func Leer(ruta string) (*Lugar, error) { return LeerDe(nil, ruta) }

// LeerDe es Leer desde fsys, o desde el disco si fsys es nil (ver mundo.LeerJSONDe).
func LeerDe(fsys fs.FS, ruta string) (*Lugar, error) {
	var l Lugar
	if err := mundo.LeerJSONDe(fsys, ruta, &l); err != nil {
		return nil, err
	}
	if err := l.Validar(); err != nil {
		return nil, fmt.Errorf("%s: %w", ruta, err)
	}
	return &l, nil
}

// Validar revisa los rangos del contrato.
func (l *Lugar) Validar() error {
	if len(l.Cosas) == 0 {
		return fmt.Errorf("lugar: no hay cosas")
	}
	vistos := map[string]bool{}
	for _, c := range l.Cosas {
		if c.Nombre == "" || vistos[c.Nombre] {
			return fmt.Errorf("lugar: cada cosa lleva un nombre, y no se repite (%q)", c.Nombre)
		}
		vistos[c.Nombre] = true
		if c.Caben < 1 {
			return fmt.Errorf("lugar: en %s cabe al menos uno", c.Nombre)
		}
		if c.Mira < 0 || c.Mira > 360 || c.Inclinacion < 0 || c.Inclinacion > 90 {
			return fmt.Errorf("lugar: %s: mira va de 0 a 360 e inclinacion de 0 a 90", c.Nombre)
		}
		if c.Area < 0 || (c.Clase == "mata" && c.Area <= 0) {
			return fmt.Errorf("lugar: %s: area va en metros cuadrados, mayor que 0 en una mata", c.Nombre)
		}
		if m := c.SeComeConMojadoBajoDe; m != nil && (*m <= 0 || *m > 1) {
			return fmt.Errorf("lugar: %s: se_come_con_mojado_bajo_de va de más de 0 a 1", c.Nombre)
		}
		for _, t := range c.Tapa {
			if t.Desde < 0 || t.Desde > 360 || t.Hasta < 0 || t.Hasta > 360 || t.Altura < 0 || t.Altura > 90 {
				return fmt.Errorf("lugar: %s: un tramo de tapa está fuera de rango", c.Nombre)
			}
		}
	}
	return nil
}

// Indice da la posición de una cosa por su nombre, o -1.
func (l *Lugar) Indice(nombre string) int {
	for i, c := range l.Cosas {
		if c.Nombre == nombre {
			return i
		}
	}
	return -1
}

// Fijo da lo que el lugar dice de una cosa y el contrato puede pedir: caben (un número) y clase
// (un texto), con nombres como los de la pizarra ("cosa:grieta:caben") (comun.Fijos).
func (l *Lugar) Fijo(nombre string) (any, bool) {
	for _, c := range l.Cosas {
		switch nombre {
		case nombres.DeCosa(c.Nombre, "caben"):
			return float64(c.Caben), true
		case nombres.DeCosa(c.Nombre, "clase"):
			return c.Clase, true
		}
	}
	return nil, false
}

// Tapado dice si algo le tapa el sol a la cosa cuando el sol está en ese rumbo y altura (hasta
// la altura del tramo, incluida: un tramo de altura 90 lo tapa todo). Un
// tramo va de desde a hasta en el sentido del reloj (si desde > hasta, pasa por el norte).
func (c *Cosa) Tapado(rumbo, altura float64) bool {
	for _, t := range c.Tapa {
		if altura > t.Altura {
			continue
		}
		if t.Desde <= t.Hasta {
			if rumbo >= t.Desde && rumbo <= t.Hasta {
				return true
			}
		} else if rumbo >= t.Desde || rumbo <= t.Hasta {
			return true
		}
	}
	return false
}
