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
	"io/fs"
	"math"

	"gwd/motor/armar"
	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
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
	for _, c := range cs {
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
	if len(c.Campos) > 0 && tipo != TipoLista && tipo != TipoCosas && tipo != TipoEntes {
		return fmt.Errorf("campos va solo en una lista, en cosas o en entes")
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

// ---- El contrato puesto en un mundo -------------------------------------------------------

// Lectura es un contrato puesto en un mundo: sabe qué sistema dice cada palabra, los datos fijos
// de cada cosa y cada ente, y qué entes hay. Arma los datos de cualquier pizarra del mundo
// (Datos), y se puede usar desde varias goroutines a la vez.
type Lectura struct {
	c        *Contrato
	cosas    []string
	entes    []string
	fijos    map[string]any
	palabras map[string]comun.Palabras
}

// CargarContrato lee el contrato que nombra el demo.json del mundo (de fsys, o del disco si
// fsys es nil) y lo pone en el mundo.
func CargarContrato(fsys fs.FS, m *armar.Mundo) (*Lectura, error) {
	if m.RutaContrato == "" {
		return nil, fmt.Errorf("el mundo %s no trae contrato en su demo.json", m.Nombre)
	}
	b, err := mundo.LeerDe(fsys, m.RutaContrato)
	if err != nil {
		return nil, err
	}
	c, err := LeerContrato(b)
	if err != nil {
		return nil, fmt.Errorf("%s: %w", m.RutaContrato, err)
	}
	l, err := c.Para(m)
	if err != nil {
		return nil, fmt.Errorf("%s: %w", m.RutaContrato, err)
	}
	return l, nil
}

// Para pone el contrato en un mundo. Da error si al mundo le falta lo que el contrato lee: el
// tiempo, el lugar, quién dice qué entes hay, quién dice cada palabra o un dato fijo que pide.
func (c *Contrato) Para(m *armar.Mundo) (*Lectura, error) {
	l := &Lectura{c: c, fijos: map[string]any{}, palabras: map[string]comun.Palabras{}}
	sistemas := m.Sistemas()
	if m.Lugar != nil {
		for _, k := range m.Lugar.Cosas {
			l.cosas = append(l.cosas, k.Nombre)
		}
	}
	// palabra busca quién dice el nombre en palabras: el primer sistema que lo reconoce.
	palabra := func(nombre string, siFalta *float64) error {
		v := 0.0
		if siFalta != nil {
			v = *siFalta
		}
		for _, s := range sistemas {
			if p, ok := s.(comun.Palabras); ok {
				if _, ok := p.Palabra(nombre, v); ok {
					l.palabras[nombre] = p
					return nil
				}
			}
		}
		return fmt.Errorf("ningún sistema del mundo %s dice en palabras %s", m.Nombre, nombre)
	}
	// fijo busca un dato fijo: primero en el lugar, después en los sistemas, en su orden.
	fijo := func(nombre string) (any, bool) {
		if x, ok := l.fijos[nombre]; ok {
			return x, true
		}
		var fuentes []comun.Fijos
		if m.Lugar != nil {
			fuentes = append(fuentes, m.Lugar)
		}
		for _, s := range sistemas {
			if f, ok := s.(comun.Fijos); ok {
				fuentes = append(fuentes, f)
			}
		}
		for _, f := range fuentes {
			if x, ok := f.Fijo(nombre); ok {
				switch x.(type) {
				case float64, string:
					l.fijos[nombre] = x
					return x, true
				}
			}
		}
		return nil, false
	}
	// cada pone los campos de una cosa o un ente, para cada uno de ellos.
	cada := func(que string, cs []Campo, todos []string, de func(string, string) string) error {
		hay := map[string]bool{} // los solo_si_fijo que alguno tiene
		for _, nom := range todos {
			for _, k := range cs {
				if k.SoloSiFijo != "" {
					x, _ := fijo(de(nom, k.SoloSiFijo))
					if f, ok := x.(float64); !ok || !(f > 0) {
						continue
					}
					hay[k.SoloSiFijo] = true
				}
				switch {
				case k.Tipo == TipoFijo:
					if _, ok := fijo(de(nom, k.De)); !ok {
						return fmt.Errorf("%s: nadie da %s de %s %s", k.Campo, k.De, que, nom)
					}
				case k.Tipo == TipoPalabra:
					if err := palabra(de(nom, k.De), k.SiFalta); err != nil {
						return fmt.Errorf("%s: %w", k.Campo, err)
					}
				}
				if k.Entre != "" {
					if x, _ := fijo(de(nom, k.Entre)); x == nil {
						return fmt.Errorf("%s: nadie da %s de %s %s", k.Campo, k.Entre, que, nom)
					} else if _, ok := x.(float64); !ok {
						return fmt.Errorf("%s: %s de %s %s no es un número", k.Campo, k.Entre, que, nom)
					}
				}
			}
		}
		for _, k := range cs {
			if k.SoloSiFijo != "" && !hay[k.SoloSiFijo] {
				return fmt.Errorf("%s: ninguna %s del mundo %s tiene %s", k.Campo, que, m.Nombre, k.SoloSiFijo)
			}
		}
		return nil
	}
	for _, k := range c.Campos {
		switch k.Tipo {
		case TipoMomento:
			if m.Tiempo == nil {
				return nil, fmt.Errorf("el mundo %s no lleva el sistema de tiempo", m.Nombre)
			}
		case TipoPalabra:
			if err := palabra(k.De, k.SiFalta); err != nil {
				return nil, fmt.Errorf("%s: %w", k.Campo, err)
			}
		case TipoEntes:
			ce, ok := armar.Uno[comun.ConEntes](sistemas)
			if !ok {
				return nil, fmt.Errorf("ningún sistema del mundo %s dice qué entes hay", m.Nombre)
			}
			l.entes = ce.Entes()
			if err := cada("ente", k.Campos, l.entes, nombres.DeEnte); err != nil {
				return nil, fmt.Errorf("%s: %w", k.Campo, err)
			}
		}
	}
	for _, k := range c.Campos {
		if k.Tipo != TipoCosas {
			continue
		}
		if m.Lugar == nil {
			return nil, fmt.Errorf("el mundo %s no trae lugar", m.Nombre)
		}
		if err := cada("cosa", k.Campos, l.cosas, nombres.DeCosa); err != nil {
			return nil, fmt.Errorf("%s: %w", k.Campo, err)
		}
	}
	return l, nil
}

// ---- Los datos de un momento --------------------------------------------------------------

var potencias = [...]float64{1, 10, 100, 1000, 10000}

func redondear(x float64, dec int) float64 {
	f := potencias[dec]
	return math.Round(float64(x*f)) / f
}

// Datos arma los datos del contrato de una pizarra del mundo.
func (l *Lectura) Datos(p *comun.Pizarra) Datos {
	var entes []Datos
	for _, k := range l.c.Campos {
		if k.Tipo == TipoEntes {
			entes = make([]Datos, 0, len(l.entes))
			for _, e := range l.entes {
				entes = append(entes, l.elemento(p, k.Campos, e, nombres.DeEnte, nil))
			}
		}
	}
	var d Datos
	for _, k := range l.c.Campos {
		switch k.Tipo {
		case TipoMomento:
			d.poner(k.Campo, p.Momento.Format("2006-01-02T15:04"))
		case TipoLista:
			lista := []Datos{}
			for _, e := range p.Listas[k.De] {
				var x Datos
				for _, c := range k.Campos {
					v, ok := e[c.De]
					if !ok && c.SiFalta != nil {
						v = *c.SiFalta
					}
					x.poner(c.Campo, numero(c, v, 1))
				}
				if positivos(x, k.SoloSiPositivos) {
					lista = append(lista, x)
				}
			}
			d.poner(k.Campo, lista)
		case TipoCosas:
			cosas := make([]Datos, 0, len(l.cosas))
			for _, c := range l.cosas {
				cosas = append(cosas, l.elemento(p, k.Campos, c, nombres.DeCosa, entes))
			}
			d.poner(k.Campo, cosas)
		case TipoEntes:
			d.poner(k.Campo, entes)
		default:
			if v, ok := l.valor(p, k, k.De, 1); ok {
				d.poner(k.Campo, v)
			}
		}
	}
	return d
}

// elemento arma los campos de una cosa o un ente (nom). entes son los entes ya armados, para
// entes_aqui.
func (l *Lectura) elemento(p *comun.Pizarra, cs []Campo, nom string, de func(string, string) string, entes []Datos) Datos {
	var d Datos
	for _, k := range cs {
		if k.SoloSiFijo != "" {
			if f, ok := l.fijos[de(nom, k.SoloSiFijo)].(float64); !ok || !(f > 0) {
				continue
			}
		}
		switch k.Tipo {
		case TipoNombre:
			d.poner(k.Campo, nom)
		case TipoFijo:
			x := l.fijos[de(nom, k.De)]
			if f, ok := x.(float64); ok && k.Decimales != nil {
				x = redondear(f, *k.Decimales)
			}
			d.poner(k.Campo, x)
		case TipoEntesAqui:
			aqui := []string{}
			for i, e := range entes {
				if e.Texto(k.De) == nom {
					aqui = append(aqui, l.entes[i])
				}
			}
			d.poner(k.Campo, aqui)
		default:
			entre := 1.0
			if k.Entre != "" {
				entre = l.fijos[de(nom, k.Entre)].(float64)
			}
			if v, ok := l.valor(p, k, de(nom, k.De), entre); ok {
				d.poner(k.Campo, v)
			}
		}
	}
	return d
}

// valor da un número, una palabra o un sí o no del nombre de la pizarra. entre divide el número,
// si el campo lleva entre.
func (l *Lectura) valor(p *comun.Pizarra, k Campo, nombre string, entre float64) (any, bool) {
	v, ok := p.Valores[nombre]
	if !ok && k.SiFalta != nil {
		v, ok = *k.SiFalta, true
	}
	switch k.Tipo {
	case TipoPalabra:
		w := ""
		if ok {
			w, _ = l.palabras[nombre].Palabra(nombre, v)
		}
		if w == "" && k.OmitirSiVacio {
			return nil, false
		}
		return w, true
	case TipoSiNo:
		return v > 0, true
	}
	return numero(k, v, entre), true
}

// numero deja un número como dice su campo: entre, de 0 a 1, redondeado y, si es rumbo, de 0 a
// menos de 360 (359.996 se redondea a 360, que es el norte).
func numero(k Campo, v, entre float64) float64 {
	if k.Entre != "" {
		v = v / entre
	}
	if k.DeCeroAUno {
		v = math.Max(0, math.Min(1, v))
	}
	if k.Decimales != nil {
		v = redondear(v, *k.Decimales)
	}
	if k.Rumbo && v >= 360 {
		v = 0
	}
	return v
}

// positivos dice si los campos ks del elemento son todos mayores que 0 (uno que no es número no
// lo quita).
func positivos(d Datos, ks []string) bool {
	for _, k := range ks {
		if d.Numero(k) <= 0 {
			return false
		}
	}
	return true
}
