// Package armar junta los cuatro sistemas del Demo 2 en un mundo: tiempo y clima (el código del
// Demo 1, con la configuración de Tucson), el calor de las cosas y notar y reaccionar. Mojarse
// no entra: está apagado en este demo. Es lo único que sabe qué sistemas hay; los sistemas no se
// conocen entre sí (D-0019).
package armar

import (
	"fmt"
	"path/filepath"
	"time"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/comun"
	"gwd/demo-01/sim/mundo"
	"gwd/demo-01/sim/tiempo"
	"gwd/demo-02/sim/calor"
	"gwd/demo-02/sim/lugar"
	"gwd/demo-02/sim/notar"
)

// Demo es el archivo de arriba (config/demo.json): dónde están los demás y los meses que corre.
type Demo struct {
	Nota      string    `json:"nota,omitempty"`
	Mundo     string    `json:"mundo"`
	Lugar     string    `json:"lugar"`
	Calor     string    `json:"calor"`
	Notar     string    `json:"notar"`
	Temporada Temporada `json:"temporada"`
	// Qué cosa es cuál para la medida (cmd/medir y las pruebas). Los sistemas no lo usan.
	Medir map[string]string `json:"medir"`
}

// Temporada son los meses que corre el demo, ambos incluidos.
type Temporada struct {
	DesdeMes int `json:"desde_mes"`
	HastaMes int `json:"hasta_mes"`
}

// Dentro dice si un momento cae en la temporada.
func (t Temporada) Dentro(m time.Time) bool {
	return int(m.Month()) >= t.DesdeMes && int(m.Month()) <= t.HastaMes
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
func Cargar(rutaDemo string) (*Mundo, error) {
	var d Demo
	if err := mundo.LeerJSON(rutaDemo, &d); err != nil {
		return nil, err
	}
	if d.Temporada.DesdeMes < 1 || d.Temporada.HastaMes > 12 || d.Temporada.DesdeMes > d.Temporada.HastaMes {
		return nil, fmt.Errorf("%s: la temporada va de desde_mes a hasta_mes, de 1 a 12", rutaDemo)
	}
	dir := filepath.Dir(rutaDemo)
	ruta := func(r string) string {
		if filepath.IsAbs(r) {
			return r
		}
		return filepath.Join(dir, r)
	}
	var cm mundo.Config
	if err := mundo.LeerJSON(ruta(d.Mundo), &cm); err != nil {
		return nil, err
	}
	if cm.Clima == nil {
		return nil, fmt.Errorf("%s: falta el clima", d.Mundo)
	}
	l, err := lugar.Leer(ruta(d.Lugar))
	if err != nil {
		return nil, err
	}
	var cc calor.Config
	if err := mundo.LeerJSON(ruta(d.Calor), &cc); err != nil {
		return nil, err
	}
	var cn notar.Config
	if err := mundo.LeerJSON(ruta(d.Notar), &cn); err != nil {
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
	if err := revisarReinicio(cn, cm.Tiempo, t, d.Temporada); err != nil {
		return nil, fmt.Errorf("%s: %w", d.Notar, err)
	}
	m := mundo.Nuevo(cm.Nombre, t, c, ca, n)
	m.Tiempo, m.Clima = t, c
	return &Mundo{Mundo: m, Demo: d, Lugar: l, Calor: ca, Notar: n}, nil
}

// revisarReinicio comprueba que la hora de reinicio de los entes caiga de noche todos los días
// de la temporada, en un año normal y en uno bisiesto (el sol se repite casi igual cada año).
// Si no, el repaso del día empezaría con los entes en el resguardo cuando su lista los tendría
// fuera, y el día saltaría a esa hora.
func revisarReinicio(cn notar.Config, ct tiempo.Config, t *tiempo.Sistema, temp Temporada) error {
	for _, anio := range []int{2026, 2028} {
		for d := time.Date(anio, time.Month(temp.DesdeMes), 1, cn.ReinicioHora, 0, 0, 0, t.Zona()); int(d.Month()) <= temp.HastaMes && d.Year() == anio; d = d.AddDate(0, 0, 1) {
			if alt, _ := tiempo.Sol(d.UnixMilli(), ct.Latitud, ct.Longitud); alt >= cn.NocheSiSolBajoDe {
				return fmt.Errorf("reinicio_hora %d no cae de noche el %s (sol a %.1f grados)", cn.ReinicioHora, d.Format("01-02"), alt)
			}
		}
	}
	return nil
}

// En es la pizarra del mundo en un instante.
func (m *Mundo) En(instante int64) *comun.Pizarra { return m.Mundo.En(instante) }
