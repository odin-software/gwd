// huella corre la temporada que se mide del Demo 2 (abril a septiembre, medida.DesdeMes a
// HastaMes, la misma de siempre, para comparar con las huellas anotadas) con una muestra cada tantos minutos y saca la
// huella (SHA-256) de todos los valores de la pizarra, bit por bit. Si dos máquinas dan la misma
// huella, una fecha da el mismo día en las dos.
//
//	go run ./cmd/huella -anio 2026 -paso 10
package main

import (
	"crypto/sha256"
	"encoding/binary"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"math"
	"runtime"
	"sort"
	"time"

	"gwd/demo-02/sim/medida"
	"gwd/motor/armar"
	"gwd/motor/servir"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	anio := flag.Int("anio", 2026, "año")
	paso := flag.Int("paso", 10, "minutos entre muestras")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if err != nil {
		log.Fatal(err)
	}
	contrato, err := servir.CargarContrato(nil, m)
	if err != nil {
		log.Fatal(err)
	}
	zona := m.Tiempo.Zona()
	exacta, redondeada := sha256.New(), sha256.New()
	var b [8]byte
	n := 0
	fin := time.Date(*anio, medida.HastaMes+1, 1, 0, 0, 0, 0, zona)
	for t := time.Date(*anio, medida.DesdeMes, 1, 0, 0, 0, 0, zona); t.Before(fin); t = t.Add(time.Duration(*paso) * time.Minute) {
		p := m.En(t.UnixMilli())
		var ks []string
		for k := range p.Valores {
			ks = append(ks, k)
		}
		sort.Strings(ks)
		for _, k := range ks {
			binary.LittleEndian.PutUint64(b[:], math.Float64bits(p.Valores[k]))
			exacta.Write([]byte(k))
			exacta.Write(b[:])
		}
		for _, e := range p.Listas["lluvia_cerca"] {
			for _, k := range []string{"rumbo", "distancia", "fuerza"} {
				binary.LittleEndian.PutUint64(b[:], math.Float64bits(e[k]))
				exacta.Write(b[:])
			}
		}
		j, _ := json.Marshal(contrato.Datos(p))
		redondeada.Write(j)
		n++
	}
	fmt.Printf("%s/%s, %s\n", runtime.GOOS, runtime.GOARCH, runtime.Version())
	fmt.Printf("temporada %d, %d muestras cada %d min\n", *anio, n, *paso)
	fmt.Printf("huella exacta:     %x\n", exacta.Sum(nil))
	fmt.Printf("huella redondeada: %x\n", redondeada.Sum(nil))
}
