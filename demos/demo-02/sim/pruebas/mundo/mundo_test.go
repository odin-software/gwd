package mundo_test

import (
	"crypto/sha256"
	"encoding/binary"
	"fmt"
	"math"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/comun"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

const (
	rutaDemo      = "../../config/demo.json"
	rutaInventado = "../../config/pruebas/demo.json"
)

func notarDe(t *testing.T, m *armar.Mundo) *notar.Sistema {
	t.Helper()
	n, err := armar.Sistema[*notar.Sistema](m)
	if err != nil {
		t.Fatal(err)
	}
	return n
}

func cargar(t *testing.T, ruta string) *armar.Mundo {
	t.Helper()
	m, err := armar.Cargar(ruta)
	if err != nil {
		t.Fatal(err)
	}
	return m
}

// iguales compara dos pizarras bit por bit.
func iguales(a, b *comun.Pizarra) string {
	if len(a.Valores) != len(b.Valores) {
		return fmt.Sprintf("distinta cantidad de valores: %d y %d", len(a.Valores), len(b.Valores))
	}
	for k, v := range a.Valores {
		if w, ok := b.Valores[k]; !ok || math.Float64bits(v) != math.Float64bits(w) {
			return fmt.Sprintf("%s: %v contra %v", k, v, w)
		}
	}
	if !a.Momento.Equal(b.Momento) {
		return "momento distinto"
	}
	return ""
}

// Saltar a un momento da lo mismo que llegar a él dejando correr el tiempo (D-0020), también
// para los entes, que tienen memoria. Se llega paso a paso (de 37 s, que no caen en el paso de
// los entes ni en el minuto) desde la tarde anterior, pasando por el reinicio de las 3, hasta la
// tarde siguiente; cada tanto se compara con un mundo nuevo que salta directo ahí.
func TestSaltarDaLoMismoQueLlegar(t *testing.T) {
	for _, ruta := range []string{rutaDemo, rutaInventado} {
		llegando := cargar(t, ruta)
		zona := llegando.Tiempo.Zona()
		for _, dia := range []time.Time{time.Date(2026, 5, 20, 0, 0, 0, 0, zona), time.Date(2031, 8, 3, 0, 0, 0, 0, zona)} {
			desde := dia.Add(-6 * time.Hour).UnixMilli()
			hasta := dia.Add(20 * time.Hour).UnixMilli()
			revisados := 0
			for i, inst := 0, desde; inst < hasta; i, inst = i+1, inst+37000 {
				p := llegando.En(inst)
				if i%97 != 0 {
					continue
				}
				saltando := cargar(t, ruta)
				if d := iguales(p, saltando.En(inst)); d != "" {
					t.Fatalf("%s, %s: llegar y saltar difieren: %s", ruta, time.UnixMilli(inst).In(zona), d)
				}
				revisados++
			}
			if revisados < 20 {
				t.Fatalf("se revisaron solo %d momentos", revisados)
			}
		}
	}
}

// Ir hacia atrás y volver a pedir el mismo momento da lo mismo (el repaso se rehace igual).
func TestVolverAtrasDaLoMismo(t *testing.T) {
	m := cargar(t, rutaDemo)
	zona := m.Tiempo.Zona()
	t1 := time.Date(2027, 7, 14, 15, 20, 11, 0, zona).UnixMilli()
	a := m.En(t1)
	m.En(time.Date(2027, 7, 14, 9, 0, 0, 0, zona).UnixMilli())
	m.En(time.Date(2027, 7, 1, 9, 0, 0, 0, zona).UnixMilli())
	if d := iguales(a, m.En(t1)); d != "" {
		t.Fatal(d)
	}
}

// El repaso de cada día empieza a la hora de reinicio con los entes en su resguardo y el cuerpo
// al calor de ese sitio. Eso tiene que ser lo que ya pasaba: justo antes del reinicio todos los
// entes están ahí y su cuerpo tiene, casi exacto, ese calor. Si no, el día saltaría a esa hora.
// Se mira con el lugar del contrato y con el inventado. El cuerpo no puede saltar más de una
// cienmilésima de grado (en Tucson salta menos de una millonésima; el ente inventado "uno", con
// un cuerpo lento y el reinicio a las 2, salta una millonésima). La vista ve centésimas.
func TestElReinicioNoSeNota(t *testing.T) {
	for _, ruta := range []string{rutaDemo, rutaInventado} {
		m := cargar(t, ruta)
		zona := m.Tiempo.Zona()
		nt := notarDe(t, m)
		cfg := nt.Config()
		revisados := 0
		for _, anio := range []int{2026, 2077, 2213} {
			// Todo el año (D-0034), un día sí y otro no, para que tarde lo de antes.
			for d := time.Date(anio, 1, 2+anio%2, 0, 0, 0, 0, zona); d.Year() == anio; d = d.AddDate(0, 0, 2) {
				antes := d.Add(time.Duration(cfg.ReinicioHora)*time.Hour - time.Millisecond).UnixMilli()
				p := m.En(antes)
				q := m.En(antes + 1)
				for _, e := range cfg.Entes {
					resguardo := e.Resguardo()
					for _, x := range []*comun.Pizarra{p, q} {
						if got := int(x.Valores[nombres.DeEnte(e.Nombre, nombres.Donde)]); got != m.Lugar.Indice(resguardo) {
							t.Fatalf("%s %s %s: %s no está en %s antes del reinicio", ruta, d.Format("2006-01-02"), x.Momento.Format("15:04:05.000"), e.Nombre, resguardo)
						}
					}
					// De noche manda el punto resguardarse, y manda dice su palabra (contrato v3: en
					// Tucson, "resguardarse").
					for _, ep := range nt.EnPalabras(p) {
						if ep.Nombre == e.Nombre && ep.Manda != e.Lista[0].Palabra() {
							t.Fatalf("%s %s: antes del reinicio %s manda %q, no %q", ruta, d.Format("2006-01-02"), e.Nombre, ep.Manda, e.Lista[0].Palabra())
						}
					}
					if ruta == rutaDemo && e.Lista[0].Palabra() != "resguardarse" {
						t.Fatalf("%s: el resguardo de %s se llama %q en manda; el contrato dice resguardarse", ruta, e.Nombre, e.Lista[0].Palabra())
					}
					cp := p.Valores[nombres.DeEnte(e.Nombre, nombres.Calor)]
					cq := q.Valores[nombres.DeEnte(e.Nombre, nombres.Calor)]
					if math.Abs(cp-cq) > 1e-5 {
						t.Fatalf("%s %s: el cuerpo de %s salta en el reinicio: %.9f a %.9f", ruta, d.Format("2006-01-02"), e.Nombre, cp, cq)
					}
				}
				revisados++
			}
		}
		if revisados < 3*181 {
			t.Fatalf("%s: solo %d días", ruta, revisados)
		}
	}
}

// Una hora de reinicio que no cae de noche todos los días del año no se acepta.
func TestReinicioDeDiaNoSeAcepta(t *testing.T) {
	dir := t.TempDir()
	copiar := func(de, a string, cambiar func(string) string) {
		b, err := os.ReadFile(de)
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, a), []byte(cambiar(string(b))), 0o644); err != nil {
			t.Fatal(err)
		}
	}
	igual := func(s string) string { return s }
	abs, _ := filepath.Abs("../../config")
	copiar("../../config/demo.json", "demo.json", func(s string) string {
		s = strings.Replace(s, `"tucson.json"`, `"`+filepath.Join(abs, "tucson.json")+`"`, 1)
		s = strings.Replace(s, `"../../contrato/lugar.json"`, `"`+filepath.Join(abs, "../../contrato/lugar.json")+`"`, 1)
		return s
	})
	copiar("../../config/calor.json", "calor.json", igual)
	copiar("../../config/entes.json", "entes.json", igual)
	if _, err := armar.Cargar(filepath.Join(dir, "demo.json")); err != nil {
		t.Fatalf("la copia sin cambios no carga: %v", err)
	}
	// A las 6 de la mañana de junio ya salió el sol en Tucson (sale hacia las 5:20).
	copiar("../../config/entes.json", "entes.json", func(s string) string {
		return strings.Replace(s, `"reinicio_hora": 3`, `"reinicio_hora": 6`, 1)
	})
	if _, err := armar.Cargar(filepath.Join(dir, "demo.json")); err == nil || !strings.Contains(err.Error(), "no cae de noche") {
		t.Fatalf("reinicio a las 6: %v", err)
	}
}

