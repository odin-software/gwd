// Package armar arma un mundo desde su archivo (A-0012): el archivo del mundo (demo.json) dice
// qué sistemas lleva, en qué orden y con qué archivo cada uno, y armar los construye con el
// catálogo (catalogo.go). No conoce a ningún demo: un mundo nuevo es una carpeta de archivos.
//
// El orden en que corren los sistemas es el de la lista; deducirlo queda para después.
package armar

import (
	"fmt"
	"io/fs"
	"path"

	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/lugar"
	"gwd/motor/mundo"
	"gwd/motor/tiempo"
)

// Demo es el archivo de un mundo (demo.json). Las rutas van desde su carpeta.
type Demo struct {
	Nota string `json:"nota,omitempty"`
	// Nacimiento, que un mundo vivo lleva siempre, es un texto corto que no cambia mientras el mundo vive
	// (a-0015). La memoria guarda el nacimiento con el que nació; si al arrancar el de aquí es
	// otro, el mundo renace. Renacer en público es cambiarlo en un commit.
	Nacimiento string `json:"nacimiento,omitempty"`
	// Mundo es el archivo del mundo: nombre, semilla, el tiempo y el clima (mundo.Config).
	Mundo string `json:"mundo"`
	// Lugar es el archivo del lugar, del contrato. Un mundo sin cosas no lo trae.
	Lugar string `json:"lugar,omitempty"`
	// Contrato es el archivo del contrato (A-0012, punto 3): qué nombre de la pizarra va a cada
	// campo de los datos que lee la vista. Lo lee el servidor del motor (motor/servir).
	Contrato string `json:"contrato,omitempty"`
	// PasoMinutos, en un mundo vivo (A-0009), es cada cuántos minutos da un paso (y decide cada
	// ente). Un mundo que se calcula desde el instante no lo trae.
	PasoMinutos float64 `json:"paso_minutos,omitempty"`
	// Sistemas son los sistemas del mundo, en el orden en que corren.
	Sistemas []Pieza `json:"sistemas"`
	// Medir dice qué cosa es cuál para las herramientas de medida del demo. Ningún sistema lo lee.
	Medir map[string]string `json:"medir,omitempty"`
}

// Pieza es un sistema de la lista.
type Pieza struct {
	// Sistema es su nombre en el catálogo.
	Sistema string `json:"sistema"`
	// Config es su archivo, si lo lleva (tiempo y clima leen el del mundo).
	Config string `json:"config,omitempty"`
	// Manera es la manera del sistema (A-0001), si la pide el mundo.
	Manera string `json:"manera,omitempty"`
	// PorCada es una clase de cosa del lugar: se arma un sistema por cada cosa de esa clase, en el
	// orden del lugar.
	PorCada string `json:"por_cada,omitempty"`
}

// Mundo es un mundo armado, con su archivo y su lugar a mano.
type Mundo struct {
	*mundo.Mundo
	Demo  Demo
	Lugar *lugar.Lugar // nil si el mundo no trae lugar
	// PasoMs es el paso del mundo vivo, en milisegundos (0 si no es vivo).
	PasoMs int64
	// RutaContrato es la ruta del archivo del contrato, ya desde la carpeta del demo ("" si no
	// trae).
	RutaContrato string
}

// Cargar arma el mundo desde su archivo, en el disco.
func Cargar(rutaDemo string) (*Mundo, error) { return CargarDe(nil, rutaDemo) }

// CargarDe es Cargar leyendo de fsys, o del disco si fsys es nil (gwd lo usa con lo que lleva
// dentro).
func CargarDe(fsys fs.FS, rutaDemo string) (*Mundo, error) {
	var d Demo
	if err := mundo.LeerJSONDe(fsys, rutaDemo, &d); err != nil {
		return nil, err
	}
	m, err := Armar(fsys, path.Dir(rutaDemo), d)
	if err != nil {
		return nil, fmt.Errorf("%s: %w", rutaDemo, err)
	}
	return m, nil
}

