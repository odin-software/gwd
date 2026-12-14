// Package mundo corre los sistemas de un mundo en orden y lee su configuración. Qué sistemas
// lleva cada mundo lo dice su archivo, y lo arma motor/armar (A-0012); los sistemas no se
// conocen entre sí.
package mundo

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io/fs"
	"os"
	"sync"

	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/tiempo"
)

// Config es el archivo de un mundo: dónde está y cómo es su clima.
type Config struct {
	Nombre  string        `json:"nombre"`
	Semilla uint64        `json:"semilla"`
	Tiempo  tiempo.Config `json:"tiempo"`
	Clima   *clima.Config `json:"clima"`
}

// Mundo corre sus sistemas en orden sobre una pizarra.
type Mundo struct {
	Nombre   string
	Tiempo   *tiempo.Sistema
	Clima    *clima.Clima
	sistemas []comun.Sistema
	mu       sync.Mutex
}

// Nuevo arma un mundo con sistemas ya hechos, en el orden en que corren.
func Nuevo(nombre string, sistemas ...comun.Sistema) *Mundo {
	return &Mundo{Nombre: nombre, sistemas: sistemas}
}

// Sistemas da la lista de sistemas, en orden.
func (m *Mundo) Sistemas() []comun.Sistema { return m.sistemas }

// En da la pizarra completa en un instante (milisegundos desde 1970, hora universal).
func (m *Mundo) En(instante int64) *comun.Pizarra {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.hasta(len(m.sistemas), instante)
}

// hasta corre los primeros n sistemas. A cada uno le da, para repasar el pasado, una pizarra
// con lo que dejan los que corren antes que él.
func (m *Mundo) hasta(n int, instante int64) *comun.Pizarra {
	p := comun.Nueva(instante)
	for i := 0; i < n; i++ {
		m.sistemas[i].Escribir(p, func(t int64) *comun.Pizarra { return m.hasta(i, t) })
	}
	return p
}

// LeerJSON lee un archivo JSON a v, sin aceptar nombres que no conoce (para que un error de
// tipeo en la configuración se note).
func LeerJSON(ruta string, v any) error { return LeerJSONDe(nil, ruta, v) }

// LeerJSONDe es LeerJSON desde fsys (rutas con /, sin ".."), o desde el disco si fsys es nil.
// gwd lee así las configuraciones que lleva dentro (servidor/).
func LeerJSONDe(fsys fs.FS, ruta string, v any) error {
	b, err := LeerDe(fsys, ruta)
	if err != nil {
		return err
	}
	if err := JSONEstricto(b, v); err != nil {
		return fmt.Errorf("%s: %w", ruta, err)
	}
	return nil
}

// LeerDe lee un archivo de fsys, o del disco si fsys es nil.
func LeerDe(fsys fs.FS, ruta string) ([]byte, error) {
	if fsys == nil {
		return os.ReadFile(ruta)
	}
	return fs.ReadFile(fsys, ruta)
}

// JSONEstricto lee JSON a v sin aceptar nombres que no conoce.
func JSONEstricto(b []byte, v any) error {
	d := json.NewDecoder(bytes.NewReader(b))
	d.DisallowUnknownFields()
	return d.Decode(v)
}
