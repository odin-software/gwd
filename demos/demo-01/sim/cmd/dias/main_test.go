package main

import (
	"bytes"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"testing"
	"time"

	"gwd/demo-01/sim/armar"
	"gwd/demo-01/sim/servidor"
)

const (
	rutaMundo = "../../config/santo-domingo.json"
	rutaCosa  = "../../config/lugar.json"
)

// Cada archivo es byte por byte lo que da /dia para ese día (A-0005), con Santo Domingo, a
// través de un cambio de mes y de año. El servidor usa otro mundo armado aparte y pide los días
// en otro orden, para que no cuente con lo que el primero ya calculó.
func TestCadaArchivoEsElDiaDelServidor(t *testing.T) {
	for _, paso := range []int{10, 30} {
		m, err := armar.Cargar(rutaMundo, rutaCosa)
		if err != nil {
			t.Fatal(err)
		}
		carpeta := t.TempDir()
		inicio := time.Date(2026, 12, 30, 0, 0, 0, 0, m.Tiempo.Zona())
		if err := escribirDias(m, inicio, 4, paso, carpeta); err != nil {
			t.Fatal(err)
		}
		esperados := []string{"2026-12-30.csv", "2026-12-31.csv", "2027-01-01.csv", "2027-01-02.csv"}
		hay, _ := filepath.Glob(filepath.Join(carpeta, "*"))
		for i := range hay {
			hay[i] = filepath.Base(hay[i])
		}
		sort.Strings(hay)
		if len(hay) != len(esperados) {
			t.Fatalf("paso %d: archivos %v, esperaba %v", paso, hay, esperados)
		}

		otro, err := armar.Cargar(rutaMundo, rutaCosa)
		if err != nil {
			t.Fatal(err)
		}
		h := servidor.Nuevo(otro, servidor.NuevoReloj(nil), "").Manejador()
		for i := len(esperados) - 1; i >= 0; i-- {
			nombre := esperados[i]
			if hay[i] != nombre {
				t.Fatalf("paso %d: archivos %v, esperaba %v", paso, hay, esperados)
			}
			archivo, err := os.ReadFile(filepath.Join(carpeta, nombre))
			if err != nil {
				t.Fatal(err)
			}
			r := httptest.NewRequest("GET", "/dia?fecha="+nombre[:10]+"&paso="+strconv.Itoa(paso), nil)
			r.Host = "127.0.0.1:8124"
			w := httptest.NewRecorder()
			h.ServeHTTP(w, r)
			if w.Code != 200 {
				t.Fatalf("/dia %s: %d %s", nombre, w.Code, w.Body)
			}
			if !bytes.Equal(archivo, w.Body.Bytes()) {
				t.Fatalf("paso %d, %s: el archivo (%d bytes) no es /dia (%d bytes)", paso, nombre, len(archivo), w.Body.Len())
			}
			if filas := bytes.Count(archivo, []byte("\n")); filas != 1+1440/paso {
				t.Fatalf("paso %d, %s: %d líneas", paso, nombre, filas)
			}
			if !bytes.Contains(archivo, []byte("\n"+nombre[:10]+"T00:00,")) {
				t.Fatalf("%s no empieza a la medianoche de su fecha", nombre)
			}
		}
	}
}
