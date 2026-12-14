// dia escribe un día del Demo 2 como tabla: el aire, cada cosa y cada ente. Sirve para mirar un
// día a ojo.
//
//	go run ./cmd/dia -fecha 2026-06-15 -paso 15
package main

import (
	"flag"
	"fmt"
	"log"
	"strings"
	"time"

	"gwd/motor/armar"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	fecha := flag.String("fecha", "2026-06-15", "fecha")
	paso := flag.Int("paso", 15, "minutos entre filas")
	desde := flag.Int("desde", 5, "hora de la primera fila")
	hasta := flag.Int("hasta", 20, "hora de la última fila")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	nt, err := armar.Sistema[*notar.Sistema](m)
	if err != nil {
		log.Fatal(err)
	}
	dia, err := time.ParseInLocation("2006-01-02", *fecha, m.Tiempo.Zona())
	if err != nil {
		log.Fatal(err)
	}
	var cab []string
	cab = append(cab, "hora ", " aire", "nubes", "lluv")
	for _, c := range m.Lugar.Cosas {
		cab = append(cab, fmt.Sprintf("%-16s", c.Nombre+" sol/calor"))
	}
	for _, e := range nt.Nombres() {
		cab = append(cab, fmt.Sprintf("%-60s", e))
	}
	fmt.Println(strings.Join(cab, " | "))
	for t := dia.Add(time.Duration(*desde) * time.Hour); t.Before(dia.Add(time.Duration(*hasta)*time.Hour + time.Minute)); t = t.Add(time.Duration(*paso) * time.Minute) {
		p := m.En(t.UnixMilli())
		fila := []string{t.Format("15:04"), fmt.Sprintf("%5.1f", p.Valores["temperatura"]), fmt.Sprintf("%5.2f", p.Valores["nubes"]), fmt.Sprintf("%4.1f", p.Valores["lluvia"])}
		for _, c := range m.Lugar.Cosas {
			fila = append(fila, fmt.Sprintf("%4.2f %5.1f      ", p.Valores[nombres.DeCosa(c.Nombre, nombres.Sol)], p.Valores[nombres.DeCosa(c.Nombre, nombres.Calor)]))
		}
		for _, e := range nt.EnPalabras(p) {
			fila = append(fila, fmt.Sprintf("%-12s %-12s %-10s %4.1f %-20s", e.Donde, e.Hace, e.Ante, e.Calor, e.Manda))
		}
		fmt.Println(strings.Join(fila, " | "))
	}
}
