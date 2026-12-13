// Package servidor es gwd: un solo programa que sirve la landing en /, el Demo 1 en
// /demos/demo-1/ y el Demo 2 en /demos/demo-2/, cada demo corriendo vivo a la hora de su lugar
// (A-0008, D-0034). Con -local acepta órdenes y se recarga solo (local.go). Ver LEEME.md.
package servidor

import (
	"bytes"
	"fmt"
	"io/fs"
	"mime"
	"net/http"
	"path"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	armar1 "gwd/demo-01/sim/armar"
	demo1 "gwd/demo-01/sim/servidor"
	armar2 "gwd/demo-02/sim/armar"
	demo2 "gwd/demo-02/sim/servidor"
	"gwd/motor/taller"
)

// Dónde está cada cosa, con las rutas del repositorio. Lo que el binario lleva dentro
// (contenido/, ver juntar.sh) tiene las mismas rutas, así que local y público leen igual.
const (
	rutaLanding    = "landing/dist"
	rutaMotorVista = "motor/vista"
	rutaVista1     = "demos/demo-01/vista"
	rutaVista2     = "demos/demo-02/vista"
	rutaLugar1     = "demos/demo-01/contrato/lugar.json"
	rutaLugar2     = "demos/demo-02/contrato/lugar.json"
	rutaMundo1     = "demos/demo-01/sim/config/santo-domingo.json"
	rutaCosa1      = "demos/demo-01/sim/config/mojarse.json"
	rutaDemo2      = "demos/demo-02/sim/config/demo.json"
)

// Oculto: hasta el lanzamiento no se indexa (robots.txt y X-Robots-Tag). El día que Kendry diga
// "lanzamiento" se cambia a false y se hace push.
const Oculto = true

func init() {
	// No todas las máquinas traen estas en su tabla de tipos.
	_ = mime.AddExtensionType(".woff2", "font/woff2")
	_ = mime.AddExtensionType(".woff", "font/woff")
}

// Opciones de gwd.
type Opciones struct {
	Local  bool     // -local: órdenes, recarga y window.GWD_LOCAL en cada página
	Oculto bool     // no indexar
	Hosts  []string // nombres por los que se le habla, además de 127.0.0.1, localhost y ::1
}

// Servidor es gwd con sus dos demos corriendo.
type Servidor struct {
	fsys fs.FS
	op   Opciones
	h    http.Handler

	mu       sync.Mutex
	recargas map[chan struct{}]bool
}

// Nuevo arma gwd leyendo todo de fsys: el repositorio en local, lo que lleva dentro en público.
func Nuevo(fsys fs.FS, op Opciones) (*Servidor, error) {
	m1, err := armar1.CargarDe(fsys, rutaMundo1, rutaCosa1)
	if err != nil {
		return nil, fmt.Errorf("Demo 1: %w", err)
	}
	m2, err := armar2.CargarDe(fsys, rutaDemo2)
	if err != nil {
		return nil, fmt.Errorf("Demo 2: %w", err)
	}
	s := &Servidor{fsys: fsys, op: op, recargas: map[chan struct{}]bool{}}
	// Cada demo con su reloj, a la hora real: un solo "ahora" para todos los que miran.
	d1 := demo1.Nuevo(m1, taller.NuevoReloj(nil)).Manejador(op.Local)
	d2 := demo2.Nuevo(m2, taller.NuevoReloj(nil)).Manejador(op.Local)

	mux := http.NewServeMux()
	mux.Handle("/", http.HandlerFunc(s.landing))
	mux.Handle("/demos/demo-1/", s.demo("/demos/demo-1/", rutaVista1, d1, map[string]string{"lugar.json": rutaLugar1}))
	mux.Handle("/demos/demo-2/", s.demo("/demos/demo-2/", rutaVista2, d2, map[string]string{"lugar.json": rutaLugar2}))
	mux.Handle("/motor/vista/", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		s.deVista(w, r, rutaMotorVista, strings.TrimPrefix(r.URL.Path, "/motor/vista/"))
	}))
	if op.Local {
		mux.HandleFunc("GET /__gwd/recarga", s.recarga)
	}
	s.h = taller.Guardia(taller.SinSubir(mux), op.Hosts...)
	return s, nil
}

func (s *Servidor) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	h := w.Header()
	h.Set("X-Content-Type-Options", "nosniff")
	h.Set("Referrer-Policy", "strict-origin-when-cross-origin")
	if s.op.Oculto {
		h.Set("X-Robots-Tag", "noindex, nofollow")
	}
	s.h.ServeHTTP(w, r)
}

// landing sirve landing/dist: index.html en /, sus assets y robots.txt. Nada más.
func (s *Servidor) landing(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Path
	switch {
	case p == "/":
		s.archivo(w, r, rutaLanding+"/index.html")
	case p == "/robots.txt" && s.op.Oculto:
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		_, _ = w.Write([]byte("User-agent: *\nDisallow: /\n"))
	case p == "/robots.txt":
		s.archivo(w, r, rutaLanding+"/robots.txt")
	case strings.HasPrefix(p, "/assets/") && deLanding.MatchString(strings.TrimPrefix(p, "/assets/")):
		s.archivo(w, r, rutaLanding+p)
	default:
		http.NotFound(w, r)
	}
}

