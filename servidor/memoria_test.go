package servidor

import (
	"bytes"
	"encoding/json"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"testing/fstest"

	"gwd/motor/servir"
)

// Un Demo 3 sin lo que lee su contrato (aquí, sin crecer) para gwd al arrancar: no es memoria
// dañada, así que no se queda en 503 con los demás corriendo.
func TestDemo3MalConfiguradoNoArranca(t *testing.T) {
	b, err := os.ReadFile(filepath.Join("..", rutaDemo3))
	if err != nil {
		t.Fatal(err)
	}
	var d map[string]any
	if err := json.Unmarshal(b, &d); err != nil {
		t.Fatal(err)
	}
	var sin []any
	for _, p := range d["sistemas"].([]any) {
		if p.(map[string]any)["sistema"] != "crecer" {
			sin = append(sin, p)
		}
	}
	d["sistemas"] = sin
	if b, err = json.Marshal(d); err != nil {
		t.Fatal(err)
	}
	fsys := capas{fstest.MapFS{rutaDemo3: {Data: b}}, repo()}
	if _, err := Nuevo(fsys, Opciones{Local: true, Memoria: t.TempDir()}); err == nil || !strings.Contains(err.Error(), "Demo 3") {
		t.Fatalf("gwd arrancó con el Demo 3 sin crecer: %v", err)
	}
}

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

// conNacimiento es el repositorio con otro nacimiento en la configuración del Demo 3.
func conNacimiento(t *testing.T, nac string) fs.FS {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", rutaDemo3))
	if err != nil {
		t.Fatal(err)
	}
	var d map[string]any
	if err := json.Unmarshal(b, &d); err != nil {
		t.Fatal(err)
	}
	d["nacimiento"] = nac
	if b, err = json.Marshal(d); err != nil {
		t.Fatal(err)
	}
	return capas{fstest.MapFS{rutaDemo3: {Data: b}}, repo()}
}

func nacimientoDe(t *testing.T, ruta string) string {
	t.Helper()
	b, err := os.ReadFile(ruta)
	if err != nil {
		t.Fatal(err)
	}
	a, err := servir.LeerArchivo(b)
	if err != nil {
		t.Fatal(err)
	}
	return a.Nacimiento
}

// a-0015: cambiar el nacimiento en la configuración hace renacer el Demo 3, también al recargar
// en -local (el hijo de antes guarda con su nacimiento; el nuevo lee la configuración nueva).
// Con el mismo, sigue. No es memoria dañada: el Demo 3 contesta 200.
func TestRecargarConOtroNacimiento(t *testing.T) {
	dir := t.TempDir()
	ruta := filepath.Join(dir, memoria3)
	viejo, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if w := pedir(viejo, "POST", "/demos/demo-3/orden", nil); w.Code != 200 { // pausar
		t.Fatalf("pausar da %d", w.Code)
	}
	viejo.d3.Renacer(1800000000000) // otro instante que el de nacer, con el reloj en pausa
	viejo.Congelar()
	nac := nacimientoDe(t, ruta)
	if nac == "" {
		t.Fatal("la memoria no guardó el nacimiento")
	}

	// Mismo nacimiento: sigue.
	igual, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	m1, _ := viejo.d3.Memoria()
	m2, _ := igual.d3.Memoria()
	if !bytes.Equal(m1, m2) {
		t.Fatal("con el mismo nacimiento no siguió")
	}
	igual.Congelar()

	// Otro nacimiento: renace, contesta 200 y lo que guarda lleva el nacimiento nuevo.
	otro, err := Nuevo(conNacimiento(t, "2099-01-01"), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if otro.d3 == nil {
		t.Fatal("con otro nacimiento, el Demo 3 no arrancó")
	}
	if w := pedir(otro, "GET", "/demos/demo-3/estado", nil); w.Code != 200 {
		t.Fatalf("con otro nacimiento, el Demo 3 da %d", w.Code)
	}
	m3, _ := otro.d3.Memoria()
	if bytes.Equal(m1, m3) {
		t.Fatal("con otro nacimiento no renació")
	}
	otro.Cerrar()
	if n := nacimientoDe(t, ruta); n != "2099-01-01" {
		t.Fatalf("después de renacer, la memoria dice nacimiento %q", n)
	}
	viejo.Cerrar()
	igual.Cerrar()
	if n := nacimientoDe(t, ruta); n != "2099-01-01" {
		t.Fatalf("los de antes, al cerrarse, pisaron la memoria: %q", n)
	}
}

// a-0015: la memoria se llama demo-3.snapshot.json, para que el respaldo de mimir la tome. Si
// solo está la de nombre viejo (demo-3.json), se lee, se guarda con el nombre nuevo y después se
// borra la vieja. El archivo aparte nunca termina en .snapshot.json.
func TestMemoriaNombreViejo(t *testing.T) {
	dir := t.TempDir()
	s, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if w := pedir(s, "POST", "/demos/demo-3/orden", nil); w.Code != 200 { // pausar
		t.Fatalf("pausar da %d", w.Code)
	}
	s.d3.Renacer(1800000000000)
	antes, _ := s.d3.Memoria()
	s.Cerrar()
	// Como la dejaba gwd antes de a-0015: con el nombre viejo y sin nacimiento.
	var a map[string]any
	if err := json.Unmarshal(antes, &a); err != nil {
		t.Fatal(err)
	}
	delete(a, "nacimiento")
	vieja, _ := json.Marshal(a)
	if err := os.Rename(filepath.Join(dir, memoria3), filepath.Join(dir, memoria3Vieja)); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, memoria3Vieja), vieja, 0o600); err != nil {
		t.Fatal(err)
	}

	s2, err := Nuevo(repo(), Opciones{Local: true, Oculto: true, Memoria: dir})
	if err != nil {
		t.Fatal(err)
	}
	if s2.d3 == nil {
		t.Fatal("no arrancó desde la memoria vieja")
	}
	ahora, _ := s2.d3.Memoria()
	if !bytes.Equal(antes, ahora) {
		t.Fatal("no siguió desde la memoria de nombre viejo")
	}
	// Antes de guardar, la vieja sigue ahí: nada se borra sin que la nueva esté en el disco.
	if _, err := os.Stat(filepath.Join(dir, memoria3Vieja)); err != nil {
		t.Fatal("se borró la memoria vieja antes de guardar la nueva")
	}
	s2.Cerrar()
	es, _ := os.ReadDir(dir)
	if len(es) != 1 || es[0].Name() != memoria3 {
		t.Fatalf("en la carpeta de la memoria hay %v", es)
	}
	if b, _ := os.ReadFile(filepath.Join(dir, memoria3)); !bytes.Equal(b, antes) {
		t.Fatal("lo guardado con el nombre nuevo no es la memoria")
	}
}

// El archivo aparte de un guardado termina en .snapshot.json.tmp, que el respaldo no toma.
func TestArchivoAparte(t *testing.T) {
	dir := t.TempDir()
	if err := os.Chmod(dir, 0o500); err != nil { // sin escribir: CreateTemp falla y dice el nombre
		t.Fatal(err)
	}
	defer os.Chmod(dir, 0o700)
	err := escribirMemoria(dir, memoria3, []byte("{}"))
	if err == nil {
		t.Skip("la carpeta deja escribir (¿root?)")
	}
	if !strings.Contains(err.Error(), memoria3+".tmp") {
		t.Fatalf("el archivo aparte no termina en %s.tmp: %v", memoria3, err)
	}
}
