package clima_test

// Las comprobaciones de "Cómo se comprueba" en vault/demos/demo-01-reglas-del-clima.md, con la
// configuración de Santo Domingo, sorteando 150 años.

import (
	"encoding/json"
	"math"
	"os"
	"sync"
	"testing"
	"time"

	"gwd/motor/armar"
	"gwd/motor/clima"
	"gwd/motor/clima/medida"
	"gwd/motor/mundo"
)

const rutaSD = "../../config/santo-domingo.json"

// cargarSD arma el mundo de Santo Domingo con solo el tiempo y el clima.
func cargarSD() (*mundo.Mundo, error) {
	m, err := armar.Armar(nil, "../../config", armar.Demo{Mundo: "santo-domingo.json",
		Sistemas: []armar.Pieza{{Sistema: "tiempo"}, {Sistema: "clima"}}})
	if err != nil {
		return nil, err
	}
	return m.Mundo, nil
}

var (
	unaVez     sync.Once
	corrida    *medida.Resultado
	sdMundo    *mundo.Mundo
	errCorrida error
)

// santoDomingo corre 150 años una sola vez para todas las pruebas.
func santoDomingo(t *testing.T) (*mundo.Mundo, *medida.Resultado) {
	t.Helper()
	unaVez.Do(func() {
		sdMundo, errCorrida = cargarSD()
		if errCorrida == nil {
			corrida = medida.Correr(sdMundo.Clima, sdMundo.Tiempo.Zona(), 2000, 2149, 20)
		}
	})
	if errCorrida != nil {
		t.Fatal(errCorrida)
	}
	return sdMundo, corrida
}

func indice(t *testing.T, lista []string, nombre string) int {
	for i, n := range lista {
		if n == nombre {
			return i
		}
	}
	t.Fatalf("no está %q", nombre)
	return -1
}

func epocas(c *clima.Clima) (seca, lluvias int) {
	return c.EpocaDeMes(1), c.EpocaDeMes(8)
}

// El reparto de cada mes, a menos de 4 puntos de su tabla (la nota de reglas, "Cómo se
// comprueba"). Eran 3 puntos; master lo aflojó a 4 con m-0011 porque, según qué tramo de años
// se sortee, mayo y octubre pasaban de 3 por décimas (de 3.3 a 3.9 en los tramos de 2200, 2400 y
// 2600): es el mismo arrastre del pegado que se explica abajo, más chico.
//
// Junio y diciembre se dejan fuera de esos 4 puntos: Kendry lo decidió el 2026-12-08 (encargo
// m-0009, punto 4). Salen a unos 5 puntos (junio, más tranquilo que la tabla) y 3.5 (diciembre,
// más cargado) porque la tabla de pegado es de la época entera, y un mes cuyo reparto se aparta
// del de su época (junio es más tranquilo que el resto de lluvias; diciembre, más cargado que el
// resto de la seca) queda arrastrado hacia ella. Arreglarlo pediría un pegado por mes; 4 puntos
// de junio son un día tranquilo más al mes, y se espera a ver si se nota. Para esos dos meses la
// prueba pide 6 puntos, para que lo que ya se sabe no esconda que empeora.
func TestRegla1RepartoPorMes(t *testing.T) {
	m, r := santoDomingo(t)
	cfg := m.Clima.Config()
	conocidos := map[int]bool{5: true, 11: true} // junio y diciembre
	for mes := 0; mes < 12; mes++ {
		for a := range cfg.Animos {
			s := medida.Parte(r.DiasMesAnimo[mes][a], r.DiasMes[mes])
			d := math.Abs(s - cfg.RepartoPorMes[mes][a])
			tope := 0.04
			if conocidos[mes] {
				tope = 0.06
			}
			if d > tope {
				t.Errorf("mes %d, %s: %.1f %% contra %.0f %%", mes+1, cfg.Animos[a], 100*s, 100*cfg.RepartoPorMes[mes][a])
			}
		}
	}
}

