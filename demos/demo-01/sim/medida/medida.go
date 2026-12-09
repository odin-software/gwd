// Package medida corre el clima muchos años y cuenta lo mismo que contaron los informes de
// m-0002, m-0003 y m-0004, para ponerlo al lado de lo medido. Lo usan las pruebas y cmd/medir.
package medida

import (
	"math"
	"time"

	"gwd/demo-01/sim/clima"
)

// Resultado son los conteos. Índices: [época] o [ánimo][época]; meses de 0 a 11.
type Resultado struct {
	Anios int
	Paso  float64 // minutos entre muestras

	DiasMesAnimo [12][]int // cuántos días de cada ánimo hubo en cada mes
	DiasMes      [12]int
	Transicion   [][][]int // [época de hoy][ayer][hoy]
	RachasTemp   [][2]int  // [época] {rachas, días}: rachas del ánimo "temporal" (el último)

	DiasAnimo                                 [][]int   // [ánimo][época]
	DiasConLluvia                             [][]int   // con algún aguacero aquí
	Aguaceros                                 [][]int   // aguaceros aquí
	Clases                                    [][][]int // [ánimo][época][clase]
	DurCorta, DurLarga, DurMuyLarga, DurTotal []int     // por época: <=1 h, >3 h, >6 h

	MmMes [12]float64 // mm totales por mes (todos los años)
	// Por mes, aguaceros de aquí, y cuántos llegan a 7.6 y a 10 mm/h (la frontera de fuerte de
	// Estados Unidos y la de la OMM), con el agua del mes.
	AguacerosMes, Llegan76Mes, Llegan10Mes [12]int
	PicoMaximo                             float64   // lo más fuerte que llovió en una muestra
	DiasLluvia01                           [12]int   // días con al menos 0.1 mm
	DiasLluvia1                            [12]int   // días con al menos 1 mm
	HoraLloviendo                          [][24]int // [época] muestras con lluvia > 0
	HoraMuestras                           [][24]int

	MaxSumaAnimo   [][]float64 // suma de máximas por ánimo y época
	MaxMes, MinMes [12]float64
	// Lo mismo en los días secos: sin aguacero aquí ni ese día ni el anterior (como dia_seco.py
	// en las estaciones, m-0016).
	MaxMesSeco, MinMesSeco [12]float64
	DiasMesSeco            [12]int

	NubesHora       [][][24]float64 // [ánimo][época] suma de nubes en días sin aguaceros cerca
	NubesHoraN      [][][24]int
	VientoHora      [][24]float64 // [época]
	VientoHoraN     [][24]int
	VientoTardeAlto []int // [época] muestras de 13 a 16 h con más de 17 km/h
	VientoTardeN    []int
	VientoCalma     [][24]int // fuerza < 1 km/h

	VistosVenir   [][]int // [ánimo][época] aguaceros de aquí que se ven venir
	VistosIrse    [][]int // los que se siguen viendo al irse
	NoLlegan      [][]int // aguaceros de cerca que no llegan
	CercaMuestras [][]int // [ánimo][época] muestras con algo en lluvia_cerca
	MuestrasAnimo [][]int

	// Los rayos (regla 2, punto 7, el de los rayos), por mes, contados como en m-0014: una tarde
	// es de 12:00 a 22:00.
	TardesRayos        [12]int // tardes con rayos distinto de no en alguna muestra
	TardesRayosLluvia  [12]int // de esas, con lluvia aquí esa tarde
	TardesRayosSecas   [12]int // de esas, sin lluvia aquí en todo el día
	TardesSoloLejos    [12]int // de esas, sin rayos cerca en toda la tarde
	TardesAlgoALaVista [12]int // tardes con lluvia aquí o algo en lluvia_cerca (con o sin rayos)

	// La máxima de cada día, en orden, para ver cuánto se parece a la de ayer (regla 4, punto 4).
	Maximas []DiaMedido
}

// DiaMedido es lo que se guarda de cada día.
type DiaMedido struct {
	Mes, Fecha int // mes de 1 a 12
	Max, Mm    float64
}

func matriz(a, b int) [][]int {
	m := make([][]int, a)
	for i := range m {
		m[i] = make([]int, b)
	}
	return m
}

func matrizF(a, b int) [][]float64 {
	m := make([][]float64, a)
	for i := range m {
		m[i] = make([]float64, b)
	}
	return m
}

