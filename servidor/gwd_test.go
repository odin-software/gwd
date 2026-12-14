package servidor

import (
	"bufio"
	"fmt"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"testing/fstest"
	"time"
)

// repo es el repositorio de verdad (las configuraciones y las vistas), con una landing de
// mentira encima: así la prueba no depende de haber corrido pnpm build.
type capas []fs.FS

func (c capas) Open(n string) (fs.File, error) {
	var err error
	for _, f := range c {
		var a fs.File
		if a, err = f.Open(n); err == nil {
			return a, nil
		}
	}
	return nil, err
}

func repo() fs.FS {
	return capas{fstest.MapFS{
		"landing/dist/index.html":          {Data: []byte("<!doctype html><html><head>\n<title>GWD</title></head><body><p>hola</p></body></html>")},
		"landing/dist/assets/index-ab1.js": {Data: []byte("console.log(1)")},
		"landing/dist/notas.md":            {Data: []byte("# del vault")},
		"landing/dist/dias/x.csv":          {Data: []byte("a,b")},
		// La visita (A-0010), de mentira mientras visual no la compile.
		"landing/dist/mundos/index.html":         {Data: []byte("<!doctype html><html><head></head><body>catálogo</body></html>")},
		"landing/dist/mundos/lectura/index.html": {Data: []byte("<!doctype html><html><head></head><body>lectura</body></html>")},
		"demos/demo-01/vista/lectura.json":       {Data: []byte(`{"fichas":[]}`)},
		"demos/demo-01/vista/mundo.webp":         {Data: []byte("RIFF....WEBP")},
		"demos/demo-03/vista/mundo.jpg":          {Data: []byte("\xff\xd8\xff")},
	}, os.DirFS("..")}
}

// sin esconde unos archivos del repositorio, para probar lo que pasa cuando faltan sin depender de
// qué demo los tiene hoy.
type sin struct {
	fs.FS
	nombres map[string]bool
}

func (s sin) Open(n string) (fs.File, error) {
	if s.nombres[n] {
		return nil, &fs.PathError{Op: "open", Path: n, Err: fs.ErrNotExist}
	}
	return s.FS.Open(n)
}

func nuevo(t *testing.T, local bool) http.Handler {
	t.Helper()
	return nuevoCon(t, repo(), local)
}

func nuevoCon(t *testing.T, fsys fs.FS, local bool) http.Handler {
	t.Helper()
	s, err := Nuevo(fsys, Opciones{Local: local, Oculto: true, Hosts: []string{"gwd.systems", "100.101.102.103", "mimir-falso.tail.ts.net"}})
	if err != nil {
		t.Fatal(err)
	}
	return s
}

