// sim es el servidor de la simulación del Demo 2. Ver LEEME.md; para levantarlo, servir.sh.
package main

import (
	"flag"
	"log"
	"time"

	"gwd/demo-02/sim/armar"
	"gwd/demo-02/sim/servidor"
	"gwd/motor/taller"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	escuchar := flag.String("escuchar", "127.0.0.1:8127", "direcciones donde escuchar, separadas por comas")
	carpeta := flag.String("carpeta", "..", "carpeta del demo (para servir /vista/ y /contrato/); vacía para no servir archivos")
	motorVista := flag.String("motor-vista", "../../../motor/vista", "carpeta motor/vista del repositorio (para servir /motor/vista/; desde sim/ es ../../../motor/vista); vacía para no servirla")
	irA := flag.String("ir-a", "", "arrancar en este momento (2026-08-15T15:40) en vez de la hora real")
	nombre := flag.String("nombre", "", "nombre de MagicDNS de esta máquina, para aceptarlo como Host")
	flag.Parse()
	taller.AvisarSiNoEsCarpeta(*motorVista)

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

	oyentes, hosts, err := taller.Escuchar(*escuchar)
	if err != nil {
		log.Fatal(err)
	}
	h := servidor.Nuevo(m, reloj, *carpeta, append([]string{*nombre}, hosts...)...).ConMotorVista(*motorVista).Manejador()
	log.Fatal(taller.Servir(h, oyentes))
}
