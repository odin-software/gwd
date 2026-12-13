// medir corre el Demo 3 varios años y escribe, en markdown, las siete cuentas del encargo m-0032.
// Es la base de vault/construccion/demo-03-simulacion.md.
//
//	go run ./cmd/medir -nace 2025 -desde 2026 -hasta 2035
package main

import (
	"flag"
	"fmt"
	"log"
	"sort"
	"strings"
	"time"

	"gwd/demo-03/sim/armar"
	"gwd/demo-03/sim/medida"
)

var meses = []string{"ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"}

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	nace := flag.Int("nace", 2025, "año en que nace el mundo (el 1 de enero)")
	desde := flag.Int("desde", 2026, "primer año que se cuenta")
	hasta := flag.Int("hasta", 2035, "último año")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	inicio := time.Now()
	as, err := medida.Correr(m, *nace, *desde, *hasta)
	if err != nil {
		log.Fatal(err)
	}
	dur := time.Since(inicio)
	n := float64(len(as))
	entes := m.Notar.Nombres()

	fmt.Printf("# Demo 3, años %d a %d (nace el 1 de enero de %d)\n\n", *desde, *hasta, *nace)
	fmt.Printf("Corrió %d años en %.1f s (%.1f s por año), con pasos de %.0f minutos.\n\n", len(as), dur.Seconds(), dur.Seconds()/n, float64(m.PasoMs)/60000)

	fila := func(nombre string, f func(a *medida.Anio, i int) float64, formato string) {
		var b strings.Builder
		fmt.Fprintf(&b, "| %s |", nombre)
		for i := 0; i < 12; i++ {
			s := 0.0
			for _, a := range as {
				s += f(a, i)
			}
			fmt.Fprintf(&b, " "+formato+" |", s/n)
		}
		fmt.Println(b.String())
	}
	cabeza := func(primera string) {
		fmt.Printf("| %s | %s |\n|---|%s\n", primera, strings.Join(meses, " | "), strings.Repeat("---|", 12))
	}

	fmt.Print("## 1. Las matas de sabana\n\nPromedio por mes de las doce manchas de sabana, en partes del tope (y el mojado del suelo):\n\n")
	cabeza("")
	fila("verde", func(a *medida.Anio, i int) float64 { return a.VerdeMes[i] }, "%.2f")
	fila("seco", func(a *medida.Anio, i int) float64 { return a.SecoMes[i] }, "%.2f")
	fila("mojado", func(a *medida.Anio, i int) float64 { return a.MojadoMes[i] }, "%.2f")
	fmt.Print("\nCada año: el primer día en que lo seco pasa a lo verde (amarillas) y, después, el primero en que lo verde vuelve a pasar a lo seco (verdes).\n\n")
	fmt.Println("| Año | Amarillas | Verdes |\n|---|---|---|")
	for _, a := range as {
		fmt.Printf("| %d | %s | %s |\n", a.Anio, vacio(a.Amarillas), vacio(a.Verdes))
	}

	fmt.Print("\n## 2. A qué horas come cada clase\n\nParte de los pasos comiendo que cae en cada hora del lugar (todos los años juntos):\n\n")
	clases := []string{}
	for c := range as[0].ComeHora {
		clases = append(clases, c)
	}
	sort.Strings(clases)
	var b strings.Builder
	b.WriteString("| Hora |")
	for _, c := range clases {
		b.WriteString(" " + c + " |")
	}
	b.WriteString("\n|---|" + strings.Repeat("---|", len(clases)))
	fmt.Println(b.String())
	tot := map[string]int{}
	for _, a := range as {
		for _, c := range clases {
			for h := 0; h < 24; h++ {
				tot[c] += a.ComeHora[c][h]
			}
		}
	}
	for h := 0; h < 24; h++ {
		var b strings.Builder
		fmt.Fprintf(&b, "| %02d |", h)
		for _, c := range clases {
			k := 0
			for _, a := range as {
				k += a.ComeHora[c][h]
			}
			fmt.Fprintf(&b, " %.1f %% |", 100*float64(k)/float64(max(1, tot[c])))
		}
		fmt.Println(b.String())
	}

	fmt.Print("\n## 3. La energía de cada ente\n\nPromedio por mes (y, abajo, el mínimo de cada mes en todos los años), en partes del tope:\n\n")
	cabeza("ente")
	for _, e := range entes {
		fila(e, func(a *medida.Anio, i int) float64 { return a.EnergiaMes[e][i] }, "%.2f")
	}
	fmt.Println()
	cabeza("mínimo")
	for _, e := range entes {
		var b strings.Builder
		fmt.Fprintf(&b, "| %s |", e)
		for i := 0; i < 12; i++ {
			mn := 1.0
			for _, a := range as {
				mn = min(mn, a.EnergiaMinMes[e][i])
			}
			fmt.Fprintf(&b, " %.2f |", mn)
		}
		fmt.Println(b.String())
	}
	fmt.Print("\nDías al año con algún paso `agotado`:\n\n")
	fmt.Printf("| Año | %s |\n|---|%s\n", strings.Join(entes, " | "), strings.Repeat("---|", len(entes)))
	for _, a := range as {
		var b strings.Builder
		fmt.Fprintf(&b, "| %d |", a.Anio)
		for _, e := range entes {
			fmt.Fprintf(&b, " %d |", a.DiasAgotado[e])
		}
		fmt.Println(b.String())
	}

	fmt.Print("\n## 4. Los gansos\n\nDías fuera por mes, sumados los dos gansos (promedio de los años):\n\n")
	cabeza("")
	fila("días fuera", func(a *medida.Anio, i int) float64 { return a.FueraMes[i] }, "%.1f")
	fmt.Print("\nLo que hizo cada ganso, año por año:\n\n")
	for _, a := range as {
		var partes []string
		for _, s := range a.Gansos {
			partes = append(partes, fmt.Sprintf("%s %s %s", s.Cuando.Format("01-02"), s.Ente, s.Que))
		}
		if len(partes) == 0 {
			partes = []string{"no se fue"}
		}
		fmt.Printf("- **%d:** %s\n", a.Anio, strings.Join(partes, "; "))
	}
	fmt.Print("\nCuántas veces al año, en promedio:\n\n")
	cuenta := map[string]int{}
	for _, a := range as {
		for _, s := range a.Gansos {
			cuenta[s.Que]++
		}
	}
	for _, q := range []string{"se va", "visita y se vuelve a ir", "visita y se queda"} {
		fmt.Printf("- %s: %.1f\n", q, float64(cuenta[q])/n)
	}

	fmt.Print("\n## 5. Pedidos y quién cede\n\nPor mes, promedio de los años. Pedidos por la clase que pide; cesiones como «el que cede ante el otro»:\n\n")
	tipos := map[string]bool{}
	tiposC := map[string]bool{}
	for _, a := range as {
		for i := 0; i < 12; i++ {
			for k := range a.Pedidos[i] {
				tipos[k] = true
			}
			for k := range a.Cede[i] {
				tiposC[k] = true
			}
		}
	}
	cabeza("")
	for _, k := range ordenar(tipos) {
		fila("pide "+k, func(a *medida.Anio, i int) float64 { return float64(a.Pedidos[i][k]) }, "%.1f")
	}
	for _, k := range ordenar(tiposC) {
		fila("cede "+k, func(a *medida.Anio, i int) float64 { return float64(a.Cede[i][k]) }, "%.1f")
	}

	fmt.Print("\n## 6. La mata del agua\n\nVerde por mes, en partes del tope, y kilos que se come cada clase de ella en el mes:\n\n")
	cabeza("")
	fila("verde", func(a *medida.Anio, i int) float64 { return a.AguaVerdeMes[i] }, "%.2f")
	for _, c := range clases {
		fila("kg "+c, func(a *medida.Anio, i int) float64 { return a.AguaComio[i][c] }, "%.1f")
	}

	fmt.Print("\n## 7. Si en las lluvias sobra pasto\n\nLa sabana entera (doce manchas): kilos de verde que hay (promedio del mes) y kilos que se comen en el mes, de verde y de seco:\n\n")
	cabeza("")
	fila("verde que hay", func(a *medida.Anio, i int) float64 { return a.SabanaVerdeKg[i] }, "%.0f")
	fila("verde comido", func(a *medida.Anio, i int) float64 { return a.SabanaComeKg[i] }, "%.1f")
	fila("seco comido", func(a *medida.Anio, i int) float64 { return a.SabanaComeSeco[i] }, "%.1f")
}

func vacio(s string) string {
	if s == "" {
		return "—"
	}
	return s
}

func ordenar(m map[string]bool) []string {
	var r []string
	for k := range m {
		r = append(r, k)
	}
	sort.Strings(r)
	return r
}
