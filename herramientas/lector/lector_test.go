package main

import (
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

// vaultDePrueba arma un vault chico en una carpeta temporal, con un secreto afuera.
func vaultDePrueba(t *testing.T) (*Vault, string) {
	t.Helper()
	base := t.TempDir()
	raiz := filepath.Join(base, "vault")
	archivos := map[string]string{
		"inicio.md":                      "# Inicio\n\nVer [[el-desierto|el desierto]].\n",
		"fuentes/el-desierto.md":         "---\ntipo: fuente\nfecha: 2026-12-08\n---\n\n# El desierto\n\n## Un año en Tucson\n\n| Mes | Lluvia mm |\n|---|---|\n| Enero | 21 |\n\n![[foto.jpg|300]]\n\n![[foto.jpg]]\n\n[[inicio]] · [[nada-de-esto]] · [[ahora#Qué sigue]] · [[#Un año en Tucson|arriba]]\n\n[otra](../demos/demo-02/ahora.md) ![rel](../recursos/foto.jpg)\n",
		"recursos/foto.jpg":              "jpg",
		"demos/demo-02/ahora.md":         "# Ahora demo 2\n",
		"visual/demo-02/ahora.md":        "# Ahora visual demo 2\n",
		"visual/ahora.md":                "# Ahora visual\n",
		"visual/demo-02/otra.md":         "[[ahora]]\n",
		".obsidian/app.json":             "{}",
		"construccion/a/b/profunda.md":   "x",
		"construccion/notas/profunda.md": "y",
		"tabla.md":                       "| a \\| b | [[inicio\\|el inicio]] |\n|---|---|\n| 1 | 2 |\n",
	}
	for p, c := range archivos {
		completo := filepath.Join(raiz, filepath.FromSlash(p))
		if err := os.MkdirAll(filepath.Dir(completo), 0o755); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(completo, []byte(c), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	if err := os.WriteFile(filepath.Join(base, "secreto.txt"), []byte("SECRETO"), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(filepath.Join(base, "secreto.txt"), filepath.Join(raiz, "fuga.txt")); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(base, filepath.Join(raiz, "fuga-carpeta")); err != nil {
		t.Fatal(err)
	}
	v, err := AbrirVault(raiz)
	if err != nil {
		t.Fatal(err)
	}
	return v, raiz
}

func TestResolverEnlaces(t *testing.T) {
	v, _ := vaultDePrueba(t)
	ix, err := v.Indice()
	if err != nil {
		t.Fatal(err)
	}
	casos := []struct{ enlace, desde, quiere string }{
		{"el-desierto", "inicio.md", "fuentes/el-desierto.md"},
		{"El-Desierto", "inicio.md", "fuentes/el-desierto.md"}, // sin mirar mayúsculas
		{"foto.jpg", "fuentes/el-desierto.md", "recursos/foto.jpg"},
		{"fuentes/el-desierto", "visual/ahora.md", "fuentes/el-desierto.md"}, // ruta desde la raíz
		{"demo-02/ahora", "inicio.md", "demos/demo-02/ahora.md"},             // termina así; dos empatan, gana el alfabético
		{"ahora", "visual/demo-02/otra.md", "visual/demo-02/ahora.md"},       // repetido: la misma carpeta gana
		{"ahora", "inicio.md", "visual/ahora.md"},                            // repetido: la ruta más corta gana
		{"profunda", "inicio.md", "construccion/notas/profunda.md"},
		{"el-desierto.md", "inicio.md", "fuentes/el-desierto.md"},
	}
	for _, c := range casos {
		got, ok := ix.Resolver(c.enlace, c.desde)
		if !ok || got != c.quiere {
			t.Errorf("Resolver(%q, %q) = %q, %v; quiere %q", c.enlace, c.desde, got, ok, c.quiere)
		}
	}
	for _, malo := range []string{"nada-de-esto", "app.json", "fuga.txt", "secreto.txt"} {
		if got, ok := ix.Resolver(malo, "inicio.md"); ok {
			t.Errorf("Resolver(%q) = %q; no debía encontrarse", malo, got)
		}
	}
}

func TestNoSaleDelVault(t *testing.T) {
	v, _ := vaultDePrueba(t)
	srv := httptest.NewServer(NuevoLector(v).Manejador())
	defer srv.Close()

	// Directo a la función: estas rutas no pueden abrir nada.
	for _, p := range []string{"../secreto.txt", "fuentes/../../secreto.txt", ".obsidian/app.json",
		"fuga.txt", "fuga-carpeta/secreto.txt", "fuentes", "", "a\\..\\secreto.txt"} {
		if f, err := v.Abrir(p); err == nil {
			f.Close()
			t.Errorf("Abrir(%q) abrió algo", p)
		}
	}

	// Por HTTP, escribiendo la ruta sin limpiar.
	for _, p := range []string{"/f/../secreto.txt", "/f/%2e%2e/secreto.txt", "/f/fuentes/..%2f..%2fsecreto.txt",
		"/f/.obsidian/app.json", "/f/fuga.txt", "/f/fuga-carpeta/secreto.txt", "/n/..%2fsecreto",
		"/d/fuga-carpeta", "/d/.obsidian", "/d/..%2f"} {
		req, _ := http.NewRequest("GET", srv.URL+p, nil)
		req.URL.Opaque = p // que Go no limpie la ruta antes de mandarla
		res, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		cuerpo, _ := io.ReadAll(res.Body)
		res.Body.Close()
		if res.StatusCode == http.StatusOK || strings.Contains(string(cuerpo), "SECRETO") || strings.Contains(string(cuerpo), "app.json") {
			t.Errorf("GET %s = %d, %q; no debía servirse", p, res.StatusCode, cuerpo)
		}
	}

	// Lo que sí: una imagen del vault.
	res, err := http.Get(srv.URL + "/f/recursos/foto.jpg")
	if err != nil {
		t.Fatal(err)
	}
	res.Body.Close()
	if res.StatusCode != http.StatusOK {
		t.Errorf("GET /f/recursos/foto.jpg = %d", res.StatusCode)
	}

	// La lista de la raíz no muestra .obsidian ni los enlaces simbólicos.
	cuerpo := get(t, srv.URL+"/d/")
	for _, no := range []string{".obsidian", "fuga"} {
		if strings.Contains(cuerpo, no) {
			t.Errorf("la carpeta raíz muestra %q", no)
		}
	}
}

func TestPintarTablaEImagen(t *testing.T) {
	v, _ := vaultDePrueba(t)
	ix, _ := v.Indice()
	fuente, err := v.Leer("fuentes/el-desierto.md")
	if err != nil {
		t.Fatal(err)
	}
	n := Pintar(fuente, "fuentes/el-desierto.md", ix)
	h := string(n.HTML)
	quiere := []string{
		`<div class="tabla"><table>`,
		`<th>Lluvia mm</th>`,
		`<td>21</td>`,
		`</table></div>`,
		`<img src="/f/recursos/foto.jpg" alt="foto.jpg" width="300" loading="lazy">`,
		`<img src="/f/recursos/foto.jpg" alt="foto.jpg" loading="lazy">`,
		`<a href="/n/inicio" class="interno">inicio</a>`,
		`class="roto">nada-de-esto</a>`,
		`<a href="/n/visual/ahora#qu%C3%A9-sigue" class="interno">ahora › Qué sigue</a>`,
		`<a href="#un-a%C3%B1o-en-tucson" class="interno">arriba</a>`,
		`<h2 id="un-año-en-tucson">`,
		`<a href="/n/demos/demo-02/ahora">otra</a>`,
		`<img src="/f/recursos/foto.jpg" alt="rel">`,
	}
	for _, q := range quiere {
		if !strings.Contains(h, q) {
			t.Errorf("falta %s en:\n%s", q, h)
		}
	}
	if strings.Contains(h, "tipo: fuente") {
		t.Errorf("el frontmatter salió en el cuerpo")
	}
	if n.Titulo != "El desierto" || len(n.Propiedades) != 2 || n.Propiedades[0] != (Propiedad{"tipo", "fuente"}) {
		t.Errorf("título %q, propiedades %v", n.Titulo, n.Propiedades)
	}

	// Un enlace con alias dentro de una tabla se escribe [[nota\|texto]].
	fuente, _ = v.Leer("tabla.md")
	h = string(Pintar(fuente, "tabla.md", ix).HTML)
	if !strings.Contains(h, `<a href="/n/inicio" class="interno">el inicio</a>`) {
		t.Errorf("el enlace en la tabla salió mal:\n%s", h)
	}
}

func TestPaginaDeLaNota(t *testing.T) {
	v, _ := vaultDePrueba(t)
	srv := httptest.NewServer(NuevoLector(v).Manejador())
	defer srv.Close()

	cuerpo := get(t, srv.URL+"/n/fuentes/el-desierto")
	for _, q := range []string{"<title>El desierto · GWD</title>", `<div class="tabla">`, "Propiedades", "abrir en Obsidian"} {
		if !strings.Contains(cuerpo, q) {
			t.Errorf("falta %q en la página", q)
		}
	}

	// Por nombre lleva a la ruta completa; / lleva a inicio.
	cliente := &http.Client{CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse }}
	for desde, hacia := range map[string]string{"/n/el-desierto": "/n/fuentes/el-desierto", "/": "/n/inicio", "/n/fuentes": "/d/fuentes"} {
		res, err := cliente.Get(srv.URL + desde)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		if res.StatusCode != http.StatusFound || res.Header.Get("Location") != hacia {
			t.Errorf("GET %s = %d → %q; quiere %q", desde, res.StatusCode, res.Header.Get("Location"), hacia)
		}
	}

	if b := get(t, srv.URL+"/buscar?q=desierto"); !strings.Contains(b, `href="/n/fuentes/el-desierto"`) {
		t.Errorf("la búsqueda no encontró la nota:\n%s", b)
	}
	if b := get(t, srv.URL+"/buscar?q=tucson"); !strings.Contains(b, "En el texto") {
		t.Errorf("la búsqueda en el texto no encontró nada:\n%s", b)
	}
}

func TestGuardiaDeNombre(t *testing.T) {
	v, _ := vaultDePrueba(t)
	srv := httptest.NewServer(NuevoLector(v, "100.97.89.53", "rambo-studio.taila7c6cd.ts.net.").Manejador())
	defer srv.Close()
	for host, quiere := range map[string]int{
		"127.0.0.1:8125":                      http.StatusOK,
		"rambo-studio.taila7c6cd.ts.net:8125": http.StatusOK,
		"100.97.89.53:8125":                   http.StatusOK,
		"malo.example.com":                    http.StatusForbidden,
	} {
		req, _ := http.NewRequest("GET", srv.URL+"/n/inicio", nil)
		req.Host = host
		res, err := http.DefaultClient.Do(req)
		if err != nil {
			t.Fatal(err)
		}
		res.Body.Close()
		if res.StatusCode != quiere {
			t.Errorf("Host %s = %d; quiere %d", host, res.StatusCode, quiere)
		}
	}
}

func TestDondeSePuedeEscuchar(t *testing.T) {
	for _, ip := range []string{"127.0.0.1", "::1", "100.97.89.53", "100.64.0.1", "100.127.255.254"} {
		if err := permitida(net.ParseIP(ip)); err != nil {
			t.Errorf("%s debía permitirse: %v", ip, err)
		}
	}
	for _, ip := range []string{"0.0.0.0", "::", "192.168.1.8", "100.128.0.1", "100.63.255.255", "8.8.8.8", "fd7a:115c:a1e0::1", "nombre"} {
		if err := permitida(net.ParseIP(ip)); err == nil {
			t.Errorf("%s no debía permitirse", ip)
		}
	}
	for _, d := range []string{"0.0.0.0:0", ":0", "[::]:0", "localhost:0", "192.168.1.8:0"} {
		if ln, _, err := escucharEn(d); err == nil {
			ln.Close()
			t.Errorf("escucharEn(%q) debía negarse", d)
		}
	}
	ln, host, err := escucharEn("127.0.0.1:0")
	if err != nil || host != "127.0.0.1" {
		t.Fatalf("escucharEn(127.0.0.1:0) = %v, %v", host, err)
	}
	ln.Close()
}

func TestLeerEstadoTailscale(t *testing.T) {
	ts, err := leerEstadoTailscale([]byte(`{"BackendState":"Running","Self":{"DNSName":"rambo-studio.taila7c6cd.ts.net.","TailscaleIPs":["fd7a:115c:a1e0::4301:598e","100.97.89.53"]}}`))
	if err != nil || ts.IP != "100.97.89.53" || ts.Nombre != "rambo-studio.taila7c6cd.ts.net" {
		t.Errorf("= %+v, %v", ts, err)
	}
	if _, err := leerEstadoTailscale([]byte(`{"BackendState":"Stopped","Self":{"TailscaleIPs":["100.97.89.53"]}}`)); err == nil {
		t.Errorf("Tailscale apagado debía dar error")
	}
}

func get(t *testing.T, u string) string {
	t.Helper()
	res, err := http.Get(u)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	b, _ := io.ReadAll(res.Body)
	if res.StatusCode != http.StatusOK {
		t.Fatalf("GET %s = %d: %s", u, res.StatusCode, b)
	}
	return string(b)
}
