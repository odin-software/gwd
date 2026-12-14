// Package servidor es gwd: un solo programa que sirve la landing en /, el Demo 1 en
// /demos/demo-1/, el Demo 2 en /demos/demo-2/ y el Demo 3 en /demos/demo-3/, cada demo
// corriendo vivo a la hora de su lugar (A-0008, D-0034). El Demo 3 tiene memoria (A-0009,
// memoria.go). Con -local acepta órdenes y se recarga solo (local.go). Ver LEEME.md.
package servidor

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io/fs"
	"log"
	"mime"
	"net/http"
	"path"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"

	demo1 "gwd/demo-01/sim/servidor"
	"gwd/motor/armar"
	"gwd/motor/mundo"
	"gwd/motor/servir"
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
	rutaDemo1      = "demos/demo-01/sim/config/demo.json"
	rutaDemo2      = "demos/demo-02/sim/config/demo.json"
	rutaVista3     = "demos/demo-03/vista"
	rutaLugar3     = "demos/demo-03/contrato/lugar.json"
	rutaDemo3      = "demos/demo-03/sim/config/demo.json"
	memoria3       = "demo-3.snapshot.json"
	memoria3Vieja  = "demo-3.json" // el nombre de antes de a-0015: se lee y se pasa al nuevo
)

// Oculto: hasta el lanzamiento no se indexaba (robots.txt y X-Robots-Tag). Kendry dijo "lanzamiento"
// el 2026-12-13: false. Volver a ocultar = true y push.
const Oculto = false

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
	// Memoria es la carpeta donde se guarda la memoria de los mundos vivos. Vacía: no se guarda.
	Memoria string
}

// Servidor es gwd con sus dos demos corriendo.
type Servidor struct {
	fsys fs.FS
	op   Opciones
	h    http.Handler

	mu       sync.Mutex
	recargas map[chan struct{}]bool
	arranque int64 // hora de arranque, para la vuelta de la recarga
	vueltas  int   // cuántas veces pidió recargar

	d3 *servir.Servidor[servir.Datos] // nil si el Demo 3 no arrancó (memoria dañada)
}

// cargarDemo arma el mundo de un demo desde su demo.json y pone en él su contrato. El mundo
// lleva el sistema de tiempo: es la hora del lugar con la que se leen las órdenes.
func cargarDemo(fsys fs.FS, ruta, nombre string) (*armar.Mundo, *servir.Lectura, error) {
	m, err := armar.CargarDe(fsys, ruta)
	if err != nil {
		return nil, nil, fmt.Errorf("%s: %w", nombre, err)
	}
	if m.Tiempo == nil {
		return nil, nil, fmt.Errorf("%s: el mundo %s no lleva el sistema de tiempo", nombre, m.Nombre)
	}
	l, err := servir.CargarContrato(fsys, m)
	if err != nil {
		return nil, nil, fmt.Errorf("%s: %w", nombre, err)
	}
	return m, l, nil
}

