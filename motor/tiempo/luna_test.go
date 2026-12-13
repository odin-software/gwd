package tiempo

import (
	"bufio"
	"crypto/sha256"
	"encoding/binary"
	"fmt"
	"math"
	"os"
	"strconv"
	"strings"
	"testing"
	"time"
)

// La luna se comprueba contra JPL Horizons, la efeméride del Jet Propulsion Laboratory de la
// NASA (https://ssd.jpl.nasa.gov/api/horizons.api), consultada el 2026-12-12. Se buscó primero
// la del Observatorio Naval de Estados Unidos (aa.usno.navy.mil), que cortaba la conexión.
// Los valores quedan aquí y en testdata/, para que la prueba corra sin red. Lo que se midió
// está en vault/construccion/investigacion/m-0029/la-luna-comprobada.md.

type lugarPrueba struct {
	nombre   string
	lat, lon float64
}

var (
	sd = lugarPrueba{"Santo Domingo", 18.4733, -69.8706}
	tu = lugarPrueba{"Tucson", 32.1315, -110.9564}
)

func msDeJD(jd float64) int64 { return int64(math.Round((jd - 2440587.5) * 86400000)) }

// separacion es el ángulo entre dos puntos del cielo dados por altura y rumbo, en grados.
func separacion(alt1, rum1, alt2, rum2 float64) float64 {
	c := math.Sin(alt1*rad)*math.Sin(alt2*rad) + math.Cos(alt1*rad)*math.Cos(alt2*rad)*math.Cos((rum1-rum2)*rad)
	return math.Acos(math.Max(-1, math.Min(1, c))) / rad
}

// Posición e iluminación: un año de 2026 en los dos lugares, una muestra cada 1447 minutos
// (así pasan por todas las horas), sin refracción, del centro de la luna visto desde el lugar.
func TestLunaComoHorizons(t *testing.T) {
	f, err := os.Open("testdata/luna-horizons-2026.csv")
	if err != nil {
		t.Fatal(err)
	}
	defer f.Close()
	lugares := map[string]lugarPrueba{"sd": sd, "tu": tu}
	var n int
	var maxSep, sumSep2, maxAlt, maxIlum, sumIlum2 float64
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		l := sc.Text()
		if strings.HasPrefix(l, "#") || strings.HasPrefix(l, "lugar") {
			continue
		}
		c := strings.Split(l, ",")
		lu := lugares[c[0]]
		var v [4]float64
		for i := range v {
			v[i], _ = strconv.ParseFloat(c[i+1], 64)
		}
		alt, rumbo, ilum := Luna(msDeJD(v[0]), lu.lat, lu.lon)
		sep := separacion(alt, rumbo, v[2], v[1])
		dAlt := math.Abs(alt - v[2])
		dIlum := math.Abs(ilum - v[3]/100)
		maxSep, maxAlt, maxIlum = math.Max(maxSep, sep), math.Max(maxAlt, dAlt), math.Max(maxIlum, dIlum)
		sumSep2 += sep * sep
		sumIlum2 += dIlum * dIlum
		n++
	}
	if n != 728 {
		t.Fatalf("se leyeron %d muestras, se esperaban 728", n)
	}
	t.Logf("%d muestras: posición, error máximo %.3f° (rms %.3f°), altura %.3f°; iluminada, error máximo %.4f (rms %.4f)",
		n, maxSep, math.Sqrt(sumSep2/float64(n)), maxAlt, maxIlum, math.Sqrt(sumIlum2/float64(n)))
	if maxSep > 0.1 {
		t.Errorf("la luna se aparta %.3f° de Horizons; el tope es 0.1°", maxSep)
	}
	// Horizons da la parte iluminada vista desde el lugar; la de aquí es la vista desde el
	// centro de la Tierra (Meeus 48.4). La paralaje la mueve hasta un 1 %.
	if maxIlum > 0.012 {
		t.Errorf("la parte iluminada se aparta %.4f de Horizons; el tope es 0.012", maxIlum)
	}
}