// En ninguna cosa hay más entes de los que caben, y cada ente está en una cosa de su alcance o
// fuera. Con el lugar del contrato y con el inventado (tres entes, otras cosas, otras palabras).
func TestNuncaCabenMasDeLosQueCaben(t *testing.T) {
	for _, ruta := range []string{rutaDemo, rutaInventado} {
		m := cargar(t, ruta)
		zona := m.Tiempo.Zona()
		nt := notarDe(t, m)
		cfg := nt.Config()
		vistos := map[string]bool{}
		for tt := time.Date(2026, 6, 1, 0, 0, 0, 0, zona); tt.Before(time.Date(2026, 6, 15, 0, 0, 0, 0, zona)); tt = tt.Add(time.Minute) {
			p := m.En(tt.UnixMilli())
			cuantos := map[int]int{}
			for _, e := range cfg.Entes {
				d := int(p.Valores[nombres.DeEnte(e.Nombre, nombres.Donde)])
				cuantos[d]++
				if d >= 0 && len(e.Alcance) > 0 {
					ok := false
					for _, a := range e.Alcance {
						ok = ok || m.Lugar.Indice(a) == d
					}
					if !ok {
						t.Fatalf("%s: %s está en %s, fuera de su alcance", ruta, e.Nombre, m.Lugar.Cosas[d].Nombre)
					}
				}
			}
			for d, n := range cuantos {
				if d >= 0 && n > m.Lugar.Cosas[d].Caben {
					t.Fatalf("%s %s: en %s hay %d y caben %d", ruta, tt, m.Lugar.Cosas[d].Nombre, n, m.Lugar.Cosas[d].Caben)
				}
			}
			for _, e := range nt.EnPalabras(p) {
				vistos[e.Hace] = true
				vistos[e.Manda] = true
			}
		}
		// Con el mundo inventado salen sus propias palabras: el código no trae las de los lagartos.
		if ruta == rutaInventado {
			for _, w := range []string{"toma_sol", "descansa", "tiene_frio", "lo_demas"} {
				if !vistos[w] {
					t.Errorf("%s: no salió la palabra %q (salieron %v)", ruta, w, vistos)
				}
			}
			for _, w := range []string{"se_asolea", "despliega", "se_resguarda"} {
				if vistos[w] {
					t.Errorf("%s: salió %q, que solo está en la configuración del contrato", ruta, w)
				}
			}
		}
	}
}

