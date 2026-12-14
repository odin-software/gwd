// medir corre el clima de Santo Domingo muchos años y escribe, en markdown, lo que sale al lado
// de lo medido. Es la base del informe vault/construccion/demo-01-simulacion.md.
//
//	go run ./cmd/medir -desde 2000 -hasta 2199 -paso 10
//
// Los números "medidos" de aquí están copiados de las notas del vault que se citan en cada tabla.
package main

import (
	"flag"
	"fmt"
	"log"
	"path"
	"strings"

	"gwd/motor/armar"
	"gwd/motor/clima/medida"
)

var meses = []string{"ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"}

// Normales 1991-2020 (lluvia, máxima, mínima) y días con lluvia de ONAMET 1971-2000, de
// vault/fuentes/clima-de-santo-domingo.md.
var (
	normalMm   = []float64{68, 59, 54, 86, 151, 119, 157, 195, 192, 177, 148, 77}
	normalDias = []float64{8, 7, 7, 7, 11, 9, 11, 12, 12, 13, 11, 9}
	normalMax  = []float64{30.0, 30.0, 30.5, 30.9, 31.3, 31.9, 32.2, 32.3, 32.4, 32.0, 31.3, 30.6}
	normalMin  = []float64{21.2, 21.2, 21.7, 22.5, 23.5, 24.2, 24.2, 24.3, 24.1, 23.8, 22.9, 21.9}
	// Probabilidad de que esté lloviendo a cada hora, en %, de la estación (q1_lluvia_por_hora.csv).
	lloviendoSeca    = []float64{1.465, 1.275, 2.339, 1.946, 1.953, 2.339, 2.163, 2.614, 2.994, 2.314, 2.091, 2.553, 4.148, 5.497, 5.842, 6.405, 5.640, 6.350, 5.541, 5.077, 4.123, 3.253, 2.346, 2.133}
	lloviendoLluvias = []float64{3.974, 4.160, 4.914, 4.037, 4.016, 4.616, 4.763, 4.759, 5.297, 5.059, 4.696, 6.246, 8.031, 8.898, 10.106, 10.203, 9.904, 10.464, 9.654, 9.736, 8.426, 6.090, 4.678, 4.282}
)

