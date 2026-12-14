package servir

// El contrato como archivo (A-0012, punto 3; encargo a-0020): qué nombre de la pizarra va a cada
// campo de los datos que lee la vista, en qué orden y con cuántos decimales. Cada demo trae el
// suyo en demos/<demo>/contrato/ y su demo.json lo nombra; aquí se lee y se arman los datos de
// cualquier mundo con él. El contrato es de master: la nota manda, y el archivo dice lo mismo.
//
// Lo que la pizarra no trae tal cual se lo pregunta a quien lo sabe (comun.Palabras, comun.Fijos,
// comun.ConEntes): las palabras, al sistema que deja el número; los datos fijos, al lugar y a los
// sistemas; qué entes hay, al primer sistema que los tiene.

import (
	"fmt"

	"gwd/motor/mundo"
)

// Contrato es el archivo del contrato de un demo.
type Contrato struct {
	Nota string `json:"nota,omitempty"`
	// Campos son los datos de cada momento, en el orden en que salen.
	Campos []Campo `json:"campos"`
}

// Los tipos de campo.
const (
	// TipoNumero (o sin tipo) es un número de la pizarra.
	TipoNumero = "numero"
	// TipoMomento es la fecha y la hora del lugar, como 2026-08-15T15:40. Solo arriba.
	TipoMomento = "momento"
	// TipoPalabra es un número de la pizarra dicho en palabras por el sistema que lo deja.
	TipoPalabra = "palabra"
	// TipoSiNo es si un número de la pizarra es mayor que 0.
	TipoSiNo = "si_no"
	// TipoFijo es un dato fijo de una cosa o de un ente (del lugar o de la configuración de un
	// sistema): un número o un texto.
	TipoFijo = "fijo"
	// TipoNombre es el nombre de la cosa o del ente.
	TipoNombre = "nombre"
	// TipoEntesAqui, en una cosa, son los nombres de los entes cuyo campo de (un campo de los
	// entes) es el nombre de la cosa, en el orden de los entes.
	TipoEntesAqui = "entes_aqui"
	// TipoLista es una lista de la pizarra (lluvia_cerca), con números por elemento. Solo arriba.
	TipoLista = "lista"
	// TipoCosas es un elemento por cada cosa del lugar, en su orden. Solo arriba.
	TipoCosas = "cosas"
	// TipoEntes es un elemento por cada ente, en el orden de su configuración. Solo arriba.
	TipoEntes = "entes"
)

// Campo es un dato del contrato.
type Campo struct {
	// Campo es su nombre en los datos.
	Campo string `json:"campo"`
	Tipo  string `json:"tipo,omitempty"`
	// De es el nombre en la pizarra. Arriba, el nombre entero ("sol_altura"); en una cosa o un
	// ente, el de su dato ("calor": "cosa:<nombre>:calor"); en un elemento de lista, el suyo.
	De string `json:"de,omitempty"`
	// Decimales redondea un número a tantos decimales (de 0 a 4), la mitad hacia afuera. Sin
	// él, el número va tal cual.
	Decimales *int `json:"decimales,omitempty"`
	// Rumbo: ya redondeado, 360 o más es 0, el norte.
	Rumbo bool `json:"rumbo,omitempty"`
	// Entre divide el número, antes de redondear, entre este dato fijo de la cosa o el ente.
	Entre string `json:"entre,omitempty"`
	// DeCeroAUno deja el número de 0 a 1 antes de redondear (después de Entre).
	DeCeroAUno bool `json:"de_0_a_1,omitempty"`
	// SiFalta es el valor si nadie lo dejó en la pizarra. Sin él, un número vale 0 y una
	// palabra queda vacía.
	SiFalta *float64 `json:"si_falta,omitempty"`
	// OmitirSiVacio: una palabra vacía no sale.
	OmitirSiVacio bool `json:"omitir_si_vacio,omitempty"`
	// SoloSiFijo, en una cosa o un ente: el campo sale solo si este dato fijo es un número mayor
	// que 0.
	SoloSiFijo string `json:"solo_si_fijo,omitempty"`
	// SoloSiPositivos, en una lista: un elemento sale solo si estos campos suyos, ya
	// redondeados, son mayores que 0.
	SoloSiPositivos []string `json:"solo_si_positivos,omitempty"`
	// Campos son los de cada elemento de una lista, cosa o ente.
	Campos []Campo `json:"campos,omitempty"`
}

// donde dice en qué nivel está un campo.
type donde int

const (
	arriba donde = iota
	enLista
	enCosa
	enEnte
)

// LeerContrato lee un archivo de contrato, sin aceptar nombres que no conoce, y revisa que se
// entienda.
func LeerContrato(b []byte) (*Contrato, error) {
	var c Contrato
	if err := mundo.JSONEstricto(b, &c); err != nil {
		return nil, err
	}
	if len(c.Campos) == 0 {
		return nil, fmt.Errorf("el contrato no trae campos")
	}
	if err := revisarCampos(c.Campos, arriba, nil); err != nil {
		return nil, err
	}
	return &c, nil
}

