// medir corre el Demo 2 varias temporadas (abril a septiembre) y escribe, en markdown, lo que
// sale al lado de lo que piden las notas de reglas. Es la base de
// vault/construccion/demo-02-simulacion.md.
//
//	go run ./cmd/medir -desde 2026 -hasta 2035
package main

import (
	"flag"
	"fmt"
	"log"
	"math"

	"gwd/demo-02/sim/medida"
	"gwd/motor/armar"
	"gwd/motor/notar"
)

var meses = []string{"", "ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"}

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	desde := flag.Int("desde", 2026, "primer año")
	hasta := flag.Int("hasta", 2035, "último año")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	nt, err := armar.Sistema[*notar.Sistema](m)
	if err != nil {
		log.Fatal(err)
	}
	var anios []int
	for a := *desde; a <= *hasta; a++ {
		anios = append(anios, a)
	}
	series, err := medida.CorrerVarios(*rutaDemo, anios)
	if err != nil {
		log.Fatal(err)
	}
	r, err := medida.RolesDe(series[0], m.Demo.Medir)
	if err != nil {
		log.Fatal(err)
	}
	var dias []medida.Dia
	maximo := make([]float64, len(series[0].Entes))
	for i := range maximo {
		maximo[i] = math.Inf(-1)
	}
	for _, s := range series {
		dias = append(dias, medida.Dias(s, r)...)
		for i, x := range s.Maximo {
			maximo[i] = math.Max(maximo[i], x)
		}
	}
	s0 := series[0]
	cfg := nt.Config()
	mesesT := []int{}
	for mes := medida.DesdeMes; mes <= medida.HastaMes; mes++ {
		mesesT = append(mesesT, mes)
	}
	delMes := func(mes int, f func(d medida.Dia) bool) []medida.Dia {
		var r []medida.Dia
		for _, d := range dias {
			if (mes == 0 || d.Mes == mes) && f(d) {
				r = append(r, d)
			}
		}
		return r
	}
	todos := func(medida.Dia) bool { return true }
	despejados := func(d medida.Dia) bool { return d.Despejado }
	col := func(ds []medida.Dia, f func(d medida.Dia) float64) []float64 {
		var v []float64
		for _, d := range ds {
			v = append(v, f(d))
		}
		return v
	}
	rango := func(v []float64) string {
		return fmt.Sprintf("%.1f (%.1f a %.1f)", medida.Cuantil(v, 0.5), medida.Cuantil(v, 0.1), medida.Cuantil(v, 0.9))
	}
	parte := func(v []float64, f func(x float64) bool) string {
		n, k := 0, 0
		for _, x := range v {
			if math.IsNaN(x) {
				continue
			}
			n++
			if f(x) {
				k++
			}
		}
		if n == 0 {
			return "-"
		}
		return fmt.Sprintf("%.0f %%", 100*float64(k)/float64(n))
	}

	fmt.Printf("Corrida: %d temporadas (%d a %d, %s a %s), %d días, una muestra por minuto. Mediana y, entre paréntesis, del 10 al 90 %%.\n\n",
		len(anios), *desde, *hasta, meses[medida.DesdeMes], meses[medida.HastaMes], len(dias))

	// ---- El calor de las cosas ----
	fmt.Println("### El calor de las cosas, en días despejados")
	fmt.Println()
	fmt.Println("Piedra al sol: de 20 a 30 °C sobre el aire, pico de 14 a 16, de 9 a 11 h para enfriarse. Sombra: cerca del aire; de 6 a 8 h. Grieta: casi sin vaivén.")
	fmt.Println()
	fmt.Println("| Cosa | Sobre el aire en su pico (°C) | Hora del pico | Pico de 14 a 16 | Horas para enfriarse | Sobre el aire de 14 a 16 (°C) | Vaivén del día (°C) |")
	fmt.Println("|---|---|---|---|---|---|---|")
	ds := delMes(0, despejados)
	for c, nombre := range s0.Cosas {
		fmt.Printf("| %s | %s | %s | %s | %s | %s | %s |\n", nombre,
			rango(col(ds, func(d medida.Dia) float64 { return d.SobreAire[c] })),
			rango(col(ds, func(d medida.Dia) float64 { return d.HoraPico[c] })),
			parte(col(ds, func(d medida.Dia) float64 { return d.HoraPico[c] }), func(x float64) bool { return x >= 14 && x < 16 }),
			rango(col(ds, func(d medida.Dia) float64 { return d.Enfria[c] })),
			rango(col(ds, func(d medida.Dia) float64 { return d.SobreAire1416[c] })),
			rango(col(ds, func(d medida.Dia) float64 { return d.Vaiven[c] })))
	}
	fmt.Printf("| (el aire) | | | | | | %s |\n", rango(col(ds, func(d medida.Dia) float64 { return d.AireVaiv })))
	fmt.Println()
	fmt.Println("Por mes, todos los días (despejados o no): cuánto sobre el aire en su pico, mediana.")
	fmt.Println()
	fmt.Print("| Cosa |")
	for _, mes := range mesesT {
		fmt.Printf(" %s |", meses[mes])
	}
	fmt.Println()
	fmt.Println("|---|" + repetir("---|", len(mesesT)))
	for c, nombre := range s0.Cosas {
		fmt.Printf("| %s |", nombre)
		for _, mes := range mesesT {
			fmt.Printf(" %.1f |", medida.Cuantil(col(delMes(mes, todos), func(d medida.Dia) float64 { return d.SobreAire[c] }), 0.5))
		}
		fmt.Println()
	}
	fmt.Println()
	nub := delMes(0, func(d medida.Dia) bool { return d.Nublada })
	fmt.Printf("La grieta, en mañanas nubladas (%d días): sobre el aire de 14 a 16, %s °C; vaivén del día %s °C.\n\n",
		len(nub), rango(col(nub, func(d medida.Dia) float64 { return d.SobreAire1416[r.Grieta] })),
		rango(col(nub, func(d medida.Dia) float64 { return d.Vaiven[r.Grieta] })))

	// ---- Notar y reaccionar ----
	chico, grande := s0.Entes[r.Chico], s0.Entes[r.Grande]
	fmt.Printf("### La piedra buena en la mañana (%s es el chico; %s, el grande)\n\n", chico, grande)
	patrones := []string{"el chico la tiene y el grande se la quita", "el chico la tiene, sin que el grande se la quite", "solo el chico", "solo el grande", "nadie la toma"}
	fmt.Print("| Mes | Días | El chico la tuvo | No la tuvo |")
	for _, p := range patrones {
		fmt.Printf(" %s |", p)
	}
	fmt.Println()
	fmt.Println("|---|---|---|---|" + repetir("---|", len(patrones)))
	for _, mes := range append(mesesT, 0) {
		dm := delMes(mes, todos)
		cuenta := map[string]int{}
		tuvo := 0
		for _, d := range dm {
			p := medida.Patron(d.Secuencia, r)
			cuenta[p]++
			for _, e := range d.Secuencia {
				if e == r.Chico {
					tuvo++
					break
				}
			}
		}
		nombre := "todo"
		if mes > 0 {
			nombre = meses[mes]
		}
		fmt.Printf("| %s | %d | %d (%.0f %%) | %d |", nombre, len(dm), tuvo, 100*float64(tuvo)/float64(len(dm)), len(dm)-tuvo)
		for _, p := range patrones {
			fmt.Printf(" %d |", cuenta[p])
		}
		fmt.Println()
	}
	fmt.Println()

	fmt.Println("Cómo toma el chico la piedra buena la primera vez en la mañana, y si el grande la suelta por calor antes de las 12.")
	fmt.Println()
	fmt.Println("| Mes | Primero en la piedra: el chico | el grande | El chico la toma: pidiéndosela al grande | libre | Mañanas en que el grande la deja por calor | Veces por mañana (mediana) |")
	fmt.Println("|---|---|---|---|---|---|---|")
	for _, mes := range append(mesesT, 0) {
		dm := delMes(mes, todos)
		pc, pg, pide, libre, calor := 0, 0, 0, 0, 0
		var veces []float64
		for _, d := range dm {
			if len(d.Secuencia) > 0 {
				if d.Secuencia[0] == r.Chico {
					pc++
				} else if d.Secuencia[0] == r.Grande {
					pg++
				}
			}
			if d.ChicoPidio {
				pide++
			}
			if d.ChicoLibre {
				libre++
			}
			if d.GrandeSeVaPorCalor > 0 {
				calor++
			}
			veces = append(veces, float64(d.GrandeSeVaPorCalor))
		}
		nombre := "todo"
		if mes > 0 {
			nombre = meses[mes]
		}
		fmt.Printf("| %s | %d | %d | %d | %d | %d de %d | %.0f |\n", nombre, pc, pg, pide, libre, calor, len(dm), medida.Cuantil(veces, 0.5))
	}
	fmt.Println()

	fmt.Println("### Mediodía y días calientes")
	fmt.Println()
	fmt.Println("| Mes | Se va primero del sol: el chico | el grande | nadie | Todos en la grieta a la vez (12 a 17) | Cambios de sitio por día (" + chico + " / " + grande + ") | Veces que alguien cede, por día |")
	fmt.Println("|---|---|---|---|---|---|---|")
	for _, mes := range append(mesesT, 0) {
		dm := delMes(mes, todos)
		pc, pg, pn, tg := 0, 0, 0, 0
		var cc, cg, ced []float64
		for _, d := range dm {
			switch d.PrimeroSeVa {
			case r.Chico:
				pc++
			case r.Grande:
				pg++
			default:
				pn++
			}
			if d.TodosEnGrieta {
				tg++
			}
			cc = append(cc, float64(d.Cambios[r.Chico]))
			cg = append(cg, float64(d.Cambios[r.Grande]))
			ced = append(ced, float64(d.Cedio))
		}
		nombre := "todo"
		if mes > 0 {
			nombre = meses[mes]
		}
		fmt.Printf("| %s | %d | %d | %d | %d de %d | %.0f / %.0f | %.1f |\n", nombre, pc, pg, pn, tg, len(dm),
			medida.Cuantil(cc, 0.5), medida.Cuantil(cg, 0.5), media(ced))
	}
	fmt.Println()
	// Los días más calientes: el cuarto de días con la máxima más alta.
	maxs := col(dias, func(d medida.Dia) float64 { return d.AireMax })
	corte := medida.Cuantil(maxs, 0.75)
	cal := delMes(0, func(d medida.Dia) bool { return d.AireMax >= corte })
	tg := 0
	for _, d := range cal {
		if d.TodosEnGrieta {
			tg++
		}
	}
	fmt.Printf("En el cuarto de días más calientes (máxima de %.1f °C o más, %d días), todos terminan juntos en la grieta en %d (%.0f %%).\n\n", corte, len(cal), tg, 100*float64(tg)/float64(len(cal)))
	salio := 0
	for _, d := range nub {
		if d.GrandeSalio {
			salio++
		}
	}
	fmt.Printf("Mañanas nubladas: %d; en %d el grande salió de la grieta antes de las 12.\n\n", len(nub), salio)

	fmt.Println("### Nunca pasa de su máximo; de noche, en la grieta")
	fmt.Println()
	fmt.Println("| Ente | No pasa nunca de | Lo más alto que llegó (paso por paso) | Minutos por encima | Días con minutos por encima | De esos minutos, con la grieta ya por encima de su máximo | Minutos de noche fuera de la grieta |")
	fmt.Println("|---|---|---|---|---|---|---|")
	for i, e := range cfg.Entes {
		noche := 0
		for _, d := range dias {
			noche += d.NocheFuera[i]
		}
		encima, grietaEncima, diasEncima := 0, 0, 0
		for _, s := range series {
			ultimo := -1
			for k, c := range s.CalorE[i] {
				if float64(c) > e.NoPasaNuncaDe {
					encima++
					if float64(s.Calor[r.Grieta][k]) > e.NoPasaNuncaDe {
						grietaEncima++
					}
					if k/1440 != ultimo {
						diasEncima++
						ultimo = k / 1440
					}
				}
			}
		}
		fmt.Printf("| %s | %.0f °C | %.2f °C | %d | %d | %d | %d |\n", e.Nombre, e.NoPasaNuncaDe, maximo[i], encima, diasEncima, grietaEncima, noche)
	}
	gmax := math.Inf(-1)
	for _, s := range series {
		for _, c := range s.Calor[r.Grieta] {
			gmax = math.Max(gmax, float64(c))
		}
	}
	fmt.Printf("\nLo más caliente que llegó la grieta: %.2f °C.\n", gmax)
	fmt.Println()

}

func repetir(s string, n int) string {
	r := ""
	for i := 0; i < n; i++ {
		r += s
	}
	return r
}

func media(v []float64) float64 {
	if len(v) == 0 {
		return math.NaN()
	}
	s := 0.0
	for _, x := range v {
		s += x
	}
	return s / float64(len(v))
}