func main() {
	rutaMundo := flag.String("mundo", "config/santo-domingo.json", "configuración del mundo")
	desde := flag.Int("desde", 2000, "primer año")
	hasta := flag.Int("hasta", 2199, "último año")
	paso := flag.Int("paso", 10, "minutos entre muestras")
	flag.Parse()

	// Solo el tiempo y el clima.
	m, err := armar.Armar(nil, path.Dir(*rutaMundo), armar.Demo{Mundo: path.Base(*rutaMundo),
		Sistemas: []armar.Pieza{{Sistema: "tiempo"}, {Sistema: "clima"}}})
	if err != nil {
		log.Fatal(err)
	}
	c := m.Clima
	cfg := c.Config()
	r := medida.Correr(c, m.Tiempo.Zona(), *desde, *hasta, *paso)
	na, ne := len(cfg.Animos), len(cfg.Epocas)
	anios := float64(r.Anios)
	pct := func(x float64) string { return fmt.Sprintf("%.0f %%", 100*x) }

	fmt.Printf("Corrida: %d años (%d a %d), una muestra cada %d minutos.\n\n", r.Anios, *desde, *hasta, *paso)

	fmt.Println("### Ánimos por mes (simulado / tabla de la regla 1)")
	fmt.Println()
	fmt.Println("| Mes | " + strings.Join(cfg.Animos, " | ") + " | Lo más lejos |")
	fmt.Println("|---|" + strings.Repeat("---|", na+1))
	for mes := 0; mes < 12; mes++ {
		fila, peor := []string{}, 0.0
		for a := 0; a < na; a++ {
			s := medida.Parte(r.DiasMesAnimo[mes][a], r.DiasMes[mes])
			t := cfg.RepartoPorMes[mes][a]
			peor = max(peor, abs(s-t))
			fila = append(fila, fmt.Sprintf("%.1f / %.0f", 100*s, 100*t))
		}
		fmt.Printf("| %s | %s | %.1f puntos |\n", meses[mes], strings.Join(fila, " | "), 100*peor)
	}
	fmt.Println()

	fmt.Println("### Pegado: qué parte de los días repite el ánimo de ayer")
	fmt.Println()
	fmt.Println("| Época | " + strings.Join(cfg.Animos, " | ") + " |")
	fmt.Println("|---|" + strings.Repeat("---|", na))
	for e := 0; e < ne; e++ {
		fila := []string{}
		for a := 0; a < na; a++ {
			tot := 0
			for b := 0; b < na; b++ {
				tot += r.Transicion[e][a][b]
			}
			fila = append(fila, pct(medida.Parte(r.Transicion[e][a][a], tot)))
		}
		fmt.Printf("| %s | %s |\n", c.NombreEpoca(e), strings.Join(fila, " | "))
	}
	fmt.Println()
	fmt.Println("Medido (regla 1, cómo se comprueba): cargado sigue a cargado 40 % en la seca y 54 % en lluvias; tranquilo a tranquilo 72 % y 61 %.")
	fmt.Println()
	for e := 0; e < ne; e++ {
		fmt.Printf("- Racha media de %s en %s: %.2f días.\n", cfg.Animos[na-1], c.NombreEpoca(e), medida.Parte(r.RachasTemp[e][1], r.RachasTemp[e][0]))
	}
	fmt.Println("- Medido: 1.3 días en la seca y 1.5 en lluvias.")
	fmt.Println()

	fmt.Println("### Lluvia aquí por ánimo (simulado / tabla de la regla 2)")
	fmt.Println()
	fmt.Println("| Ánimo | Época | Días con lluvia | Aguaceros por día con lluvia | Ligera / moderada / fuerte |")
	fmt.Println("|---|---|---|---|---|")
	for a := 0; a < na; a++ {
		for e := 0; e < ne; e++ {
			l := cfg.Lluvia.PorAnimo[cfg.Animos[a]][c.NombreEpoca(e)]
			cl := r.Clases[a][e]
			tot := 0
			for _, x := range cl {
				tot += x
			}
			partes := []string{}
			tabla := []string{}
			for i := range cl {
				partes = append(partes, fmt.Sprintf("%.0f", 100*medida.Parte(cl[i], tot)))
				tabla = append(tabla, fmt.Sprintf("%.0f", 100*l.RepartoDeFuerza[i]))
			}
			fmt.Printf("| %s | %s | %.1f %% / %.0f %% | %.2f / %.2f | %s / %s |\n", cfg.Animos[a], c.NombreEpoca(e),
				100*medida.Parte(r.DiasConLluvia[a][e], r.DiasAnimo[a][e]), 100*l.Llueve,
				medida.Parte(r.Aguaceros[a][e], r.DiasConLluvia[a][e]), 1+l.Segundo,
				strings.Join(partes, "/"), strings.Join(tabla, "/"))
		}
	}
	fmt.Println()
	fmt.Println("### Cuánto dura un aguacero (simulado / estación, m-0002 pregunta 2)")
	fmt.Println()
	fmt.Println("| Época | Hasta 1 h | Más de 3 h | Más de 6 h | Aguaceros al año |")
	fmt.Println("|---|---|---|---|---|")
	medDur := map[string][4]float64{"seca": {58, 8, 2, 66}, "lluvias": {51, 16, 5, 139}}
	for e := 0; e < ne; e++ {
		md := medDur[c.NombreEpoca(e)]
		fmt.Printf("| %s | %.0f %% / %.0f %% | %.0f %% / %.0f %% | %.1f %% / %.0f %% | %.0f / ~%.0f |\n", c.NombreEpoca(e),
			100*medida.Parte(r.DurCorta[e], r.DurTotal[e]), md[0],
			100*medida.Parte(r.DurLarga[e], r.DurTotal[e]), md[1],
			100*medida.Parte(r.DurMuyLarga[e], r.DurTotal[e]), md[2],
			float64(r.DurTotal[e])/anios, md[3])
	}
	fmt.Println()

	fmt.Println("### Lluvia por mes (simulado / normales)")
	fmt.Println()
	fmt.Println("| Mes | mm al mes | Días con 1 mm o más | Días con 0.1 mm o más | Días con lluvia (ONAMET) |")
	fmt.Println("|---|---|---|---|---|")
	totMm, totD1, totD01, totN, totND := 0.0, 0.0, 0.0, 0.0, 0.0
	for mes := 0; mes < 12; mes++ {
		mm := r.MmMes[mes] / anios
		d1 := float64(r.DiasLluvia1[mes]) / anios
		d01 := float64(r.DiasLluvia01[mes]) / anios
		totMm, totD1, totD01, totN, totND = totMm+mm, totD1+d1, totD01+d01, totN+normalMm[mes], totND+normalDias[mes]
		fmt.Printf("| %s | %.0f / %.0f | %.1f | %.1f | %.0f |\n", meses[mes], mm, normalMm[mes], d1, d01, normalDias[mes])
	}
	fmt.Printf("| año | %.0f / %.0f | %.0f | %.0f | %.0f |\n", totMm, totN, totD1, totD01, totND)
	fmt.Println()

	fmt.Println("### Hasta dónde llegan, por mes (regla 2, punto 7)")
	fmt.Println()
	fmt.Println("Con el agua del mes. Llegan a fuerte (m-0010, `+RA` de la estación): ene 6, feb 7, mar 6, abr 11, may 9, jun 9, jul 16, ago 12, sep 17, oct 13, nov 12, dic 5 %.")
	fmt.Println()
	fmt.Println("| Mes | Agua (mitad de mes) | Aguaceros al mes | Llegan a 7.6 mm/h | Llegan a 10 mm/h |")
	fmt.Println("|---|---|---|---|---|")
	for mes := 0; mes < 12; mes++ {
		agua := 1.0
		if len(cfg.Lluvia.AguaPorMes) == 12 {
			agua = cfg.Lluvia.AguaPorMes[mes]
		}
		fmt.Printf("| %s | %.2f | %.1f | %.1f %% | %.1f %% |\n", meses[mes], agua, float64(r.AguacerosMes[mes])/anios,
			100*medida.Parte(r.Llegan76Mes[mes], r.AguacerosMes[mes]), 100*medida.Parte(r.Llegan10Mes[mes], r.AguacerosMes[mes]))
	}
	fmt.Printf("\nLo más fuerte que llovió en una muestra: %.2f mm/h.\n\n", r.PicoMaximo)

	fmt.Println("### A qué hora llueve: parte de las horas en que está lloviendo (simulado / estación), en %")
	fmt.Println()
	fmt.Println("| Hora | " + strings.Join(nombresEpocas(c, ne), " | ") + " |")
	fmt.Println("|---|" + strings.Repeat("---|", ne))
	for h := 0; h < 24; h++ {
		fila := []string{}
		for e := 0; e < ne; e++ {
			med := lloviendoSeca
			if c.NombreEpoca(e) == "lluvias" {
				med = lloviendoLluvias
			}
			fila = append(fila, fmt.Sprintf("%.1f / %.1f", 100*medida.Parte(r.HoraLloviendo[e][h], r.HoraMuestras[e][h]), med[h]))
		}
		fmt.Printf("| %d | %s |\n", h, strings.Join(fila, " | "))
	}
	fmt.Println()

	fmt.Println("### Temperatura (simulado / normales)")
	fmt.Println()
	fmt.Println("Las normales son las de Santo Domingo. Los días secos no tienen aguacero aquí ni ese día ni el anterior; la configuración trae la máxima y la mínima de un día seco a mitad de mes.")
	fmt.Println()
	fmt.Println("| Mes | Máxima media | Mínima media | Máxima de los días secos | Mínima de los días secos |")
	fmt.Println("|---|---|---|---|---|")
	for mes := 0; mes < 12; mes++ {
		n, ns := float64(r.DiasMes[mes]), float64(max(r.DiasMesSeco[mes], 1))
		fmt.Printf("| %s | %.1f / %.1f | %.1f / %.1f | %.1f | %.1f |\n", meses[mes], r.MaxMes[mes]/n, normalMax[mes], r.MinMes[mes]/n, normalMin[mes],
			r.MaxMesSeco[mes]/ns, r.MinMesSeco[mes]/ns)
	}
	fmt.Println()
	for a := 0; a < na; a++ {
		for e := 0; e < ne; e++ {
			fmt.Printf("- Máxima media de los días %s en %s: %.1f °C.\n", cfg.Animos[a], c.NombreEpoca(e), r.MaxSumaAnimo[a][e]/float64(r.DiasAnimo[a][e]))
		}
	}
	fmt.Println("- Medido (regla 4, cómo se comprueba): días de temporal 28.6 °C en la seca y 29.5 °C en lluvias.")
	fmt.Println()

	fmt.Println("### Nubes en días sin aguacero cerca (simulado / curva medida de m-0004)")
	fmt.Println()
	horas := []int{3, 9, 12, 16, 19, 22}
	fmt.Println("| Ánimo | Época | 3:00 | 9:00 | 12:00 | 16:00 | 19:00 | 22:00 |")
	fmt.Println("|---|---|---|---|---|---|---|---|")
	for a := 0; a < na; a++ {
		for e := 0; e < ne; e++ {
			fila := []string{}
			for _, h := range horas {
				s := r.NubesHora[a][e][h] / float64(max(r.NubesHoraN[a][e][h], 1))
				fila = append(fila, fmt.Sprintf("%.2f / %.2f", s, cfg.Nubes.Curva[c.NombreEpoca(e)][cfg.Animos[a]][h]))
			}
			fmt.Printf("| %s | %s | %s |\n", cfg.Animos[a], c.NombreEpoca(e), strings.Join(fila, " | "))
		}
	}
	fmt.Println()

	fmt.Println("### Viento (simulado / estación por 0.8)")
	fmt.Println()
	fmt.Println("| Época | 3:00 | 9:00 | 12:00 | 15:00 | 18:00 | 21:00 | Calma de noche (0 a 7 h) | Tarde (13 a 16 h) sobre 17 km/h |")
	fmt.Println("|---|---|---|---|---|---|---|---|---|")
	for e := 0; e < ne; e++ {
		v := cfg.Viento.PorEpoca[c.NombreEpoca(e)]
		fila := []string{}
		for _, h := range []int{3, 9, 12, 15, 18, 21} {
			fila = append(fila, fmt.Sprintf("%.1f / %.1f", r.VientoHora[e][h]/float64(r.VientoHoraN[e][h]), v.Fuerza[h]))
		}
		calma, n, calmaMed := 0, 0, 0.0
		for h := 0; h < 8; h++ {
			calma += r.VientoCalma[e][h]
			n += r.VientoHoraN[e][h]
			calmaMed += v.Calma[h] / 8
		}
		fmt.Printf("| %s | %s | %s / %s | %s / 10 %% |\n", c.NombreEpoca(e), strings.Join(fila, " | "),
			pct(medida.Parte(calma, n)), pct(calmaMed), pct(medida.Parte(r.VientoTardeAlto[e], r.VientoTardeN[e])))
	}
	fmt.Println()

	fmt.Println("### La lluvia de cerca (simulado / regla 2, puntos 5 y 6, de m-0007)")
	fmt.Println()
	fmt.Println("| Ánimo | Época | Se ven venir | Se ven al irse | No llegan, por día | Tiempo con algo en lluvia_cerca |")
	fmt.Println("|---|---|---|---|---|---|")
	medVenir := map[string]string{"tranquilo": "7 %", "cargado": "45 a 49 %", "temporal": "27 a 32 %"}
	medIrse := map[string]string{"tranquilo": "14 %", "cargado": "33 %", "temporal": "30 %"}
	for a := 0; a < na; a++ {
		for e := 0; e < ne; e++ {
			l := cfg.Lluvia.PorAnimo[cfg.Animos[a]][c.NombreEpoca(e)]
			fmt.Printf("| %s | %s | %s / %s | %s / %s | %.2f / %.2f | %s |\n", cfg.Animos[a], c.NombreEpoca(e),
				pct(medida.Parte(r.VistosVenir[a][e], r.Aguaceros[a][e])), medVenir[cfg.Animos[a]],
				pct(medida.Parte(r.VistosIrse[a][e], r.Aguaceros[a][e])), medIrse[cfg.Animos[a]],
				medida.Parte(r.NoLlegan[a][e], r.DiasAnimo[a][e]), l.NoLleganPorDia,
				pct(medida.Parte(r.CercaMuestras[a][e], r.MuestrasAnimo[a][e])))
		}
	}
	fmt.Println()

	fmt.Println("### La máxima con la de ayer (regla 4, punto 4)")
	fmt.Println()
	fmt.Printf("Arrastre de la configuración: %g. Contado como `maxima_con_ayer.py` en la estación de Tucson (2005-2025: abril a septiembre 0.71; abril a junio 0.69; julio a septiembre 0.73).\n\n", cfg.Temperatura.ArrastreDelDia)
	fmt.Println("| Días | Correlación con ayer | Salto medio, °C | Pares |")
	fmt.Println("|---|---|---|---|")
	for _, f := range []struct {
		nombre string
		desde  int
		hasta  int
		secos  bool
	}{{"ene-dic, todos", 1, 12, false}, {"abr-sep, todos", 4, 9, false}, {"abr-sep, los dos secos", 4, 9, true},
		{"abr-jun, todos", 4, 6, false}, {"jul-sep, todos", 7, 9, false}} {
		corr, salto, n := r.ConAyer(func(m int) bool { return m >= f.desde && m <= f.hasta }, f.secos)
		fmt.Printf("| %s | %.2f | %.2f | %d |\n", f.nombre, corr, salto, n)
	}
	fmt.Println()

	if cfg.Lluvia.Rayos != nil {
		fmt.Println("### Los rayos, por mes (tardes de 12:00 a 22:00, al año)")
		fmt.Println()
		fmt.Println("| Mes | Tardes con rayos | Con lluvia aquí esa tarde | Sin lluvia aquí en todo el día | Solo lejos | Tardes con algo a la vista |")
		fmt.Println("|---|---|---|---|---|---|")
		var tot [5]float64
		for mes := 0; mes < 12; mes++ {
			v := [5]float64{float64(r.TardesRayos[mes]) / anios, float64(r.TardesRayosLluvia[mes]) / anios,
				float64(r.TardesRayosSecas[mes]) / anios, float64(r.TardesSoloLejos[mes]) / anios,
				float64(r.TardesAlgoALaVista[mes]) / anios}
			if mes >= 3 && mes <= 8 {
				for i := range tot {
					tot[i] += v[i]
				}
			}
			fmt.Printf("| %s | %.1f | %.1f | %.1f | %.1f | %.1f |\n", meses[mes], v[0], v[1], v[2], v[3], v[4])
		}
		fmt.Printf("| **abr-sep** | **%.1f** | **%.1f** | **%.1f** | **%.1f** | **%.1f** |\n", tot[0], tot[1], tot[2], tot[3], tot[4])
		fmt.Println()
		fmt.Println("Estación de Tucson (m-0014, 2007-2025), abril a septiembre: 58.7 tardes con rayos; 23.7 con lluvia aquí esa tarde; 30.2 sin lluvia aquí en todo el día; 23.8 solo con rayos lejanos.")
	}
}

func nombresEpocas(c interface{ NombreEpoca(int) string }, ne int) []string {
	var s []string
	for e := 0; e < ne; e++ {
		s = append(s, c.NombreEpoca(e))
	}
	return s
}

func abs(x float64) float64 {
	if x < 0 {
		return -x
	}
	return x
}