// Nuevo arma gwd leyendo todo de fsys: el repositorio en local, lo que lleva dentro en público.
func Nuevo(fsys fs.FS, op Opciones) (*Servidor, error) {
	// Cada mundo con su contrato (A-0012, punto 3). Un error de configuración para gwd al
	// arrancar, también en el Demo 3; solo la memoria dañada deja al Demo 3 caído (503) y a los
	// demás corriendo.
	m1, l1, err := cargarDemo(fsys, rutaDemo1, "Demo 1")
	if err != nil {
		return nil, err
	}
	m2, l2, err := cargarDemo(fsys, rutaDemo2, "Demo 2")
	if err != nil {
		return nil, err
	}
	m3, l3, err := cargarDemo(fsys, rutaDemo3, "Demo 3")
	if err != nil {
		return nil, err
	}
	s := &Servidor{fsys: fsys, op: op, recargas: map[chan struct{}]bool{}, arranque: time.Now().UnixNano()}
	// Cada demo con su reloj, a la hora real: un solo "ahora" para todos los que miran.
	s1, err := demo1.Nuevo(m1.Mundo, l1, taller.NuevoReloj(nil))
	if err != nil {
		return nil, fmt.Errorf("Demo 1: %w", err)
	}
	s2 := servir.Nuevo(m2.En, m2.Tiempo.Zona(), taller.NuevoReloj(nil), l2.Datos)
	d1, d2 := s1.Manejador(op.Local), s2.Manejador(op.Local)
	// El Demo 3 tiene memoria: sigue desde su archivo, si hay. Si el archivo está dañado, ese
	// mundo no arranca (contesta 503) y el archivo no se toca; los demás siguen.
	var d3 http.Handler
	r3 := taller.NuevoReloj(nil)
	mem, err := leerMemoria(op.Memoria, memoria3, memoria3Vieja)
	var v3 *mundo.Vivo
	var avisos []string
	if err == nil {
		v3, err = m3.Vivo()
	}
	if err == nil {
		avisos, err = servir.Arrancar(v3, m3.Demo.Nacimiento, mem, r3, op.Local)
	}
	if err != nil {
		err = errorDeMundo("Demo 3", err)
		log.Printf("gwd: %v", err)
		msg := err.Error()
		d3 = http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			taller.ErrorJSON(w, http.StatusServiceUnavailable, msg)
		})
	} else {
		for _, a := range avisos {
			log.Printf("gwd: Demo 3: memoria: %s", a)
		}
		s.d3 = servir.ConMemoria(v3, m3.Tiempo.Zona(), r3, l3.Datos,
			servir.Opciones{Nombre: "el Demo 3", Nacimiento: m3.Demo.Nacimiento, Local: op.Local})
		s.d3.Guardar = guardador(op.Memoria, memoria3, memoria3Vieja)
		d3 = s.d3.Manejador(op.Local)
		if !op.Local && mem != nil && v3.Instante() > r3.Instante() {
			log.Printf("gwd: Demo 3: la memoria va por delante de la hora real; espera a que la alcance")
		}
		s.d3.Empezar()
	}

	mux := http.NewServeMux()
	mux.Handle("/", http.HandlerFunc(s.landing))
	// Solo el Demo 1 sirve días enteros (A-0011, punto 2).
	mux.Handle("/demos/demo-1/", s.demo("/demos/demo-1/", rutaVista1, d1, extraDe(rutaVista1, rutaLugar1), true))
	mux.Handle("/demos/demo-2/", s.demo("/demos/demo-2/", rutaVista2, d2, extraDe(rutaVista2, rutaLugar2), false))
	mux.Handle("/demos/demo-3/", s.demo("/demos/demo-3/", rutaVista3, d3, extraDe(rutaVista3, rutaLugar3), false))
	// La visita (A-0010): el catálogo y la lectura de cada lugar. El mux manda /mundos y
	// /mundos/<lugar> sin barra a su ruta con barra (301), como /demos/demo-N.
	mux.Handle("/mundos/", http.HandlerFunc(s.mundos))
	for _, l := range lugares {
		mux.Handle("/mundos/"+l.Nombre+"/", http.HandlerFunc(s.mundos))
	}
	mux.Handle("/motor/vista/", http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		nombre := strings.TrimPrefix(r.URL.Path, "/motor/vista/")
		if strings.HasPrefix(nombre, "three/") {
			s.deThree(w, r, nombre)
			return
		}
		s.deVista(w, r, rutaMotorVista, nombre)
	}))
	if op.Local {
		mux.HandleFunc("GET /__gwd/recarga", s.recarga)
	}
	s.h = taller.Guardia(taller.SinSubir(mux), op.Hosts...)
	return s, nil
}

// Congelar guarda la memoria de los mundos vivos y los deja de avanzar: en -local, antes de que
// arranque el hijo nuevo, que la lee.
func (s *Servidor) Congelar() {
	if s.d3 != nil {
		s.d3.Congelar()
	}
}

