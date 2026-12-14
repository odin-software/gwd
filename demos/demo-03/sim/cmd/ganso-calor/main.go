// ganso-calor corre el Demo 3 varios años y cuenta, de los gansos, a qué hora comen, a qué hora
// los manda el calor, dónde pasan el día, cuándo se van y su energía (m-0033). Desde m-0034
// cuenta también cuándo los manda resguardarse con el sol arriba (el sol alto), las horas que
// comen en todos los días y la energía por hora.
//
//	go run ./cmd/ganso-calor -demo config/demo.json -nace 2025 -desde 2026 -hasta 2030
package main

import (
	"flag"
	"fmt"
	"log"
	"time"

	"gwd/motor/armar"
	"gwd/motor/energia"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	nace := flag.Int("nace", 2025, "año en que nace")
	desde := flag.Int("desde", 2026, "primer año que se cuenta")
	hasta := flag.Int("hasta", 2030, "último año")
	flag.Parse()
	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	nt, err := armar.Sistema[*notar.QueSigue](m)
	if err != nil {
		log.Fatal(err)
	}
	clases := nt.Config().Clases()
	v, err := m.Vivo()
	if err != nil {
		log.Fatal(err)
	}
	zona := m.Tiempo.Zona()
	v.Nacer(time.Date(*nace, 1, 1, 0, 0, 0, 0, zona).UnixMilli())
	v.Avanzar(time.Date(*desde, 1, 1, 0, 0, 0, 0, zona).UnixMilli())
	fin := time.Date(*hasta+1, 1, 1, 0, 0, 0, 0, zona).UnixMilli()

	// Por temporada (0: lluvias, dic-abr; 1: seca, may-nov) y hora: pasos presentes, comiendo,
	// mandados por el calor, en la sombra o el resguardo, en la orilla.
	var pres, come, calor, sombra, orilla, solAlto [2][24]int
	var enHora [2][24]float64 // energía sumada por hora, para el promedio
	var enSum, enMin [12]float64
	var enN [12]int
	for i := range enMin {
		enMin[i] = 1
	}
	idas := map[string]int{}
	fuera := map[string]int{}
	antes := map[string]bool{}
	pasoH := float64(m.PasoMs) / 3600000
	// Por ganso y día: pasos comiendo en la mañana (06-10), al mediodía (11-15) y en la tarde
	// (16-19), pasos mandados por el calor entre 11 y 16, y si estuvo fuera algún paso.
	type dia struct {
		man, med, tar, calor int
		fuera                bool
	}
	hoy := map[string]*dia{}
	var dias, puntas, conCalor [2]int
	var hMan, hMed, hTar [2]int          // pasos comiendo en los días con calor
	var tMan, tMed, tTar, tPuntas [2]int // lo mismo en todos los días en el rincón
	diaDe := -1
	temp := 0
	cerrar := func() {
		for _, d := range hoy {
			if d.fuera {
				continue
			}
			dias[temp]++
			tMan[temp] += d.man
			tMed[temp] += d.med
			tTar[temp] += d.tar
			if d.man > 0 && d.tar > 0 {
				tPuntas[temp]++
			}
			if d.calor >= 6 {
				conCalor[temp]++
				hMan[temp] += d.man
				hMed[temp] += d.med
				hTar[temp] += d.tar
				if d.man > 0 && d.tar > 0 {
					puntas[temp]++
				}
			}
		}
		hoy = map[string]*dia{}
	}
	for v.Instante()+v.PasoMs() <= fin {
		v.Paso()
		p := v.Ultima()
		mo := p.Momento
		t := 1
		if mes := mo.Month(); mes == 12 || mes <= 4 {
			t = 0
		}
		h := mo.Hour()
		if mo.YearDay() != diaDe {
			cerrar()
			diaDe, temp = mo.YearDay(), t
		}
		for _, e := range nt.EnPalabras(p) {
			if clases[e.Nombre] != "ganso" {
				continue
			}
			en := p.ValorO(nombres.DeEnte(e.Nombre, energia.Energia), -1)
			mi := int(mo.Month()) - 1
			enSum[mi] += en
			enN[mi]++
			if en < enMin[mi] {
				enMin[mi] = en
			}
			d := hoy[e.Nombre]
			if d == nil {
				d = &dia{}
				hoy[e.Nombre] = d
			}
			if e.Donde == "fuera" {
				d.fuera = true
				fuera[e.Nombre]++
				if antes[e.Nombre] {
					idas[e.Nombre]++
				}
				antes[e.Nombre] = false
				continue
			}
			antes[e.Nombre] = true
			pres[t][h]++
			enHora[t][h] += en
			if e.Manda == "resguardarse" && p.ValorO("sol_altura", -90) > 0 {
				solAlto[t][h]++
			}
			if e.Hace == "come" { // en una mata o en el barro (m-0042); fuera no llega aquí
				come[t][h]++
				switch {
				case h >= 6 && h < 11:
					d.man++
				case h >= 11 && h < 16:
					d.med++
				case h >= 16 && h < 20:
					d.tar++
				}
			}
			if e.Manda == "no_pasarse_de_calor" {
				calor[t][h]++
				if h >= 11 && h < 16 {
					d.calor++
				}
			}
			switch e.Donde {
			case "sombra", "sombra-agua", "sombra-oeste", "resguardo":
				sombra[t][h]++
			case "orilla":
				orilla[t][h]++
			}
		}
	}
	cerrar()
	anios := float64(*hasta - *desde + 1)
	fmt.Printf("%s, %d-%d\n", *rutaDemo, *desde, *hasta)
	for t, nom := range []string{"lluvias (dic-abr)", "seca (may-nov)"} {
		fmt.Printf("\n%s: hora, %% de los pasos presentes: comiendo / mandados por el calor / en sombra o resguardo / en la orilla / resguardado con el sol arriba; energía media\n", nom)
		for h := 0; h < 24; h++ {
			n := float64(pres[t][h])
			if n == 0 {
				continue
			}
			fmt.Printf("%02d  %5.1f  %5.1f  %5.1f  %5.1f  %5.1f   %.2f\n", h, 100*float64(come[t][h])/n, 100*float64(calor[t][h])/n,
				100*float64(sombra[t][h])/n, 100*float64(orilla[t][h])/n, 100*float64(solAlto[t][h])/n, enHora[t][h]/n)
		}
	}
	for t, nom := range []string{"lluvias", "seca"} {
		fmt.Printf("%s: %d días-ganso en el rincón; con al menos una hora mandado por el calor entre 11 y 16: %.0f %%; de esos, come en la mañana y en la tarde: %.0f %%\n",
			nom, dias[t], 100*float64(conCalor[t])/float64(dias[t]), 100*float64(puntas[t])/float64(max(conCalor[t], 1)))
		n := float64(max(conCalor[t], 1)) * 6
		fmt.Printf("  en esos días, horas comiendo: mañana (06-11) %.1f, mediodía (11-16) %.1f, tarde (16-20) %.1f\n",
			float64(hMan[t])/n, float64(hMed[t])/n, float64(hTar[t])/n)
		nt := float64(max(dias[t], 1)) * 6
		fmt.Printf("  todos los días, horas comiendo: mañana (06-11) %.1f, mediodía (11-16) %.1f, tarde (16-20) %.1f; come en las dos puntas: %.0f %%\n",
			float64(tMan[t])/nt, float64(tMed[t])/nt, float64(tTar[t])/nt, 100*float64(tPuntas[t])/float64(max(dias[t], 1)))
	}
	fmt.Printf("\nenergía de los gansos por mes (promedio/mínimo):")
	for i := range enSum {
		fmt.Printf(" %.2f/%.2f", enSum[i]/float64(enN[i]), enMin[i])
	}
	fmt.Println()
	for _, n := range []string{"ganso-1", "ganso-2"} {
		fmt.Printf("%s: %.1f idas por año, %.0f días fuera por año\n", n, float64(idas[n])/anios, float64(fuera[n])*pasoH/24/anios)
	}
}