// Correr cuenta desde el 1 de enero de desde hasta el 31 de diciembre de hasta, con una muestra
// cada paso minutos. zona es la hora del lugar.
func Correr(c *clima.Clima, zona *time.Location, desde, hasta int, paso int) *Resultado {
	cfg := c.Config()
	na, ne, nc := len(cfg.Animos), len(cfg.Epocas), len(cfg.Lluvia.Clases)
	r := &Resultado{Anios: hasta - desde + 1, Paso: float64(paso)}
	for m := range r.DiasMesAnimo {
		r.DiasMesAnimo[m] = make([]int, na)
	}
	r.Transicion = make([][][]int, ne)
	for e := range r.Transicion {
		r.Transicion[e] = matriz(na, na)
	}
	r.RachasTemp = make([][2]int, ne)
	r.DiasAnimo, r.DiasConLluvia, r.Aguaceros = matriz(na, ne), matriz(na, ne), matriz(na, ne)
	r.Clases = make([][][]int, na)
	for a := range r.Clases {
		r.Clases[a] = matriz(ne, nc)
	}
	r.DurCorta, r.DurLarga, r.DurMuyLarga, r.DurTotal = make([]int, ne), make([]int, ne), make([]int, ne), make([]int, ne)
	r.HoraLloviendo, r.HoraMuestras = make([][24]int, ne), make([][24]int, ne)
	r.MaxSumaAnimo = matrizF(na, ne)
	r.NubesHora = make([][][24]float64, na)
	r.NubesHoraN = make([][][24]int, na)
	for a := 0; a < na; a++ {
		r.NubesHora[a] = make([][24]float64, ne)
		r.NubesHoraN[a] = make([][24]int, ne)
	}
	r.VientoHora, r.VientoHoraN, r.VientoCalma = make([][24]float64, ne), make([][24]int, ne), make([][24]int, ne)
	r.VientoTardeAlto, r.VientoTardeN = make([]int, ne), make([]int, ne)
	r.CercaMuestras, r.MuestrasAnimo = matriz(na, ne), matriz(na, ne)
	r.VistosVenir, r.VistosIrse, r.NoLlegan = matriz(na, ne), matriz(na, ne), matriz(na, ne)

	temporal := na - 1
	enRacha, rachaE := false, 0
	inicio := time.Date(desde, 1, 1, 0, 0, 0, 0, zona)
	fin := time.Date(hasta+1, 1, 1, 0, 0, 0, 0, zona)
	ayer := c.PlanDelDia(desde-1, 12, 31)
	for dia := inicio; dia.Before(fin); dia = dia.AddDate(0, 0, 1) {
		p := c.PlanDelDia(dia.Year(), int(dia.Month()), dia.Day())
		manana := dia.AddDate(0, 0, 1)
		pm := c.PlanDelDia(manana.Year(), int(manana.Month()), manana.Day())
		a, e, mes := p.Animo, p.Epoca, int(dia.Month())-1
		r.DiasMes[mes]++
		r.DiasMesAnimo[mes][a]++
		r.Transicion[e][ayer.Animo][a]++
		if a == temporal {
			if !enRacha {
				enRacha, rachaE = true, e
				r.RachasTemp[e][0]++
			}
			r.RachasTemp[rachaE][1]++ // la racha cuenta en la época en que empezó
		} else {
			enRacha = false
		}
		r.DiasAnimo[a][e]++
		if len(p.Aqui) > 0 {
			r.DiasConLluvia[a][e]++
		}
		r.Aguaceros[a][e] += len(p.Aqui)
		r.NoLlegan[a][e] += len(p.Cerca)
		for _, ag := range p.Aqui {
			if ag.Visto {
				r.VistosVenir[a][e]++
			}
			if ag.SeVeIrse() {
				r.VistosIrse[a][e]++
			}
			r.Clases[a][e][ag.Clase]++
			r.AguacerosMes[mes]++
			if p := c.PicoAlcanzado(&ag); p >= 10 {
				r.Llegan10Mes[mes]++
				r.Llegan76Mes[mes]++
			} else if p >= 7.6 {
				r.Llegan76Mes[mes]++
			}
			r.DurTotal[e]++
			if ag.Duracion <= 60 {
				r.DurCorta[e]++
			}
			if ag.Duracion > 180 {
				r.DurLarga[e]++
			}
			if ag.Duracion > 360 {
				r.DurMuyLarga[e]++
			}
		}
		lejosDeLluvia := len(ayer.Aqui) == 0 && len(p.Aqui) == 0 && len(pm.Aqui) == 0

		mm, maxT, minT := 0.0, -100.0, 100.0
		rayosTarde, cercaTarde, lluviaTarde, vistaTarde := false, false, false, false
		for m := 0; m < 1440; m += paso {
			t := dia.Add(time.Duration(m) * time.Minute)
			s := c.Estado(t)
			h := m / 60
			mm += s.Lluvia * float64(paso) / 60
			r.PicoMaximo = math.Max(r.PicoMaximo, s.Lluvia)
			maxT = math.Max(maxT, s.Temperatura)
			minT = math.Min(minT, s.Temperatura)
			r.HoraMuestras[e][h]++
			if s.Lluvia > 0 {
				r.HoraLloviendo[e][h]++
			}
			if lejosDeLluvia {
				r.NubesHora[a][e][h] += s.Nubes
				r.NubesHoraN[a][e][h]++
			}
			r.VientoHora[e][h] += s.VientoFuerza
			r.VientoHoraN[e][h]++
			if s.VientoFuerza < 1 {
				r.VientoCalma[e][h]++
			}
			if h >= 13 && h <= 16 {
				r.VientoTardeN[e]++
				if s.VientoFuerza > 17 {
					r.VientoTardeAlto[e]++
				}
			}
			r.MuestrasAnimo[a][e]++
			if len(s.LluviaCerca) > 0 {
				r.CercaMuestras[a][e]++
			}
			if h >= 12 && h < 22 {
				rayosTarde = rayosTarde || s.Rayos != clima.RayosNo
				cercaTarde = cercaTarde || s.Rayos == clima.RayosCerca
				lluviaTarde = lluviaTarde || s.Lluvia > 0
				vistaTarde = vistaTarde || s.Lluvia > 0 || len(s.LluviaCerca) > 0
			}
		}
		r.MmMes[mes] += mm
		if mm >= 0.1 {
			r.DiasLluvia01[mes]++
		}
		if mm >= 1 {
			r.DiasLluvia1[mes]++
		}
		if rayosTarde {
			r.TardesRayos[mes]++
			if lluviaTarde {
				r.TardesRayosLluvia[mes]++
			}
			if mm == 0 {
				r.TardesRayosSecas[mes]++
			}
			if !cercaTarde {
				r.TardesSoloLejos[mes]++
			}
		}
		if vistaTarde {
			r.TardesAlgoALaVista[mes]++
		}
		r.Maximas = append(r.Maximas, DiaMedido{Mes: mes + 1, Fecha: dia.Day(), Max: maxT, Mm: mm})
		r.MaxSumaAnimo[a][e] += maxT
		r.MaxMes[mes] += maxT
		r.MinMes[mes] += minT
		if len(p.Aqui) == 0 && len(ayer.Aqui) == 0 {
			r.MaxMesSeco[mes] += maxT
			r.MinMesSeco[mes] += minT
			r.DiasMesSeco[mes]++
		}
		ayer = p
	}
	return r
}

