// Package mundo junta los sistemas de un mundo y lee su configuración. Es lo único que sabe
// qué sistemas hay; los sistemas no se conocen entre sí.
package mundo

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"sync"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/comun"
	"gwd/demo-01/sim/mojarse"
	"gwd/demo-01/sim/tiempo"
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
func LeerJSON(ruta string, v any) error {
	b, err := os.ReadFile(ruta)
	if err != nil {
		return err
	}
	d := json.NewDecoder(bytes.NewReader(b))
	d.DisallowUnknownFields()
	if err := d.Decode(v); err != nil {
		return fmt.Errorf("%s: %w", ruta, err)
	}
	return nil
}

// Cargar arma el mundo del Demo 1: tiempo, clima y mojarse para cada cosa.
func Cargar(rutaMundo string, rutasCosas ...string) (*Mundo, error) {
	var cfg Config
	if err := LeerJSON(rutaMundo, &cfg); err != nil {
		return nil, err
	}
	if cfg.Clima == nil {
		return nil, fmt.Errorf("%s: falta el clima", rutaMundo)
	}
	t, err := tiempo.Nuevo(cfg.Tiempo)
	if err != nil {
		return nil, err
	}
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		return nil, err
	}
	sistemas := []comun.Sistema{t, c}
	for _, r := range rutasCosas {
		var cc mojarse.Config
		if err := LeerJSON(r, &cc); err != nil {
			return nil, err
		}
		s, err := mojarse.Nuevo(cc)
		if err != nil {
			return nil, fmt.Errorf("%s: %w", r, err)
		}
		sistemas = append(sistemas, s)
	}
	m := Nuevo(cfg.Nombre, sistemas...)
	m.Tiempo, m.Clima = t, c
	return m, nil
}
