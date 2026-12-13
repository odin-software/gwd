// Package armar junta los sistemas del Demo 3 en un mundo vivo (A-0009): tiempo y clima (del
// motor, con la configuración de Darwin) y el calor de las cosas, que salen del instante; y,
// con memoria, mojarse para cada mata, crecer, notar y reaccionar (manera seguir) y la energía.
// Es lo único que sabe qué sistemas hay; los sistemas vienen del motor y no se conocen entre sí.
package armar

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io/fs"
	"path"

	"gwd/motor/calor"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/lugar"
	"gwd/motor/mojarse"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/notar"
	"gwd/motor/tiempo"
)

// Demo es el archivo de arriba (config/demo.json): dónde están los demás.
type Demo struct {
	Nota string `json:"nota,omitempty"`
	// Nacimiento es un texto corto que no cambia mientras el mundo vive (a-0015). La memoria
	// guarda el nacimiento con el que nació; si al arrancar el de aquí es otro, el mundo renace.
	// Renacer en público es cambiarlo en un commit.
	Nacimiento string `json:"nacimiento"`
	Mundo      string `json:"mundo"`
	Lugar      string `json:"lugar"`
	// Cada cuántos minutos da un paso el mundo vivo (y decide cada ente).
	PasoMinutos float64 `json:"paso_minutos"`
	Calor       string  `json:"calor"`
	Mojarse     string  `json:"mojarse"`
	Crecer      string  `json:"crecer"`
	Entes       string  `json:"entes"`
}

// Entes es config/entes.json: la lista y los números son de cada clase (D-0040); cada ente dice
// de qué clase es, su tamaño (regla 5: es del ente) y, si quiere, sus propios números de energía
// encima de los de su clase.
type Entes struct {
	NocheSiSolBajoDe float64          `json:"noche_si_sol_bajo_de"`
	Clases           map[string]Clase `json:"clases"`
	Entes            []EnteDe         `json:"entes"`
}

// Clase son los números de notar y reaccionar de una clase de ente, más los de su energía.
type Clase struct {
	CuerpoDosTerciosMinutos float64         `json:"cuerpo_dos_tercios_minutos"`
	NoPasaNuncaDe           float64         `json:"no_pasa_nunca_de"`
	Alcance                 []string        `json:"alcance,omitempty"`
	Pedir                   notar.Pedir     `json:"pedir"`
	MargenParaCambiar       float64         `json:"margen_para_cambiar"`
	Lista                   []notar.Punto   `json:"lista"`
	Hace                    notar.Hace      `json:"hace"`
	Energia                 json.RawMessage `json:"energia,omitempty"`
}

// EnteDe es un ente de config/entes.json.
type EnteDe struct {
	Nombre  string          `json:"nombre"`
	Clase   string          `json:"clase"`
	Tamano  float64         `json:"tamano"`
	Energia json.RawMessage `json:"energia,omitempty"`
}

// Mundo es el mundo del Demo 3 con sus sistemas a mano.
type Mundo struct {
	*mundo.Mundo
	Demo    Demo
	Lugar   *lugar.Lugar
	Crecer  *crecer.Sistema
	Notar   *notar.QueSigue
	Energia *energia.Sistema
	// La clase de cada ente, por nombre (para el contrato).
	Clases map[string]string
	PasoMs int64
}

// Cargar arma el mundo desde config/demo.json.
func Cargar(rutaDemo string) (*Mundo, error) { return CargarDe(nil, rutaDemo) }

