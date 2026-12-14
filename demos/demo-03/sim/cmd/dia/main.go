// dia corre el Demo 3 desde que nace y escribe, un renglón por día, cómo van las matas y los
// entes, para mirarlo a ojo.
//
//	go run ./cmd/dia -desde 2026-01-01 -dias 400
package main

import (
	"flag"
	"fmt"
	"log"
	"strings"
	"time"

	"gwd/motor/armar"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	desde := flag.String("desde", "2026-01-01", "cuándo nace el mundo")
	dias := flag.Int("dias", 365, "cuántos días")
	traza := flag.String("traza", "", "una fecha: de ese día, cada paso de cada ente")
	flag.Parse()
	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	nt, err := armar.Sistema[*notar.QueSigue](m)
	if err != nil {
		log.Fatal(err)
	}
	cr, err := armar.Sistema[*crecer.Sistema](m)
	if err != nil {
		log.Fatal(err)
	}
	v, err := m.Vivo()
	if err != nil {
		log.Fatal(err)
	}
	t0, err := time.ParseInLocation("2006-01-02", *desde, m.Tiempo.Zona())
	if err != nil {
		log.Fatal(err)
	}
	v.Nacer(t0.UnixMilli())
	inicio := time.Now()
	for d := 1; d <= *dias; d++ {
		if dia := t0.AddDate(0, 0, d-1).Format("2006-01-02"); dia == *traza {
			for v.Instante()+v.PasoMs() <= t0.AddDate(0, 0, d).UnixMilli() {
				v.Paso()
				p := v.Ultima()
				ds := nt.EnPalabras(p)
				var b strings.Builder
				fmt.Fprintf(&b, "%s sol %.0f", p.Momento.Format("15:04"), p.ValorO("sol_altura", 0))
				for _, e := range ds {
					fmt.Fprintf(&b, " | %s %s %s %s %.1f %.3f", e.Nombre, e.Donde, e.Hace, e.Manda, e.Calor, p.ValorO(nombres.DeEnte(e.Nombre, energia.Energia), -1))
				}
				fmt.Println(b.String())
			}
		}
		v.Avanzar(t0.AddDate(0, 0, d).UnixMilli())
		p := v.Ultima()
		var b strings.Builder
		fmt.Fprintf(&b, "%s", p.Momento.Format("2006-01-02"))
		for _, c := range m.Lugar.Cosas {
			if c.Clase != "mata" {
				continue
			}
			tope := cr.Tope(c.Nombre)
			fmt.Fprintf(&b, " %s:%.2f/%.2f/%.2f", strings.TrimPrefix(c.Nombre, "mata-"),
				p.ValorO(nombres.DeCosa(c.Nombre, "mojado"), 0),
				p.ValorO(nombres.DeCosa(c.Nombre, crecer.Verde), 0)/tope,
				p.ValorO(nombres.DeCosa(c.Nombre, crecer.Seco), 0)/tope)
		}
		for _, n := range nt.Nombres() {
			fmt.Fprintf(&b, " %s:%.2f", n, p.ValorO(nombres.DeEnte(n, energia.Energia), -1))
			if p.ValorO(nombres.DeEnte(n, nombres.Donde), 0) < 0 {
				b.WriteString("F")
			}
		}
		fmt.Println(b.String())
	}
	fmt.Printf("# %d días en %v\n", *dias, time.Since(inicio))
}