func pedir(h http.Handler, metodo, ruta string, cab map[string]string) *httptest.ResponseRecorder {
	var cuerpo *strings.Reader
	if metodo == "POST" {
		cuerpo = strings.NewReader(`{"orden":"pausar"}`)
	} else {
		cuerpo = strings.NewReader("")
	}
	r := httptest.NewRequest(metodo, ruta, cuerpo)
	r.Host = "127.0.0.1:8120"
	if metodo == "POST" {
		r.Header.Set("Content-Type", "application/json")
	}
	for k, v := range cab {
		if k == "Host" {
			r.Host = v
		} else {
			r.Header.Set(k, v)
		}
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

// Las rutas de A-0008, y nada más.
func TestRutas(t *testing.T) {
	h := nuevo(t, false)
	bien := []string{"/", "/assets/index-ab1.js", "/robots.txt", "/demos/demo-1/", "/demos/demo-2/", "/demos/demo-1/main.js",
		"/demos/demo-1/lugar.json", "/demos/demo-2/lugar.json", "/demos/demo-3/", "/demos/demo-3/lugar.json", "/demos/demo-3/estado", "/motor/vista/cielo.js", "/demos/demo-1/estado", "/demos/demo-2/estado",
		"/demos/demo-1/dia?fecha=2026-08-15", "/demos/demo-1/dia-cerca?fecha=2026-08-15", "/mundos/lugares.json"}
	for _, ruta := range bien {
		if w := pedir(h, "GET", ruta, nil); w.Code != 200 {
			t.Errorf("%s: %d", ruta, w.Code)
		}
	}
	mal := []string{"/notas.md", "/dias/x.csv", "/CLAUDE.md", "/vault/inicio.md", "/demos/", "/demos/demo-1/LEEME.md",
		"/demos/demo-1/servir.sh", "/demos/demo-2/prueba-lagartos.html", "/demos/demo-2/herramientas/lugar.py",
		"/demos/demo-2/pruebas/cielo/x.png", "/demos/demo-1/contrato/dia-de-ejemplo.csv",
		"/motor/vista/servir.py", "/motor/go.mod", "/demos/demo-01/sim/config/mojarse.json", "/servidor/go.mod",
		"/motor/vista/%2e%2e/%2e%2e/CLAUDE.md", "/demos/demo-1/..%2f..%2fCLAUDE.md", "/__gwd/recarga",
		// El Demo 2 ya no sirve días enteros (a-0018), tampoco con un paso que en público no vale.
		"/demos/demo-2/dia?fecha=2026-01-15", "/demos/demo-2/dia-cerca?fecha=2026-01-15",
		"/demos/demo-2/dia-cosas?fecha=2026-01-15", "/demos/demo-2/dia-entes?fecha=2026-01-15",
		"/demos/demo-2/dia-entes?fecha=2026-01-15&paso=4", "/demos/demo-3/dia?fecha=2026-01-15&paso=1"}
	for _, ruta := range mal {
		if w := pedir(h, "GET", ruta, nil); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d (esperaba 404)", ruta, w.Code)
		}
	}
	if w := pedir(h, "GET", "/demos/demo-1", nil); w.Code != http.StatusMovedPermanently || w.Header().Get("Location") != "/demos/demo-1/" {
		t.Errorf("/demos/demo-1 sin barra: %d %q", w.Code, w.Header().Get("Location"))
	}
	w := pedir(h, "GET", "/robots.txt", nil)
	if !strings.Contains(w.Body.String(), "Disallow: /") || w.Header().Get("X-Robots-Tag") == "" {
		t.Errorf("oculto: %q %v", w.Body, w.Header())
	}
	if w := pedir(h, "GET", "/assets/index-ab1.js", nil); !strings.Contains(w.Header().Get("Cache-Control"), "immutable") {
		t.Errorf("assets sin caché larga: %v", w.Header())
	}
}

// robots.txt y el sitemap (a-0021): en público, robots deja entrar y nombra el sitemap; con Oculto,
// Disallow. El sitemap sale siempre, con las cinco páginas que se leen y nada de /demos/.
func TestRobotsYSitemap(t *testing.T) {
	publico, err := Nuevo(repo(), Opciones{Hosts: []string{"gwd.systems"}})
	if err != nil {
		t.Fatal(err)
	}
	oculto := nuevo(t, false)
	local := nuevo(t, true)

	w := pedir(publico, "GET", "/robots.txt", nil)
	if w.Code != 200 || w.Header().Get("Content-Type") != "text/plain; charset=utf-8" ||
		w.Body.String() != "User-agent: *\nAllow: /\nSitemap: https://gwd.systems/sitemap.xml\n" {
		t.Errorf("robots público: %d %q %q", w.Code, w.Header().Get("Content-Type"), w.Body)
	}
	if w.Header().Get("X-Robots-Tag") != "" || w.Header().Get("Cache-Control") != "no-cache" {
		t.Errorf("robots público, cabeceras: %v", w.Header())
	}
	w = pedir(oculto, "GET", "/robots.txt", nil)
	if w.Code != 200 || w.Body.String() != "User-agent: *\nDisallow: /\n" {
		t.Errorf("robots oculto: %d %q", w.Code, w.Body)
	}

	sitemap := `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://gwd.systems/</loc></url>
  <url><loc>https://gwd.systems/mundos/</loc></url>
  <url><loc>https://gwd.systems/mundos/santo-domingo/</loc></url>
  <url><loc>https://gwd.systems/mundos/tucson/</loc></url>
  <url><loc>https://gwd.systems/mundos/fogg-dam/</loc></url>
</urlset>
`
	for nombre, h := range map[string]http.Handler{"público": publico, "oculto": oculto, "local": local} {
		w := pedir(h, "GET", "/sitemap.xml", nil)
		if w.Code != 200 || w.Header().Get("Content-Type") != "application/xml" || w.Body.String() != sitemap {
			t.Errorf("sitemap %s: %d %q\n%s", nombre, w.Code, w.Header().Get("Content-Type"), w.Body)
		}
		if strings.Contains(w.Body.String(), "/demos/") || strings.Count(w.Body.String(), "<loc>") != 5 {
			t.Errorf("sitemap %s: no son las cinco páginas", nombre)
		}
	}
	if w := pedir(publico, "HEAD", "/sitemap.xml", nil); w.Code != 200 || w.Body.Len() != 0 {
		t.Errorf("HEAD sitemap: %d %d", w.Code, w.Body.Len())
	}
	if w := pedir(publico, "POST", "/robots.txt", nil); w.Code != http.StatusMethodNotAllowed {
		t.Errorf("POST robots: %d", w.Code)
	}
}

// La visita (A-0010, a-0017): /mundos/ y /mundos/<lugar>/ salen de la landing; cada demo sirve
// su lectura.json y su imagen. Lo demás bajo /mundos/ da 404.
func TestVisita(t *testing.T) {
	// El Demo 2 sin su lectura ni su imagen: un demo cuya visita todavía no está.
	h := nuevoCon(t, sin{repo(), map[string]bool{"demos/demo-02/vista/lectura.json": true,
		"demos/demo-02/vista/mundo.webp": true, "demos/demo-02/vista/mundo.png": true, "demos/demo-02/vista/mundo.jpg": true}}, false)
	for ruta, cuerpo := range map[string]string{
		"/mundos/":                   "catálogo",
		"/mundos/santo-domingo/":     "lectura",
		"/mundos/tucson/":            "lectura",
		"/mundos/fogg-dam/":          "lectura",
		"/demos/demo-1/lectura.json": `{"fichas":[]}`,
		"/demos/demo-1/mundo.webp":   "RIFF....WEBP",
		"/demos/demo-3/mundo.jpg":    "\xff\xd8\xff",
	} {
		w := pedir(h, "GET", ruta, nil)
		if w.Code != 200 || !strings.Contains(w.Body.String(), cuerpo) {
			t.Errorf("%s: %d %.80q", ruta, w.Code, w.Body)
			continue
		}
		// Como la landing: sin caché larga y sin indexar mientras Oculto.
		if w.Header().Get("Cache-Control") != "no-cache" || w.Header().Get("X-Robots-Tag") == "" {
			t.Errorf("%s: cabeceras %v", ruta, w.Header())
		}
	}
	if ct := pedir(h, "GET", "/demos/demo-1/mundo.webp", nil).Header().Get("Content-Type"); ct != "image/webp" {
		t.Errorf("mundo.webp: Content-Type %q", ct)
	}
	mal := []string{"/mundos/lectura/", "/mundos/lectura/index.html", "/mundos/inventado/", "/mundos/index.html",
		"/mundos/santo-domingo/index.html", "/mundos/santo-domingo/x/", "/mundos/tucson/lectura.json",
		"/mundos/Tucson/", "/mundos/demo-1/",
		// Archivos de la visita que todavía no están, y nada más de la vista.
		"/demos/demo-2/lectura.json", "/demos/demo-2/mundo.webp", "/demos/demo-1/mundo.gif", "/demos/demo-1/mundo.jpeg",
		"/demos/demo-1/otro.json", "/demos/demo-1/pruebas/lectura.json"}
	for _, ruta := range mal {
		if w := pedir(h, "GET", ruta, nil); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d (esperaba 404)", ruta, w.Code)
		}
	}
	for desde, hacia := range map[string]string{"/mundos": "/mundos/", "/mundos/fogg-dam": "/mundos/fogg-dam/"} {
		if w := pedir(h, "GET", desde, nil); w.Code != http.StatusMovedPermanently || w.Header().Get("Location") != hacia {
			t.Errorf("%s sin barra: %d %q", desde, w.Code, w.Header().Get("Location"))
		}
	}
	if w := pedir(h, "GET", "/mundos/inventado", nil); w.Code != http.StatusNotFound {
		t.Errorf("/mundos/inventado sin barra: %d", w.Code)
	}
	// En local la lectura lleva lo de local, como cualquier página.
	if b := pedir(nuevo(t, true), "GET", "/mundos/tucson/", nil).Body.String(); !strings.Contains(b, scriptLocal) {
		t.Errorf("lectura en local sin GWD_LOCAL: %s", b)
	}
	// La lista de lugares (A-0011, punto 4), como las otras rutas de /mundos/.
	w := pedir(h, "GET", "/mundos/lugares.json", nil)
	if w.Code != 200 || w.Body.String() != `[{"lugar":"santo-domingo","demo":1},{"lugar":"tucson","demo":2},{"lugar":"fogg-dam","demo":3}]` {
		t.Errorf("lugares.json: %d %s", w.Code, w.Body)
	}
	if w.Header().Get("Content-Type") != "application/json" || w.Header().Get("Cache-Control") != "no-cache" || w.Header().Get("X-Robots-Tag") == "" {
		t.Errorf("lugares.json: cabeceras %v", w.Header())
	}
	if w := pedir(h, "POST", "/mundos/lugares.json", nil); w.Code != http.StatusMethodNotAllowed {
		t.Errorf("POST lugares.json: %d", w.Code)
	}
	if w := pedir(nuevo(t, true), "GET", "/mundos/lugares.json", nil); w.Header().Get("Cache-Control") != "no-store" {
		t.Errorf("lugares.json en local: %v", w.Header())
	}
	// Cada lugar enmarca un demo que existe.
	for _, l := range lugares {
		if w := pedir(h, "GET", "/demos/"+l.Demo+"/lugar.json", nil); w.Code != 200 {
			t.Errorf("%s: /demos/%s/ no existe (%d)", l.Nombre, l.Demo, w.Code)
		}
	}
}

