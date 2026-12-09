package main

import (
	_ "embed"
	"errors"
	"html/template"
	"io/fs"
	"log"
	"net"
	"net/http"
	"net/url"
	"path"
	"sort"
	"strings"
	"unicode"

	"golang.org/x/text/unicode/norm"
)

//go:embed pagina.html
var textoPagina string

var pagina = template.Must(template.New("pagina").Parse(textoPagina))

// Lector es el servidor de solo lectura del vault.
type Lector struct {
	vault *Vault
	hosts map[string]bool
}

// NuevoLector arma el servidor. hosts son los nombres por los que se le puede hablar además de
// 127.0.0.1, localhost y ::1 (la IP de Tailscale y el nombre de MagicDNS).
func NuevoLector(v *Vault, hosts ...string) *Lector {
	l := &Lector{vault: v, hosts: map[string]bool{"127.0.0.1": true, "localhost": true, "::1": true}}
	for _, h := range hosts {
		if h = normalizarHost(h); h != "" {
			l.hosts[h] = true
		}
	}
	return l
}

func normalizarHost(h string) string {
	return strings.TrimSuffix(strings.ToLower(strings.Trim(h, "[]")), ".")
}

func hostSinPuerto(h string) string {
	if host, _, err := net.SplitHostPort(h); err == nil {
		return host
	}
	return h
}

// Manejador da las rutas.
//
//	/              → /n/inicio
//	/n/<ruta>      una nota (ruta sin .md); /n/<nombre> lleva a la ruta completa
//	/d/<ruta>      una carpeta
//	/f/<ruta>      un archivo tal cual (imágenes)
//	/buscar?q=     búsqueda por nombre, título y texto
func (l *Lector) Manejador() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /{$}", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "/n/inicio", http.StatusFound)
	})
	mux.HandleFunc("GET /n/{ruta...}", l.nota)
	mux.HandleFunc("GET /d/{ruta...}", l.carpeta)
	mux.HandleFunc("GET /f/{ruta...}", l.archivo)
	mux.HandleFunc("GET /buscar", l.buscar)
	return l.guardia(mux)
}

// guardia contesta solo a los nombres de esta máquina y de Tailscale (así una página de otro
// sitio no puede leer el vault cambiando su DNS para que apunte aquí), y pone cabeceras que no
// dejan correr scripts.
func (l *Lector) guardia(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !l.hosts[normalizarHost(hostSinPuerto(r.Host))] {
			http.Error(w, "este servidor no atiende ese nombre", http.StatusForbidden)
			return
		}
		w.Header().Set("Content-Security-Policy", "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'")
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("Referrer-Policy", "no-referrer")
		w.Header().Set("Cache-Control", "no-store")
		h.ServeHTTP(w, r)
	})
}

// datosPagina es lo que recibe pagina.html.
type datosPagina struct {
	Titulo   string
	Migas    []miga
	Nota     *Nota
	Obsidian template.URL // enlace obsidian:// de la nota (tipo URL para que html/template lo deje pasar)
	Carpeta  *listaCarpeta
	Busqueda *resultadoBusqueda
	Mensaje  string
}

type miga struct{ Texto, URL string }

func migasDe(ruta string, ultimaEsNota bool) []miga {
	m := []miga{{"vault", "/d/"}}
	if ruta == "" {
		return m
	}
	segs := strings.Split(ruta, "/")
	for i, s := range segs {
		if i == len(segs)-1 && ultimaEsNota {
			m = append(m, miga{Texto: strings.TrimSuffix(s, ".md")})
			break
		}
		m = append(m, miga{s, "/d/" + strings.Join(segs[:i+1], "/")})
	}
	return m
}

func (l *Lector) mostrar(w http.ResponseWriter, codigo int, d datosPagina) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.WriteHeader(codigo)
	if err := pagina.Execute(w, d); err != nil {
		log.Printf("pintar página: %v", err)
	}
}

func (l *Lector) noEncontrado(w http.ResponseWriter, que string) {
	l.mostrar(w, http.StatusNotFound, datosPagina{Titulo: "No está", Mensaje: "No hay nada en " + que + ". Prueba con la búsqueda."})
}

