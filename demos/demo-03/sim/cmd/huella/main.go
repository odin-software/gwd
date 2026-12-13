// huella corre el Demo 3 desde que nace y saca la huella (SHA-256) de todos los valores de la
// pizarra de cada paso, bit por bit. Si dos máquinas dan la misma huella, el mundo da lo mismo en
// las dos.
//
//	go run ./cmd/huella -nace 2026-01-01 -dias 30
//	GOARCH=amd64 go run ./cmd/huella -nace 2026-01-01 -dias 30   # en la Mac, con Rosetta
package main

import (
	"flag"
	"fmt"
	"log"
	"runtime"

	"gwd/demo-03/sim/huella"
)

func main() {
	rutaDemo := flag.String("demo", "config/demo.json", "configuración del demo")
	nace := flag.String("nace", "2026-01-01", "cuándo nace el mundo")
	dias := flag.Int("dias", 30, "cuántos días")
	apagar := flag.Int("apagar", 0, "apagar y ponerse al día cada tantos pasos (0: nunca)")
	flag.Parse()
	h, err := huella.De(*rutaDemo, *nace, *dias, *apagar)
	if err != nil {
		log.Fatal(err)
	}
	fmt.Printf("%s/%s, %s\n", runtime.GOOS, runtime.GOARCH, runtime.Version())
	fmt.Printf("nace %s, %d días, apagando cada %d pasos\n", *nace, *dias, *apagar)
	fmt.Printf("huella exacta: %s\n", h)
}
