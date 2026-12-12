package taller

import (
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"
)

// Solo esta máquina o Tailscale, y escrita como número (D-0018).
func TestPermitida(t *testing.T) {
	for ip, bien := range map[string]bool{
		"127.0.0.1": true, "::1": true, "100.64.0.1": true, "100.127.255.254": true,
		"0.0.0.0": false, "::": false, "192.168.1.10": false, "100.128.0.1": false, "8.8.8.8": false,
	} {
		if err := Permitida(net.ParseIP(ip)); (err == nil) != bien {
			t.Errorf("%s: %v", ip, err)
		}
	}
	if Permitida(nil) == nil {
		t.Error("una IP vacía (un nombre) se aceptó")
	}
	if _, _, err := Escuchar("0.0.0.0:0"); err == nil {
		t.Error("Escuchar aceptó 0.0.0.0")
	}
}

// pedir manda la ruta tal cual, sin limpiarla (como curl --path-as-is).
func pedir(t *testing.T, h http.Handler, ruta, host, origen string) *httptest.ResponseRecorder {
	t.Helper()
	u, err := url.ParseRequestURI(ruta)
	if err != nil {
		t.Fatal(err)
	}
	r := httptest.NewRequest("GET", "/", nil)
	r.RequestURI, r.URL, r.Host = ruta, u, host
	if origen != "" {
		r.Header.Set("Origin", origen)
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

// La guardia deja pasar los nombres de esta máquina y los que se le dan, en cualquier puerto, y
// contesta 403 a los demás, por Host o por Origin.
func TestGuardia(t *testing.T) {
	bien := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusOK) })
	h := Guardia(bien, "100.101.102.103", "mimir-falso.tail.ts.net.", "")
	casos := []struct {
		host, origen string
		codigo       int
	}{
		{"127.0.0.1:8124", "", 200},
		{"localhost:8124", "http://localhost:8123", 200},
		{"[::1]:8124", "", 200},
		{"100.101.102.103:8124", "http://mimir-falso.tail.ts.net:8123", 200},
		{"MIMIR-FALSO.tail.ts.net.:8124", "", 200},
		{"otro.ejemplo.com", "", 403},
		{"127.0.0.1:8124", "https://otro.ejemplo.com", 403},
	}
	for _, c := range casos {
		w := pedir(t, h, "/estado", c.host, c.origen)
		if w.Code != c.codigo {
			t.Errorf("Host %q, Origin %q: %d, esperaba %d", c.host, c.origen, w.Code, c.codigo)
		}
		if c.codigo == 200 && c.origen != "" && w.Header().Get("Access-Control-Allow-Origin") != c.origen {
			t.Errorf("Origin %q sin Access-Control-Allow-Origin", c.origen)
		}
	}
}

// SinSubir contesta 404 a toda ruta con un tramo "..", también escrito %2e%2e o con %2f o %5c
// (v-0004); lo demás pasa.
func TestSinSubir(t *testing.T) {
	h := SinSubir(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) { w.WriteHeader(http.StatusOK) }))
	for _, ruta := range []string{
		"/motor/vista/../../CLAUDE.md",
		"/motor/vista/%2e%2e/%2e%2e/CLAUDE.md",
		"/motor/vista/..%2f..%2fCLAUDE.md",
		"/motor/vista/..%5c..%5cCLAUDE.md",
		"/demos/demo-1/../../vault/inicio.md",
	} {
		if w := pedir(t, h, ruta, "127.0.0.1", ""); w.Code != http.StatusNotFound {
			t.Errorf("%s: %d (esperaba 404)", ruta, w.Code)
		}
	}
	if w := pedir(t, h, "/motor/vista/cielo.js", "127.0.0.1", ""); w.Code != http.StatusOK {
		t.Errorf("ruta limpia: %d", w.Code)
	}
}
