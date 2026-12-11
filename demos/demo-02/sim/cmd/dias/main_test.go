package main

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"testing"
	"time"

	"gwd/demo-02/sim/armar"
	"gwd/demo-02/sim/servidor"
)

const rutaDemo = "../../config/demo.json"

// Cada archivo es byte por byte lo que da su ruta para ese día (A-0007), con Tucson, las cuatro
// series todos los días. Dos tramos: el fin de la temporada (29-sep a 2-oct, cambio de mes, donde
// cosas y entes se vacían) y el cambio de año (30-dic a 2-ene). Fuera de la temporada, cosas y
// entes son solo la cabeza. El servidor usa otro mundo armado aparte y pide los días
// en otro orden, para que no cuente con lo que el primero ya calculó.
func TestCadaArchivoEsElDiaDelServidor(t *testing.T) {
	tramos := []struct {
		desde  [3]int
		dentro []string // días en temporada
		fuera  []string // días fuera
		paso   int
	}{
		{[3]int{2026, 9, 29}, []string{"2026-09-29", "2026-09-30"}, []string{"2026-10-01", "2026-10-02"}, 10},
		{[3]int{2026, 12, 30}, nil, []string{"2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02"}, 30},
	}
	for _, tr := range tramos {
		m, err := armar.Cargar(rutaDemo)
		if err != nil {
			t.Fatal(err)
		}
		carpeta := t.TempDir()
		inicio := time.Date(tr.desde[0], time.Month(tr.desde[1]), tr.desde[2], 0, 0, 0, 0, m.Tiempo.Zona())
		if err := escribirDias(m, inicio, 4, tr.paso, carpeta); err != nil {
			t.Fatal(err)
		}

		otro, err := armar.Cargar(rutaDemo)
		if err != nil {
			t.Fatal(err)
		}
		h := servidor.Nuevo(otro, servidor.NuevoReloj(nil), "").Manejador()
		for k := len(servidor.Series) - 1; k >= 0; k-- {
			serie := servidor.Series[k].Nombre
			esperados := append(append([]string{}, tr.dentro...), tr.fuera...)
			// Cosas y entes: llenos en la temporada, solo la cabeza fuera. dia-cerca puede ir
			// vacío cualquier día sin lluvia cerca, así que no se mira.
			conTemporada := serie == "dia-cosas" || serie == "dia-entes"
			vacio := map[string]bool{}
			for _, f := range tr.fuera {
				vacio[f] = true
			}
			hay, _ := filepath.Glob(filepath.Join(carpeta, serie, "*"))
			for i := range hay {
				hay[i] = filepath.Base(hay[i])
			}
			sort.Strings(hay)
			if len(hay) != len(esperados) {
				t.Fatalf("%s: archivos %v, esperaba %v", serie, hay, esperados)
			}
			for i := len(esperados) - 1; i >= 0; i-- {
				fecha := esperados[i]
				if hay[i] != fecha+".csv" {
					t.Fatalf("%s: archivos %v, esperaba %v", serie, hay, esperados)
				}
				archivo, err := os.ReadFile(filepath.Join(carpeta, serie, fecha+".csv"))
				if err != nil {
					t.Fatal(err)
				}
				w := pedir(h, serie, fecha, tr.paso)
				if w.Code != 200 {
					t.Fatalf("/%s %s: %d %s", serie, fecha, w.Code, w.Body)
				}
				if !bytes.Equal(archivo, w.Body.Bytes()) {
					t.Fatalf("%s/%s: el archivo (%d bytes) no es /%s (%d bytes)", serie, fecha, len(archivo), serie, w.Body.Len())
				}
				lineas := bytes.Count(archivo, []byte("\n"))
				if conTemporada && vacio[fecha] != (lineas == 1) {
					t.Fatalf("%s/%s: %d líneas; fuera de la temporada va solo la cabeza", serie, fecha, lineas)
				}
				if serie == "dia" {
					if filas := bytes.Count(archivo, []byte("\n")); filas != 1+1440/tr.paso {
						t.Fatalf("%s: %d líneas", fecha, filas)
					}
					if !bytes.Contains(archivo, []byte("\n"+fecha+"T00:00,")) {
						t.Fatalf("%s no empieza a la medianoche de su fecha", fecha)
					}
				}
			}
		}
	}
}

func pedir(h http.Handler, serie, fecha string, paso int) *httptest.ResponseRecorder {
	r := httptest.NewRequest("GET", "/"+serie+"?fecha="+fecha+"&paso="+strconv.Itoa(paso), nil)
	r.Host = "127.0.0.1:8125"
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}
