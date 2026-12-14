package servir

import (
	"bytes"
	"encoding/json"
)

// Datos son los datos del contrato de un momento, en el orden del contrato. Cada valor es un
// float64, un string, un bool, un []string o un []Datos. En JSON salen como un objeto con las
// claves en ese orden.
type Datos struct {
	campos []dato
}

type dato struct {
	clave string
	valor any
}

func (d *Datos) poner(clave string, valor any) { d.campos = append(d.campos, dato{clave, valor}) }

// MarshalJSON escribe los datos como un objeto JSON, con las claves en el orden del contrato.
func (d Datos) MarshalJSON() ([]byte, error) {
	var b bytes.Buffer
	b.WriteByte('{')
	for i, c := range d.campos {
		if i > 0 {
			b.WriteByte(',')
		}
		k, err := json.Marshal(c.clave)
		if err != nil {
			return nil, err
		}
		v, err := json.Marshal(c.valor)
		if err != nil {
			return nil, err
		}
		b.Write(k)
		b.WriteByte(':')
		b.Write(v)
	}
	b.WriteByte('}')
	return b.Bytes(), nil
}

func (d Datos) buscar(clave string) any {
	for _, c := range d.campos {
		if c.clave == clave {
			return c.valor
		}
	}
	return nil
}

// Tiene dice si los datos traen la clave.
func (d Datos) Tiene(clave string) bool {
	for _, c := range d.campos {
		if c.clave == clave {
			return true
		}
	}
	return false
}

// Numero da el número de la clave, o 0.
func (d Datos) Numero(clave string) float64 { f, _ := d.buscar(clave).(float64); return f }

// Texto da el texto de la clave, o "".
func (d Datos) Texto(clave string) string { s, _ := d.buscar(clave).(string); return s }

// SiNo da el sí o no de la clave, o false.
func (d Datos) SiNo(clave string) bool { b, _ := d.buscar(clave).(bool); return b }

// Textos da la lista de textos de la clave, o nil.
func (d Datos) Textos(clave string) []string { s, _ := d.buscar(clave).([]string); return s }

// Lista da la lista de la clave (lista, cosas o entes), o nil.
func (d Datos) Lista(clave string) []Datos { l, _ := d.buscar(clave).([]Datos); return l }
