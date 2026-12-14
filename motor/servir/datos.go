package servir

import (
	"fmt"
	"math"
	"strconv"
	"unicode/utf8"
)

// Datos son los datos del contrato de un momento, en el orden del contrato. Cada valor es un
// número, un texto, un sí o no, una lista de textos o una lista de Datos. En JSON salen como un
// objeto con las claves en ese orden, escritos igual que los escribe encoding/json.
type Datos struct {
	campos []dato
}

type clase uint8

const (
	esNumero clase = iota
	esTexto
	esSiNo
	esTextos
	esLista
)

// dato es un valor de los Datos, sin pasar por interface (para no pedir memoria por cada uno).
type dato struct {
	clave  string
	clase  clase
	num    float64
	txt    string
	si     bool
	textos []string
	lista  []Datos
}

func (d *Datos) numero(clave string, v float64) {
	d.campos = append(d.campos, dato{clave: clave, clase: esNumero, num: v})
}
func (d *Datos) texto(clave, v string) {
	d.campos = append(d.campos, dato{clave: clave, clase: esTexto, txt: v})
}
func (d *Datos) siNo(clave string, v bool) {
	d.campos = append(d.campos, dato{clave: clave, clase: esSiNo, si: v})
}
func (d *Datos) conTextos(clave string, v []string) {
	d.campos = append(d.campos, dato{clave: clave, clase: esTextos, textos: v})
}
func (d *Datos) conLista(clave string, v []Datos) {
	d.campos = append(d.campos, dato{clave: clave, clase: esLista, lista: v})
}

// MarshalJSON escribe los datos como un objeto JSON, con las claves en el orden del contrato, en
// un solo buffer.
func (d Datos) MarshalJSON() ([]byte, error) {
	return d.agregar(make([]byte, 0, 256*(1+len(d.campos))))
}

func (d Datos) agregar(b []byte) ([]byte, error) {
	b = append(b, '{')
	for i := range d.campos {
		c := &d.campos[i]
		if i > 0 {
			b = append(b, ',')
		}
		b = agregarTexto(b, c.clave)
		b = append(b, ':')
		switch c.clase {
		case esNumero:
			var err error
			if b, err = agregarNumero(b, c.num); err != nil {
				return nil, fmt.Errorf("%s: %w", c.clave, err)
			}
		case esTexto:
			b = agregarTexto(b, c.txt)
		case esSiNo:
			b = strconv.AppendBool(b, c.si)
		case esTextos:
			if c.textos == nil {
				b = append(b, "null"...)
				break
			}
			b = append(b, '[')
			for j, t := range c.textos {
				if j > 0 {
					b = append(b, ',')
				}
				b = agregarTexto(b, t)
			}
			b = append(b, ']')
		case esLista:
			if c.lista == nil {
				b = append(b, "null"...)
				break
			}
			b = append(b, '[')
			for j, e := range c.lista {
				if j > 0 {
					b = append(b, ',')
				}
				var err error
				if b, err = e.agregar(b); err != nil {
					return nil, fmt.Errorf("%s: %w", c.clave, err)
				}
			}
			b = append(b, ']')
		}
	}
	return append(b, '}'), nil
}

// agregarNumero escribe un float64 como encoding/json: como ES6, 'f' salvo por debajo de 1e-6 o
// desde 1e21, con el exponente sin ceros a la izquierda. NaN e infinito no van en JSON.
func agregarNumero(b []byte, f float64) ([]byte, error) {
	if math.IsInf(f, 0) || math.IsNaN(f) {
		return nil, fmt.Errorf("json: valor no permitido: %s", strconv.FormatFloat(f, 'g', -1, 64))
	}
	abs := math.Abs(f)
	formato := byte('f')
	if abs != 0 && (abs < 1e-6 || abs >= 1e21) {
		formato = 'e'
	}
	b = strconv.AppendFloat(b, f, formato, -1, 64)
	if formato == 'e' {
		if n := len(b); n >= 4 && b[n-4] == 'e' && b[n-3] == '-' && b[n-2] == '0' {
			b[n-2] = b[n-1]
			b = b[:n-1]
		}
	}
	return b, nil
}

const hex = "0123456789abcdef"

// agregarTexto escribe un texto entre comillas como encoding/json con SetEscapeHTML(true) (lo de
// siempre): escapa comillas, barra, control, <, > y &, U+2028, U+2029, y cambia lo que no es
// UTF-8 por U+FFFD.
func agregarTexto(dst []byte, src string) []byte {
	dst = append(dst, '"')
	start := 0
	for i := 0; i < len(src); {
		if c := src[i]; c < utf8.RuneSelf {
			if c >= 0x20 && c != '"' && c != '\\' && c != '<' && c != '>' && c != '&' {
				i++
				continue
			}
			dst = append(dst, src[start:i]...)
			switch c {
			case '\\', '"':
				dst = append(dst, '\\', c)
			case '\b':
				dst = append(dst, '\\', 'b')
			case '\f':
				dst = append(dst, '\\', 'f')
			case '\n':
				dst = append(dst, '\\', 'n')
			case '\r':
				dst = append(dst, '\\', 'r')
			case '\t':
				dst = append(dst, '\\', 't')
			default:
				dst = append(dst, '\\', 'u', '0', '0', hex[c>>4], hex[c&0xF])
			}
			i++
			start = i
			continue
		}
		r, size := utf8.DecodeRuneInString(src[i:])
		if r == utf8.RuneError && size == 1 {
			dst = append(dst, src[start:i]...)
			dst = append(dst, '\\', 'u', 'f', 'f', 'f', 'd')
			i += size
			start = i
			continue
		}
		if r == 0x2028 || r == 0x2029 { // LINE SEPARATOR y PARAGRAPH SEPARATOR
			dst = append(dst, src[start:i]...)
			dst = append(dst, '\\', 'u', '2', '0', '2', hex[r&0xF])
			i += size
			start = i
			continue
		}
		i += size
	}
	dst = append(dst, src[start:]...)
	return append(dst, '"')
}

func (d Datos) buscar(clave string) *dato {
	for i := range d.campos {
		if d.campos[i].clave == clave {
			return &d.campos[i]
		}
	}
	return nil
}

// Tiene dice si los datos traen la clave.
func (d Datos) Tiene(clave string) bool { return d.buscar(clave) != nil }

// Numero da el número de la clave, o 0.
func (d Datos) Numero(clave string) float64 {
	if c := d.buscar(clave); c != nil && c.clase == esNumero {
		return c.num
	}
	return 0
}

// Texto da el texto de la clave, o "".
func (d Datos) Texto(clave string) string {
	if c := d.buscar(clave); c != nil && c.clase == esTexto {
		return c.txt
	}
	return ""
}

// SiNo da el sí o no de la clave, o false.
func (d Datos) SiNo(clave string) bool {
	if c := d.buscar(clave); c != nil && c.clase == esSiNo {
		return c.si
	}
	return false
}

// Textos da la lista de textos de la clave, o nil.
func (d Datos) Textos(clave string) []string {
	if c := d.buscar(clave); c != nil && c.clase == esTextos {
		return c.textos
	}
	return nil
}

// Lista da la lista de la clave (lista, cosas o entes), o nil.
func (d Datos) Lista(clave string) []Datos {
	if c := d.buscar(clave); c != nil && c.clase == esLista {
		return c.lista
	}
	return nil
}