// CargarDe es Cargar leyendo de fsys, o del disco si fsys es nil. Las rutas de demo.json van
// desde su carpeta.
func CargarDe(fsys fs.FS, rutaDemo string) (*Mundo, error) {
	var d Demo
	if err := mundo.LeerJSONDe(fsys, rutaDemo, &d); err != nil {
		return nil, err
	}
	if d.Nacimiento == "" || len(d.Nacimiento) > 64 {
		return nil, fmt.Errorf("%s: nacimiento es un texto corto, de 1 a 64 letras", rutaDemo)
	}
	if d.PasoMinutos <= 0 || d.PasoMinutos > 60 {
		return nil, fmt.Errorf("%s: paso_minutos va de más de 0 a 60", rutaDemo)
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
	var cmo mojarse.Config
	if err := mundo.LeerJSONDe(fsys, ruta(d.Mojarse), &cmo); err != nil {
		return nil, err
	}
	var ccr crecer.Config
	if err := mundo.LeerJSONDe(fsys, ruta(d.Crecer), &ccr); err != nil {
		return nil, err
	}
	var ce Entes
	if err := mundo.LeerJSONDe(fsys, ruta(d.Entes), &ce); err != nil {
		return nil, err
	}
	pasoMin := d.PasoMinutos
	cn, cen, clases, err := expandir(ce, pasoMin)
	if err != nil {
		return nil, fmt.Errorf("%s: %w", d.Entes, err)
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
	sistemas := []comun.Sistema{t, c, ca}

	var cosas []string
	for _, k := range l.Cosas {
		cosas = append(cosas, k.Nombre)
	}
	// Mojarse para cada mata del lugar; la que está junto al agua no baja de 1 (regla 1).
	for _, k := range l.Cosas {
		if k.Clase != "mata" {
			continue
		}
		cfg := cmo
		cfg.Nombre = k.Nombre
		cfg.Dato = nombres.DeCosa(k.Nombre, cmo.Dato)
		cfg.Manera = mojarse.ManeraSeguir
		if k.JuntoAlAgua {
			cfg.NoBajaDe = 1
		}
		s, err := mojarse.Armar(cfg)
		if err != nil {
			return nil, err
		}
		sistemas = append(sistemas, s)
	}
	for n := range ccr.Matas {
		if i := l.Indice(n); i < 0 || l.Cosas[i].Clase != "mata" {
			return nil, fmt.Errorf("%s: %s no es una mata del lugar", d.Crecer, n)
		}
	}
	for _, k := range l.Cosas {
		if _, ok := ccr.Matas[k.Nombre]; k.Clase == "mata" && !ok {
			return nil, fmt.Errorf("%s: la mata %s no dice de qué planta es", d.Crecer, k.Nombre)
		}
	}
	cr, err := crecer.Nuevo(ccr, cosas)
	if err != nil {
		return nil, err
	}
	ns, err := notar.Armar(cn, l, cm.Semilla)
	if err != nil {
		return nil, err
	}
	n, ok := ns.(*notar.QueSigue)
	if !ok {
		return nil, fmt.Errorf("notar: el Demo 3 va con la manera seguir")
	}
	en, err := energia.Nuevo(cen, cosas)
	if err != nil {
		return nil, err
	}
	sistemas = append(sistemas, cr, n, en)
	m := mundo.Nuevo(cm.Nombre, sistemas...)
	m.Tiempo, m.Clima = t, c
	return &Mundo{Mundo: m, Demo: d, Lugar: l, Crecer: cr, Notar: n, Energia: en, Clases: clases,
		PasoMs: int64(pasoMin * 60000)}, nil
}

// expandir arma la configuración de notar y la de la energía desde la de cada clase.
func expandir(ce Entes, pasoMin float64) (notar.Config, energia.Config, map[string]string, error) {
	cn := notar.Config{Manera: notar.ManeraSeguir, PasoSegundos: pasoMin * 60, NocheSiSolBajoDe: ce.NocheSiSolBajoDe}
	var cen energia.Config
	clases := map[string]string{}
	for _, e := range ce.Entes {
		cl, ok := ce.Clases[e.Clase]
		if !ok {
			return cn, cen, nil, fmt.Errorf("%s: la clase %q no está", e.Nombre, e.Clase)
		}
		clases[e.Nombre] = e.Clase
		cn.Entes = append(cn.Entes, notar.Ente{Nombre: e.Nombre, Tamano: e.Tamano, Alcance: cl.Alcance,
			CuerpoDosTerciosMinutos: cl.CuerpoDosTerciosMinutos, NoPasaNuncaDe: cl.NoPasaNuncaDe, Pedir: cl.Pedir,
			MargenParaCambiar: cl.MargenParaCambiar, Lista: cl.Lista, Hace: cl.Hace})
		var ee energia.Ente
		for _, raw := range []json.RawMessage{cl.Energia, e.Energia} {
			if len(raw) == 0 {
				continue
			}
			dec := json.NewDecoder(bytes.NewReader(raw))
			dec.DisallowUnknownFields()
			if err := dec.Decode(&ee); err != nil {
				return cn, cen, nil, fmt.Errorf("%s: energia: %w", e.Nombre, err)
			}
		}
		ee.Nombre = e.Nombre
		cen.Entes = append(cen.Entes, ee)
	}
	return cn, cen, clases, nil
}

// Vivo arma el mundo vivo del Demo 3.
func (m *Mundo) Vivo() (*mundo.Vivo, error) { return mundo.NuevoVivo(m.Mundo, m.PasoMs) }