func revisarCampos(cs []Campo, n donde, entes []Campo) error {
	vistos := map[string]bool{}
	cuantos := map[string]int{}
	for _, c := range cs {
		if n == arriba && (c.Tipo == TipoEntes || c.Tipo == TipoCosas) {
			if cuantos[c.Tipo]++; cuantos[c.Tipo] > 1 {
				return fmt.Errorf("hay un solo campo de %s", c.Tipo)
			}
		}
		if c.Tipo == TipoEntes && n == arriba {
			entes = c.Campos
		}
	}
	for _, c := range cs {
		if c.Campo == "" || vistos[c.Campo] {
			return fmt.Errorf("cada campo lleva nombre, y no se repite (%q)", c.Campo)
		}
		vistos[c.Campo] = true
		if err := revisarCampo(c, n, entes); err != nil {
			return fmt.Errorf("%s: %w", c.Campo, err)
		}
	}
	return nil
}

func revisarCampo(c Campo, n donde, entes []Campo) error {
	tipo := c.Tipo
	if tipo == "" {
		tipo = TipoNumero
	}
	numero := tipo == TipoNumero || tipo == TipoFijo
	if c.Decimales != nil && (!numero || *c.Decimales < 0 || *c.Decimales >= len(potencias)) {
		return fmt.Errorf("decimales va de 0 a %d, y solo en un número", len(potencias)-1)
	}
	if (c.Rumbo || c.DeCeroAUno || c.Entre != "") && tipo != TipoNumero {
		return fmt.Errorf("rumbo, de_0_a_1 y entre van solo en un número")
	}
	if c.Entre != "" && n != enCosa && n != enEnte {
		return fmt.Errorf("entre va solo en una cosa o un ente")
	}
	if c.SoloSiFijo != "" && n != enCosa && n != enEnte {
		return fmt.Errorf("solo_si_fijo va solo en una cosa o un ente")
	}
	if c.OmitirSiVacio && tipo != TipoPalabra {
		return fmt.Errorf("omitir_si_vacio va solo en una palabra")
	}
	if c.SiFalta != nil && tipo != TipoNumero && tipo != TipoPalabra && tipo != TipoSiNo {
		return fmt.Errorf("si_falta va solo en un número, una palabra o un sí o no")
	}
	if len(c.SoloSiPositivos) > 0 && tipo != TipoLista {
		return fmt.Errorf("solo_si_positivos va solo en una lista")
	}
	conCampos := tipo == TipoLista || tipo == TipoCosas || tipo == TipoEntes
	if len(c.Campos) > 0 && !conCampos {
		return fmt.Errorf("campos va solo en una lista, en cosas o en entes")
	}
	if conCampos && len(c.Campos) == 0 {
		return fmt.Errorf("una lista, cosas o entes llevan campos")
	}
	conDe := func() error {
		if c.De == "" {
			return fmt.Errorf("le falta de")
		}
		return nil
	}
	switch tipo {
	case TipoNumero, TipoSiNo:
		return conDe()
	case TipoPalabra:
		if n == enLista {
			return fmt.Errorf("una palabra no va en una lista")
		}
		return conDe()
	case TipoMomento:
		if n != arriba || c.De != "" {
			return fmt.Errorf("momento va solo arriba, y sin de")
		}
	case TipoFijo:
		if n != enCosa && n != enEnte {
			return fmt.Errorf("un fijo va solo en una cosa o un ente")
		}
		return conDe()
	case TipoNombre:
		if (n != enCosa && n != enEnte) || c.De != "" {
			return fmt.Errorf("nombre va solo en una cosa o un ente, y sin de")
		}
	case TipoEntesAqui:
		if n != enCosa {
			return fmt.Errorf("entes_aqui va solo en una cosa")
		}
		for _, e := range entes {
			if e.Campo == c.De && e.Tipo == TipoPalabra {
				return nil
			}
		}
		return fmt.Errorf("de tiene que ser una palabra de los entes")
	case TipoLista:
		if n != arriba {
			return fmt.Errorf("una lista va solo arriba")
		}
		if err := conDe(); err != nil {
			return err
		}
		for _, e := range c.Campos {
			if e.Tipo != "" && e.Tipo != TipoNumero {
				return fmt.Errorf("%s: en una lista solo van números", e.Campo)
			}
		}
		if err := revisarCampos(c.Campos, enLista, nil); err != nil {
			return err
		}
		for _, k := range c.SoloSiPositivos {
			if !tieneCampo(c.Campos, k) {
				return fmt.Errorf("solo_si_positivos: la lista no tiene el campo %q", k)
			}
		}
	case TipoCosas, TipoEntes:
		if n != arriba || c.De != "" {
			return fmt.Errorf("%s va solo arriba, y sin de", tipo)
		}
		sub := enCosa
		if tipo == TipoEntes {
			sub = enEnte
		}
		return revisarCampos(c.Campos, sub, entes)
	default:
		return fmt.Errorf("tipo %q no existe", c.Tipo)
	}
	return nil
}

func tieneCampo(cs []Campo, k string) bool {
	for _, c := range cs {
		if c.Campo == k {
			return true
		}
	}
	return false
}
