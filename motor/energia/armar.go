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
// pisa los números de su clase. Lo demás del archivo es de otros sistemas (notar lo lee y lo
// revisa); lo de la energía se lee sin aceptar nombres que no conoce.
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
		Clases map[string]struct {
			Energia json.RawMessage `json:"energia"`
		} `json:"clases"`
		Entes []struct {
			Nombre  string          `json:"nombre"`
			Clase   string          `json:"clase"`
			Energia json.RawMessage `json:"energia"`
		} `json:"entes"`
	}
	if err := json.Unmarshal(b, &pc); err != nil {
		return Config{}, err
	}
	var c Config
	for _, e := range pc.Entes {
		cl, ok := pc.Clases[e.Clase]
		if !ok {
			return Config{}, fmt.Errorf("%s: la clase %q no está", e.Nombre, e.Clase)
		}
		var ee Ente
		for _, raw := range []json.RawMessage{cl.Energia, e.Energia} {
			if len(raw) == 0 {
				continue
			}
			dec := json.NewDecoder(bytes.NewReader(raw))
			dec.DisallowUnknownFields()
			if err := dec.Decode(&ee); err != nil {
				return Config{}, fmt.Errorf("%s: energia: %w", e.Nombre, err)
			}
		}
		ee.Nombre = e.Nombre
		c.Entes = append(c.Entes, ee)
	}
	return c, nil
}

// EnUnLugar arma el sistema con las cosas del lugar, en su orden (el índice que deja notar y
// reaccionar en come_en es el del lugar).
func EnUnLugar(cfg Config, l *lugar.Lugar) (*Sistema, error) {
	var cosas []string
	for _, k := range l.Cosas {
		cosas = append(cosas, k.Nombre)
	}
	return Nuevo(cfg, cosas)
}