func (l *Lector) nota(w http.ResponseWriter, r *http.Request) {
	pedida := strings.TrimSuffix(r.PathValue("ruta"), "/")
	ruta, err := limpiar(pedida)
	if err != nil {
		http.Error(w, "ruta no permitida", http.StatusForbidden)
		return
	}
	ix, err := l.vault.Indice()
	if err != nil {
		http.Error(w, "no se pudo leer el vault", http.StatusInternalServerError)
		return
	}
	archivo, ok := ix.Existe(ruta + ".md")
	if !ok {
		// /n/<nombre> o una ruta incompleta: se busca como un [[enlace]] y se manda a la
		// dirección completa.
		if destino, ok := ix.Resolver(ruta, ""); ok {
			http.Redirect(w, r, (&url.URL{Path: URLDe(destino)}).EscapedPath(), http.StatusFound)
			return
		}
		if l.vault.EsCarpeta(ruta) {
			http.Redirect(w, r, (&url.URL{Path: "/d/" + ruta}).EscapedPath(), http.StatusFound)
			return
		}
		l.noEncontrado(w, ruta)
		return
	}
	if archivo != ruta+".md" {
		// mayúsculas distintas: a la dirección como está en disco
		http.Redirect(w, r, (&url.URL{Path: URLDe(archivo)}).EscapedPath(), http.StatusFound)
		return
	}
	fuente, err := l.vault.Leer(archivo)
	if err != nil {
		l.noEncontrado(w, ruta)
		return
	}
	n := Pintar(fuente, archivo, ix)
	l.mostrar(w, http.StatusOK, datosPagina{
		Titulo:   n.Titulo,
		Migas:    migasDe(archivo, true),
		Nota:     &n,
		Obsidian: template.URL("obsidian://open?vault=vault&file=" + strings.ReplaceAll(url.QueryEscape(strings.TrimSuffix(archivo, ".md")), "+", "%20")),
	})
}

// ---- carpetas ---------------------------------------------------------------------------

type listaCarpeta struct {
	Carpetas []entrada
	Notas    []entrada
	Archivos []entrada
}

type entrada struct{ Texto, Detalle, URL string }

func (l *Lector) carpeta(w http.ResponseWriter, r *http.Request) {
	ruta, err := limpiar(strings.TrimSuffix(r.PathValue("ruta"), "/"))
	if err != nil {
		http.Error(w, "ruta no permitida", http.StatusForbidden)
		return
	}
	if !l.vault.EsCarpeta(ruta) {
		l.noEncontrado(w, ruta)
		return
	}
	dir := ruta
	if dir == "" {
		dir = "."
	}
	entradas, err := fs.ReadDir(l.vault.root.FS(), dir)
	if err != nil {
		l.noEncontrado(w, ruta)
		return
	}
	var lc listaCarpeta
	for _, e := range entradas {
		if strings.HasPrefix(e.Name(), ".") || e.Type()&fs.ModeSymlink != 0 {
			continue
		}
		p := path.Join(ruta, e.Name())
		switch {
		case e.IsDir():
			lc.Carpetas = append(lc.Carpetas, entrada{Texto: e.Name() + "/", URL: "/d/" + p})
		case strings.HasSuffix(strings.ToLower(e.Name()), ".md"):
			titulo := Nombre(p)
			if f, err := l.vault.Leer(p); err == nil {
				props, cuerpo := separarFrontmatter(f)
				titulo = tituloDe(cuerpo, props, p)
			}
			lc.Notas = append(lc.Notas, entrada{Texto: titulo, Detalle: e.Name(), URL: URLDe(p)})
		default:
			lc.Archivos = append(lc.Archivos, entrada{Texto: e.Name(), URL: URLDe(p)})
		}
	}
	sort.Slice(lc.Notas, func(i, j int) bool { return lc.Notas[i].Detalle < lc.Notas[j].Detalle })
	titulo := ruta
	if titulo == "" {
		titulo = "vault"
	}
	l.mostrar(w, http.StatusOK, datosPagina{Titulo: titulo, Migas: migasDe(ruta, false), Carpeta: &lc})
}

