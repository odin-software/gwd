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

// Cada archivo es byte por byte lo que da su ruta (/dia, /dia-cerca) para ese día (A-0005,
// A-0007), con Santo Domingo, a través de un cambio de mes y de año. El servidor usa otro mundo
// armado aparte y pide los días en otro orden, para que no cuente con lo que el primero ya calculó.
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
		todos, _ := filepath.Glob(filepath.Join(carpeta, "*"))
		if len(todos) != 2 {
			t.Fatalf("carpetas %v, esperaba dia y dia-cerca", todos)
		}

		otro, err := armar.Cargar(rutaMundo, rutaCosa)
		if err != nil {
			t.Fatal(err)
		}
		h := servidor.Nuevo(otro, servidor.NuevoReloj(nil), "").Manejador()
		for _, serie := range []string{"dia-cerca", "dia"} {
			hay, _ := filepath.Glob(filepath.Join(carpeta, serie, "*"))
			for i := range hay {
				hay[i] = filepath.Base(hay[i])
			}
			sort.Strings(hay)
			if len(hay) != len(esperados) {
				t.Fatalf("paso %d, %s: archivos %v, esperaba %v", paso, serie, hay, esperados)
			}
			for i := len(esperados) - 1; i >= 0; i-- {
				nombre := esperados[i]
				if hay[i] != nombre {
					t.Fatalf("paso %d, %s: archivos %v, esperaba %v", paso, serie, hay, esperados)
				}
				archivo, err := os.ReadFile(filepath.Join(carpeta, serie, nombre))
				if err != nil {
					t.Fatal(err)
				}
				r := httptest.NewRequest("GET", "/"+serie+"?fecha="+nombre[:10]+"&paso="+strconv.Itoa(paso), nil)
				r.Host = "127.0.0.1:8124"
				w := httptest.NewRecorder()
				h.ServeHTTP(w, r)
				if w.Code != 200 {
					t.Fatalf("/%s %s: %d %s", serie, nombre, w.Code, w.Body)
				}
				if !bytes.Equal(archivo, w.Body.Bytes()) {
					t.Fatalf("paso %d, %s/%s: el archivo (%d bytes) no es /%s (%d bytes)", paso, serie, nombre, len(archivo), serie, w.Body.Len())
				}
				filas := bytes.Count(archivo, []byte("\n"))
				if serie == "dia" {
					if filas != 1+1440/paso {
						t.Fatalf("paso %d, %s: %d líneas", paso, nombre, filas)
					}
					if !bytes.Contains(archivo, []byte("\n"+nombre[:10]+"T00:00,")) {
						t.Fatalf("%s no empieza a la medianoche de su fecha", nombre)
					}
				} else if !bytes.HasPrefix(archivo, []byte("momento,rumbo,distancia,fuerza\n")) {
					t.Fatalf("%s/%s no trae la cabeza de dia-cerca", serie, nombre)
				}
			}
		}
	}
}
