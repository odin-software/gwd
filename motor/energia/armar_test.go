package energia

import (
	"strings"
	"testing"
)

// La energía lee estricto lo suyo del archivo por clases, aunque nadie más lo lea: deja pasar lo
// de notar por su nombre, y nada más.
func TestLeerConfigPorClases(t *testing.T) {
	base := `{"clases": {"liebre": {"cuerpo_dos_tercios_minutos": 25, "lista": [], "hace": {},
	  "energia": {"tope_mj": 20, "vivir_mj_dia": 1, "al_nacer": 0.5}}},
	 "entes": [{"nombre": "una", "clase": "liebre", "tamano": 2, "energia": {"tope_mj": 30}},
	  {"nombre": "otra", "clase": "liebre", "tamano": 1}]}`
	c, err := LeerConfig([]byte(base))
	if err != nil {
		t.Fatal(err)
	}
	if len(c.Entes) != 2 || c.Entes[0].Nombre != "una" || c.Entes[0].TopeMJ != 30 || c.Entes[0].AlNacer != 0.5 || c.Entes[1].TopeMJ != 20 {
		t.Fatalf("%+v", c.Entes)
	}
	for _, m := range []struct{ de, a, dice string }{
		{`"lista": [],`, `"lista": [], "alas": 2,`, `"alas" no se conoce`},
		{`"tamano": 1}`, `"tamano": 1, "edad": 3}`, `"edad" no se conoce`},
		{`"tope_mj": 30}`, `"tope": 30}`, `energia`},
		{`"entes": [`, `"otros": 1, "entes": [`, `unknown field "otros"`},
		{`"clase": "liebre", "tamano": 1`, `"clase": "zorro", "tamano": 1`, `la clase "zorro" no está`},
	} {
		_, err := LeerConfig([]byte(strings.Replace(base, m.de, m.a, 1)))
		if err == nil || !strings.Contains(err.Error(), m.dice) {
			t.Errorf("%s: %v", m.a, err)
		}
	}
}