// Sin -local no hay órdenes (404, no 403), ni recarga, ni nada agregado a la página.
func TestPublicoNoTieneOrden(t *testing.T) {
	h := nuevo(t, false)
	for _, d := range []string{"demo-1", "demo-2", "demo-3"} {
		for _, m := range []string{"POST", "OPTIONS"} {
			if w := pedir(h, m, "/demos/"+d+"/orden", nil); w.Code != http.StatusNotFound {
				t.Errorf("%s /demos/%s/orden: %d", m, d, w.Code)
			}
		}
	}
	// Un día cada minuto es caro: en público el paso más fino es PasoMinimo; en local, 1.
	for ruta, codigo := range map[string]int{"/demos/demo-1/dia?fecha=2026-08-15&paso=1": 400,
		"/demos/demo-1/dia-cerca?fecha=2026-08-15&paso=4": 400, "/demos/demo-1/dia-cerca?fecha=2026-08-15&paso=5": 200,
		"/demos/demo-1/dia-cerca?fecha=2026-08-15": 200} {
		if w := pedir(h, "GET", ruta, nil); w.Code != codigo {
			t.Errorf("%s: %d, esperaba %d", ruta, w.Code, codigo)
		}
	}
	if w := pedir(nuevo(t, true), "GET", "/demos/demo-1/dia?fecha=2026-08-15&paso=1", nil); w.Code != 200 {
		t.Errorf("paso=1 en local: %d", w.Code)
	}
	if b := pedir(h, "GET", "/", nil).Body.String(); strings.Contains(b, "GWD_LOCAL") || strings.Contains(b, "__gwd") {
		t.Errorf("en público la página trae lo de local: %s", b)
	}
}