// Salidas y puestas según Horizons (R_T_S_ONLY=TVH, APPARENT=REFRACTED): el minuto, en hora
// universal, en que el borde de arriba de la luna toca el horizonte, con la refracción del aire.
// Agosto de 2026 en Santo Domingo, abril de 2026 en Tucson.
var salidasHorizons = []struct {
	lugar lugarPrueba
	utc   string
	tipo  byte // 'r' sale, 's' se pone
}{
	{sd, "2026-08-01T00:46", 'r'},
	{sd, "2026-08-01T12:47", 's'},
	{sd, "2026-08-02T01:20", 'r'},
	{sd, "2026-08-02T13:38", 's'},
	{sd, "2026-08-03T01:55", 'r'},
	{sd, "2026-08-03T14:31", 's'},
	{sd, "2026-08-04T02:31", 'r'},
	{sd, "2026-08-04T15:26", 's'},
	{sd, "2026-08-05T03:10", 'r'},
	{sd, "2026-08-05T16:24", 's'},
	{sd, "2026-08-06T03:54", 'r'},
	{sd, "2026-08-06T17:26", 's'},
	{sd, "2026-08-07T04:45", 'r'},
	{sd, "2026-08-07T18:31", 's'},
	{sd, "2026-08-08T05:42", 'r'},
	{sd, "2026-08-08T19:37", 's'},
	{sd, "2026-08-09T06:46", 'r'},
	{sd, "2026-08-09T20:41", 's'},
	{sd, "2026-08-10T07:54", 'r'},
	{sd, "2026-08-10T21:40", 's'},
	{sd, "2026-08-11T09:01", 'r'},
	{sd, "2026-08-11T22:31", 's'},
	{sd, "2026-08-12T10:07", 'r'},
	{sd, "2026-08-12T23:17", 's'},
	{sd, "2026-08-13T11:08", 'r'},
	{sd, "2026-08-13T23:58", 's'},
	{sd, "2026-08-14T12:06", 'r'},
	{sd, "2026-08-15T00:36", 's'},
	{sd, "2026-08-15T13:01", 'r'},
	{sd, "2026-08-16T01:12", 's'},
	{sd, "2026-08-16T13:54", 'r'},
	{sd, "2026-08-17T01:48", 's'},
	{sd, "2026-08-17T14:47", 'r'},
	{sd, "2026-08-18T02:25", 's'},
	{sd, "2026-08-18T15:40", 'r'},
	{sd, "2026-08-19T03:04", 's'},
	{sd, "2026-08-19T16:34", 'r'},
	{sd, "2026-08-20T03:46", 's'},
	{sd, "2026-08-20T17:28", 'r'},
	{sd, "2026-08-21T04:32", 's'},
	{sd, "2026-08-21T18:21", 'r'},
	{sd, "2026-08-22T05:21", 's'},
	{sd, "2026-08-22T19:13", 'r'},
	{sd, "2026-08-23T06:13", 's'},
	{sd, "2026-08-23T20:02", 'r'},
	{sd, "2026-08-24T07:07", 's'},
	{sd, "2026-08-24T20:48", 'r'},
	{sd, "2026-08-25T08:02", 's'},
	{sd, "2026-08-25T21:30", 'r'},
	{sd, "2026-08-26T08:56", 's'},
	{sd, "2026-08-26T22:09", 'r'},
	{sd, "2026-08-27T09:49", 's'},
	{sd, "2026-08-27T22:46", 'r'},
	{sd, "2026-08-28T10:41", 's'},
	{sd, "2026-08-28T23:21", 'r'},
	{sd, "2026-08-29T11:33", 's'},
	{sd, "2026-08-29T23:56", 'r'},
	{sd, "2026-08-30T12:26", 's'},
	{tu, "2026-04-01T00:43", 'r'},
	{tu, "2026-04-01T12:49", 's'},
	{tu, "2026-04-02T01:42", 'r'},
	{tu, "2026-04-02T13:16", 's'},
	{tu, "2026-04-03T02:40", 'r'},
	{tu, "2026-04-03T13:45", 's'},
	{tu, "2026-04-04T03:39", 'r'},
	{tu, "2026-04-04T14:16", 's'},
	{tu, "2026-04-05T04:38", 'r'},
	{tu, "2026-04-05T14:51", 's'},
	{tu, "2026-04-06T05:37", 'r'},
	{tu, "2026-04-06T15:31", 's'},
	{tu, "2026-04-07T06:34", 'r'},
	{tu, "2026-04-07T16:17", 's'},
	{tu, "2026-04-08T07:27", 'r'},
	{tu, "2026-04-08T17:09", 's'},
	{tu, "2026-04-09T08:16", 'r'},
	{tu, "2026-04-09T18:05", 's'},
	{tu, "2026-04-10T08:59", 'r'},
	{tu, "2026-04-10T19:04", 's'},
	{tu, "2026-04-11T09:37", 'r'},
	{tu, "2026-04-11T20:05", 's'},
	{tu, "2026-04-12T10:10", 'r'},
	{tu, "2026-04-12T21:07", 's'},
	{tu, "2026-04-13T10:41", 'r'},
	{tu, "2026-04-13T22:09", 's'},
	{tu, "2026-04-14T11:11", 'r'},
	{tu, "2026-04-14T23:12", 's'},
	{tu, "2026-04-15T11:40", 'r'},
	{tu, "2026-04-16T00:17", 's'},
	{tu, "2026-04-16T12:10", 'r'},
	{tu, "2026-04-17T01:25", 's'},
	{tu, "2026-04-17T12:44", 'r'},
	{tu, "2026-04-18T02:36", 's'},
	{tu, "2026-04-18T13:22", 'r'},
	{tu, "2026-04-19T03:50", 's'},
	{tu, "2026-04-19T14:08", 'r'},
	{tu, "2026-04-20T05:05", 's'},
	{tu, "2026-04-20T15:02", 'r'},
	{tu, "2026-04-21T06:15", 's'},
	{tu, "2026-04-21T16:05", 'r'},
	{tu, "2026-04-22T07:17", 's'},
	{tu, "2026-04-22T17:13", 'r'},
	{tu, "2026-04-23T08:09", 's'},
	{tu, "2026-04-23T18:23", 'r'},
	{tu, "2026-04-24T08:52", 's'},
	{tu, "2026-04-24T19:31", 'r'},
	{tu, "2026-04-25T09:28", 's'},
	{tu, "2026-04-25T20:36", 'r'},
	{tu, "2026-04-26T09:58", 's'},
	{tu, "2026-04-26T21:37", 'r'},
	{tu, "2026-04-27T10:26", 's'},
	{tu, "2026-04-27T22:37", 'r'},
	{tu, "2026-04-28T10:53", 's'},
	{tu, "2026-04-28T23:34", 'r'},
	{tu, "2026-04-29T11:19", 's'},
}

