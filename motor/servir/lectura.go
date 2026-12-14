package servir

// El contrato puesto en un mundo (contrato.go): lo que se puede resolver de una vez (los nombres
// de la pizarra de cada cosa y cada ente, quién dice cada palabra, los datos fijos, qué campos
// lleva cada cosa) se resuelve al ponerlo, y cada momento solo lee la pizarra.

import (
	"fmt"
	"io/fs"
	"math"

	"gwd/motor/armar"
	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
)

// Lectura es un contrato puesto en un mundo. Arma los datos de cualquier pizarra del mundo
// (Datos), y se puede usar desde varias goroutines a la vez.
type Lectura struct {
	campos []campoPuesto
}

// campoPuesto es un campo de arriba ya puesto en el mundo.
type campoPuesto struct {
	k       *Campo
	palabra func(float64) string // palabra de arriba
	// cosas o entes: cada uno con sus campos.
	elementos []elementoPuesto
}

// elementoPuesto es una cosa o un ente con sus campos ya puestos.
type elementoPuesto struct {
	nombre string
	campos []puesto
}

// puesto es un campo de una cosa o un ente: su nombre en la pizarra, quién dice su palabra, su
// dato fijo y entre qué se divide. Los que no salen (solo_si_fijo) no están.
type puesto struct {
	k       *Campo
	nombre  string
	palabra func(float64) string
	fijoNum float64
	fijoTxt string
	esTxt   bool
	entre   float64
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
// tiempo, el lugar, quién dice qué entes hay, quién dice cada palabra o un dato fijo que pide, o
// si un campo se divide entre un fijo que puede ser 0 o menos.
func (c *Contrato) Para(m *armar.Mundo) (*Lectura, error) {
	sistemas := m.Sistemas()
	// palabra busca quién dice el nombre en palabras: el primer sistema que lo reconoce.
	palabra := func(nombre string) (func(float64) string, error) {
		for _, s := range sistemas {
			if p, ok := s.(comun.Palabras); ok {
				if f := p.Palabras(nombre); f != nil {
					return f, nil
				}
			}
		}
		return nil, fmt.Errorf("ningún sistema del mundo %s dice en palabras %s", m.Nombre, nombre)
	}
	// fijo busca un dato fijo: primero en el lugar, después en los sistemas, en su orden.
	var fuentes []comun.Fijos
	if m.Lugar != nil {
		fuentes = append(fuentes, m.Lugar)
	}
	for _, s := range sistemas {
		if f, ok := s.(comun.Fijos); ok {
			fuentes = append(fuentes, f)
		}
	}
	fijo := func(nombre string) (any, bool) {
		for _, f := range fuentes {
			if x, ok := f.Fijo(nombre); ok {
				switch x.(type) {
				case float64, string:
					return x, true
				}
			}
		}
		return nil, false
	}
	// cada pone los campos de una cosa o un ente, para cada uno de ellos.
	cada := func(que string, cs []Campo, todos []string, de func(string, string) string) ([]elementoPuesto, error) {
		hay := map[string]bool{} // los solo_si_fijo que alguno tiene
		var r []elementoPuesto
		for _, nom := range todos {
			e := elementoPuesto{nombre: nom}
			for i := range cs {
				k := &cs[i]
				if k.SoloSiFijo != "" {
					x, _ := fijo(de(nom, k.SoloSiFijo))
					if f, ok := x.(float64); !ok || !(f > 0) {
						continue
					}
					hay[k.SoloSiFijo] = true
				}
				pu := puesto{k: k, entre: 1}
				if k.De != "" {
					pu.nombre = de(nom, k.De)
				}
				switch k.Tipo {
				case TipoFijo:
					x, ok := fijo(pu.nombre)
					if !ok {
						return nil, fmt.Errorf("%s: nadie da %s de %s %s", k.Campo, k.De, que, nom)
					}
					if t, ok := x.(string); ok {
						pu.fijoTxt, pu.esTxt = t, true
					} else {
						pu.fijoNum = x.(float64)
						if k.Decimales != nil {
							pu.fijoNum = redondear(pu.fijoNum, *k.Decimales)
						}
					}
				case TipoPalabra:
					f, err := palabra(pu.nombre)
					if err != nil {
						return nil, fmt.Errorf("%s: %w", k.Campo, err)
					}
					pu.palabra = f
				}
				if k.Entre != "" {
					x, _ := fijo(de(nom, k.Entre))
					f, ok := x.(float64)
					switch {
					case x == nil:
						return nil, fmt.Errorf("%s: nadie da %s de %s %s", k.Campo, k.Entre, que, nom)
					case !ok:
						return nil, fmt.Errorf("%s: %s de %s %s no es un número", k.Campo, k.Entre, que, nom)
					case !(f > 0):
						// Solo pasa sin solo_si_fijo con el mismo nombre: dividir entre 0 o menos
						// daría infinito o NaN, que no van en JSON.
						return nil, fmt.Errorf("%s: %s de %s %s es %v: se divide entre él, y tiene que ser mayor que 0 (o el campo, llevar solo_si_fijo: %q)", k.Campo, k.Entre, que, nom, f, k.Entre)
					}
					pu.entre = f
				}
				e.campos = append(e.campos, pu)
			}
			r = append(r, e)
		}
		for _, k := range cs {
			if k.SoloSiFijo != "" && !hay[k.SoloSiFijo] {
				return nil, fmt.Errorf("%s: ninguna %s del mundo %s tiene %s", k.Campo, que, m.Nombre, k.SoloSiFijo)
			}
		}
		return r, nil
	}
	l := &Lectura{campos: make([]campoPuesto, len(c.Campos))}
	for i := range c.Campos {
		k := &c.Campos[i]
		cp := &l.campos[i]
		cp.k = k
		switch k.Tipo {
		case TipoMomento:
			if m.Tiempo == nil {
				return nil, fmt.Errorf("el mundo %s no lleva el sistema de tiempo", m.Nombre)
			}
		case TipoPalabra:
			f, err := palabra(k.De)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", k.Campo, err)
			}
			cp.palabra = f
		case TipoEntes:
			ce, ok := armar.Uno[comun.ConEntes](sistemas)
			if !ok {
				return nil, fmt.Errorf("ningún sistema del mundo %s dice qué entes hay", m.Nombre)
			}
			es, err := cada("ente", k.Campos, ce.Entes(), nombres.DeEnte)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", k.Campo, err)
			}
			cp.elementos = es
		case TipoCosas:
			if m.Lugar == nil {
				return nil, fmt.Errorf("el mundo %s no trae lugar", m.Nombre)
			}
			var cosas []string
			for _, x := range m.Lugar.Cosas {
				cosas = append(cosas, x.Nombre)
			}
			es, err := cada("cosa", k.Campos, cosas, nombres.DeCosa)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", k.Campo, err)
			}
			cp.elementos = es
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
	var nombresEntes []string
	for i := range l.campos {
		if cp := &l.campos[i]; cp.k.Tipo == TipoEntes {
			entes = make([]Datos, len(cp.elementos))
			nombresEntes = make([]string, len(cp.elementos))
			for j := range cp.elementos {
				entes[j] = elemento(p, &cp.elementos[j], nil, nil)
				nombresEntes[j] = cp.elementos[j].nombre
			}
		}
	}
	d := Datos{campos: make([]dato, 0, len(l.campos))}
	for i := range l.campos {
		cp := &l.campos[i]
		k := cp.k
		switch k.Tipo {
		case TipoMomento:
			d.texto(k.Campo, p.Momento.Format("2006-01-02T15:04"))
		case TipoLista:
			fuente := p.Listas[k.De]
			lista := make([]Datos, 0, len(fuente))
			for _, e := range fuente {
				x := Datos{campos: make([]dato, 0, len(k.Campos))}
				for j := range k.Campos {
					c := &k.Campos[j]
					v, ok := e[c.De]
					if !ok && c.SiFalta != nil {
						v = *c.SiFalta
					}
					x.numero(c.Campo, numero(c, v, 1))
				}
				if positivos(x, k.SoloSiPositivos) {
					lista = append(lista, x)
				}
			}
			d.conLista(k.Campo, lista)
		case TipoCosas:
			cosas := make([]Datos, len(cp.elementos))
			for j := range cp.elementos {
				cosas[j] = elemento(p, &cp.elementos[j], entes, nombresEntes)
			}
			d.conLista(k.Campo, cosas)
		case TipoEntes:
			d.conLista(k.Campo, entes)
		default:
			valor(&d, p, k, k.De, cp.palabra, 1)
		}
	}
	return d
}