// Cargado sigue a cargado cerca del 40 % (seca) y 54 % (lluvias); tranquilo a tranquilo, 72 % y 61 %.
func TestRegla1Pegado(t *testing.T) {
	m, r := santoDomingo(t)
	cfg := m.Clima.Config()
	seca, lluvias := epocas(m.Clima)
	repite := func(e, a int) float64 {
		tot := 0
		for _, x := range r.Transicion[e][a] {
			tot += x
		}
		return medida.Parte(r.Transicion[e][a][a], tot)
	}
	tr, ca := indice(t, cfg.Animos, "tranquilo"), indice(t, cfg.Animos, "cargado")
	casos := []struct {
		e, a   int
		medido float64
	}{{seca, ca, 0.40}, {lluvias, ca, 0.54}, {seca, tr, 0.72}, {lluvias, tr, 0.61}}
	for _, c := range casos {
		if s := repite(c.e, c.a); math.Abs(s-c.medido) > 0.03 {
			t.Errorf("%s en %s repite %.1f %%, medido %.0f %%", cfg.Animos[c.a], m.Clima.NombreEpoca(c.e), 100*s, 100*c.medido)
		}
	}
}

// El temporal casi siempre dura un día: racha media de 1.3 (seca) y 1.5 (lluvias).
func TestRegla1RachaDelTemporal(t *testing.T) {
	m, r := santoDomingo(t)
	seca, lluvias := epocas(m.Clima)
	for _, c := range []struct {
		e      int
		medido float64
	}{{seca, 1.3}, {lluvias, 1.5}} {
		s := medida.Parte(r.RachasTemp[c.e][1], r.RachasTemp[c.e][0])
		if math.Abs(s-c.medido) > 0.15 {
			t.Errorf("racha de temporal en %s: %.2f días, medido %.1f", m.Clima.NombreEpoca(c.e), s, c.medido)
		}
	}
}

// Los días con lluvia de cada ánimo, los aguaceros por día y el reparto de fuerza, cerca de sus tablas.
func TestRegla2LoQueCaeAqui(t *testing.T) {
	m, r := santoDomingo(t)
	cfg := m.Clima.Config()
	for a, an := range cfg.Animos {
		for e := range cfg.Epocas {
			l := cfg.Lluvia.PorAnimo[an][m.Clima.NombreEpoca(e)]
			if d := medida.Parte(r.DiasConLluvia[a][e], r.DiasAnimo[a][e]); math.Abs(d-l.Llueve) > 0.025 {
				t.Errorf("%s/%d: llueve %.1f %% de los días, tabla %.0f %%", an, e, 100*d, 100*l.Llueve)
			}
			if n := medida.Parte(r.Aguaceros[a][e], r.DiasConLluvia[a][e]); math.Abs(n-(1+l.Segundo)) > 0.06 {
				t.Errorf("%s/%d: %.2f aguaceros por día con lluvia, tabla %.2f", an, e, n, 1+l.Segundo)
			}
			tot := 0
			for _, x := range r.Clases[a][e] {
				tot += x
			}
			for i, x := range r.Clases[a][e] {
				if s := medida.Parte(x, tot); math.Abs(s-l.RepartoDeFuerza[i]) > 0.03 {
					t.Errorf("%s/%d: clase %d sale %.1f %%, tabla %.0f %%", an, e, i, 100*s, 100*l.RepartoDeFuerza[i])
				}
			}
		}
	}
}

// La máxima de los días de temporal cerca de 28.6 °C (seca) y 29.5 °C (lluvias), a 0.3 °C.
// Hasta m-0009 salía más fría (el ánimo y el aguacero la enfriaban dos veces) y se dejaba pasar
// hasta 1.2 °C; ahora lo que el temporal le quita a la máxima está ajustado para dar lo medido.
func TestRegla4MaximaDelTemporal(t *testing.T) {
	m, r := santoDomingo(t)
	cfg := m.Clima.Config()
	seca, lluvias := epocas(m.Clima)
	tp := indice(t, cfg.Animos, "temporal")
	for _, c := range []struct {
		e      int
		medido float64
	}{{seca, 28.6}, {lluvias, 29.5}} {
		s := r.MaxSumaAnimo[tp][c.e] / float64(r.DiasAnimo[tp][c.e])
		if math.Abs(s-c.medido) > 0.3 {
			t.Errorf("máxima del temporal en %s: %.2f °C, medido %.1f", m.Clima.NombreEpoca(c.e), s, c.medido)
		}
	}
}

