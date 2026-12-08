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
		}
		r.MmMes[mes] += mm
		if mm >= 0.1 {
			r.DiasLluvia01[mes]++
		}
		if mm >= 1 {
			r.DiasLluvia1[mes]++
		}
		r.MaxSumaAnimo[a][e] += maxT
		r.MaxMes[mes] += maxT
		r.MinMes[mes] += minT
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