// elemento arma los campos de una cosa o un ente. entes son los entes ya armados (y sus
// nombres), para entes_aqui.
func elemento(p *comun.Pizarra, e *elementoPuesto, entes []Datos, nombresEntes []string) Datos {
	d := Datos{campos: make([]dato, 0, len(e.campos))}
	for i := range e.campos {
		pu := &e.campos[i]
		k := pu.k
		switch k.Tipo {
		case TipoNombre:
			d.texto(k.Campo, e.nombre)
		case TipoFijo:
			if pu.esTxt {
				d.texto(k.Campo, pu.fijoTxt)
			} else {
				d.numero(k.Campo, pu.fijoNum)
			}
		case TipoEntesAqui:
			aqui := []string{}
			for j, x := range entes {
				if x.Texto(k.De) == e.nombre {
					aqui = append(aqui, nombresEntes[j])
				}
			}
			d.conTextos(k.Campo, aqui)
		default:
			valor(&d, p, k, pu.nombre, pu.palabra, pu.entre)
		}
	}
	return d
}

// valor pone un número, una palabra o un sí o no del nombre de la pizarra. entre divide el
// número, si el campo lleva entre.
func valor(d *Datos, p *comun.Pizarra, k *Campo, nombre string, palabra func(float64) string, entre float64) {
	v, ok := p.Valores[nombre]
	if !ok && k.SiFalta != nil {
		v, ok = *k.SiFalta, true
	}
	switch k.Tipo {
	case TipoPalabra:
		w := ""
		if ok {
			w = palabra(v)
		}
		if w == "" && k.OmitirSiVacio {
			return
		}
		d.texto(k.Campo, w)
	case TipoSiNo:
		d.siNo(k.Campo, v > 0)
	default:
		d.numero(k.Campo, numero(k, v, entre))
	}
}

// numero deja un número como dice su campo: entre, de 0 a 1, redondeado y, si es rumbo, de 0 a
// menos de 360 (359.996 se redondea a 360, que es el norte).
func numero(k *Campo, v, entre float64) float64 {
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
