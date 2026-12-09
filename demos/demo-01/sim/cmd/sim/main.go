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
	motorVista := flag.String("motor-vista", "../../../motor/vista", "carpeta motor/vista del repositorio (para servir /motor/vista/; desde sim/ es ../../../motor/vista); vacía para no servirla")
	irA := flag.String("ir-a", "", "arrancar en este momento (2026-08-15T15:40) en vez de la hora real")
	nombre := flag.String("nombre", "", "nombre de MagicDNS de esta máquina, para aceptarlo como Host")
	flag.Parse()
	if *motorVista != "" {
		if fi, err := os.Stat(*motorVista); err != nil || !fi.IsDir() {
			log.Printf("aviso: -motor-vista %q no es una carpeta; /motor/vista/ dará 404 y la vista no arrancará", *motorVista)
		}
	}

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
	direcciones := strings.Split(*escuchar, ",")
	hosts := []string{*nombre}
	var oyentes []net.Listener
	for _, d := range direcciones {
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
	h := servidor.Nuevo(m, reloj, *carpeta, hosts...).ConMotorVista(*motorVista).Manejador()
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
