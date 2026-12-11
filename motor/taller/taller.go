// Package taller es lo que comparten los demos y gwd y no es de ningún contrato: el reloj del
// taller, dónde se escucha (D-0018), la guardia de Host y Origin y no dejar subir de carpeta
// (v-0004). Las rutas de los datos son de cada demo, en su paquete servidor; los archivos los sirve
// gwd (servidor/).
package taller

import (
	"encoding/json"
	"fmt"
	"net"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

// ---- Dónde se escucha (D-0018) -------------------------------------------------------------

// tailscale es el rango de direcciones que reparte Tailscale (100.64.0.0/10).
var tailscale = &net.IPNet{IP: net.IPv4(100, 64, 0, 0), Mask: net.CIDRMask(10, 32)}

// Permitida dice si se puede escuchar en esa IP (D-0018): solo esta máquina o Tailscale, y
// escrita como número (un nombre podría resolver a cualquier cosa).
func Permitida(ip net.IP) error {
	switch {
	case ip == nil:
		return fmt.Errorf("hace falta una IP escrita como número, de esta máquina (127.0.0.1) o de Tailscale")
	case ip.IsLoopback(), tailscale.Contains(ip):
		return nil
	}
	return fmt.Errorf("solo se escucha en esta máquina o en Tailscale, nunca en %v (D-0018)", ip)
}

// Escuchar abre cada dirección de la lista (separadas por comas), solo si es de esta máquina o de
// Tailscale, y escribe en stderr dónde quedó escuchando. Da los oyentes y los hosts de esas
// direcciones, para la guardia. Un error dice qué dirección falló.
func Escuchar(lista string) ([]net.Listener, []string, error) {
	var oyentes []net.Listener
	var hosts []string
	for _, d := range strings.Split(lista, ",") {
		d = strings.TrimSpace(d)
		host, _, err := net.SplitHostPort(d)
		if err != nil {
			return nil, nil, fmt.Errorf("dirección %q: %v", d, err)
		}
		if err := Permitida(net.ParseIP(host)); err != nil {
			return nil, nil, fmt.Errorf("dirección %q: %v", d, err)
		}
		ln, err := net.Listen("tcp", d)
		if err != nil {
			return nil, nil, err
		}
		// Se mira otra vez lo que de verdad quedó escuchando.
		if a, ok := ln.Addr().(*net.TCPAddr); !ok || Permitida(a.IP) != nil {
			return nil, nil, fmt.Errorf("dirección %q: quedó escuchando en %v, que no se permite (D-0018)", d, ln.Addr())
		}
		hosts = append(hosts, host)
		oyentes = append(oyentes, ln)
		fmt.Fprintf(os.Stderr, "escuchando en http://%s/\n", ln.Addr())
	}
	return oyentes, hosts, nil
}

// Servir atiende h en cada oyente y devuelve el primer error.
func Servir(h http.Handler, oyentes []net.Listener) error {
	errores := make(chan error, len(oyentes))
	for _, ln := range oyentes {
		srv := &http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second, ReadTimeout: 10 * time.Second, IdleTimeout: 2 * time.Minute}
		go func() { errores <- srv.Serve(ln) }()
	}
	return <-errores
}

// ---- La guardia de Host y Origin ------------------------------------------------------------

// Guardia deja pasar solo lo que viene de esta máquina o de los equipos de Kendry. hosts son los
// nombres por los que se le puede hablar (su IP de Tailscale y su nombre de MagicDNS), además de
// 127.0.0.1, localhost y ::1, que valen siempre.
//   - el Host tiene que ser uno de los nombres permitidos (así una página de otro sitio no
//     puede hablarle cambiando su DNS para que apunte aquí);
//   - si trae Origin (una página web), la página tiene que estar servida desde uno de esos
//     nombres, en cualquier puerto. A esas páginas se les deja leer y mandar órdenes; a las demás
//     se les contesta 403.
func Guardia(h http.Handler, hosts ...string) http.Handler {
	permitidos := map[string]bool{"127.0.0.1": true, "localhost": true, "::1": true}
	for _, n := range hosts {
		if n = normalizarHost(n); n != "" {
			permitidos[n] = true
		}
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if !permitidos[normalizarHost(hostSinPuerto(r.Host))] {
			ErrorJSON(w, http.StatusForbidden, "este servidor no atiende ese nombre")
			return
		}
		if o := r.Header.Get("Origin"); o != "" {
			u, err := url.Parse(o)
			if err != nil || !permitidos[normalizarHost(u.Hostname())] {
				ErrorJSON(w, http.StatusForbidden, "esa página no puede hablarle a la simulación")
				return
			}
			w.Header().Set("Access-Control-Allow-Origin", o)
			w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
			w.Header().Set("Vary", "Origin")
		}
		h.ServeHTTP(w, r)
	})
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

// EscribirJSON contesta con v en JSON, sin caché.
func EscribirJSON(w http.ResponseWriter, codigo int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(codigo)
	_ = json.NewEncoder(w).Encode(v)
}

// ErrorJSON contesta {"error": msg} con ese código.
func ErrorJSON(w http.ResponseWriter, codigo int, msg string) {
	EscribirJSON(w, codigo, map[string]string{"error": msg})
}

// ---- Las rutas con ".." (v-0004) ------------------------------------------------------------

// SinSubir contesta 404 a toda ruta con un tramo "..", también escrito %2e%2e o con %2f. Sin
// esto el mux redirige a la ruta limpia; así nadie ve siquiera hacia dónde se intentó subir.
func SinSubir(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		for _, tramo := range strings.FieldsFunc(r.URL.Path, func(c rune) bool { return c == '/' || c == '\\' }) {
			if tramo == ".." {
				http.NotFound(w, r)
				return
			}
		}
		h.ServeHTTP(w, r)
	})
}
