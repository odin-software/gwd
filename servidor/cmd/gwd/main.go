// gwd sirve la landing y los demos vivos (A-0008). Ver servidor/LEEME.md.
//
//	go -C servidor run ./cmd/gwd -local   # en la Mac, desde la raíz del repositorio
//	gwd -escuchar 127.0.0.1:8098 -host gwd.systems   # en mimir
package main

import (
	"flag"
	"fmt"
	"io/fs"
	"log"
	"os"
	"os/signal"
	"strings"
	"syscall"

	"gwd/motor/taller"
	"gwd/servidor"
)

func main() {
	local := flag.Bool("local", false, "modo local: órdenes, recarga al guardar y escucha también en Tailscale")
	escuchar := flag.String("escuchar", "", "direcciones donde escuchar, separadas por comas (por defecto 127.0.0.1:8120 y Tailscale con -local; 127.0.0.1:8098 sin él)")
	host := flag.String("host", "", "nombres extra por los que se le habla, separados por comas (en mimir: gwd.systems)")
	repo := flag.String("repo", "", "raíz del repositorio, para leer de ahí en vez de lo que el binario lleva dentro (con -local se busca sola)")
	hijo := flag.Int("hijo", 0, "uso interno de -local: cuántos oyentes vienen abiertos")
	memoria := flag.String("memoria", "", "carpeta de la memoria de los mundos vivos (por defecto .gwd/ en la raíz con -local, /var/lib/gwd sin él)")
	flag.Parse()
	hosts := partir(*host)

	if *hijo > 0 {
		correrHijo(*hijo, *repo, hosts, *memoria)
		return
	}
	if *local {
		raiz := *repo
		if raiz == "" {
			var err error
			if raiz, err = servidor.Raiz(); err != nil {
				log.Fatal(err)
			}
		}
		ip, nombre := servidor.Tailscale()
		dirs := *escuchar
		if dirs == "" {
			dirs = "127.0.0.1:8120"
			if ip != "" {
				dirs += "," + ip + ":8120"
			}
		}
		oyentes, hs, err := taller.Escuchar(dirs)
		if err != nil {
			log.Fatal(err)
		}
		hosts = append(hosts, hs...)
		enTailscale := false
		fmt.Fprintln(os.Stderr, "Abre:")
		for i, ln := range oyentes {
			fmt.Fprintf(os.Stderr, "  http://%s/  ·  /demos/demo-1/  ·  /demos/demo-2/  ·  /demos/demo-3/\n", ln.Addr())
			enTailscale = enTailscale || (ip != "" && hs[i] == ip)
		}
		// El nombre de MagicDNS solo vale si escucha en la IP de Tailscale.
		if nombre != "" && enTailscale {
			hosts = append(hosts, nombre)
			fmt.Fprintf(os.Stderr, "  http://%s:%s/  (por nombre, en Tailscale)\n", nombre, puerto(oyentes[0].Addr().String()))
		}
		if err := servidor.Vigilar(raiz, oyentes, hosts, *memoria); err != nil {
			log.Fatal(err)
		}
		return
	}

	// En público: lo que lleva dentro, o el repositorio si se da -repo.
	var fsys fs.FS
	if *repo != "" {
		fsys = os.DirFS(*repo)
	} else {
		var err error
		if fsys, err = servidor.Contenido(); err != nil {
			log.Fatal(err)
		}
	}
	mem := *memoria
	if mem == "" {
		mem = servidor.MemoriaPorDefecto(false, "")
	}
	s, err := servidor.Nuevo(fsys, servidor.Opciones{Oculto: servidor.Oculto, Hosts: hosts, Memoria: mem})
	if err != nil {
		log.Fatal(err)
	}
	cerrarAlTerminar(s)
	dirs := *escuchar
	if dirs == "" {
		dirs = "127.0.0.1:8098"
	}
	oyentes, _, err := taller.Escuchar(dirs)
	if err != nil {
		log.Fatal(err)
	}
	log.Fatal(taller.Servir(s, oyentes))
}

// correrHijo es el servidor que arranca gwd -local, con los puertos que le pasa.
func correrHijo(n int, repo string, hosts []string, memoria string) {
	oyentes, err := servidor.Oyentes(n)
	if err != nil {
		log.Fatal(err)
	}
	if memoria == "" {
		memoria = servidor.MemoriaPorDefecto(true, repo)
	}
	s, err := servidor.Nuevo(os.DirFS(repo), servidor.Opciones{Local: true, Oculto: true, Hosts: hosts, Memoria: memoria})
	if err != nil {
		// Una configuración mala: se dice y se espera al próximo cambio (el de afuera sigue).
		log.Fatal(err)
	}
	cerrarAlTerminar(s)
	go s.EscucharAlDeAfuera(os.Stdin)
	// El de afuera espera esta línea, en la salida estándar, para cambiar al hijo de antes.
	fmt.Println("gwd: listo")
	log.Fatal(taller.Servir(s, oyentes))
}

// cerrarAlTerminar guarda la memoria de los mundos vivos cuando llega SIGTERM o Ctrl-C, y sale.
func cerrarAlTerminar(s *servidor.Servidor) {
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-c
		s.Cerrar()
		os.Exit(0)
	}()
}

func partir(s string) []string {
	var r []string
	for _, x := range strings.Split(s, ",") {
		if x = strings.TrimSpace(x); x != "" {
			r = append(r, x)
		}
	}
	return r
}

func puerto(dir string) string {
	if i := strings.LastIndex(dir, ":"); i >= 0 {
		return dir[i+1:]
	}
	return dir
}