// Con -local: órdenes, GWD_LOCAL al principio del head y la recarga al final del body.
func TestLocal(t *testing.T) {
	s, err := Nuevo(repo(), Opciones{Local: true})
	if err != nil {
		t.Fatal(err)
	}
	for _, d := range []string{"demo-1", "demo-2"} {
		// La landing en / manda órdenes a los demos: mismo host.
		if w := pedir(s, "POST", "/demos/"+d+"/orden", map[string]string{"Origin": "http://127.0.0.1:8120"}); w.Code != 200 {
			t.Errorf("orden a %s: %d %s", d, w.Code, w.Body)
		}
	}
	for _, ruta := range []string{"/", "/demos/demo-1/", "/demos/demo-2/"} {
		b := pedir(s, "GET", ruta, nil).Body.String()
		i, j := strings.Index(b, scriptLocal), strings.Index(b, "<script")
		if i < 0 || i != j || !strings.Contains(b, scriptRecarga(s.vuelta())+"</body>") {
			t.Errorf("%s: falta lo de local en su sitio: %.300s", ruta, b)
		}
	}
	if !strings.HasPrefix(string(s.conLocal([]byte("<p>sin head"))), scriptLocal) {
		t.Error("sin <head>, GWD_LOCAL va al principio")
	}

	// La recarga: una página escucha y le llega el aviso.
	srv := httptest.NewServer(s)
	defer srv.Close()
	r, err := http.Get(srv.URL + "/__gwd/recarga")
	if err != nil {
		t.Fatal(err)
	}
	defer r.Body.Close()
	lec := bufio.NewReader(r.Body)
	if l, _ := lec.ReadString('\n'); !strings.HasPrefix(l, "retry:") {
		t.Fatalf("primero va retry: %q", l)
	}
	// Al abrir, la vuelta con la que se sirvieron las páginas.
	antes := s.vuelta()
	if ev := leerEvento(t, lec); ev != "event: gwd\ndata: "+antes+"\n" {
		t.Fatalf("al abrir va la vuelta %q: %q", antes, ev)
	}
	listo := make(chan string, 1)
	go func() { listo <- leerEvento(t, lec) }()
	time.Sleep(50 * time.Millisecond)
	s.Recargar()
	select {
	case l := <-listo:
		if l != "data: recarga\n" {
			t.Errorf("aviso: %q", l)
		}
	case <-time.After(3 * time.Second):
		t.Fatal("no llegó la recarga")
	}
	// Después de recargar, la vuelta es otra: una página que estaba oculta recarga al volver, y
	// una que se sirve ahora la trae escrita.
	if s.vuelta() == antes {
		t.Error("la vuelta no cambió al recargar")
	}
	if b := pedir(s, "GET", "/demos/demo-1/", nil).Body.String(); !strings.Contains(b, fmt.Sprintf("const v=%q", s.vuelta())) {
		t.Errorf("la página no trae la vuelta nueva: %.300s", b)
	}
	// Otro gwd (un hijo nuevo) tiene otra vuelta aunque no haya recargado.
	otro, err := Nuevo(repo(), Opciones{Local: true})
	if err != nil {
		t.Fatal(err)
	}
	if otro.vuelta() == antes {
		t.Error("dos gwd con la misma vuelta")
	}
}

