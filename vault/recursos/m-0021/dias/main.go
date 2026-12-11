// dias corre el clima de un mundo y escribe un renglón por día: el ánimo, la lluvia del día (mm,
// con una muestra cada 10 minutos), la máxima y la mínima (de las mismas muestras) y los aguaceros
// que empiezan ese día con su duración. Es para comparar con la estación mes por mes (m-0021).
// No cambia nada del motor: solo lo usa.
package main

import (
	"bufio"
	"flag"
	"fmt"
	"log"
	"math"
	"os"
	"time"

	"gwd/demo-01/sim/armar"
)

func main() {
	rutaMundo := flag.String("mundo", "", "configuración del mundo")
	desde := flag.Int("desde", 2000, "primer año")
	hasta := flag.Int("hasta", 2149, "último año")
	paso := flag.Int("paso", 10, "minutos entre muestras")
	flag.Parse()
	m, err := armar.Cargar(*rutaMundo)
	if err != nil {
		log.Fatal(err)
	}
	c := m.Clima
	zona := m.Tiempo.Zona()
	w := bufio.NewWriter(os.Stdout)
	defer w.Flush()
	fmt.Fprintln(w, "fecha,anio,mes,animo,epoca,mm,tmax,tmin,aguaceros,ag_hasta_1h,ag_mas_3h,ag_mas_6h,minutos_lloviendo")
	for d := time.Date(*desde, 1, 1, 0, 0, 0, 0, zona); d.Year() <= *hasta; d = d.AddDate(0, 0, 1) {
		p := c.PlanDelDia(d.Year(), int(d.Month()), d.Day())
		mm, hi, lo, moja := 0.0, math.Inf(-1), math.Inf(1), 0
		for k := 0; k < 1440; k += *paso {
			s := c.Estado(d.Add(time.Duration(k) * time.Minute))
			mm += s.Lluvia * float64(*paso) / 60
			hi = math.Max(hi, s.Temperatura)
			lo = math.Min(lo, s.Temperatura)
			if s.Lluvia > 0 {
				moja += *paso
			}
		}
		n1, n3, n6 := 0, 0, 0
		for _, a := range p.Aqui {
			if a.Duracion <= 60 {
				n1++
			}
			if a.Duracion > 180 {
				n3++
			}
			if a.Duracion > 360 {
				n6++
			}
		}
		fmt.Fprintf(w, "%s,%d,%d,%s,%s,%.3f,%.2f,%.2f,%d,%d,%d,%d,%d\n", d.Format("2006-01-02"), d.Year(), int(d.Month()),
			c.NombreAnimo(p.Animo), c.NombreEpoca(p.Epoca), mm, hi, lo, len(p.Aqui), n1, n3, n6, moja)
	}
}
