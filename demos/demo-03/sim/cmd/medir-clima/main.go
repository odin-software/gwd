// medir-clima corre el clima de Darwin muchos años y escribe, en markdown, lo que sale al lado de
// lo medido en el aeropuerto. Es la base de vault/construccion/investigacion/m-0032/clima-de-darwin.md.
//
//	go run ./cmd/medir-clima -desde 2000 -hasta 2099 -paso 5
//
// Los números "medidos" están copiados de las notas que se citan en cada tabla.
package main

import (
	"flag"
	"fmt"
	"log"
	"math"
	"sort"

	"gwd/motor/clima"
	"gwd/motor/clima/medida"
	"gwd/motor/mundo"
	"gwd/motor/tiempo"
)

var meses = []string{"ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"}

// Normales 1991-2020 del aeropuerto de Darwin (GHCN-Daily ASN00014015), de
// vault/construccion/investigacion/m-0026/lugar-y-clima.md, sección 2.
var (
	normalMm    = []float64{471, 412, 314, 105, 21, 2, 1, 1, 14, 69, 144, 279}
	normalDias1 = []float64{19.6, 18.2, 16.8, 7.6, 1.7, 0.2, 0.1, 0.2, 1.5, 5.5, 10.1, 15.0}
	normalDias0 = []float64{22.2, 20.9, 19.4, 10.0, 2.4, 0.6, 0.2, 0.5, 2.4, 7.8, 13.1, 17.9}
	normalMin   = []float64{25.1, 25.1, 24.9, 24.2, 22.3, 20.0, 19.3, 19.8, 22.9, 24.8, 25.4, 25.5}
	normalMax   = []float64{31.9, 31.7, 32.3, 33.0, 32.3, 31.1, 31.1, 31.9, 33.1, 33.7, 33.7, 33.0}
	// Tardes (12:00 a 22:00) con tormenta encima o en las cercanías (TS o VCTS) y lluvia aquí esa
	// tarde, por mes, en los METAR de 2005-2025 (m-0032/clima/tablas/r_rayos_por_mes.csv).
	tardesTormenta = []float64{8.67, 6.74, 7.66, 2.70, 0.19, 0.05, 0, 0, 0.43, 2.70, 6.80, 8.76}
)

