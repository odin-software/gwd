// Package armar junta los cuatro sistemas del Demo 2 en un mundo: tiempo y clima (del motor, con
// la configuración de Tucson), el calor de las cosas y notar y reaccionar. Mojarse no entra: está
// apagado en este demo. Es lo único que sabe qué sistemas hay; los sistemas vienen del motor y no
// se conocen entre sí (D-0019, A-0002).
package armar

import (
	"fmt"
	"io/fs"
	"path"
	"time"

	"gwd/motor/calor"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/mundo"
	"gwd/motor/notar"
	"gwd/motor/tiempo"
)

// Demo es el archivo de arriba (config/demo.json): dónde están los demás. El demo corre todo el
// año, con los entes igual que en verano (D-0034, A-0008); el invierno se introduce después.
type Demo struct {
	Nota  string `json:"nota,omitempty"`
	Mundo string `json:"mundo"`
	Lugar string `json:"lugar"`
	Calor string `json:"calor"`
	Notar string `json:"notar"`
	// Qué cosa es cuál para la medida (cmd/medir y las pruebas). Los sistemas no lo usan.
	Medir map[string]string `json:"medir"`
}

// Mundo es el mundo del Demo 2 con sus sistemas a mano.
type Mundo struct {
	*mundo.Mundo
	Demo  Demo
	Lugar *lugar.Lugar
	Calor *calor.Sistema
	Notar *notar.Sistema
}

// Cargar arma el mundo desde config/demo.json.
func Cargar(rutaDemo string) (*Mundo, error) { return CargarDe(nil, rutaDemo) }

// CargarDe es Cargar leyendo de fsys, o del disco si fsys es nil (gwd lo usa con lo que lleva
// dentro). Las rutas de demo.json van desde su carpeta.
func CargarDe(fsys fs.FS, rutaDemo string) (*Mundo, error) {
	var d Demo
	if err := mundo.LeerJSONDe(fsys, rutaDemo, &d); err != nil {
		return nil, err
	}
	dir := path.Dir(rutaDemo)
	ruta := func(r string) string {
		if path.IsAbs(r) {
			return r
		}
		return path.Join(dir, r)
	}
	var cm mundo.Config
	if err := mundo.LeerJSONDe(fsys, ruta(d.Mundo), &cm); err != nil {
		return nil, err
	}
	if cm.Clima == nil {
		return nil, fmt.Errorf("%s: falta el clima", d.Mundo)
	}
	l, err := lugar.LeerDe(fsys, ruta(d.Lugar))
	if err != nil {
		return nil, err
	}
	var cc calor.Config
	if err := mundo.LeerJSONDe(fsys, ruta(d.Calor), &cc); err != nil {
		return nil, err
	}
	var cn notar.Config
	if err := mundo.LeerJSONDe(fsys, ruta(d.Notar), &cn); err != nil {
		return nil, err
	}
	t, err := tiempo.Nuevo(cm.Tiempo)
	if err != nil {
		return nil, err
	}
	c, err := clima.Nuevo(cm.Clima, cm.Semilla)
	if err != nil {
		return nil, err
	}
	ca, err := calor.Nuevo(cc, l)
	if err != nil {
		return nil, err
	}
	n, err := notar.Nuevo(cn, l, cm.Semilla)
	if err != nil {
		return nil, err
	}
	if err := revisarReinicio(cn, cm.Tiempo, t); err != nil {
		return nil, fmt.Errorf("%s: %w", d.Notar, err)
	}
	m := mundo.Nuevo(cm.Nombre, t, c, ca, n)
	m.Tiempo, m.Clima = t, c
	return &Mundo{Mundo: m, Demo: d, Lugar: l, Calor: ca, Notar: n}, nil
}

// revisarReinicio comprueba que la hora de reinicio de los entes caiga de noche todos los días
// del año, en un año normal y en uno bisiesto (el sol se repite casi igual cada año): con el sol
// por debajo de la condición de noche del primer punto de cada ente (m-0034).
// Si no, el repaso del día empezaría con los entes en el resguardo cuando su lista los tendría
// fuera, y el día saltaría a esa hora.
func revisarReinicio(cn notar.Config, ct tiempo.Config, t *tiempo.Sistema) error {
	for _, e := range cn.Entes {
		bajo, _ := e.NocheBajoDe() // notar.Validar ya pidió que la tenga
		for _, anio := range []int{2026, 2028} {
			for d := time.Date(anio, 1, 1, cn.ReinicioHora, 0, 0, 0, t.Zona()); d.Year() == anio; d = d.AddDate(0, 0, 1) {
				if alt, _ := tiempo.Sol(d.UnixMilli(), ct.Latitud, ct.Longitud); alt >= bajo {
					return fmt.Errorf("reinicio_hora %d no cae de noche para %s el %s (sol a %.1f grados)", cn.ReinicioHora, e.Nombre, d.Format("01-02"), alt)
				}
			}
		}
	}
	return nil
}

// En es la pizarra del mundo en un instante.
func (m *Mundo) En(instante int64) *comun.Pizarra { return m.Mundo.En(instante) }