// Armar arma el mundo que dice d. Las rutas de d van desde dir (si no son absolutas).
func Armar(fsys fs.FS, dir string, d Demo) (*Mundo, error) {
	// Un mundo vivo lleva nacimiento: sin él, la memoria guardada (que trae el suyo) no
	// coincidiría y el mundo renacería solo al arrancar (a-0015).
	if (d.PasoMinutos > 0 || d.Nacimiento != "") && (d.Nacimiento == "" || len(d.Nacimiento) > 64) {
		return nil, fmt.Errorf("nacimiento es un texto corto, de 1 a 64 letras, y un mundo vivo (con paso_minutos) lo lleva")
	}
	if d.PasoMinutos < 0 || d.PasoMinutos > 60 {
		return nil, fmt.Errorf("paso_minutos va de más de 0 a 60")
	}
	if len(d.Sistemas) == 0 {
		return nil, fmt.Errorf("no hay sistemas")
	}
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
	var l *lugar.Lugar
	if d.Lugar != "" {
		var err error
		if l, err = lugar.LeerDe(fsys, ruta(d.Lugar)); err != nil {
			return nil, err
		}
	}
	var sistemas []comun.Sistema
	for _, pz := range d.Sistemas {
		hacer, ok := catalogo[pz.Sistema]
		if !ok {
			return nil, fmt.Errorf("el sistema %q no está en el catálogo", pz.Sistema)
		}
		con := Con{Mundo: cm, Lugar: l, PasoMinutos: d.PasoMinutos, Manera: pz.Manera}
		if pz.Config != "" {
			b, err := mundo.LeerDe(fsys, ruta(pz.Config))
			if err != nil {
				return nil, err
			}
			con.Archivo = b
		}
		nombre := pz.Sistema
		if pz.Config != "" {
			nombre = pz.Config
		}
		if pz.PorCada == "" {
			s, err := hacer.hacer(con)
			if err != nil {
				return nil, fmt.Errorf("%s: %w", nombre, err)
			}
			sistemas = append(sistemas, s)
			continue
		}
		if !hacer.porCada {
			return nil, fmt.Errorf("%s: el sistema %s no va por cada cosa", nombre, pz.Sistema)
		}
		if l == nil {
			return nil, fmt.Errorf("%s: por_cada pide un lugar", nombre)
		}
		for i := range l.Cosas {
			if l.Cosas[i].Clase != pz.PorCada {
				continue
			}
			con.Cosa = &l.Cosas[i]
			s, err := hacer.hacer(con)
			if err != nil {
				return nil, fmt.Errorf("%s: %s: %w", nombre, l.Cosas[i].Nombre, err)
			}
			sistemas = append(sistemas, s)
		}
	}
	if err := revisarNecesita(sistemas); err != nil {
		return nil, err
	}
	m := mundo.Nuevo(cm.Nombre, sistemas...)
	m.Tiempo, _ = Uno[*tiempo.Sistema](sistemas)
	m.Clima, _ = Uno[*clima.Clima](sistemas)
	am := &Mundo{Mundo: m, Demo: d, Lugar: l, PasoMs: int64(d.PasoMinutos * 60000)}
	if d.Contrato != "" {
		am.RutaContrato = ruta(d.Contrato)
	}
	return am, nil
}

// revisarNecesita comprueba que lo que necesita cada sistema (comun.Necesita) lo deja uno que
// corre antes que él.
func revisarNecesita(sistemas []comun.Sistema) error {
	dejan := map[string]bool{}
	for _, s := range sistemas {
		if n, ok := s.(comun.Necesita); ok {
			for _, x := range n.Necesita() {
				if !dejan[x] {
					return fmt.Errorf("%s necesita %s, y ningún sistema que corre antes lo deja", s.Nombre(), x)
				}
			}
		}
		for _, x := range s.Deja() {
			dejan[x] = true
		}
	}
	return nil
}

// Uno da el primer sistema de la lista que es un T.
func Uno[T any](sistemas []comun.Sistema) (T, bool) {
	for _, s := range sistemas {
		if t, ok := s.(T); ok {
			return t, true
		}
	}
	var cero T
	return cero, false
}

// Sistema da el primer sistema del mundo que es un T, o el error si el mundo no lo lleva.
func Sistema[T any](m *Mundo) (T, error) {
	t, ok := Uno[T](m.Sistemas())
	if !ok {
		return t, fmt.Errorf("el mundo %s no lleva un %T", m.Nombre, t)
	}
	return t, nil
}

// Vivo arma el mundo vivo (A-0009), con el paso de su archivo.
func (m *Mundo) Vivo() (*mundo.Vivo, error) {
	if m.PasoMs <= 0 {
		return nil, fmt.Errorf("el mundo %s no es vivo: le falta paso_minutos", m.Nombre)
	}
	return mundo.NuevoVivo(m.Mundo, m.PasoMs)
}
