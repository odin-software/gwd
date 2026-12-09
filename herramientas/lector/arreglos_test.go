package main

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"
)

func TestEnlaceSimbolicoAUnaCarpetaOculta(t *testing.T) {
	v, raiz := vaultDePrueba(t)
	if err := os.Symlink(".obsidian", filepath.Join(raiz, "obs")); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink("fuentes/el-desierto.md", filepath.Join(raiz, "atajo.md")); err != nil {
		t.Fatal(err)
	}
	for _, p := range []string{"obs/app.json", "atajo.md"} {
		if f, err := v.Abrir(p); err == nil {
			f.Close()
			t.Errorf("Abrir(%q) abrió algo por un enlace simbólico", p)
		}
	}
	if v.EsCarpeta("obs") {
		t.Errorf("EsCarpeta(obs) = true; es un enlace simbólico a .obsidian")
	}
	srv := httptest.NewServer(NuevoLector(v).Manejador())
	defer srv.Close()
	for _, p := range []string{"/f/obs/app.json", "/d/obs", "/n/atajo"} {
		res, err := http.Get(srv.URL + p)
		if err != nil {
			t.Fatal(err)
		}
		cuerpo, _ := io.ReadAll(res.Body)
		res.Body.Close()
		if res.StatusCode == http.StatusOK || strings.Contains(string(cuerpo), "app.json") {
			t.Errorf("GET %s = %d; no debía servirse", p, res.StatusCode)
		}
	}
}

func TestHTMLSueltoSaneado(t *testing.T) {
	v, _ := vaultDePrueba(t)
	ix, _ := v.Indice()
	fuente := "<meta http-equiv=\"refresh\" content=\"0;url=https://malo.example\">\n\n" +
		"Texto<br>con <sup>2</sup> y <iframe src=\"https://malo.example\"></iframe> <!-- oculto -->\n\n" +
		"<base href=\"https://malo.example/\">\n<link rel=\"stylesheet\" href=\"https://malo.example/x.css\">\n" +
		"<form action=\"https://malo.example\"></form><object></object><embed><script>alert(1)</script>\n\n" +
		"<details>\n<summary>Más</summary>\nadentro\n</details>\n\n[x](javascript:alert(1))\n"
	h := string(Pintar([]byte(fuente), "x.md", ix).HTML)
	for _, no := range []string{"<meta", "<iframe", "<base", "<link", "<form", "<object", "<embed", "<script", "oculto", "javascript:"} {
		if strings.Contains(strings.ToLower(h), no) {
			t.Errorf("salió %q en:\n%s", no, h)
		}
	}
	for _, si := range []string{"Texto<br>con <sup>2</sup>", "<details>", "<summary>Más</summary>", "&lt;meta"} {
		if !strings.Contains(h, si) {
			t.Errorf("falta %q en:\n%s", si, h)
		}
	}
}

func TestExtensionEnMayusculas(t *testing.T) {
	v, raiz := vaultDePrueba(t)
	if err := os.WriteFile(filepath.Join(raiz, "fuentes", "GRANDE.MD"), []byte("# Grande\n"), 0o644); err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(NuevoLector(v).Manejador())
	defer srv.Close()
	if b := get(t, srv.URL+"/n/fuentes/GRANDE"); !strings.Contains(b, "<title>Grande · GWD</title>") {
		t.Errorf("no salió la nota .MD:\n%s", b)
	}
	// Por nombre, en minúsculas: llega a la misma nota sin dar vueltas.
	if b := get(t, srv.URL+"/n/grande"); !strings.Contains(b, "<title>Grande · GWD</title>") {
		t.Errorf("/n/grande no llegó a la nota:\n%s", b)
	}
}

func TestPlistConRutasRaras(t *testing.T) {
	if _, err := exec.LookPath("plutil"); err != nil {
		t.Skip("sin plutil (no es una Mac)")
	}
	bin, vault, log := `/a&b/c|d/<e>/f\g/lector`, "/x & y/vault", "/l|og/gwd.log"
	salida, err := exec.Command("sh", "instalar.sh", "--plist", bin, vault, log).Output()
	if err != nil {
		t.Fatal(err)
	}
	cmd := exec.Command("plutil", "-convert", "json", "-o", "-", "-")
	cmd.Stdin = strings.NewReader(string(salida))
	j, err := cmd.Output()
	if err != nil {
		t.Fatalf("plist inválido: %v\n%s", err, salida)
	}
	var p struct {
		ProgramArguments []string
		StandardOutPath  string
	}
	if err := json.Unmarshal(j, &p); err != nil {
		t.Fatal(err)
	}
	if len(p.ProgramArguments) < 3 || p.ProgramArguments[0] != bin || p.ProgramArguments[2] != vault || p.StandardOutPath != log {
		t.Errorf("plist con rutas cambiadas: %+v", p)
	}
}
