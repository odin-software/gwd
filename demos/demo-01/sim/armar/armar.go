// Package armar junta los sistemas del Demo 1 en un mundo: tiempo, clima y mojarse para cada
// cosa. Es lo único que sabe qué sistemas lleva este demo; los sistemas vienen del motor y no se
// conocen entre sí (A-0002).
package armar

import (
	"fmt"
	"io/fs"

	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/mojarse"
	"gwd/motor/mundo"
	"gwd/motor/tiempo"
)

// Cargar arma el mundo del Demo 1: tiempo, clima y mojarse para cada cosa.
func Cargar(rutaMundo string, rutasCosas ...string) (*mundo.Mundo, error) {
	return CargarDe(nil, rutaMundo, rutasCosas...)
}

// CargarDe es Cargar leyendo de fsys, o del disco si fsys es nil (gwd lo usa con lo que lleva
// dentro).
func CargarDe(fsys fs.FS, rutaMundo string, rutasCosas ...string) (*mundo.Mundo, error) {
	var cfg mundo.Config
	if err := mundo.LeerJSONDe(fsys, rutaMundo, &cfg); err != nil {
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
		if err := mundo.LeerJSONDe(fsys, r, &cc); err != nil {
			return nil, err
		}
		s, err := mojarse.Nuevo(cc)
		if err != nil {
			return nil, fmt.Errorf("%s: %w", r, err)
		}
		sistemas = append(sistemas, s)
	}
	m := mundo.Nuevo(cfg.Nombre, sistemas...)
	m.Tiempo, m.Clima = t, c
	return m, nil
}