// Parte es a/b, o 0.
func Parte(a, b int) float64 {
	if b == 0 {
		return 0
	}
	return float64(a) / float64(b)
}

// ConAyer cuenta cuánto se parece la máxima de un día a la de ayer, como lo cuenta
// vault/recursos/sonora/clima/serie/maxima_con_ayer.py en la estación: la máxima como desvío de
// la media de su quincena (la de todos los años de la corrida), en pares de días seguidos con los
// dos días en los meses que diga cuenta (y, si secos, los dos sin lluvia). Da la correlación, el
// salto medio de un día al siguiente y cuántos pares hubo.
func (r *Resultado) ConAyer(cuenta func(mes int) bool, secos bool) (corr, salto float64, pares int) {
	quincena := func(d DiaMedido) int {
		q := (d.Mes - 1) * 2
		if d.Fecha > 15 {
			q++
		}
		return q
	}
	var suma [24]float64
	var n [24]int
	for _, d := range r.Maximas {
		suma[quincena(d)] += d.Max
		n[quincena(d)]++
	}
	desvio := func(d DiaMedido) float64 { return d.Max - suma[quincena(d)]/float64(n[quincena(d)]) }
	var x, y []float64
	for i := 1; i < len(r.Maximas); i++ {
		hoy, ayer := r.Maximas[i], r.Maximas[i-1]
		if !cuenta(hoy.Mes) || !cuenta(ayer.Mes) || (secos && (hoy.Mm > 0 || ayer.Mm > 0)) {
			continue
		}
		x, y = append(x, desvio(hoy)), append(y, desvio(ayer))
		salto += math.Abs(desvio(hoy) - desvio(ayer))
	}
	if len(x) < 2 {
		return 0, 0, len(x)
	}
	mx, my := 0.0, 0.0
	for i := range x {
		mx, my = mx+x[i], my+y[i]
	}
	mx, my = mx/float64(len(x)), my/float64(len(y))
	var sxy, sxx, syy float64
	for i := range x {
		sxy += (x[i] - mx) * (y[i] - my)
		sxx += (x[i] - mx) * (x[i] - mx)
		syy += (y[i] - my) * (y[i] - my)
	}
	return sxy / math.Sqrt(sxx*syy), salto / float64(len(x)), len(x)
}