// Sumando los ánimos, lo más lluvioso cae de 14:00 a 17:00 y la media mañana es más seca que el
// promedio del día. (La estación dice que en la seca lo más seco es la madrugada, no la media
// mañana; la prueba pide lo que se cumple en las dos épocas.)
//
// No se pide que la hora más lluviosa caiga justo de 14 a 17: la tarde es casi pareja de 14:00 a
// 19:00, y la propia estación tiene su hora más lluviosa de lluvias a las 17:00 (10.5 % contra
// 10.1 a 10.2 % de 14 a 16), así que no pasaría esa prueba. Se pide que de 14:00 a 17:00 llueva
// al menos el 90 % de la hora más lluviosa (la estación: 96 % en lluvias y 93 % en la seca), y
// que la hora más lluviosa sea de la tarde (de 12 a 19).
func TestRegla2HoraDeLaLluvia(t *testing.T) {
	m, r := santoDomingo(t)
	for e := range m.Clima.Config().Epocas {
		mejor, total := 0, 0.0
		var p [24]float64
		for h := 0; h < 24; h++ {
			p[h] = medida.Parte(r.HoraLloviendo[e][h], r.HoraMuestras[e][h])
			total += p[h] / 24
			if p[h] > p[mejor] {
				mejor = h
			}
		}
		if mejor < 12 || mejor > 19 {
			t.Errorf("%s: la hora más lluviosa empieza a las %d", m.Clima.NombreEpoca(e), mejor)
		}
		if tramo := (p[14] + p[15] + p[16]) / 3; tramo < 0.90*p[mejor] {
			t.Errorf("%s: de 14:00 a 17:00 llueve %.4f, la hora más lluviosa %.4f", m.Clima.NombreEpoca(e), tramo, p[mejor])
		}
		if manana := (p[9] + p[10] + p[11]) / 3; manana >= total {
			t.Errorf("%s: la media mañana (%.3f) no es más seca que el día (%.3f)", m.Clima.NombreEpoca(e), manana, total)
		}
	}
}

// Sumando los ánimos, los aguaceros duran lo que cuenta la estación (m-0002, pregunta 2): hasta
// 1 hora el 58 % en la seca y el 51 % en lluvias; más de 3 horas, el 8 % y el 16 %. Y hay unos 66
// al año en la seca y 139 en lluvias. A 3 puntos y a 5 %.
func TestRegla2CuantoDura(t *testing.T) {
	m, r := santoDomingo(t)
	seca, lluvias := epocas(m.Clima)
	for _, c := range []struct {
		e                     int
		corta, larga, porAnio float64
	}{{seca, 0.58, 0.08, 66}, {lluvias, 0.51, 0.16, 139}} {
		nombre := m.Clima.NombreEpoca(c.e)
		if s := medida.Parte(r.DurCorta[c.e], r.DurTotal[c.e]); math.Abs(s-c.corta) > 0.03 {
			t.Errorf("%s: %.1f %% duran hasta 1 hora, la estación %.0f %%", nombre, 100*s, 100*c.corta)
		}
		if s := medida.Parte(r.DurLarga[c.e], r.DurTotal[c.e]); math.Abs(s-c.larga) > 0.03 {
			t.Errorf("%s: %.1f %% duran más de 3 horas, la estación %.0f %%", nombre, 100*s, 100*c.larga)
		}
		if n := float64(r.DurTotal[c.e]) / float64(r.Anios); math.Abs(n/c.porAnio-1) > 0.05 {
			t.Errorf("%s: %.0f aguaceros al año, la estación %.0f", nombre, n, c.porAnio)
		}
	}
}

