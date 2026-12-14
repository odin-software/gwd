package energia

// Cómo lee la energía su parte del archivo de entes (A-0012).

import (
	"bytes"
	"encoding/json"
	"fmt"

	"gwd/motor/lugar"
	"gwd/motor/mundo"
)

// LeerConfig lee la configuración de la energía de su archivo. Viene de una de dos formas: la de
// siempre (Config, sin aceptar nombres que no conoce) o el archivo de entes por clases (D-0040),
// del que lee solo lo suyo: el "energia" de cada clase y, encima, el "energia" de cada ente, que
// pisa los números de su clase. Lo que es de notar lo deja pasar por su nombre; cualquier otro
// nombre, dentro o fuera de "energia", es un error.
func LeerConfig(b []byte) (Config, error) {
	var arriba map[string]json.RawMessage
	if err := json.Unmarshal(b, &arriba); err != nil {
		return Config{}, err
	}
	if _, ok := arriba["clases"]; !ok {
		var c Config
		err := mundo.JSONEstricto(b, &c)
		return c, err
	}
	var pc struct {
		Clases map[string]map[string]json.RawMessage `json:"clases"`
		Entes  []map[string]json.RawMessage          `json:"entes"`
	}
	if err := mundo.JSONEstricto(b, &pc); err != nil {
		return Config{}, err
	}
	type enteDe struct{ nombre, clase string }
	clases := map[string]json.RawMessage{}
	for n, cl := range pc.Clases {
		for k := range cl {
			if k != "energia" && !deNotarEnClase[k] {
				return Config{}, fmt.Errorf("clase %s: %q no se conoce", n, k)
			}
		}
		clases[n] = cl["energia"]
	}
	var entes []struct {
		enteDe
		energia json.RawMessage
	}
	for _, e := range pc.Entes {
		var d enteDe
		for k, v := range e {
			var err error
			switch {
			case k == "nombre":
				err = json.Unmarshal(v, &d.nombre)
			case k == "clase":
				err = json.Unmarshal(v, &d.clase)
			case k == "energia" || deNotarEnEnte[k]:
			default:
				err = fmt.Errorf("%q no se conoce", k)
			}
			if err != nil {
				return Config{}, fmt.Errorf("ente %s: %w", e["nombre"], err)
			}
		}
		entes = append(entes, struct {
			enteDe
			energia json.RawMessage
		}{d, e["energia"]})
	}
	var c Config
	for _, e := range entes {
		cl, ok := clases[e.clase]
		if !ok {
			return Config{}, fmt.Errorf("%s: la clase %q no está", e.nombre, e.clase)
		}
		var ee Ente
		for _, raw := range []json.RawMessage{cl, e.energia} {
			if len(raw) == 0 {
				continue
			}
			dec := json.NewDecoder(bytes.NewReader(raw))
			dec.DisallowUnknownFields()
			if err := dec.Decode(&ee); err != nil {
				return Config{}, fmt.Errorf("%s: energia: %w", e.nombre, err)
			}
		}
		ee.Nombre = e.nombre
		c.Entes = append(c.Entes, ee)
	}
	return c, nil
}

// Lo del archivo por clases que es de notar y reaccionar: la energía no lo lee, pero lo deja
// pasar por su nombre (como notar deja pasar "energia"). Cualquier otro nombre es un error.
var (
	deNotarEnClase = map[string]bool{"cuerpo_dos_tercios_minutos": true, "no_pasa_nunca_de": true, "alcance": true,
		"pedir": true, "margen_para_cambiar": true, "lista": true, "hace": true}
	deNotarEnEnte = map[string]bool{"tamano": true}
)

// EnUnLugar arma el sistema con las cosas del lugar, en su orden (el índice que deja notar y
// reaccionar en come_en es el del lugar).
func EnUnLugar(cfg Config, l *lugar.Lugar) (*Sistema, error) {
	var cosas []string
	for _, k := range l.Cosas {
		cosas = append(cosas, k.Nombre)
	}
	return Nuevo(cfg, cosas)
}
