// Lector del vault: sirve las notas del vault de GWD como páginas, de solo lectura, para
// leerlas desde el celular por Tailscale (encargo m-0015). Lee los archivos en cada pedido.
//
// Escucha solo en 127.0.0.1 y en la IP de Tailscale de esta máquina, nunca en 0.0.0.0 (D-0018).
package main

import (
	"context"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"log"
	"net"
	"net/http"
	"os/exec"
	"strconv"
	"strings"
	"time"
)

func main() {
	carpeta := flag.String("vault", "../../vault", "carpeta del vault")
	puerto := flag.Int("puerto", 8125, "puerto")
	escuchar := flag.String("escuchar", "", "direcciones donde escuchar, separadas por comas; vacío: 127.0.0.1 y la IP de Tailscale")
	soloLocal := flag.Bool("solo-local", false, "escuchar solo en 127.0.0.1, sin Tailscale")
	nombre := flag.String("nombre", "", "nombre de MagicDNS de esta máquina (vacío: se pregunta a Tailscale)")
	flag.Parse()

	v, err := AbrirVault(*carpeta)
	if err != nil {
		log.Fatalf("vault: %v", err)
	}
	if _, err := v.Leer("inicio.md"); err != nil {
		log.Fatalf("vault: %s no parece el vault (no tiene inicio.md): %v", *carpeta, err)
	}

	direcciones := []string{}
	hosts := []string{*nombre}
	switch {
	case *escuchar != "":
		direcciones = strings.Split(*escuchar, ",")
	case *soloLocal:
		direcciones = []string{"127.0.0.1:" + strconv.Itoa(*puerto)}
	default:
		// Si Tailscale todavía no arrancó (justo después de entrar a la sesión), se sale con
		// error y launchd lo vuelve a intentar (KeepAlive).
		ts, err := preguntarTailscale()
		if err != nil {
			log.Fatalf("tailscale: %v (usa -solo-local para arrancar sin Tailscale)", err)
		}
		direcciones = []string{"127.0.0.1:" + strconv.Itoa(*puerto), net.JoinHostPort(ts.IP, strconv.Itoa(*puerto))}
		if *nombre == "" {
			hosts = append(hosts, ts.Nombre)
		}
	}

	var oyentes []net.Listener
	for _, d := range direcciones {
		ln, host, err := escucharEn(strings.TrimSpace(d))
		if err != nil {
			log.Fatal(err)
		}
		hosts = append(hosts, host)
		oyentes = append(oyentes, ln)
		log.Printf("escuchando en http://%s/", ln.Addr())
	}
	for _, h := range hosts {
		if h != "" && net.ParseIP(h) == nil {
			log.Printf("también por nombre: http://%s:%d/", h, *puerto)
		}
	}

	h := NuevoLector(v, hosts...).Manejador()
	errores := make(chan error, len(oyentes))
	for _, ln := range oyentes {
		srv := &http.Server{Handler: h, ReadHeaderTimeout: 10 * time.Second, ReadTimeout: 10 * time.Second,
			WriteTimeout: 60 * time.Second, IdleTimeout: 2 * time.Minute}
		go func() { errores <- srv.Serve(ln) }()
	}
	log.Fatal(<-errores)
}

// escucharEn abre una dirección si es de esta máquina o de Tailscale, y comprueba otra vez lo
// que de verdad quedó escuchando.
func escucharEn(d string) (net.Listener, string, error) {
	host, _, err := net.SplitHostPort(d)
	if err != nil {
		return nil, "", fmt.Errorf("dirección %q: %v", d, err)
	}
	if err := permitida(net.ParseIP(host)); err != nil {
		return nil, "", fmt.Errorf("dirección %q: %v", d, err)
	}
	ln, err := net.Listen("tcp", d)
	if err != nil {
		return nil, "", err
	}
	if a, ok := ln.Addr().(*net.TCPAddr); !ok || permitida(a.IP) != nil {
		ln.Close()
		return nil, "", fmt.Errorf("dirección %q: quedó escuchando en %v, que no se permite (D-0018)", d, ln.Addr())
	}
	return ln, host, nil
}

// tailscaleRango es el rango de direcciones que reparte Tailscale (100.64.0.0/10).
var tailscaleRango = &net.IPNet{IP: net.IPv4(100, 64, 0, 0), Mask: net.CIDRMask(10, 32)}

// permitida dice si se puede escuchar en esa IP (D-0018): solo esta máquina o Tailscale, y
// escrita como número (un nombre podría resolver a cualquier cosa). 0.0.0.0 y :: no pasan.
func permitida(ip net.IP) error {
	switch {
	case ip == nil:
		return errors.New("hace falta una IP escrita como número, de esta máquina (127.0.0.1) o de Tailscale")
	case ip.IsLoopback(), tailscaleRango.Contains(ip):
		return nil
	}
	return fmt.Errorf("solo se escucha en esta máquina o en Tailscale, nunca en %v (D-0018)", ip)
}

type datosTailscale struct{ IP, Nombre string }

// preguntarTailscale pide a la CLI de Tailscale la IPv4 y el nombre de MagicDNS de esta máquina.
func preguntarTailscale() (datosTailscale, error) {
	bin, err := exec.LookPath("tailscale")
	if err != nil {
		bin = "/Applications/Tailscale.app/Contents/MacOS/Tailscale"
	}
	ctx, cancelar := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancelar()
	salida, err := exec.CommandContext(ctx, bin, "status", "--self", "--json").Output()
	if err != nil {
		return datosTailscale{}, fmt.Errorf("no contesta (%v)", err)
	}
	return leerEstadoTailscale(salida)
}

func leerEstadoTailscale(salida []byte) (datosTailscale, error) {
	var st struct {
		BackendState string
		Self         struct {
			DNSName      string
			TailscaleIPs []string
		}
	}
	if err := json.Unmarshal(salida, &st); err != nil {
		return datosTailscale{}, fmt.Errorf("respuesta rara: %v", err)
	}
	if st.BackendState != "Running" {
		return datosTailscale{}, fmt.Errorf("no está conectado (estado %q)", st.BackendState)
	}
	for _, s := range st.Self.TailscaleIPs {
		if ip := net.ParseIP(s); ip != nil && ip.To4() != nil && tailscaleRango.Contains(ip) {
			return datosTailscale{IP: ip.String(), Nombre: strings.TrimSuffix(st.Self.DNSName, ".")}, nil
		}
	}
	return datosTailscale{}, errors.New("no tiene IPv4 de Tailscale")
}
