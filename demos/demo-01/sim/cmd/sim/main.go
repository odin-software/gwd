// sim es el servidor de la simulación del Demo 1. Ver LEEME.md; para levantarlo, servir.sh.
package main

import (
	"flag"
	"log"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/demo-01/sim/servidor"
	"gwd/motor/taller"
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
	taller.AvisarSiNoEsCarpeta(*motorVista)

	m, err := armar.Cargar(*rutaMundo, *rutaCosa)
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
	oyentes, hosts, err := taller.Escuchar(*escuchar)
	if err != nil {
		log.Fatal(err)
	}
	h := servidor.Nuevo(m, reloj, *carpeta, append([]string{*nombre}, hosts...)...).ConMotorVista(*motorVista).Manejador()
	log.Fatal(taller.Servir(h, oyentes))
}