// La lluvia, por grupos de meses, a 10 % de las normales 1991-2020. Es el ajuste de los picos
// de m-0009, que se hizo para eso (el pico en un punto no está medido).
//
// Se mira por grupos y no mes por mes porque un mes de la seca, en 150 años, se mueve hasta un
// 15 % de una corrida a otra (cuatro tramos de 150 años: enero de 56 a 66 mm, marzo de 58 a 65).
// Por grupos, esos mismos cuatro tramos quedan a menos de 4 % uno de otro: la seca (diciembre a
// abril) da de 95 a 102 % de su normal, y mayo, junio, octubre y noviembre de 99 a 104 %. El 10 %
// deja lugar al azar y sigue viendo un cambio de verdad.
//
// Julio, agosto y septiembre llevan el agua del mes (regla 2, punto 7, m-0011): cada aguacero deja
// 1.2 veces el agua de los otros meses, lo que midió m-0010 en el aeropuerto sin los días de
// tormenta tropical. Con eso salen al 85 a 87 % de su normal en los cuatro tramos (sin él, al 72 a
// 75 %). No llegan al 100 % a propósito: la normal 1991-2020 incluye las tormentas tropicales
// (los días de 75 mm o más traen el 22 % del agua de esos meses), y el demo las deja fuera; lo
// que falta son ellas. Además el 1.2 se va y viene de a poco desde la mitad de junio y hasta la
// mitad de octubre, así que el promedio de los tres meses es algo menos de 1.2. La prueba pide
// de 80 a 95 %: más de lo que daban sin el agua del mes (75 % como mucho) y menos que la normal
// entera, que pediría las tormentas. El año no se mira solo: sale al 95 a 97 % por la misma falta.
func TestRegla2LluviaDelMes(t *testing.T) {
	_, r := santoDomingo(t)
	normal := []float64{68, 59, 54, 86, 151, 119, 157, 195, 192, 177, 148, 77}
	grupos := []struct {
		nombre       string
		meses        []int // de 1 a 12
		desde, hasta float64
	}{
		{"la seca (diciembre a abril)", []int{12, 1, 2, 3, 4}, 0.90, 1.10},
		{"mayo, junio, octubre y noviembre", []int{5, 6, 10, 11}, 0.90, 1.10},
		{"julio a septiembre", []int{7, 8, 9}, 0.80, 0.95},
	}
	for _, g := range grupos {
		mm, n := 0.0, 0.0
		for _, mes := range g.meses {
			mm += r.MmMes[mes-1] / float64(r.Anios)
			n += normal[mes-1]
		}
		if parte := mm / n; parte < g.desde || parte > g.hasta {
			t.Errorf("%s: %.0f mm, normal %.0f (%.0f %%)", g.nombre, mm, n, 100*parte)
		}
	}
}

// Con el agua del mes, julio a septiembre llegan a fuerte más a menudo que mayo, junio, octubre y
// noviembre, que es lo que midió m-0010 (16, 12 y 17 % de los aguaceros contra 9 a 13 %: 1.4
// veces). La simulación cuenta los que pasan de 10 mm/h (la frontera de la OMM) y pide al menos
// 1.25 veces; da cerca de 1.5. Y nada pasa del pico más alto de las clases, 50 mm/h.
func TestRegla2AguaDelMes(t *testing.T) {
	m, r := santoDomingo(t)
	parte := func(meses ...int) float64 {
		n, f := 0, 0
		for _, mes := range meses {
			n += r.AguacerosMes[mes-1]
			f += r.Llegan10Mes[mes-1]
		}
		return medida.Parte(f, n)
	}
	jas, otros := parte(7, 8, 9), parte(5, 6, 10, 11)
	if jas < 1.25*otros {
		t.Errorf("julio a septiembre llegan a 10 mm/h el %.1f %%, los otros meses de lluvias el %.1f %%", 100*jas, 100*otros)
	}
	techo := 0.0
	for _, cl := range m.Clima.Config().Lluvia.Clases {
		techo = math.Max(techo, cl.Pico[1])
	}
	if r.PicoMaximo > techo || techo > 50 {
		t.Errorf("llovió %.2f mm/h; el techo es %.0f y no pasa de 50", r.PicoMaximo, techo)
	}
}

