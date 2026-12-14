package servidor

import (
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"testing"
)

// motor/vista/flujo.js (V-0011) se prueba con node; si no hay node, se salta.
func TestFlujoVisibleJS(t *testing.T) {
	node, err := exec.LookPath("node")
	if err != nil {
		home, _ := os.UserHomeDir()
		vs, _ := filepath.Glob(filepath.Join(home, ".nvm", "versions", "node", "v*", "bin", "node"))
		if len(vs) == 0 {
			t.Skip("no hay node")
		}
		sort.Slice(vs, func(i, j int) bool { return versionMenor(vs[i], vs[j]) })
		node = vs[len(vs)-1]
	}
	c := exec.Command(node, "--test", filepath.Join("..", "motor", "vista", "pruebas", "flujo.prueba.mjs"))
	if out, err := c.CombinedOutput(); err != nil {
		t.Fatalf("%v\n%s", err, out)
	}
}

// flujo.js se sirve; su prueba, no.
func TestFlujoSeSirve(t *testing.T) {
	h := nuevo(t, false)
	if w := pedir(h, "GET", "/motor/vista/flujo.js", nil); w.Code != 200 {
		t.Errorf("flujo.js: %d", w.Code)
	}
	if w := pedir(h, "GET", "/motor/vista/pruebas/flujo.prueba.mjs", nil); w.Code != 404 {
		t.Errorf("la prueba se sirve: %d", w.Code)
	}
}