// Con la luna sin refracción, el borde de arriba toca el horizonte cuando el centro está a
// 34' (la refracción en el horizonte que usan USNO y Meeus) más el radio aparente del disco
// por debajo.
func alturaDeSalida(ms int64, lu lugarPrueba) float64 {
	alt, _, _, par := lunaConParalaje(ms, lu.lat, lu.lon)
	radio := math.Asin(0.272481*math.Sin(par*rad)) / rad
	return alt + 34.0/60 + radio
}

func TestLunaSaleYSePone(t *testing.T) {
	var maxErr, sumErr2, sumErr float64
	for _, s := range salidasHorizons {
		ref, err := time.Parse("2006-01-02T15:04", s.utc)
		if err != nil {
			t.Fatal(err)
		}
		// Se busca el cruce más cercano dentro de una hora a cada lado, minuto a minuto, y se
		// afina partiendo el minuto en dos.
		var encontrado bool
		var mejor float64
		for k := -60; k < 60; k++ {
			a := ref.Add(time.Duration(k) * time.Minute).UnixMilli()
			b := a + 60000
			ha, hb := alturaDeSalida(a, s.lugar), alturaDeSalida(b, s.lugar)
			sube := ha < 0 && hb >= 0
			baja := ha >= 0 && hb < 0
			if (s.tipo == 'r' && !sube) || (s.tipo == 's' && !baja) {
				continue
			}
			for b-a > 100 {
				m := (a + b) / 2
				if (alturaDeSalida(m, s.lugar) < 0) == (ha < 0) {
					a = m
				} else {
					b = m
				}
			}
			cruce := float64(a-ref.UnixMilli()) / 60000
			if !encontrado || math.Abs(cruce) < math.Abs(mejor) {
				mejor, encontrado = cruce, true
			}
		}
		if !encontrado {
			t.Errorf("%s %s %c: la luna no cruza el horizonte en esa hora", s.lugar.nombre, s.utc, s.tipo)
			continue
		}
		// Horizons marca el primer minuto de su paso después del cruce: el cruce cae en el
		// minuto anterior, y se compara con la mitad de ese minuto. Comparado con la mitad
		// del minuto marcado, el error medio salía de -1.0 min justo.
		e := math.Abs(mejor + 0.5)
		sumErr += mejor + 0.5
		maxErr = math.Max(maxErr, e)
		sumErr2 += e * e
	}
	n := float64(len(salidasHorizons))
	t.Logf("%d salidas y puestas: error máximo %.1f min (rms %.1f min, medio %+.1f min)", len(salidasHorizons), maxErr, math.Sqrt(sumErr2/n), sumErr/n)
	if maxErr > 1 {
		t.Errorf("una salida o puesta se aparta %.1f min de Horizons; el tope es 1", maxErr)
	}
}

