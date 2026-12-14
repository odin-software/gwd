package notar

// Cómo se arma notar dentro de un mundo (A-0012): lee su parte del archivo de entes, toma la
// manera que pide la lista del mundo y el paso del mundo vivo, y revisa al construirse lo que le
// toca con el lugar y el tiempo en la mano.

import (
	"encoding/json"
	"fmt"
	"time"

	"gwd/motor/comun"
	"gwd/motor/lugar"
	delmundo "gwd/motor/mundo"
	"gwd/motor/tiempo"
)

// porClases es el archivo de entes por clases (D-0040): la lista y los números son de cada
// clase; cada ente dice de qué clase es y su tamaño (regla 5: es del ente). Lo que la clase o el
// ente traigan de otros sistemas (la energía) lo leen ellos: notar lo deja pasar.
type porClases struct {
	Clases map[string]clase `json:"clases"`
	Entes  []enteDeClase    `json:"entes"`
}

type clase struct {
	CuerpoDosTerciosMinutos float64         `json:"cuerpo_dos_tercios_minutos"`
	NoPasaNuncaDe           float64         `json:"no_pasa_nunca_de"`
	Alcance                 []string        `json:"alcance,omitempty"`
	Pedir                   Pedir           `json:"pedir"`
	MargenParaCambiar       float64         `json:"margen_para_cambiar"`
	Lista                   []Punto         `json:"lista"`
	Hace                    Hace            `json:"hace"`
	Energia                 json.RawMessage `json:"energia,omitempty"`
}

type enteDeClase struct {
	Nombre  string          `json:"nombre"`
	Clase   string          `json:"clase"`
	Tamano  float64         `json:"tamano"`
	Energia json.RawMessage `json:"energia,omitempty"`
}

// LeerConfig lee la configuración de notar de su archivo, sin aceptar nombres que no conoce. El
// archivo viene de una de dos formas: la de siempre (Config, con la lista de entes) o por clases
// ({"clases": {...}, "entes": [...]}), donde cada ente toma los números de su clase. Por clases
// no trae manera ni paso: los da el mundo (ver EnUnMundo).
func LeerConfig(b []byte) (Config, error) {
	var arriba map[string]json.RawMessage
	if err := json.Unmarshal(b, &arriba); err != nil {
		return Config{}, err
	}
	if _, ok := arriba["clases"]; !ok {
		var c Config
		if err := delmundo.JSONEstricto(b, &c); err != nil {
			return Config{}, err
		}
		for _, e := range c.Entes {
			if e.Clase != "" {
				return Config{}, fmt.Errorf("%s: clase va solo en el archivo por clases", e.Nombre)
			}
		}
		return c, nil
	}
	var pc porClases
	if err := delmundo.JSONEstricto(b, &pc); err != nil {
		return Config{}, err
	}
	var c Config
	for _, e := range pc.Entes {
		cl, ok := pc.Clases[e.Clase]
		if !ok {
			return Config{}, fmt.Errorf("%s: la clase %q no está", e.Nombre, e.Clase)
		}
		c.Entes = append(c.Entes, Ente{Nombre: e.Nombre, Clase: e.Clase, Tamano: e.Tamano, Alcance: cl.Alcance,
			CuerpoDosTerciosMinutos: cl.CuerpoDosTerciosMinutos, NoPasaNuncaDe: cl.NoPasaNuncaDe, Pedir: cl.Pedir,
			MargenParaCambiar: cl.MargenParaCambiar, Lista: cl.Lista, Hace: cl.Hace})
	}
	return c, nil
}

// EnUnMundo arma notar en un mundo:
//   - manera es la que pide la lista del mundo ("" si no pide ninguna). Si el archivo también
//     trae una, tienen que ser la misma.
//   - En la manera seguir un paso del mundo vivo es un paso de decidir: paso_segundos es el paso
//     del mundo (pasoMinutos), y el archivo puede no traerlo. Sin mundo vivo no hay manera seguir.
//   - En la manera repaso, revisa que la hora de reinicio caiga de noche todo el año con el sol
//     de t (ver revisarReinicio).
func EnUnMundo(cfg Config, manera string, pasoMinutos float64, l *lugar.Lugar, t tiempo.Config, semilla uint64) (comun.Sistema, error) {
	if manera != "" {
		if cfg.Manera != "" && cfg.Manera != manera {
			return nil, fmt.Errorf("notar: el archivo dice manera %q y el mundo pide %q", cfg.Manera, manera)
		}
		cfg.Manera = manera
	}
	if cfg.Manera == ManeraSeguir {
		if pasoMinutos <= 0 {
			return nil, fmt.Errorf("notar: la manera seguir va en un mundo vivo, con paso_minutos")
		}
		paso := pasoMinutos * 60
		if cfg.PasoSegundos != 0 && cfg.PasoSegundos != paso {
			return nil, fmt.Errorf("notar: en la manera seguir paso_segundos es el paso del mundo (%g), no %g", paso, cfg.PasoSegundos)
		}
		cfg.PasoSegundos = paso
	}
	s, err := Armar(cfg, l, semilla)
	if err != nil {
		return nil, err
	}
	if cfg.Manera != ManeraSeguir {
		if err := revisarReinicio(cfg, t); err != nil {
			return nil, err
		}
	}
	return s, nil
}

// revisarReinicio comprueba que la hora de reinicio de los entes caiga de noche todos los días
// del año, en un año normal y en uno bisiesto (el sol se repite casi igual cada año): con el sol
// por debajo de la condición de noche del primer punto de cada ente (m-0034).
// Si no, el repaso del día empezaría con los entes en el resguardo cuando su lista los tendría
// fuera, y el día saltaría a esa hora.
func revisarReinicio(cn Config, ct tiempo.Config) error {
	zona := ct.Zona()
	for _, e := range cn.Entes {
		bajo, _ := e.NocheBajoDe() // Validar ya pidió que la tenga
		for _, anio := range []int{2026, 2028} {
			for d := time.Date(anio, 1, 1, cn.ReinicioHora, 0, 0, 0, zona); d.Year() == anio; d = d.AddDate(0, 0, 1) {
				if alt, _ := tiempo.Sol(d.UnixMilli(), ct.Latitud, ct.Longitud); alt >= bajo {
					return fmt.Errorf("reinicio_hora %d no cae de noche para %s el %s (sol a %.1f grados)", cn.ReinicioHora, e.Nombre, d.Format("01-02"), alt)
				}
			}
		}
	}
	return nil
}

// Clases da la clase de cada ente, por nombre (vacía si el archivo no venía por clases).
func (c Config) Clases() map[string]string {
	m := map[string]string{}
	for _, e := range c.Entes {
		m[e.Nombre] = e.Clase
	}
	return m
}
