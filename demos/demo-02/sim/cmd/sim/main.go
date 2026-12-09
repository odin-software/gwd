// sim es el servidor de la simulación del Demo 2. Ver LEEME.md; para levantarlo, servir.sh.
package main

import (
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"strings"
	"time"

	"gwd/demo-02/sim/armar"
	"gwd/demo-02/sim/servidor"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	escuchar := flag.String("escuchar", "127.0.0.1:8127", "direcciones donde escuchar, separadas por comas")
	carpeta := flag.String("carpeta", "..", "carpeta del demo (para servir /vista/ y /contrato/); vacía para no servir archivos")
	irA := flag.String("ir-a", "", "arrancar en este momento (2026-08-15T15:40) en vez de la hora real")
	nombre := flag.String("nombre", "", "nombre de MagicDNS de esta máquina, para aceptarlo como Host")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	reloj := servidor.NuevoReloj(nil)
	inicio := time.Now().In(m.Tiempo.Zona())
	if *irA != "" {
		inicio, err = time.ParseInLocation("2006-01-02T15:04", *irA, m.Tiempo.Zona())
		if err != nil {
			log.Fatalf("-ir-a: %v", err)
		}
		if !m.Demo.Temporada.Dentro(inicio) {
			log.Fatalf("-ir-a: el demo corre del mes %d al %d", m.Demo.Temporada.DesdeMes, m.Demo.Temporada.HastaMes)
		}
	}
	// Fuera de la temporada (por ejemplo en diciembre, a la hora real) arranca al principio de la
	// siguiente.
	reloj.IrA(servidor.InicioDeTemporada(m, inicio).UnixMilli())

	hosts := []string{*nombre}
	var oyentes []net.Listener
	for _, d := range strings.Split(*escuchar, ",") {
		d = strings.TrimSpace(d)
		host, _, err := net.SplitHostPort(d)
		if err != nil {
			log.Fatalf("dirección %q: %v", d, err)
		}
		if err := permitida(net.ParseIP(host)); err != nil {
			log.Fatalf("dirección %q: %v", d, err)
		}
		ln, err := net.Listen("tcp", d)
		if err != nil {
			log.Fatal(err)
		}
		// Se mira otra vez lo que de verdad quedó escuchando.
		if a, ok := ln.Addr().(*net.TCPAddr); !ok || permitida(a.IP) != nil {
			log.Fatalf("dirección %q: quedó escuchando en %v, que no se permite (D-0018)", d, ln.Addr())
		}
		hosts = append(hosts, host)
		oyentes = append(oyentes, ln)
		fmt.Fprintf(os.Stderr, "escuchando en http://%s/\n", ln.Addr())
	}
	h := servidor.Nuevo(m, reloj, *carpeta, hosts...).Manejador()
	errores := make(chan error, len(oyentes))
	for _, ln := range oyentes {
		srv := &http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second, ReadTimeout: 10 * time.Second, IdleTimeout: 2 * time.Minute}
		go func() { errores <- srv.Serve(ln) }()
	}
	log.Fatal(<-errores)
}

// tailscale es el rango de direcciones que reparte Tailscale (100.64.0.0/10).
var tailscale = &net.IPNet{IP: net.IPv4(100, 64, 0, 0), Mask: net.CIDRMask(10, 32)}

// permitida dice si se puede escuchar en esa IP (D-0018): solo esta máquina o Tailscale, y
// escrita como número (un nombre podría resolver a cualquier cosa).
func permitida(ip net.IP) error {
	switch {
	case ip == nil:
		return fmt.Errorf("hace falta una IP escrita como número, de esta máquina (127.0.0.1) o de Tailscale")
	case ip.IsLoopback(), tailscale.Contains(ip):
		return nil
	}
	return fmt.Errorf("solo se escucha en esta máquina o en Tailscale, nunca en %v (D-0018)", ip)
}