// El script de la recarga, como texto: la página que se sirve lo trae, en público no, y trae lo
// que hace falta para soltar la conexión al ocultarse y no abrirla en un marco del sitio.
func TestScriptRecarga(t *testing.T) {
	sc := scriptRecarga("abc.1")
	for _, debe := range []string{
		`const v="abc.1"`,
		"window.top!==window", "window.top.GWD_LOCAL===true",
		"document.visibilityState==='hidden'",
		"'visibilitychange'", "'pagehide',cerrar", "'pageshow',abrir",
		"if(e||", "e.close()", "addEventListener('gwd'", "m.data!==v",
	} {
		if !strings.Contains(sc, debe) {
			t.Errorf("al script le falta %q: %s", debe, sc)
		}
	}
	if strings.Contains(sc, "onopen") {
		t.Error("abrir no debe recargar por sí solo (onopen)")
	}
	pub := nuevo(t, false)
	if b := pedir(pub, "GET", "/demos/demo-1/", nil).Body.String(); strings.Contains(b, "__gwd/recarga") {
		t.Error("en público la página trae la recarga")
	}
	if w := pedir(pub, "GET", "/__gwd/recarga", nil); w.Code != 404 {
		t.Errorf("en público /__gwd/recarga: %d", w.Code)
	}
}

// leerEvento lee un evento SSE entero (hasta la línea vacía), sin la línea vacía.
func leerEvento(t *testing.T, lec *bufio.Reader) string {
	t.Helper()
	var ev strings.Builder
	for {
		l, err := lec.ReadString('\n')
		if err != nil {
			return ev.String()
		}
		if l == "\n" {
			if ev.Len() > 0 {
				return ev.String()
			}
			continue
		}
		ev.WriteString(l)
	}
}

