// dias escribe días de Santo Domingo en archivos, uno por serie y por día:
// <salida>/<serie>/AAAA-MM-DD.csv, con la fecha del lugar. Las series son las rutas del servidor,
// dia y dia-cerca, y cada archivo es, byte por byte, lo que da GET /<serie>?fecha=…&paso=…
// (A-0005, A-0007): los dos salen de servidor.DiaCSV y servidor.DiaCercaCSV. La landing los saca
// así antes de construirse.
//
//	go run ./cmd/dias -desde 2026-12-08 -dias 404 -salida ../../../landing/public/dias/demo-01
package main

import (
	"flag"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/demo-01/sim/servidor"
	"gwd/motor/mundo"
)

// serie es una ruta del servidor y cómo se escribe su día.
type serie struct {
	nombre string
	csv    func(m *mundo.Mundo, inicio time.Time, paso int) string
}

var series = []serie{
	{"dia", servidor.DiaCSV},
	{"dia-cerca", servidor.DiaCercaCSV},
}

func main() {
	rutaMundo := flag.String("mundo", "config/santo-domingo.json", "configuración del mundo")
	rutaCosa := flag.String("cosa", "config/lugar.json", "configuración de la cosa que se moja")
	desde := flag.String("desde", "", "primer día, AAAA-MM-DD, en la fecha del lugar")
	dias := flag.Int("dias", 1, "cuántos días")
	paso := flag.Int("paso", 10, "minutos entre filas, de 1 a 60 (como paso= de /dia)")
	salida := flag.String("salida", "", "carpeta donde escribir los días (una subcarpeta por serie)")
	flag.Parse()

	if *desde == "" || *salida == "" {
		log.Fatal("faltan -desde AAAA-MM-DD y -salida <carpeta>")
	}
	if *dias < 1 || *dias > 10000 {
		log.Fatal("-dias va de 1 a 10000")
	}
	if *paso < 1 || *paso > 60 {
		log.Fatal("-paso va en minutos, de 1 a 60")
	}
	m, err := armar.Cargar(*rutaMundo, *rutaCosa)
	if err != nil {
		log.Fatal(err)
	}
	inicio, err := time.ParseInLocation("2006-01-02", *desde, m.Tiempo.Zona())
	if err != nil {
		log.Fatal("-desde debe ser como 2026-08-15")
	}
	if err := escribirDias(m, inicio, *dias, *paso, *salida); err != nil {
		log.Fatal(err)
	}
	fmt.Printf("%d días desde %s en %s\n", *dias, *desde, *salida)
}

// escribirDias escribe n días desde inicio (medianoche del lugar), cada serie en su carpeta
// dentro de salida.
func escribirDias(m *mundo.Mundo, inicio time.Time, n, paso int, salida string) error {
	for _, s := range series {
		if err := os.MkdirAll(filepath.Join(salida, s.nombre), 0o755); err != nil {
			return err
		}
	}
	for i := 0; i < n; i++ {
		// Medianoche de cada fecha del lugar, como la lee /dia (no inicio + 24 h, por si el lugar
		// cambiara de hora).
		dia := time.Date(inicio.Year(), inicio.Month(), inicio.Day()+i, 0, 0, 0, 0, inicio.Location())
		for _, s := range series {
			ruta := filepath.Join(salida, s.nombre, dia.Format("2006-01-02")+".csv")
			if err := os.WriteFile(ruta, []byte(s.csv(m, dia, paso)), 0o644); err != nil {
				return err
			}
		}
	}
	return nil
}