// ---- archivos ---------------------------------------------------------------------------

func (l *Lector) archivo(w http.ResponseWriter, r *http.Request) {
	f, err := l.vault.Abrir(r.PathValue("ruta"))
	if err != nil {
		if errors.Is(err, errRutaNoPermitida) {
			http.Error(w, "ruta no permitida", http.StatusForbidden)
			return
		}
		http.NotFound(w, r)
		return
	}
	defer f.Close()
	info, err := f.Stat()
	if err != nil {
		http.NotFound(w, r)
		return
	}
	// Un archivo del vault nunca corre como página (por si es un .html o un .svg con scripts).
	w.Header().Set("Content-Security-Policy", "sandbox; default-src 'none'; img-src 'self'; style-src 'unsafe-inline'")
	w.Header().Set("Cache-Control", "no-cache")
	http.ServeContent(w, r, info.Name(), info.ModTime(), f)
}

// ---- búsqueda ---------------------------------------------------------------------------

type resultadoBusqueda struct {
	Consulta  string
	PorNombre []entrada
	PorTexto  []entrada
	Archivos  []entrada
}

const maxResultados = 60

func (l *Lector) buscar(w http.ResponseWriter, r *http.Request) {
	q := strings.TrimSpace(r.URL.Query().Get("q"))
	res := &resultadoBusqueda{Consulta: q}
	if q != "" {
		ix, err := l.vault.Indice()
		if err != nil {
			http.Error(w, "no se pudo leer el vault", http.StatusInternalServerError)
			return
		}
		l.llenarBusqueda(res, ix, q)
	}
	l.mostrar(w, http.StatusOK, datosPagina{Titulo: "Buscar", Busqueda: res})
}

func (l *Lector) llenarBusqueda(res *resultadoBusqueda, ix *Indice, q string) {
	clave := plegar(q)
	for _, a := range ix.Archivos {
		esNota := strings.HasSuffix(strings.ToLower(a), ".md")
		if !esNota {
			if strings.Contains(plegar(path.Base(a)), clave) && len(res.Archivos) < maxResultados {
				res.Archivos = append(res.Archivos, entrada{Texto: path.Base(a), Detalle: a, URL: URLDe(a)})
			}
			continue
		}
		fuente, err := l.vault.Leer(a)
		if err != nil {
			continue
		}
		props, cuerpo := separarFrontmatter(fuente)
		titulo := tituloDe(cuerpo, props, a)
		e := entrada{Texto: titulo, Detalle: a, URL: URLDe(a)}
		if strings.Contains(plegar(Nombre(a)), clave) || strings.Contains(plegar(titulo), clave) {
			if len(res.PorNombre) < maxResultados {
				res.PorNombre = append(res.PorNombre, e)
			}
			continue
		}
		if len([]rune(clave)) >= 3 && len(res.PorTexto) < maxResultados {
			if trozo, ok := trozoCon(string(cuerpo), clave); ok {
				e.Detalle = trozo
				res.PorTexto = append(res.PorTexto, e)
			}
		}
	}
}

// trozoCon devuelve la línea donde aparece la clave, recortada.
func trozoCon(texto, clave string) (string, bool) {
	for _, linea := range strings.Split(texto, "\n") {
		if !strings.Contains(plegar(linea), clave) {
			continue
		}
		r := []rune(strings.TrimSpace(linea))
		if len(r) > 160 {
			r = append(r[:157], '…')
		}
		return string(r), true
	}
	return "", false
}

// plegar pasa a minúsculas y quita las tildes, para que "nino" encuentre "niño" y "Animo"
// encuentre "ánimo".
func plegar(s string) string {
	var b strings.Builder
	for _, r := range norm.NFD.String(strings.ToLower(s)) {
		if unicode.Is(unicode.Mn, r) {
			continue
		}
		b.WriteRune(r)
	}
	return b.String()
}