// Las fases de diciembre de 2026, a las 0:00 de la hora universal de cada día, vistas desde el
// centro de la Tierra (Horizons, CENTER=500@399, QUANTITIES=10: porcentaje iluminado).
var fasesDiciembre2026 = [...][2]float64{
	{2461375.500000000, 52.92871},
	{2461376.500000000, 42.13031},
	{2461377.500000000, 31.96679},
	{2461378.500000000, 22.81450},
	{2461379.500000000, 14.96707},
	{2461380.500000000, 8.64767},
	{2461381.500000000, 4.01658},
	{2461382.500000000, 1.17449},
	{2461383.500000000, 0.16390},
	{2461384.500000000, 0.97159},
	{2461385.500000000, 3.53366},
	{2461386.500000000, 7.74344},
	{2461387.500000000, 13.46064},
	{2461388.500000000, 20.51918},
	{2461389.500000000, 28.73073},
	{2461390.500000000, 37.88162},
	{2461391.500000000, 47.72157},
	{2461392.500000000, 57.94469},
	{2461393.500000000, 68.16601},
	{2461394.500000000, 77.90180},
	{2461395.500000000, 86.56817},
	{2461396.500000000, 93.51589},
	{2461397.500000000, 98.11442},
	{2461398.500000000, 99.87621},
	{2461399.500000000, 98.58063},
	{2461400.500000000, 94.34009},
	{2461401.500000000, 87.57210},
	{2461402.500000000, 78.89248},
	{2461403.500000000, 68.98323},
	{2461404.500000000, 58.48724},
	{2461405.500000000, 47.95242},
}

func TestLunaFasesDeUnMes(t *testing.T) {
	var maxErr float64
	for _, f := range fasesDiciembre2026 {
		_, _, ilum := Luna(msDeJD(f[0]), 0, 0)
		maxErr = math.Max(maxErr, math.Abs(ilum-f[1]/100))
	}
	t.Logf("diciembre de 2026, %d días: error máximo de la parte iluminada %.4f", len(fasesDiciembre2026), maxErr)
	if maxErr > 0.005 {
		t.Errorf("la fase se aparta %.4f de Horizons; el tope es 0.005", maxErr)
	}
}

// La luna de 2026 en Santo Domingo, cada 37 minutos, bit por bit, es la misma en cualquier
// máquina. Se sacó en darwin/arm64 y dio lo mismo en darwin/amd64 (Rosetta) el 2026-12-12.
const huellaLuna2026 = "58428e6b52d96d821082f05840b0c3ba08d5f2841a6481a67817d940d030039b"

func TestHuellaDeLaLuna(t *testing.T) {
	h := sha256.New()
	var b [8]byte
	ini := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	for t0 := ini; t0.Year() == 2026; t0 = t0.Add(37 * time.Minute) {
		alt, rumbo, ilum := Luna(t0.UnixMilli(), sd.lat, sd.lon)
		for _, x := range []float64{alt, rumbo, ilum} {
			binary.LittleEndian.PutUint64(b[:], math.Float64bits(x))
			h.Write(b[:])
		}
	}
	if got := fmt.Sprintf("%x", h.Sum(nil)); got != huellaLuna2026 {
		t.Errorf("huella de la luna de 2026: %s, esperada %s", got, huellaLuna2026)
	}
}

// Los rangos del contrato, todo un año.
func TestLunaEnRango(t *testing.T) {
	for _, lu := range []lugarPrueba{sd, tu} {
		for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC); t0.Year() == 2026; t0 = t0.Add(17 * time.Minute) {
			alt, rumbo, ilum := Luna(t0.UnixMilli(), lu.lat, lu.lon)
			if alt < -90 || alt > 90 || rumbo < 0 || rumbo >= 360 || ilum < 0 || ilum > 1 {
				t.Fatalf("%s %s: altura %v, rumbo %v, iluminada %v", lu.nombre, t0, alt, rumbo, ilum)
			}
		}
	}
}
