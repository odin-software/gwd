// Package dias escribe días enteros del Demo 2 en CSV (Series): el cielo, la lluvia de cerca,
// cada cosa y cada ente, con los datos del contrato. gwd ya no los sirve: la vista del Demo 2 lee
// del flujo (A-0011, punto 2; a-0018). Se quedan para las herramientas de la simulación.
//
// Los datos los arma el motor con el archivo del contrato (contrato/datos.json; A-0012, punto 3).
// Lo único propio de aquí son las columnas de cada día.
package dias

import (
	"fmt"
	"strings"
	"time"

	"gwd/motor/armar"
	"gwd/motor/comun"
	"gwd/motor/servir"
)

// Serie es uno de los días enteros en CSV: su nombre (el de la ruta que gwd servía hasta
// a-0018), su cabeza y cómo se escriben las filas de un momento. Todas salen todo el año.
type Serie struct {
	Nombre string
	cabeza string
	fila   func(b *strings.Builder, d servir.Datos)
}

// cielo son las columnas de dia, después de momento.
var cielo = []string{"sol_altura", "sol_rumbo", "luna_altura", "luna_rumbo", "luna_iluminada", "lluvia", "nubes",
	"temperatura", "viento_fuerza", "viento_rumbo"}

// Series son los días enteros, en este orden: dia, dia-cerca, dia-cosas, dia-entes.
var Series = []Serie{
	{"dia", "momento," + strings.Join(cielo, ",") + ",rayos\n", func(b *strings.Builder, d servir.Datos) {
		b.WriteString(d.Texto("momento"))
		for _, k := range cielo {
			fmt.Fprintf(b, ",%g", d.Numero(k))
		}
		fmt.Fprintf(b, ",%s\n", d.Texto("rayos"))
	}},
	{"dia-cerca", "momento,rumbo,distancia,fuerza\n", func(b *strings.Builder, d servir.Datos) {
		for _, c := range d.Lista("lluvia_cerca") {
			fmt.Fprintf(b, "%s,%g,%g,%g\n", d.Texto("momento"), c.Numero("rumbo"), c.Numero("distancia"), c.Numero("fuerza"))
		}
	}},
	{"dia-cosas", "momento,nombre,sol,calor,caben,entes\n", func(b *strings.Builder, d servir.Datos) {
		for _, c := range d.Lista("cosas") {
			fmt.Fprintf(b, "%s,%s,%g,%g,%d,%s\n", d.Texto("momento"), c.Texto("nombre"), c.Numero("sol"), c.Numero("calor"),
				int(c.Numero("caben")), strings.Join(c.Textos("entes"), ";"))
		}
	}},
	{"dia-entes", "momento,nombre,donde,hace,ante,calor,manda\n", func(b *strings.Builder, d servir.Datos) {
		for _, e := range d.Lista("entes") {
			fmt.Fprintf(b, "%s,%s,%s,%s,%s,%g,%s\n", d.Texto("momento"), e.Texto("nombre"), e.Texto("donde"), e.Texto("hace"),
				e.Texto("ante"), e.Numero("calor"), e.Texto("manda"))
		}
	}},
}

// CSV es el día de la serie que empieza en inicio (medianoche del lugar), una muestra cada paso
// minutos. datos son los del contrato (servir.Lectura.Datos).
func (se Serie) CSV(m *armar.Mundo, datos func(*comun.Pizarra) servir.Datos, inicio time.Time, paso int) string {
	var b strings.Builder
	b.WriteString(se.cabeza)
	for minuto := 0; minuto < 1440; minuto += paso {
		se.fila(&b, datos(m.En(inicio.Add(time.Duration(minuto)*time.Minute).UnixMilli())))
	}
	return b.String()
}