// La huella de una semana de abril y una de agosto de 2026 (una muestra cada 10 minutos, todos
// los valores bit por bit) es la misma en cualquier máquina. Se sacó en darwin/arm64 y dio lo
// mismo en darwin/amd64 (Rosetta) el
// 2026-12-09. Si falla en otra máquina, una fecha no da el mismo día ahí; si falla en todas,
// cambió algún sistema o la configuración (y hay que sacarla de nuevo a propósito). Cambió con
// m-0019 (el corte del aguacero por hora en el clima de Tucson del Demo 1), el mismo día, y otra
// vez con m-0020 (no andar frío ya no compara calores; iguales en arm64 y amd64), y con v-0005
// (el lugar nuevo del contrato, 2026-12-11; iguales en arm64 y amd64), y con m-0021, el agua de
// marzo, que llega al 1-15 de abril (solo la de abril; iguales en arm64 y amd64). Cambiaron las
// dos con m-0029 (2026-12-12) solo porque la pizarra ganó luna_altura, luna_rumbo y
// luna_iluminada: sin esas tres daban las de antes (40130ffc… y 63d79ba9…); iguales en arm64 y
// amd64.
var huellas = map[string]string{
	"2026-04-10": "fbb3ca882fdc9681d7e4768c31d57ea1c604f4119a2d0b50a35cf59dd04a422d",
	"2026-08-10": "9bc94b06d5d55a069719270338bd0954726e45850fbaecf456f8ed35aecdfb30",
}

func TestHuella(t *testing.T) {
	var fechas []string
	for f := range huellas {
		fechas = append(fechas, f)
	}
	sort.Strings(fechas)
	for _, f := range fechas {
		m := cargar(t, rutaDemo)
		inicio, _ := time.ParseInLocation("2006-01-02", f, m.Tiempo.Zona())
		got := Huella(m, inicio, inicio.AddDate(0, 0, 7), 10)
		if got != huellas[f] {
			t.Errorf("huella de la semana del %s: %s, esperada %s", f, got, huellas[f])
		}
	}
}

// Huella es la misma cuenta de cmd/huella.
func Huella(m *armar.Mundo, desde, hasta time.Time, paso int) string {
	h := sha256.New()
	var b [8]byte
	for t := desde; t.Before(hasta); t = t.Add(time.Duration(paso) * time.Minute) {
		p := m.En(t.UnixMilli())
		var ks []string
		for k := range p.Valores {
			ks = append(ks, k)
		}
		sort.Strings(ks)
		for _, k := range ks {
			binary.LittleEndian.PutUint64(b[:], math.Float64bits(p.Valores[k]))
			h.Write([]byte(k))
			h.Write(b[:])
		}
		for _, e := range p.Listas["lluvia_cerca"] {
			for _, k := range []string{"rumbo", "distancia", "fuerza"} {
				binary.LittleEndian.PutUint64(b[:], math.Float64bits(e[k]))
				h.Write(b[:])
			}
		}
	}
	return fmt.Sprintf("%x", h.Sum(nil))
}