// La guardia de Host y Origin (motor/taller), delante de todo: en mimir el nombre es gwd.systems.
func TestHostYOrigen(t *testing.T) {
	h := nuevo(t, true)
	casos := []struct {
		host, origen string
		codigo       int
	}{
		{"127.0.0.1:8120", "", 200},
		{"localhost:8120", "http://localhost:8120", 200},
		{"gwd.systems", "", 200},
		{"gwd.systems", "https://gwd.systems", 200},
		{"100.101.102.103:8120", "", 200},
		{"Mimir-Falso.tail.ts.net.:8120", "http://mimir-falso.tail.ts.net:8120", 200},
		{"malo.example", "", 403},
		{"127.0.0.1:8120", "https://malo.example", 403},
		{"127.0.0.1:8120", "null", 403},
	}
	for _, c := range casos {
		for _, m := range []string{"GET", "POST"} {
			ruta := "/demos/demo-1/estado"
			if m == "POST" {
				ruta = "/demos/demo-1/orden"
			}
			w := pedir(h, m, ruta, map[string]string{"Host": c.host, "Origin": c.origen})
			if w.Code != c.codigo {
				t.Errorf("%s %s, Host %q, Origin %q: %d, esperaba %d", m, ruta, c.host, c.origen, w.Code, c.codigo)
			}
		}
	}
}

// Qué cambio hace qué en gwd -local.
func TestClase(t *testing.T) {
	for ruta, c := range map[string]string{
		"motor/clima/clima.go":                "go",
		"servidor/gwd.go":                     "go",
		"demos/demo-02/sim/config/entes.json": "go",
		"demos/demo-01/contrato/lugar.json":   "go",
		"demos/demo-02/contrato/lugar.json":   "go",
		"demos/demo-01/vista/main.js":         "vista",
		"motor/vista/cielo.js":                "vista",
		"landing/src/main.js":                 "landing",
		"landing/index.html":                  "landing",
		"landing/LEEME.md":                    "",
		"demos/demo-01/sim/LEEME.md":          "",
	} {
		if got := clase(ruta); got != c {
			t.Errorf("%s: %q, esperaba %q", ruta, got, c)
		}
	}
}

// three.js (A-0011 punto 3): de motor/vista/three/ salen solo los archivos de la lista, los .js
// como JavaScript y la licencia como texto.
func TestThree(t *testing.T) {
	h := nuevo(t, false)
	for ruta, tipo := range map[string]string{
		"/motor/vista/three/three.module.js":              "text/javascript",
		"/motor/vista/three/three.core.js":                "text/javascript",
		"/motor/vista/three/controls/OrbitControls.js":    "text/javascript",
		"/motor/vista/three/geometries/ConvexGeometry.js": "text/javascript",
		"/motor/vista/three/math/ConvexHull.js":           "text/javascript",
		"/motor/vista/three/utils/BufferGeometryUtils.js": "text/javascript",
		"/motor/vista/three/LICENSE":                      "text/plain",
	} {
		w := pedir(h, "GET", ruta, nil)
		if w.Code != 200 || w.Body.Len() == 0 || !strings.HasPrefix(w.Header().Get("Content-Type"), tipo) {
			t.Errorf("%s: %d %q (%d bytes)", ruta, w.Code, w.Header().Get("Content-Type"), w.Body.Len())
			continue
		}
		if w.Header().Get("Cache-Control") != "no-cache" {
			t.Errorf("%s: Cache-Control %q", ruta, w.Header().Get("Cache-Control"))
		}
	}
	mal := []string{"/motor/vista/three/", "/motor/vista/three", "/motor/vista/three/index.html",
		"/motor/vista/three/otro.js", "/motor/vista/three/controls/", "/motor/vista/three/controls/MapControls.js",
		"/motor/vista/three/three.module.min.js", "/motor/vista/three/Three.module.js", "/motor/vista/three/license",
		"/motor/vista/three/controls/../three.module.js", "/motor/vista/three/%2e%2e/cielo.js",
		"/motor/vista/three/..%2f..%2f..%2fCLAUDE.md", "/motor/vista/three/../../go.mod",
		"/motor/vista/three/controls/%2e%2e/%2e%2e/%2e%2e/CLAUDE.md"}
	for _, ruta := range mal {
		if w := pedir(h, "GET", ruta, nil); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d (esperaba 404)", ruta, w.Code)
		}
	}
}