// Lo que Vite deja en assets/ a propósito, sin subcarpetas.
var deLanding = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*\.(js|css|woff2?|svg|png|jpe?g|webp|avif|ico)$`)

// demo atiende un demo bajo su prefijo: su vista (index.html, .js, .css), los archivos extra que
// se le den y, lo que no tiene extensión, sus datos (estado, flujo, dia...).
func (s *Servidor) demo(prefijo, vista string, datos http.Handler, extra map[string]string) http.Handler {
	datos = http.StripPrefix(strings.TrimSuffix(prefijo, "/"), datos)
	// Un día entero a la vez por demo: dos a la vez se estorban (cada uno le cambia al mundo el
	// momento que tiene repasado) y en el Demo 2 cuatro juntos tardan 12 s en vez de 0,3.
	var unDia sync.Mutex
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nombre := strings.TrimPrefix(r.URL.Path, prefijo)
		if ruta, ok := extra[nombre]; ok {
			s.archivo(w, r, ruta)
			return
		}
		if nombre == "" || path.Ext(nombre) != "" {
			s.deVista(w, r, vista, nombre)
			return
		}
		if !s.op.Local && strings.HasPrefix(nombre, "dia") && pasoChico(r) {
			taller.ErrorJSON(w, http.StatusBadRequest, fmt.Sprintf("en público, paso va de %d a 60 minutos", PasoMinimo))
			return
		}
		if strings.HasPrefix(nombre, "dia") {
			unDia.Lock()
			defer unDia.Unlock()
		}
		datos.ServeHTTP(w, r)
	})
}

// PasoMinimo es el paso más fino de un día entero (dia, dia-cerca...) sin -local: un día cada
// minuto cuesta una décima de segundo de CPU con el mundo tomado, y mimir tiene una sola.
const PasoMinimo = 5

func pasoChico(r *http.Request) bool {
	p := r.URL.Query().Get("paso")
	if p == "" {
		return false // el demo usa 10
	}
	n, err := strconv.Atoi(p)
	return err == nil && n < PasoMinimo
}

// De una vista sale solo index.html, .js y .css de su carpeta, sin subcarpetas ni pruebas: nada
// de notas, herramientas/, pruebas/ ni servir.sh.
var deVista = regexp.MustCompile(`^[a-z0-9][a-z0-9-]*\.(html|js|css)$`)

func (s *Servidor) deVista(w http.ResponseWriter, r *http.Request, carpeta, nombre string) {
	if nombre == "" {
		nombre = "index.html"
	}
	if !deVista.MatchString(nombre) || strings.HasPrefix(nombre, "prueba-") {
		http.NotFound(w, r)
		return
	}
	s.archivo(w, r, carpeta+"/"+nombre)
}

// archivo sirve un archivo de fsys. A los HTML, con -local, les agrega GWD_LOCAL y la recarga.
func (s *Servidor) archivo(w http.ResponseWriter, r *http.Request, ruta string) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "solo GET", http.StatusMethodNotAllowed)
		return
	}
	b, err := fs.ReadFile(s.fsys, ruta)
	if err != nil {
		http.NotFound(w, r)
		return
	}
	switch {
	case s.op.Local:
		w.Header().Set("Cache-Control", "no-store")
	case strings.HasPrefix(ruta, rutaLanding+"/assets/"):
		// Llevan el hash en el nombre.
		w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	default:
		w.Header().Set("Cache-Control", "no-cache")
	}
	if path.Ext(ruta) == ".html" && s.op.Local {
		b = conLocal(b)
	}
	http.ServeContent(w, r, path.Base(ruta), time.Time{}, bytes.NewReader(b))
}

// ---- -local: GWD_LOCAL y la recarga --------------------------------------------------------

// Lo que se le agrega a cada HTML con -local (acordado con visual): GWD_LOCAL al principio del
// head, antes de cualquier otro script, y la recarga al final del body. La recarga escucha
// /__gwd/recarga: recarga la página cuando gwd lo dice, y también cuando gwd vuelve después de
// reiniciarse (se cayó la conexión y volvió a abrir).
const (
	scriptLocal   = `<script>window.GWD_LOCAL=true</script>`
	scriptRecarga = `<script>(()=>{let a=false;const e=new EventSource('/__gwd/recarga');e.onopen=()=>{if(a)location.reload();a=true};e.onmessage=()=>location.reload()})()</script>`
)

var cabeza = regexp.MustCompile(`(?i)<head(\s[^>]*)?>`)

func conLocal(b []byte) []byte {
	s := string(b)
	if loc := cabeza.FindStringIndex(s); loc != nil {
		s = s[:loc[1]] + scriptLocal + s[loc[1]:]
	} else {
		s = scriptLocal + s
	}
	if i := strings.LastIndex(strings.ToLower(s), "</body>"); i >= 0 {
		s = s[:i] + scriptRecarga + s[i:]
	} else {
		s += scriptRecarga
	}
	return []byte(s)
}

// recarga es /__gwd/recarga (solo con -local): un flujo que avisa cuando hay que recargar.
func (s *Servidor) recarga(w http.ResponseWriter, r *http.Request) {
	fl, ok := w.(http.Flusher)
	if !ok {
		http.Error(w, "no se puede empujar", http.StatusInternalServerError)
		return
	}
	c := make(chan struct{}, 1)
	s.mu.Lock()
	s.recargas[c] = true
	s.mu.Unlock()
	defer func() {
		s.mu.Lock()
		delete(s.recargas, c)
		s.mu.Unlock()
	}()
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "no-store")
	// Si gwd se reinicia, el navegador vuelve a intentar a los 300 ms.
	_, _ = fmt.Fprint(w, "retry: 300\n\n")
	fl.Flush()
	select {
	case <-r.Context().Done():
	case <-c:
		_, _ = fmt.Fprint(w, "data: recarga\n\n")
		fl.Flush()
	}
}

// Recargar les dice a las páginas abiertas que se recarguen.
func (s *Servidor) Recargar() {
	s.mu.Lock()
	defer s.mu.Unlock()
	for c := range s.recargas {
		select {
		case c <- struct{}{}:
		default:
		}
	}
}