// Descongelar los vuelve a avanzar (el hijo nuevo no arrancó).
func (s *Servidor) Descongelar() {
	if s.d3 != nil {
		s.d3.Descongelar()
	}
}

// Cerrar guarda la memoria de los mundos vivos (al apagarse bien).
func (s *Servidor) Cerrar() {
	if s.d3 != nil {
		s.d3.Cerrar()
	}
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

// Dominio es la dirección con que se nombra a gwd en el sitemap y en robots.txt, también con
// -local (a-0021).
const Dominio = "https://gwd.systems"

// robotsTxt deja entrar a todo y dice dónde está el sitemap (a-0021). Con Oculto, Disallow.
const robotsTxt = "User-agent: *\nAllow: /\nSitemap: " + Dominio + "/sitemap.xml\n"

// sitemapXML son las páginas que se leen (a-0021): /, /mundos/ y la lectura de cada lugar, sacados
// de lugares. Sin /demos/, sin datos ni archivos, y sin lastmod, changefreq ni priority.
var sitemapXML = func() []byte {
	var b strings.Builder
	b.WriteString(`<?xml version="1.0" encoding="UTF-8"?>` + "\n")
	b.WriteString(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` + "\n")
	rutas := []string{"/", "/mundos/"}
	for _, l := range lugares {
		rutas = append(rutas, "/mundos/"+l.Nombre+"/")
	}
	for _, r := range rutas {
		b.WriteString("  <url><loc>" + Dominio + r + "</loc></url>\n")
	}
	b.WriteString("</urlset>\n")
	return []byte(b.String())
}()

// landing sirve landing/dist (index.html en / y sus assets), robots.txt y el sitemap. Nada más.
func (s *Servidor) landing(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Path
	switch {
	case p == "/":
		s.archivo(w, r, rutaLanding+"/index.html")
	case p == "/robots.txt":
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		if s.op.Oculto {
			s.contenido(w, r, "robots.txt", []byte("User-agent: *\nDisallow: /\n"))
		} else {
			s.contenido(w, r, "robots.txt", []byte(robotsTxt))
		}
	case p == "/sitemap.xml":
		w.Header().Set("Content-Type", "application/xml")
		s.contenido(w, r, "sitemap.xml", sitemapXML)
	case strings.HasPrefix(p, "/assets/") && deLanding.MatchString(strings.TrimPrefix(p, "/assets/")):
		s.archivo(w, r, rutaLanding+p)
	default:
		http.NotFound(w, r)
	}
}

// Lugar es un mundo de la visita: su nombre en /mundos/<lugar>/ y el demo que enmarca su lectura.
type Lugar struct {
	Nombre string // en la dirección: /mundos/<Nombre>/
	Demo   string // /demos/<Demo>/
}

// lugares son los mundos que se visitan (A-0010). Un lugar que no está aquí da 404.
var lugares = []Lugar{
	{"santo-domingo", "demo-1"},
	{"tucson", "demo-2"},
	{"fogg-dam", "demo-3"},
}

// lugaresJSON es la lista de lugares que sirve /mundos/lugares.json (A-0011, punto 4), en el
// orden de lugares: [{"lugar":"santo-domingo","demo":1},...]. Las páginas de la visita la leen y
// no la repiten.
var lugaresJSON = func() []byte {
	type uno struct {
		Lugar string `json:"lugar"`
		Demo  int    `json:"demo"`
	}
	lista := []uno{}
	for _, l := range lugares {
		n, err := strconv.Atoi(strings.TrimPrefix(l.Demo, "demo-"))
		if err != nil {
			panic("lugares: " + l.Demo + " no es demo-N")
		}
		lista = append(lista, uno{l.Nombre, n})
	}
	b, err := json.Marshal(lista)
	if err != nil {
		panic(err)
	}
	return b
}()

// mundos sirve la visita: /mundos/ es el catálogo, /mundos/<lugar>/ la lectura, una sola página
// para todos los lugares (saca el lugar de su dirección), y /mundos/lugares.json la lista de
// lugares. Nada más bajo /mundos/: ni /mundos/lectura/, ni un lugar inventado, ni subcarpetas.
func (s *Servidor) mundos(w http.ResponseWriter, r *http.Request) {
	p := r.URL.Path
	if p == "/mundos/" {
		s.archivo(w, r, rutaLanding+"/mundos/index.html")
		return
	}
	if p == "/mundos/lugares.json" {
		w.Header().Set("Content-Type", "application/json")
		s.contenido(w, r, "lugares.json", lugaresJSON)
		return
	}
	for _, l := range lugares {
		if p == "/mundos/"+l.Nombre+"/" {
			s.archivo(w, r, rutaLanding+"/mundos/lectura/index.html")
			return
		}
	}
	http.NotFound(w, r)
}

// extraDe da los archivos de un demo que no son de su vista de siempre: lugar.json (del contrato)
// y, para la visita, lectura.json y la imagen del mundo (mundo.webp, .png o .jpg). Si un archivo
// no está todavía, da 404.
func extraDe(vista, lugar string) map[string]string {
	m := map[string]string{"lugar.json": lugar}
	for _, n := range []string{"lectura.json", "mundo.webp", "mundo.png", "mundo.jpg"} {
		m[n] = vista + "/" + n
	}
	return m
}

// Lo que Vite deja en assets/ a propósito, sin subcarpetas.
var deLanding = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*\.(js|css|woff2?|svg|png|jpe?g|webp|avif|ico)$`)

// demo atiende un demo bajo su prefijo: su vista (index.html, .js, .css), los archivos extra que
// se le den y, lo que no tiene extensión, sus datos (estado, flujo y, si dias, dia...).
func (s *Servidor) demo(prefijo, vista string, datos http.Handler, extra map[string]string, dias bool) http.Handler {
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
		esDia := dias && strings.HasPrefix(nombre, "dia")
		if !s.op.Local && esDia && pasoChico(r) {
			taller.ErrorJSON(w, http.StatusBadRequest, fmt.Sprintf("en público, paso va de %d a 60 minutos", PasoMinimo))
			return
		}
		if esDia {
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
	if nombre == "index.html" {
		if _, err := fs.Stat(s.fsys, carpeta+"/index.html"); err != nil {
			// Un demo sin vista todavía (el Demo 3, hasta que visual la haga): una página mínima que
			// dice dónde están los datos.
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			w.Header().Set("Cache-Control", "no-store")
			b := []byte(sinVista)
			if s.op.Local {
				b = s.conLocal(b)
			}
			_, _ = w.Write(b)
			return
		}
	}
	s.archivo(w, r, carpeta+"/"+nombre)
}

// De motor/vista/three/ (three.js 0.187, A-0011 punto 3) salen solo estos archivos, tal cual.
var deThreeJS = map[string]bool{
	"three/three.module.js":              true,
	"three/three.core.js":                true,
	"three/controls/OrbitControls.js":    true,
	"three/geometries/ConvexGeometry.js": true,
	"three/math/ConvexHull.js":           true,
	"three/utils/BufferGeometryUtils.js": true,
	"three/LICENSE":                      true,
}

func (s *Servidor) deThree(w http.ResponseWriter, r *http.Request, nombre string) {
	if !deThreeJS[nombre] {
		http.NotFound(w, r)
		return
	}
	if nombre == "three/LICENSE" {
		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
	}
	s.archivo(w, r, rutaMotorVista+"/"+nombre)
}

const sinVista = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>GWD</title></head>` +
	`<body><p>Este demo todavía no tiene vista. Sus datos: <a href="estado">estado</a>, <a href="flujo">flujo</a>, <a href="lugar.json">lugar.json</a>.</p></body></html>`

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
	s.contenido(w, r, ruta, b)
}

// contenido sirve b como si fuera el archivo ruta, con la caché que le toca. A los HTML, con
// -local, les agrega GWD_LOCAL y la recarga.
func (s *Servidor) contenido(w http.ResponseWriter, r *http.Request, ruta string, b []byte) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		w.Header().Set("Allow", "GET, HEAD")
		http.Error(w, "solo GET", http.StatusMethodNotAllowed)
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
		b = s.conLocal(b)
	}
	http.ServeContent(w, r, path.Base(ruta), time.Time{}, bytes.NewReader(b))
}

// ---- -local: GWD_LOCAL y la recarga --------------------------------------------------------

// Lo que se le agrega a cada HTML con -local (acordado con visual): GWD_LOCAL al principio del
// head, antes de cualquier otro script, y la recarga al final del body.
//
// La recarga escucha /__gwd/recarga (V-0011). Al abrir, gwd le manda su vuelta (evento "gwd"): un
// nombre que cambia cuando gwd se reinicia o cuando pide recargar. La página trae escrita la
// vuelta con la que se sirvió; si al abrir o reabrir llega otra, algo cambió mientras tanto y
// recarga. Si llega un mensaje sin nombre ("recarga"), recarga. Así cambiar de pestaña no recarga,
// pero lo que cambió con la página oculta sí se ve al volver.
//
// Solo tiene la conexión abierta mientras se ve: la cierra al ocultarse (visibilitychange) y al
// dejarse (pagehide), y la reabre al mostrarse y en pageshow (también al volver del historial),
// nunca dos a la vez. Una página en un marco de otra página del sitio servida con -local
// (window.top.GWD_LOCAL) no abre la suya: basta la de fuera, que recarga la página entera, marcos
// incluidos.
const scriptLocal = `<script>window.GWD_LOCAL=true</script>`

const plantillaRecarga = `<script>(()=>{` +
	`if(window.top!==window){try{if(window.top.GWD_LOCAL===true)return}catch(_){}}` +
	`const v=%q;let e=null;` +
	`const abrir=()=>{if(e||document.visibilityState==='hidden')return;` +
	`const f=e=new EventSource('/__gwd/recarga');` +
	`f.addEventListener('gwd',m=>{if(f===e&&m.data!==v)location.reload()});` +
	`f.onmessage=()=>{if(f===e)location.reload()}};` +
	`const cerrar=()=>{if(e){e.close();e=null}};` +
	`document.addEventListener('visibilitychange',()=>{document.visibilityState==='hidden'?cerrar():abrir()});` +
	`addEventListener('pagehide',cerrar);addEventListener('pageshow',abrir);abrir()` +
	`})()</script>`

// scriptRecarga es la recarga para una página servida en la vuelta v.
func scriptRecarga(v string) string { return fmt.Sprintf(plantillaRecarga, v) }

// vuelta nombra este gwd y cuántas veces pidió recargar: cambia si gwd se reinicia (otro hijo,
// otra hora de arranque) o si una vista cambió.
func (s *Servidor) vuelta() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return fmt.Sprintf("%x.%d", s.arranque, s.vueltas)
}

var cabeza = regexp.MustCompile(`(?i)<head(\s[^>]*)?>`)

func (s *Servidor) conLocal(b []byte) []byte {
	return conLocal(b, s.vuelta())
}

func conLocal(b []byte, v string) []byte {
	h := string(b)
	recarga := scriptRecarga(v)
	if loc := cabeza.FindStringIndex(h); loc != nil {
		h = h[:loc[1]] + scriptLocal + h[loc[1]:]
	} else {
		h = scriptLocal + h
	}
	if i := strings.LastIndex(strings.ToLower(h), "</body>"); i >= 0 {
		h = h[:i] + recarga + h[i:]
	} else {
		h += recarga
	}
	return []byte(h)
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
	// Si gwd se reinicia, el navegador vuelve a intentar a los 300 ms. Luego, la vuelta: la página
	// recarga si no es la suya.
	_, _ = fmt.Fprintf(w, "retry: 300\n\nevent: gwd\ndata: %s\n\n", s.vuelta())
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
	s.vueltas++
	for c := range s.recargas {
		select {
		case c <- struct{}{}:
		default:
		}
	}
}
