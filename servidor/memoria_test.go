package servidor

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

// A-0009, punto 2 (a-0014): una memoria dañada hace que ese mundo no arranque, y el archivo queda
// como estaba. Los demás demos siguen.
func TestMemoriaDanada(t *testing.T) {
	dir := t.TempDir()
	ruta := filepath.Join(dir, memoria3)
	malo := []byte(`{"memoria": {"valores": {"cosa:mata-01:verde": "mucho"}}}`)
	if err := os.WriteFile(ruta, malo, 0o600); err != nil {
		t.Fatal(err)
	}
	s, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if w := pedir(s, "GET", "/demos/demo-3/estado", nil); w.Code != 503 {
		t.Fatalf("el Demo 3 con la memoria dañada da %d", w.Code)
	}
	if w := pedir(s, "GET", "/demos/demo-2/estado", nil); w.Code != 200 {
		t.Fatalf("el Demo 2 da %d", w.Code)
	}
	s.Cerrar()
	if b, _ := os.ReadFile(ruta); !bytes.Equal(b, malo) {
		t.Fatal("se tocó el archivo dañado")
	}
	// Y no deja archivos a medias en la carpeta.
	if es, _ := os.ReadDir(dir); len(es) != 1 {
		t.Fatalf("la carpeta tiene %d archivos", len(es))
	}
}

// Al cerrar, gwd guarda la memoria del Demo 3, y al volver a arrancar sigue desde ella. Los demos
// 1 y 2 no guardan nada.
func TestGuardaYSigue(t *testing.T) {
	dir := t.TempDir()
	s, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if w := pedir(s, "GET", "/demos/demo-3/estado", nil); w.Code != 200 {
		t.Fatalf("el Demo 3 da %d", w.Code)
	}
	if w := pedir(s, "GET", "/demos/demo-3/", nil); w.Code != 200 {
		t.Fatalf("la página del Demo 3 da %d", w.Code)
	}
	s.Cerrar()
	es, _ := os.ReadDir(dir)
	if len(es) != 1 || es[0].Name() != memoria3 {
		t.Fatalf("en la carpeta de la memoria hay %v", es)
	}
	antes, _ := os.ReadFile(filepath.Join(dir, memoria3))
	s2, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if s2.d3 == nil {
		t.Fatal("no arrancó desde la memoria")
	}
	ahora, _ := s2.d3.Memoria()
	s2.Cerrar()
	if len(ahora) == 0 || len(antes) == 0 {
		t.Fatal("memoria vacía")
	}
}

// Recargar en -local: el hijo de antes guarda y congela antes de que el nuevo lea, aunque el reloj
// esté en pausa; al cerrarse, el de antes no pisa lo que guardó el nuevo.
func TestRecargarNoVuelveAtras(t *testing.T) {
	dir := t.TempDir()
	viejo, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if w := pedir(viejo, "POST", "/demos/demo-3/orden", nil); w.Code != 200 { // pausar
		t.Fatalf("pausar da %d", w.Code)
	}
	viejo.d3.Renacer(1800000000000) // otro instante que el de nacer
	viejo.Congelar()
	nuevo, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	m1, _ := viejo.d3.Memoria()
	m2, _ := nuevo.d3.Memoria()
	if !bytes.Equal(m1, m2) {
		t.Fatal("el nuevo no siguió desde la memoria del de antes")
	}
	nuevo.d3.Renacer(1800000600000)
	despues, _ := os.ReadFile(filepath.Join(dir, memoria3))
	viejo.Cerrar()
	if ahora, _ := os.ReadFile(filepath.Join(dir, memoria3)); !bytes.Equal(ahora, despues) {
		t.Fatal("el de antes, al cerrarse, pisó la memoria del nuevo")
	}
	nuevo.Cerrar()
}
