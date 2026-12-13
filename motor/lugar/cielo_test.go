package lugar

import (
	"strings"
	"testing"
	"testing/fstest"
)

const cosa = `"cosas":[{"nombre":"a","caben":1,"mira":0,"inclinacion":0}]`

// El bloque cielo pasa entero sin revisar, con el lector estricto: un dato nuevo dentro no
// rompe la lectura, y una clave desconocida arriba sigue fallando (m-0031).
func TestCieloPasaSinRevisar(t *testing.T) {
	fsys := fstest.MapFS{
		"bien.json": {Data: []byte(`{"cielo":{"brillo":20.7,"otro":[1,2]},` + cosa + `}`)},
		"mal.json":  {Data: []byte(`{"otra":1,` + cosa + `}`)},
	}
	l, err := LeerDe(fsys, "bien.json")
	if err != nil {
		t.Fatal(err)
	}
	if !strings.Contains(string(l.Cielo), `"brillo":20.7`) {
		t.Fatalf("cielo: %s", l.Cielo)
	}
	if _, err := LeerDe(fsys, "mal.json"); err == nil {
		t.Fatal("una clave desconocida arriba debería fallar")
	}
}
