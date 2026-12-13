package lugar

import (
	"testing"
	"testing/fstest"
)

// El área de una mata es del lugar desde la versión 2 del contrato del Demo 3 (m-0033). Una mata
// la lleva mayor que 0; una cosa que no es mata puede no traerla, como todas las de los lugares
// de antes; ninguna la trae negativa.
func TestArea(t *testing.T) {
	fsys := fstest.MapFS{
		"antes.json":    {Data: []byte(`{"cosas":[{"nombre":"a","caben":1,"mira":0,"inclinacion":0}]}`)},
		"mata.json":     {Data: []byte(`{"cosas":[{"nombre":"m","clase":"mata","area":95,"caben":3,"mira":0,"inclinacion":0}]}`)},
		"sin-area.json": {Data: []byte(`{"cosas":[{"nombre":"m","clase":"mata","caben":3,"mira":0,"inclinacion":0}]}`)},
		"negativa.json": {Data: []byte(`{"cosas":[{"nombre":"s","clase":"sombra","area":-1,"caben":1,"mira":0,"inclinacion":0}]}`)},
	}
	if l, err := LeerDe(fsys, "antes.json"); err != nil || l.Cosas[0].Area != 0 {
		t.Fatalf("un lugar sin área: %v", err)
	}
	if l, err := LeerDe(fsys, "mata.json"); err != nil || l.Cosas[0].Area != 95 {
		t.Fatalf("una mata con área: %v", err)
	}
	for _, r := range []string{"sin-area.json", "negativa.json"} {
		if _, err := LeerDe(fsys, r); err == nil {
			t.Fatalf("%s se aceptó", r)
		}
	}
}
