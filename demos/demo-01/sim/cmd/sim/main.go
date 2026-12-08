// sim es el servidor de la simulación del Demo 1. Ver LEEME.md; para levantarlo, servir.sh.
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

	"gwd/demo-01/sim/mundo"
	"gwd/demo-01/sim/servidor"
)

func main() {
	rutaMundo := flag.String("mundo", "config/santo-domingo.json", "configuración del mundo")
	rutaCosa := flag.String("cosa", "config/lugar.json", "configuración de la cosa que se moja")
	escuchar := flag.String("escuchar", "127.0.0.1:8124", "direcciones donde escuchar, separadas por comas")
	carpeta := flag.String("carpeta", "..", "carpeta del demo (para servir /vista/ y /contrato/); vacía para no servir archivos")
	irA := flag.String("ir-a", "", "arrancar en este momento (2026-08-15T15:40) en vez de la hora real")
	flag.Parse()

	m, err := mundo.Cargar(*rutaMundo, *rutaCosa)
	if err != nil {
		log.Fatal(err)
	}
	reloj := servidor.NuevoReloj(nil)
	if *irA != "" {
		t, err := time.ParseInLocation("2006-01-02T15:04", *irA, m.Tiempo.Zona())
		if err != nil {
			log.Fatalf("-ir-a: %v", err)
		}
		reloj.IrA(t.UnixMilli())
	}
	h := servidor.Nuevo(m, reloj, *carpeta).Manejador()

	direcciones := strings.Split(*escuchar, ",")
	errores := make(chan error, len(direcciones))
	for _, d := range direcciones {
		d = strings.TrimSpace(d)
		host, _, err := net.SplitHostPort(d)
		if err != nil {
			log.Fatalf("dirección %q: %v", d, err)
		}
		// D-0018: nunca en todas las interfaces.
		if ip := net.ParseIP(host); host == "" || (ip != nil && ip.IsUnspecified()) {
			log.Fatalf("dirección %q: no se escucha en todas las interfaces (D-0018)", d)
		}
		ln, err := net.Listen("tcp", d)
		if err != nil {
			log.Fatal(err)
		}
		fmt.Fprintf(os.Stderr, "escuchando en http://%s/\n", d)
		go func() { errores <- (&http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second}).Serve(ln) }()
	}
	log.Fatal(<-errores)
}
