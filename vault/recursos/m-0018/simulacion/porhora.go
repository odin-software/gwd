// porhora mide en la simulación lo mismo que caida_por_hora.py en la estación (m-0018): la
// anomalía de la temperatura de cada hora contra la media de la misma hora y mes en días secos
// (sin lluvia ese día ni el anterior), k horas después de que empieza un aguacero, por la hora en
// que empieza (grupos de 3 horas) y la época. Solo aguaceros aislados: sin lluvia en las 12 horas
// antes.
package main

import (
	"flag"
	"fmt"
	"log"
	"math"
	"time"

	"gwd/demo-01/sim/clima"
	"gwd/demo-01/sim/mundo"
)

func main() {
	rutaMundo := flag.String("mundo", "config/santo-domingo.json", "")
	desde := flag.Int("desde", 2000, "")
	hasta := flag.Int("hasta", 2049, "")
	flag.Parse()
	m, err := mundo.Cargar(*rutaMundo)
	if err != nil {
		log.Fatal(err)
	}
	c := m.Clima
	zona := m.Tiempo.Zona()
	ini := time.Date(*desde, 1, 1, 0, 0, 0, 0, zona)
	fin := time.Date(*hasta+1, 1, 1, 0, 0, 0, 0, zona)
	nh := int(fin.Sub(ini).Hours()) + 48
	temp := make([]float64, nh)
	llueve := make([]bool, nh)
	mes := make([]int, nh)
	hora := make([]int, nh)
	h0 := clima.Minuto(ini) / 60
	var inicios []float64
	for i := 0; i < nh; i++ {
		t := ini.Add(time.Duration(i) * time.Hour)
		mes[i], hora[i] = int(t.Month()), t.Hour()
		s := c.Estado(t)
		temp[i] = s.Temperatura
		for mm := 0; mm < 60; mm += 10 {
			if c.Estado(t.Add(time.Duration(mm)*time.Minute)).Lluvia > 0 {
				llueve[i] = true
				break
			}
		}
		if t.Hour() == 0 {
			for _, a := range c.PlanDelDia(t.Year(), int(t.Month()), t.Day()).Aqui {
				inicios = append(inicios, a.Inicio)
			}
		}
	}
	ndias := nh / 24
	diaLluvia := make([]bool, ndias)
	for i := 0; i < ndias*24; i++ {
		if llueve[i] {
			diaLluvia[i/24] = true
		}
	}
	var sum, n [13][24]float64
	for i := 24; i < ndias*24; i++ {
		d := i / 24
		if !diaLluvia[d] && !diaLluvia[d-1] {
			sum[mes[i]][hora[i]] += temp[i]
			n[mes[i]][hora[i]]++
		}
	}
	epocaDe := func(mes int) string { return c.NombreEpoca(c.EpocaDeMes(mes)) }
	type clave struct {
		ep    string
		grupo int
		k     int
	}
	acc := map[clave][2]float64{}
	for _, a := range inicios {
		i := int(math.Floor(a/60 - h0))
		if i < 12 || i+12 >= nh {
			continue
		}
		aislado := true
		for j := 1; j <= 12; j++ {
			if llueve[i-j] {
				aislado = false
			}
		}
		if !aislado {
			continue
		}
		ep := epocaDe(mes[i])
		g := hora[i] / 3 * 3
		for k := -3; k <= 12; k++ {
			x := acc[clave{ep, g, k}]
			cl := sum[mes[i+k]][hora[i+k]] / n[mes[i+k]][hora[i+k]]
			x[0] += temp[i+k] - cl
			x[1]++
			acc[clave{ep, g, k}] = x
		}
	}
	ks := []int{-3, -1, 0, 1, 2, 3, 4, 6, 8, 10, 12}
	for e := 0; e < len(c.Config().Epocas); e++ {
		ep := c.NombreEpoca(e)
		fmt.Printf("== %s\ninicio       n", ep)
		for _, k := range ks {
			fmt.Printf(" %5s", fmt.Sprintf("%+d", k))
		}
		fmt.Println()
		for g := 0; g < 24; g += 3 {
			x := acc[clave{ep, g, 1}]
			if x[1] == 0 {
				continue
			}
			fmt.Printf("%02d-%02d    %5.0f", g, g+2, x[1])
			for _, k := range ks {
				y := acc[clave{ep, g, k}]
				fmt.Printf(" %5.1f", y[0]/y[1])
			}
			fmt.Println()
		}
	}
}
