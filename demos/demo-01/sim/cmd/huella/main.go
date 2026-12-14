// huella corre un año entero del mundo con una muestra cada tantos minutos y saca dos huellas
// (SHA-256): una de los valores exactos, bit por bit, y otra de los datos redondeados que ve la
// vista. Si dos máquinas dan la misma huella, una fecha da el mismo día en las dos.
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

	"gwd/motor/armar"
	"gwd/motor/servir"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	rutaMundo := flag.String("mundo", "", "otro mundo, en vez del demo: tiempo, clima y mojarse con -cosa")
	rutaCosa := flag.String("cosa", "config/mojarse.json", "con -mundo, la configuración de la cosa que se moja")
	rutaContrato := flag.String("contrato", "../contrato/datos.json", "con -mundo, el contrato con que se sacan los datos redondeados")
	anio := flag.Int("anio", 2026, "año")
	paso := flag.Int("paso", 10, "minutos entre muestras")
	volcar := flag.Bool("volcar", false, "escribir cada valor exacto (para buscar dónde difieren dos máquinas)")
	flag.Parse()

	m, err := armar.Cargar(*rutaDemo)
	if *rutaMundo != "" {
		m, err = armar.Armar(nil, ".", armar.Demo{Mundo: *rutaMundo, Contrato: *rutaContrato, Sistemas: []armar.Pieza{
			{Sistema: "tiempo"}, {Sistema: "clima"}, {Sistema: "mojarse", Config: *rutaCosa}}})
	}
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
	escribir := func(x float64) {
		binary.LittleEndian.PutUint64(b[:], math.Float64bits(x))
		exacta.Write(b[:])
	}
	n := 0
	fin := time.Date(*anio+1, 1, 1, 0, 0, 0, 0, zona)
	for t := time.Date(*anio, 1, 1, 0, 0, 0, 0, zona); t.Before(fin); t = t.Add(time.Duration(*paso) * time.Minute) {
		p := m.En(t.UnixMilli())
		nombres := make([]string, 0, len(p.Valores))
		for k := range p.Valores {
			nombres = append(nombres, k)
		}
		sort.Strings(nombres)
		for _, k := range nombres {
			escribir(p.Valores[k])
			if *volcar {
				fmt.Printf("%s %s %x\n", t.Format("2006-01-02T15:04"), k, math.Float64bits(p.Valores[k]))
			}
		}
		for _, e := range p.Listas["lluvia_cerca"] {
			escribir(e["rumbo"])
			escribir(e["distancia"])
			escribir(e["fuerza"])
		}
		j, _ := json.Marshal(contrato.Datos(p))
		redondeada.Write(j)
		n++
	}
	fmt.Printf("%s/%s, %s\n", runtime.GOOS, runtime.GOARCH, runtime.Version())
	fmt.Printf("año %d, %d muestras cada %d min\n", *anio, n, *paso)
	fmt.Printf("huella exacta:     %x\n", exacta.Sum(nil))
	fmt.Printf("huella redondeada: %x\n", redondeada.Sum(nil))
}