// Agregar los aguaceros de cerca no cambia nada de lo que cae aquí (regla 2, D-0024): con y sin
// ellos, la misma lluvia en cada momento. También las nubes, la temperatura y el viento.
func TestRegla2LosDeCercaNoCambianLoDeAqui(t *testing.T) {
	m, _ := santoDomingo(t)
	b, err := os.ReadFile(rutaSD)
	if err != nil {
		t.Fatal(err)
	}
	var sinCerca mundo.Config
	if err := json.Unmarshal(b, &sinCerca); err != nil {
		t.Fatal(err)
	}
	cl := sinCerca.Clima
	for a, porEpoca := range cl.Lluvia.PorAnimo {
		for e, l := range porEpoca {
			l.SeVenVenir = [2]float64{}
			l.SeVenIrse = 0
			l.NoLleganPorDia = 0
			cl.Lluvia.PorAnimo[a][e] = l
		}
	}
	otro, err := clima.Nuevo(cl, sinCerca.Semilla)
	if err != nil {
		t.Fatal(err)
	}
	zona := m.Tiempo.Zona()
	cercaVista := 0
	for t0 := time.Date(2026, 1, 1, 0, 0, 0, 0, zona); t0.Year() < 2029; t0 = t0.Add(10 * time.Minute) {
		a, b := m.Clima.Estado(t0), otro.Estado(t0)
		if len(b.LluviaCerca) != 0 {
			t.Fatalf("%v: sin aguaceros de cerca, lluvia_cerca debería ir vacía", t0)
		}
		cercaVista += len(a.LluviaCerca)
		if a.Lluvia != b.Lluvia || a.Nubes != b.Nubes || a.Temperatura != b.Temperatura ||
			a.VientoFuerza != b.VientoFuerza || a.VientoRumbo != b.VientoRumbo {
			t.Fatalf("%v: con y sin los de cerca cambia lo de aquí: %+v contra %+v", t0, a, b)
		}
	}
	if cercaVista == 0 {
		t.Fatal("con la configuración de Santo Domingo nunca hubo lluvia de cerca")
	}
}

// Un aguacero que se ve venir sale de la lista al llegar y vuelve a ella al irse (contrato v3).
func TestLluviaCercaEntraYSale(t *testing.T) {
	m, _ := santoDomingo(t)
	zona := m.Tiempo.Zona()
	for d := time.Date(2026, 6, 1, 0, 0, 0, 0, zona); d.Year() == 2026; d = d.AddDate(0, 0, 1) {
		plan := m.Clima.PlanDelDia(d.Year(), int(d.Month()), d.Day())
		for _, a := range plan.Aqui {
			if !a.Visto || !a.SeVeIrse() {
				continue
			}
			// El inicio va en minutos locales desde 1970; se pasa a momento desde la medianoche del día.
			inicio := d.Add(time.Duration((a.Inicio-clima.Minuto(d))*60) * time.Second)
			antes := m.Clima.Estado(inicio.Add(-5 * time.Minute))
			durante := m.Clima.Estado(inicio.Add(time.Duration(a.Duracion/2) * time.Minute))
			despues := m.Clima.Estado(inicio.Add(time.Duration(a.Duracion+5) * time.Minute))
			if !tieneRumbo(antes.LluviaCerca, a.VieneDe) {
				t.Errorf("%v: 5 min antes no está viniendo desde %.0f: %+v", inicio, a.VieneDe, antes.LluviaCerca)
			}
			if durante.Lluvia <= 0 || tieneRumbo(durante.LluviaCerca, a.VieneDe) {
				t.Errorf("%v: a la mitad debería llover aquí y no estar en la lista", inicio)
			}
			if !tieneRumbo(despues.LluviaCerca, a.VieneDe+180) {
				t.Errorf("%v: 5 min después no se está alejando: %+v", inicio, despues.LluviaCerca)
			}
			return
		}
	}
	t.Fatal("no se encontró un aguacero que se vea venir e irse en 2026")
}

func tieneRumbo(lista []clima.Cercano, rumbo float64) bool {
	for _, c := range lista {
		d := math.Mod(math.Abs(c.Rumbo-rumbo), 360)
		if d < 0.01 || d > 359.99 {
			return true
		}
	}
	return false
}