func main() {
	ruta := flag.String("mundo", "config/darwin.json", "configuración del mundo")
	desde := flag.Int("desde", 2000, "primer año")
	hasta := flag.Int("hasta", 2099, "último año")
	paso := flag.Int("paso", 5, "minutos entre muestras")
	flag.Parse()

	var cfg mundo.Config
	if err := mundo.LeerJSON(*ruta, &cfg); err != nil {
		log.Fatal(err)
	}
	c, err := clima.Nuevo(cfg.Clima, cfg.Semilla)
	if err != nil {
		log.Fatal(err)
	}
	t, err := tiempo.Nuevo(cfg.Tiempo)
	if err != nil {
		log.Fatal(err)
	}
	r := medida.Correr(c, t.Zona(), *desde, *hasta, *paso)
	n := float64(r.Anios)

	// Días con 0.2 mm o más, la lluvia de cada año y de mayo a septiembre, y las rachas de días
	// seguidos con 1 mm o más por temporada (de septiembre a agosto, como m-0026).
	var dias02 [12]float64
	secaPorAnio := map[int]float64{}
	porAnio := map[int]float64{}
	rachaMax, rachas5 := map[int]int{}, map[int]int{}
	anio, mesAntes, racha := *desde, 1, 0
	for _, d := range r.Maximas {
		if d.Mes < mesAntes {
			anio++
		}
		mesAntes = d.Mes
		temporada := anio
		if d.Mes < 9 {
			temporada--
		}
		if d.Mm >= 0.2 {
			dias02[d.Mes-1]++
		}
		porAnio[anio] += d.Mm
		if d.Mes >= 5 && d.Mes <= 9 {
			secaPorAnio[anio] += d.Mm
		}
		if d.Mm >= 1 {
			racha++
			rachaMax[temporada] = max(rachaMax[temporada], racha)
			if racha == 5 {
				rachas5[temporada]++
			}
		} else {
			racha = 0
		}
	}

	fmt.Printf("# El clima de Darwin en la simulación\n\n")
	fmt.Printf("%s, años %d a %d (%d), una muestra cada %d minutos.\n\n", *ruta, *desde, *hasta, r.Anios, *paso)
	fmt.Println("## Por mes (simulación / medido 1991-2020)")
	fmt.Println()
	fmt.Println("| Mes | Lluvia mm | Días ≥1 mm | Días ≥0.2 mm | Mínima °C | Máxima °C | Tardes con tormenta y lluvia |")
	fmt.Println("|---|---|---|---|---|---|---|")
	var mm, mmN, d1, d1N, d0, d0N float64
	for m := 0; m < 12; m++ {
		dm := float64(r.DiasMes[m])
		sm := r.MmMes[m] / n
		s1 := float64(r.DiasLluvia1[m]) / n
		s0 := dias02[m] / n
		fmt.Printf("| %s | %.0f / %.0f | %.1f / %.1f | %.1f / %.1f | %.1f / %.1f | %.1f / %.1f | %.1f / %.1f |\n",
			meses[m], sm, normalMm[m], s1, normalDias1[m], s0, normalDias0[m],
			r.MinMes[m]/dm, normalMin[m], r.MaxMes[m]/dm, normalMax[m],
			float64(r.TardesRayosLluvia[m])/n, tardesTormenta[m])
		mm, mmN = mm+sm, mmN+normalMm[m]
		d1, d1N = d1+s1, d1N+normalDias1[m]
		d0, d0N = d0+s0, d0N+normalDias0[m]
	}
	fmt.Printf("| **año** | **%.0f / %.0f** | **%.0f / %.0f** | **%.0f / %.0f** | | | |\n\n", mm, mmN, d1, d1N, d0, d0N)

	seca := 0.0
	for m := 4; m <= 8; m++ {
		seca += r.MmMes[m] / n
	}
	var anios []float64
	for _, x := range secaPorAnio {
		anios = append(anios, x)
	}
	pocos := 0
	for _, x := range anios {
		if x < 20 {
			pocos++
		}
	}
	fmt.Printf("De mayo a septiembre: %.0f mm al año (%.1f %% del año; medido 2.1 %%). Años con menos de 20 mm en esos meses: %d de %d (medido: 13 de 30). El más lluvioso: %.0f mm (medido: 128).\n\n",
		seca, 100*seca/mm, pocos, len(anios), maximo(anios))

	var totales, largas, cuantas []float64
	for a := *desde; a <= *hasta; a++ {
		totales = append(totales, porAnio[a])
		if a < *hasta { // la última temporada queda cortada
			largas = append(largas, float64(rachaMax[a]))
			cuantas = append(cuantas, float64(rachas5[a]))
		}
	}
	fmt.Printf("Lluvia de un año: lo menos %.0f, 1 de cada 10 años menos de %.0f, la mediana %.0f, 1 de cada 10 más de %.0f, lo más %.0f mm (medido 1991-2020: 1074, 1363, 1803, 2455, 2777).\n\n",
		cuantil(totales, 0), cuantil(totales, 0.1), cuantil(totales, 0.5), cuantil(totales, 0.9), cuantil(totales, 1))
	fmt.Printf("La racha más larga de días seguidos con 1 mm o más, por temporada: mediana %.0f, de %.0f a %.0f (medido: 13, de 5 a 21). Rachas de 5 días o más por temporada: mediana %.0f, de %.0f a %.0f (medido: 5, de 1 a 10).\n\n",
		cuantil(largas, 0.5), cuantil(largas, 0), cuantil(largas, 1), cuantil(cuantas, 0.5), cuantil(cuantas, 0), cuantil(cuantas, 1))

	fmt.Println("## Lo que está lloviendo a cada hora, % de las muestras, por época")
	fmt.Println()
	fmt.Print("| Época |")
	for h := 0; h < 24; h += 3 {
		fmt.Printf(" %d h |", h)
	}
	fmt.Println()
	fmt.Print("|---|")
	for h := 0; h < 24; h += 3 {
		fmt.Print("---|")
	}
	fmt.Println()
	for e := range cfg.Clima.Epocas {
		fmt.Printf("| %s |", c.NombreEpoca(e))
		for h := 0; h < 24; h += 3 {
			fmt.Printf(" %.1f |", 100*medida.Parte(r.HoraLloviendo[e][h], r.HoraMuestras[e][h]))
		}
		fmt.Println()
	}
	fmt.Println()

	fmt.Println("## Viento medio, km/h, por época")
	fmt.Println()
	fmt.Print("| Época |")
	for h := 0; h < 24; h += 3 {
		fmt.Printf(" %d h |", h)
	}
	fmt.Println()
	fmt.Print("|---|")
	for h := 0; h < 24; h += 3 {
		fmt.Print("---|")
	}
	fmt.Println()
	for e := range cfg.Clima.Epocas {
		fmt.Printf("| %s |", c.NombreEpoca(e))
		for h := 0; h < 24; h += 3 {
			fmt.Printf(" %.1f |", r.VientoHora[e][h]/float64(max(1, r.VientoHoraN[e][h])))
		}
		fmt.Println()
	}
	fmt.Println()

	fmt.Println("## Ánimos por mes, % de los días (tranquilo / cargado / temporal)")
	fmt.Println()
	fmt.Println("| Mes | Tranquilo | Cargado | Temporal |")
	fmt.Println("|---|---|---|---|")
	for m := 0; m < 12; m++ {
		fmt.Printf("| %s |", meses[m])
		for a := range cfg.Clima.Animos {
			fmt.Printf(" %.1f |", 100*medida.Parte(r.DiasMesAnimo[m][a], r.DiasMes[m]))
		}
		fmt.Println()
	}
	fmt.Println()
	fmt.Printf("Lo más fuerte que llovió en una muestra: %.0f mm/h.\n", r.PicoMaximo)
}

// cuantil da el valor que deja la parte p de xs por debajo (el más cercano, sin mezclar).
func cuantil(xs []float64, p float64) float64 {
	if len(xs) == 0 {
		return math.NaN()
	}
	v := append([]float64(nil), xs...)
	sort.Float64s(v)
	return v[int(math.Round(p*float64(len(v)-1)))]
}

func maximo(xs []float64) float64 {
	m := math.Inf(-1)
	for _, x := range xs {
		m = math.Max(m, x)
	}
	return m
}
