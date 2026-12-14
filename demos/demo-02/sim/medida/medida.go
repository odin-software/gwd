// Package medida corre el Demo 2 muchas temporadas y cuenta lo que dicen "Lo que tiene que
// salir" de las dos notas de reglas: cómo se calientan y enfrían las cosas, y qué hacen los
// entes cada mañana y cada mediodía. Lo usan cmd/medir y las pruebas.
//
// Qué cosa es cuál (la piedra buena, la sombra...) lo dice el bloque "medir" de config/demo.json;
// quién es el chico y quién el grande sale del tamaño de cada ente.
package medida

import (
	"fmt"
	"math"
	"sort"
	"sync"
	"time"

	"gwd/motor/armar"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

// DesdeMes y HastaMes son la temporada que se mide: abril a septiembre, los meses que se
// comprobaron contra las notas de reglas. El demo corre todo el año (D-0034); esto es solo lo que
// se mide.
const DesdeMes, HastaMes = 4, 9

// Serie es una temporada muestreada cada minuto.
type Serie struct {
	Anio    int
	Inicio  time.Time // primer minuto (1 del primer mes, 00:00 local)
	Aire    []float32
	Nubes   []float32
	Lluvia  []float32
	SolAlt  []float32
	Calor   [][]float32 // [cosa][minuto]
	Donde   [][]int8    // [ente][minuto]
	CalorE  [][]float32 // [ente][minuto]: el calor del cuerpo
	Tipo    [][]string  // [ente][minuto]: el tipo del punto que manda
	Maximo  []float64   // [ente]: el calor más alto del cuerpo en toda la temporada, paso por paso
	Cosas   []string
	Entes   []string
	Tamanos []float64
}

// Correr muestrea la temporada de un año (hasta el mediodía del día después de que acaba, para
// medir cómo se enfría la última tarde).
func Correr(rutaDemo string, anio int) (*Serie, error) {
	m, err := armar.Cargar(rutaDemo)
	if err != nil {
		return nil, err
	}
	nt, err := armar.Sistema[*notar.Sistema](m)
	if err != nil {
		return nil, err
	}
	zona := m.Tiempo.Zona()
	ini := time.Date(anio, DesdeMes, 1, 0, 0, 0, 0, zona)
	fin := time.Date(anio, HastaMes+1, 2, 12, 0, 0, 0, zona)
	cfg := nt.Config()
	s := &Serie{Anio: anio, Inicio: ini}
	for _, c := range m.Lugar.Cosas {
		s.Cosas = append(s.Cosas, c.Nombre)
	}
	for _, e := range cfg.Entes {
		s.Entes = append(s.Entes, e.Nombre)
		s.Tamanos = append(s.Tamanos, e.Tamano)
	}
	s.Calor = make([][]float32, len(s.Cosas))
	s.Donde = make([][]int8, len(s.Entes))
	s.CalorE = make([][]float32, len(s.Entes))
	s.Tipo = make([][]string, len(s.Entes))
	s.Maximo = make([]float64, len(s.Entes))
	for i := range s.Maximo {
		s.Maximo[i] = math.Inf(-1)
	}
	for t := ini; t.Before(fin); t = t.Add(time.Minute) {
		p := m.En(t.UnixMilli())
		s.Aire = append(s.Aire, float32(p.Valores["temperatura"]))
		s.Nubes = append(s.Nubes, float32(p.Valores["nubes"]))
		s.Lluvia = append(s.Lluvia, float32(p.Valores["lluvia"]))
		s.SolAlt = append(s.SolAlt, float32(p.Valores["sol_altura"]))
		for i, c := range s.Cosas {
			s.Calor[i] = append(s.Calor[i], float32(p.Valores[nombres.DeCosa(c, nombres.Calor)]))
		}
		for i, e := range s.Entes {
			s.Donde[i] = append(s.Donde[i], int8(p.Valores[nombres.DeEnte(e, nombres.Donde)]))
			s.CalorE[i] = append(s.CalorE[i], float32(p.Valores[nombres.DeEnte(e, nombres.Calor)]))
			tipo := ""
			if k := int(p.Valores[nombres.DeEnte(e, nombres.Manda)]); k >= 0 && k < len(cfg.Entes[i].Lista) {
				tipo = cfg.Entes[i].Lista[k].Tipo
			}
			s.Tipo[i] = append(s.Tipo[i], tipo)
		}
		for i, st := range nt.Estados() {
			s.Maximo[i] = math.Max(s.Maximo[i], st.Maximo)
		}
	}
	return s, nil
}

// CorrerVarios corre varios años a la vez (cada uno con su propio mundo).
func CorrerVarios(rutaDemo string, anios []int) ([]*Serie, error) {
	r := make([]*Serie, len(anios))
	errs := make([]error, len(anios))
	var wg sync.WaitGroup
	lim := make(chan struct{}, 8)
	for i, a := range anios {
		wg.Add(1)
		go func() {
			defer wg.Done()
			lim <- struct{}{}
			defer func() { <-lim }()
			r[i], errs[i] = Correr(rutaDemo, a)
		}()
	}
	wg.Wait()
	for _, e := range errs {
		if e != nil {
			return nil, e
		}
	}
	return r, nil
}

// Dia es lo medido de un día.
type Dia struct {
	Fecha     time.Time
	Mes       int
	Llovio    bool
	Despejado bool // sin lluvia y con pocas nubes de 8 a 16
	AireMax   float64
	AireVaiv  float64 // máxima menos mínima del aire

	// Por cosa: su calor más alto, la hora, cuánto sobre el aire en ese momento, y cuántas horas
	// tarda desde ahí en recorrer el 90 % de la bajada hasta lo más frío de la madrugada
	// siguiente.
	Pico, HoraPico, SobreAire, Enfria []float64
	// Por cosa: cuánto sobre el aire en promedio de 14 a 16, y cuánto se mueve en el día.
	SobreAire1416, Vaiven []float64

	// Quiénes tuvieron la piedra buena en la mañana (de la salida del sol a las 12), en orden,
	// sin repetir seguidos.
	Secuencia []int
	// La primera vez que el chico toma la piedra buena en la mañana: si el grande estaba en ella
	// el minuto antes (se la pidió) o si estaba libre.
	ChicoPidio, ChicoLibre bool
	// Cuántas veces en la mañana el grande deja la piedra buena por calor (no pasarse de calor).
	GrandeSeVaPorCalor int
	// Quién se fue primero del sol por calor desde las 10 (-1 nadie).
	PrimeroSeVa int
	// Si en algún momento de 12 a 17 estuvieron todos en la grieta a la vez.
	TodosEnGrieta bool
	// Mañana nublada (nubes de 6 a 10 en promedio sobre 0.7) y si el grande salió de la grieta.
	Nublada, GrandeSalio bool
	// Por ente: cuántas veces cambió de sitio en el día, y minutos de noche fuera de la grieta.
	Cambios, NocheFuera []int
	// Veces que alguien cedió.
	Cedio int
}

// Roles son las cosas que se miden, por su papel.
type Roles struct {
	PiedraBuena, PiedraPeor, Sombra, Grieta int
	Chico, Grande                           int
}

// RolesDe saca los papeles del bloque medir y de los tamaños.
func RolesDe(s *Serie, medir map[string]string) (Roles, error) {
	idx := func(clave string) (int, error) {
		for i, c := range s.Cosas {
			if c == medir[clave] {
				return i, nil
			}
		}
		return -1, fmt.Errorf("medida: falta %s en el bloque medir, o no es una cosa del lugar", clave)
	}
	var r Roles
	var err error
	if r.PiedraBuena, err = idx("piedra_buena"); err != nil {
		return r, err
	}
	if r.PiedraPeor, err = idx("piedra_peor"); err != nil {
		return r, err
	}
	if r.Sombra, err = idx("sombra"); err != nil {
		return r, err
	}
	if r.Grieta, err = idx("grieta"); err != nil {
		return r, err
	}
	for i, t := range s.Tamanos {
		if t < s.Tamanos[r.Chico] {
			r.Chico = i
		}
		if t > s.Tamanos[r.Grande] {
			r.Grande = i
		}
	}
	return r, nil
}

// Dias analiza una serie día por día (solo los días dentro de la temporada).
func Dias(s *Serie, r Roles) []Dia {
	var dias []Dia
	n := len(s.Aire)
	for d := 0; (d+1)*1440 <= n; d++ {
		fecha := s.Inicio.AddDate(0, 0, d)
		if int(fecha.Month()) > HastaMes || fecha.Year() != s.Anio {
			break
		}
		a := d * 1440
		dia := Dia{Fecha: fecha, Mes: int(fecha.Month()), PrimeroSeVa: -1}
		lo, hi := math.Inf(1), math.Inf(-1)
		nub, nn := 0.0, 0
		nubM, nm := 0.0, 0
		for k := a; k < a+1440; k++ {
			lo, hi = math.Min(lo, float64(s.Aire[k])), math.Max(hi, float64(s.Aire[k]))
			if s.Lluvia[k] > 0 {
				dia.Llovio = true
			}
			h := (k - a) / 60
			if h >= 8 && h < 16 {
				nub += float64(s.Nubes[k])
				nn++
			}
			if h >= 6 && h < 10 {
				nubM += float64(s.Nubes[k])
				nm++
			}
		}
		dia.AireMax, dia.AireVaiv = hi, hi-lo
		dia.Despejado = !dia.Llovio && nub/float64(nn) < 0.3
		dia.Nublada = nubM/float64(nm) > 0.7

		nc := len(s.Cosas)
		dia.Pico, dia.HoraPico, dia.SobreAire, dia.Enfria = make([]float64, nc), make([]float64, nc), make([]float64, nc), make([]float64, nc)
		dia.SobreAire1416, dia.Vaiven = make([]float64, nc), make([]float64, nc)
		for c := 0; c < nc; c++ {
			v := s.Calor[c]
			kp := a
			clo := math.Inf(1)
			suma := 0.0
			for k := a; k < a+1440; k++ {
				if v[k] > v[kp] {
					kp = k
				}
				clo = math.Min(clo, float64(v[k]))
				if h := (k - a) / 60; h >= 14 && h < 16 {
					suma += float64(v[k] - s.Aire[k])
				}
			}
			dia.Pico[c] = float64(v[kp])
			dia.HoraPico[c] = float64(kp-a) / 60
			dia.SobreAire[c] = float64(v[kp] - s.Aire[kp])
			dia.Vaiven[c] = dia.Pico[c] - clo
			dia.SobreAire1416[c] = suma / 120
			// Lo más frío de ahí hasta las 9 del día siguiente.
			fin := min(a+1440+9*60, n)
			kmin := kp
			for k := kp; k < fin; k++ {
				if v[k] < v[kmin] {
					kmin = k
				}
			}
			meta := float64(v[kmin]) + float64(0.1*float64(v[kp]-v[kmin]))
			dia.Enfria[c] = math.NaN()
			for k := kp; k <= kmin; k++ {
				if float64(v[k]) <= meta {
					dia.Enfria[c] = float64(k-kp) / 60
					break
				}
			}
		}

		// Los entes.
		ne := len(s.Entes)
		dia.Cambios, dia.NocheFuera = make([]int, ne), make([]int, ne)
		amanece := -1
		for k := a; k < a+720; k++ {
			if s.SolAlt[k] >= 0 {
				amanece = k
				break
			}
		}
		if amanece >= 0 {
			ultimo := -2
			for k := amanece; k < a+720; k++ {
				for e := 0; e < ne; e++ {
					if int(s.Donde[e][k]) == r.PiedraBuena && e != ultimo {
						dia.Secuencia = append(dia.Secuencia, e)
						ultimo = e
						if e == r.Chico && !dia.ChicoPidio && !dia.ChicoLibre {
							if int(s.Donde[r.Grande][k-1]) == r.PiedraBuena {
								dia.ChicoPidio = true
							} else {
								dia.ChicoLibre = true
							}
						}
					}
				}
				g := r.Grande
				if int(s.Donde[g][k-1]) == r.PiedraBuena && int(s.Donde[g][k]) != r.PiedraBuena && s.Tipo[g][k] == notar.TipoNoPasarseDeCalor {
					dia.GrandeSeVaPorCalor++
				}
			}
		}
		for k := a + 600; k < a+1080 && dia.PrimeroSeVa < 0; k++ {
			for e := 0; e < ne; e++ {
				if s.Tipo[e][k] == notar.TipoNoPasarseDeCalor && s.Tipo[e][k-1] != notar.TipoNoPasarseDeCalor {
					dia.PrimeroSeVa = e
					break
				}
			}
		}
		for k := a + 720; k < a+1020; k++ {
			todos := true
			for e := 0; e < ne; e++ {
				todos = todos && int(s.Donde[e][k]) == r.Grieta
			}
			if todos {
				dia.TodosEnGrieta = true
				break
			}
		}
		for k := a + 6*60; k < a+720; k++ {
			if int(s.Donde[r.Grande][k]) != r.Grieta {
				dia.GrandeSalio = true
				break
			}
		}
		for e := 0; e < ne; e++ {
			for k := a + 1; k < a+1440; k++ {
				if s.Donde[e][k] != s.Donde[e][k-1] {
					dia.Cambios[e]++
				}
				if s.Tipo[e][k] == notar.TipoCeder && s.Tipo[e][k-1] != notar.TipoCeder {
					dia.Cedio++
				}
			}
			for k := a; k < a+1440; k++ {
				if s.SolAlt[k] < -1 && int(s.Donde[e][k]) != r.Grieta {
					dia.NocheFuera[e]++
				}
			}
		}
		dias = append(dias, dia)
	}
	return dias
}

// Cuantil da el cuantil q (0 a 1) de unos números, sin contar los NaN.
func Cuantil(x []float64, q float64) float64 {
	var v []float64
	for _, a := range x {
		if !math.IsNaN(a) {
			v = append(v, a)
		}
	}
	if len(v) == 0 {
		return math.NaN()
	}
	sort.Float64s(v)
	i := q * float64(len(v)-1)
	lo := int(math.Floor(i))
	hi := min(lo+1, len(v)-1)
	return v[lo] + (v[hi]-v[lo])*(i-float64(lo))
}

// Patron dice qué pasó con la piedra buena en la mañana, en palabras.
func Patron(sec []int, r Roles) string {
	tuvoChico := false
	for i, e := range sec {
		if e == r.Chico {
			tuvoChico = true
			for _, f := range sec[i+1:] {
				if f == r.Grande {
					return "el chico la tiene y el grande se la quita"
				}
			}
		}
	}
	switch {
	case len(sec) == 0:
		return "nadie la toma"
	case tuvoChico && len(sec) == 1:
		return "solo el chico"
	case tuvoChico:
		return "el chico la tiene, sin que el grande se la quite"
	}
	return "solo el grande"
}
