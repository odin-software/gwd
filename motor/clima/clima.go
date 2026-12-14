// Package clima es el sistema de clima (nació con el Demo 1), con la forma de "Las reglas del clima"
// (vault/demos/demo-01-reglas-del-clima.md). Lee el momento que deja el tiempo; deja lluvia,
// nubes, temperatura, viento_fuerza, viento_rumbo y la lista lluvia_cerca. No sabe quién lo lee.
//
// Todo lo del clima en un momento sale de la fecha y la hora: no guarda nada que dependa de
// por dónde se llegó. Por eso saltar a un momento da lo mismo que llegar a él.
package clima

import (
	"math"
	"sort"
	"sync"
	"time"

	"gwd/motor/azar"
	"gwd/motor/comun"
	"gwd/motor/cuentas"
)

// Clima es el sistema.
type Clima struct {
	cfg         *Config
	semilla     uint64
	epocaDeMes  [13]int
	nombreEpoca []string
	pegado      [][][]float64       // [época][ayer][hoy]
	lluvia      [][]LluviaDeUnAnimo // [ánimo][época]
	enVentana   [24]bool
	agua        [12]float64 // regla 2, punto 7: el multiplicador de cada mes (1 si no viene)
	techo       float64     // lo más fuerte que puede llover: el pico más alto de las clases
	// Regla 4, punto 4: cuántos días hacia atrás mira el arrastre y la escala que deja la
	// dispersión de un día como sin arrastre (ver desvioTemp).
	diasAtras      int
	escalaArrastre float64
	rayos          [][]float64 // [ánimo][época]: parte de los aguaceros con rayos; nil si el mundo no trae rayos
	cortePorHora   [][]float64 // regla 4, punto 5: [época][hora]; nil si el mundo no lo trae
	desvioDia      []float64   // regla 4, punto 4: [época], cuánto se corre un día

	mu    sync.Mutex
	anios map[int][]uint8
	dias  map[int64]*Dia
}

// Nuevo arma el sistema con una configuración y la semilla del mundo.
func Nuevo(cfg *Config, semilla uint64) (*Clima, error) {
	if err := cfg.Validar(); err != nil {
		return nil, err
	}
	c := &Clima{cfg: cfg, semilla: semilla, anios: map[int][]uint8{}, dias: map[int64]*Dia{}}
	for i, e := range cfg.Epocas {
		c.nombreEpoca = append(c.nombreEpoca, e.Nombre)
		for _, m := range e.Meses {
			c.epocaDeMes[m] = i
		}
		c.pegado = append(c.pegado, cfg.Pegado[e.Nombre])
		c.desvioDia = append(c.desvioDia, cfg.Temperatura.DesvioDelDia.De(e.Nombre))
	}
	for _, a := range cfg.Animos {
		var fila []LluviaDeUnAnimo
		for _, e := range cfg.Epocas {
			fila = append(fila, cfg.Lluvia.PorAnimo[a][e.Nombre])
		}
		c.lluvia = append(c.lluvia, fila)
	}
	for h := 0; h < 24; h++ {
		c.enVentana[h] = horaEn(h, cfg.Lluvia.Ventana.Desde, cfg.Lluvia.Ventana.Hasta)
	}
	for m := range c.agua {
		c.agua[m] = 1
		if len(cfg.Lluvia.AguaPorMes) == 12 {
			c.agua[m] = cfg.Lluvia.AguaPorMes[m]
		}
	}
	for _, cl := range cfg.Lluvia.Clases {
		c.techo = math.Max(c.techo, cl.Pico[1])
	}
	if r := cfg.Lluvia.Rayos; r != nil {
		for _, a := range cfg.Animos {
			var fila []float64
			for _, e := range cfg.Epocas {
				fila = append(fila, r.Parte[a][e.Nombre])
			}
			c.rayos = append(c.rayos, fila)
		}
	}
	if ph := cfg.Temperatura.AguaceroPorHora; ph != nil {
		for _, e := range cfg.Epocas {
			c.cortePorHora = append(c.cortePorHora, ph[e.Nombre])
		}
	}
	if a := cfg.Temperatura.ArrastreDelDia; a > 0 {
		// El día de j días atrás pesa a^j. Se mira hasta que eso baja de una milésima.
		peso := 1.0
		for peso >= 1e-3 {
			peso = float64(peso * a)
			c.diasAtras++
		}
		// La suma de a^(2j) para j de 0 a diasAtras, para que la dispersión quede como la de un día.
		suma, p2 := 0.0, 1.0
		for j := 0; j <= c.diasAtras; j++ {
			suma += p2
			p2 = float64(p2 * float64(a*a))
		}
		c.escalaArrastre = 1 / math.Sqrt(suma)
	}
	return c, nil
}

func (c *Clima) Nombre() string { return "clima" }
func (c *Clima) Lee() []string  { return []string{"momento"} }
func (c *Clima) Deja() []string {
	deja := []string{"lluvia", "nubes", "temperatura", "viento_fuerza", "viento_rumbo", "lluvia_cerca"}
	if c.rayos != nil {
		deja = append(deja, "rayos")
	}
	return deja
}

// Lo que vale rayos en la pizarra (regla 2, punto 7, el de los rayos).
const (
	RayosNo    = 0
	RayosLejos = 1
	RayosCerca = 2
)

// NombreRayos da el nombre de un valor de rayos: no, lejos o cerca.
func NombreRayos(r int) string {
	switch r {
	case RayosLejos:
		return "lejos"
	case RayosCerca:
		return "cerca"
	}
	return "no"
}

// Palabras dice en palabras lo que el clima deja como número: rayos (comun.Palabras).
func (c *Clima) Palabras(nombre string) func(v float64) string {
	if nombre != "rayos" {
		return nil
	}
	return func(v float64) string { return NombreRayos(int(v)) }
}

// Config da la configuración con que se armó.
func (c *Clima) Config() *Config { return c.cfg }

// Escribir deja el clima del momento en la pizarra. Sin momento (no hay sistema de tiempo),
// no deja nada.
func (c *Clima) Escribir(p *comun.Pizarra, _ comun.Pasado) {
	if p.Momento.IsZero() {
		return
	}
	e := c.Estado(p.Momento)
	p.Valores["lluvia"] = e.Lluvia
	p.Valores["nubes"] = e.Nubes
	p.Valores["temperatura"] = e.Temperatura
	p.Valores["viento_fuerza"] = e.VientoFuerza
	p.Valores["viento_rumbo"] = e.VientoRumbo
	if c.rayos != nil {
		// Solo los mundos que traen rayos los dejan: el Demo 1 no los tiene en su contrato.
		p.Valores["rayos"] = float64(e.Rayos)
	}
	lista := make([]comun.Elemento, 0, len(e.LluviaCerca))
	for _, l := range e.LluviaCerca {
		lista = append(lista, comun.Elemento{"rumbo": l.Rumbo, "distancia": l.Distancia, "fuerza": l.Fuerza})
	}
	p.Listas["lluvia_cerca"] = lista
}

// Estado es el clima en un momento.
type Estado struct {
	Lluvia, Nubes, Temperatura, VientoFuerza, VientoRumbo float64
	LluviaCerca                                           []Cercano
	// RayosNo, RayosLejos o RayosCerca. Siempre RayosNo si el mundo no trae rayos.
	Rayos int
}

// Cercano es un aguacero que llueve a la vista y no aquí.
type Cercano struct {
	Rumbo, Distancia, Fuerza float64
}

// Minuto da los minutos locales desde 1970 de un momento (con fracción).
func Minuto(m time.Time) float64 {
	abs := diaAbs(m.Year(), int(m.Month()), m.Day())
	seg := float64(m.Hour()*3600+m.Minute()*60+m.Second()) + float64(m.Nanosecond())/1e9
	return float64(abs*1440) + seg/60
}

// Estado calcula el clima en un momento (hora local del lugar).
func (c *Clima) Estado(m time.Time) Estado {
	c.mu.Lock()
	defer c.mu.Unlock()
	t := Minuto(m)
	abs := diaAbs(m.Year(), int(m.Month()), m.Day())
	ayer, hoy, manana := c.dia(abs-1), c.dia(abs), c.dia(abs+1)
	cerca := [][]Aguacero{ayer.Aqui, hoy.Aqui, manana.Aqui}

	var e Estado
	for _, grupo := range cerca[:2] {
		for i := range grupo {
			e.Lluvia = math.Max(e.Lluvia, c.intensidad(&grupo[i], t-grupo[i].Inicio))
			if grupo[i].Rayos && t >= grupo[i].Inicio && t < grupo[i].Fin() {
				e.Rayos = RayosCerca // llueve aquí con rayos
			}
		}
	}
	e.Nubes = c.nubes(t, cerca)
	e.Temperatura = c.temperatura(t, cerca)
	e.VientoFuerza, e.VientoRumbo = c.viento(t, cerca)
	var rayos int
	e.LluviaCerca, rayos = c.lluviaCerca(t, cerca, [][]Aguacero{ayer.Cerca, hoy.Cerca})
	e.Rayos = max(e.Rayos, rayos)
	return e
}

// PlanDelDia da lo que el piso del día decidió para una fecha (para pruebas y medidas).
func (c *Clima) PlanDelDia(anio, mes, dia int) Dia {
	c.mu.Lock()
	defer c.mu.Unlock()
	return *c.dia(diaAbs(anio, mes, dia))
}

// NombreAnimo y NombreEpoca traducen índices a nombres.
func (c *Clima) NombreAnimo(i int) string { return c.cfg.Animos[i] }
func (c *Clima) NombreEpoca(i int) string { return c.nombreEpoca[i] }

// EpocaDeMes da el índice de la época de un mes (1 a 12).
func (c *Clima) EpocaDeMes(mes int) int { return c.epocaDeMes[mes] }

// ---- Regla 2, punto 4: la forma de un aguacero ------------------------------------------

// intensidad da los mm/h de un aguacero tau minutos después de que empieza: su forma, con el
// agua del mes (punto 7) encima.
func (c *Clima) intensidad(a *Aguacero, tau float64) float64 {
	return c.conAgua(a, c.forma(a, tau))
}

// conAgua le pone a un nivel de la forma el agua del mes: todo el aguacero más recio en la misma
// proporción, desde la entrada hasta la cola. Lo fuerte no pasa del pico más alto que traen las
// clases (el techo), así que en los meses de más agua lo fuerte llega a ese techo más a menudo, y
// la lluvia moderada más recia pasa a veces de la frontera de fuerte. Con agua 1 no cambia nada.
func (c *Clima) conAgua(a *Aguacero, v float64) float64 {
	if a.Agua == 1 {
		return v
	}
	return math.Min(float64(v*a.Agua), c.techo)
}

// PicoAlcanzado es lo más fuerte que llueve un aguacero, con el agua del mes.
func (c *Clima) PicoAlcanzado(a *Aguacero) float64 { return c.conAgua(a, a.Pico) }

// forma da los mm/h de la forma de un aguacero tau minutos después de que empieza (punto 4).
func (c *Clima) forma(a *Aguacero, tau float64) float64 {
	D := a.Duracion
	if tau < 0 || tau >= D {
		return 0
	}
	f := c.cfg.Lluvia.Forma
	P := a.Pico
	E, S := f.entradaYSubida(D)
	L0 := math.Min(f.NivelEntrada, P)
	if tau < E {
		return L0
	}
	var desde, nivel float64 // desde cuándo baja, y desde qué nivel
	if a.conFuerte {
		cl := c.cfg.Lluvia.Clases[a.Clase]
		recio := math.Min(cl.NivelRecio, P)
		switch {
		case tau < E+S:
			return cuentas.Mezcla(L0, recio, tramo(E, E+S, tau))
		case tau < a.recioFin:
			if tau >= a.fuerteIni && tau < a.fuerteFin {
				// Lo fuerte de verdad, con su rampa para subir y para bajar.
				sube := tramo(a.fuerteIni, a.fuerteIni+f.FuerteRampaMinutos, tau)
				baja := tramo(a.fuerteFin, a.fuerteFin-f.FuerteRampaMinutos, tau)
				return cuentas.Mezcla(recio, P, math.Min(sube, baja))
			}
			return recio
		}
		desde, nivel = a.recioFin, recio
	} else {
		tras := float64(P * f.NivelTrasSubida)
		pico := math.Max(E+S, float64(f.FraccionDelPico*D))
		switch {
		case tau < E+S:
			return cuentas.Mezcla(L0, tras, tramo(E, E+S, tau))
		case tau < pico:
			return cuentas.Mezcla(tras, P, tramo(E+S, pico, tau))
		}
		desde, nivel = pico, P
	}
	// La bajada lenta, hasta la cola (si hay) o hasta cero.
	finBajada := math.Max(desde, D-a.cola)
	final := 0.0
	if a.cola > 0 {
		final = math.Min(f.NivelCola, nivel)
	}
	if tau >= finBajada {
		return final
	}
	return cuentas.Mezcla(nivel, final, tramo(desde, finBajada, tau))
}

// tramo dice qué tanto se ha recorrido de a hasta b (0 a 1). Si b < a, cuenta al revés.
func tramo(a, b, x float64) float64 {
	if a == b {
		return 1
	}
	return cuentas.Limitar((x-a)/(b-a), 0, 1)
}

// ---- Regla 2, puntos 5 y 6: la lluvia que se ve y no cae aquí ---------------------------

// lluviaCerca da la lista de lo que llueve a la vista y, si el mundo trae rayos, si alguno de
// esos aguaceros los trae, cerca o lejos.
func (c *Clima) lluviaCerca(t float64, aqui [][]Aguacero, noLlegan [][]Aguacero) ([]Cercano, int) {
	si := c.cfg.Lluvia.Sitio
	var lista []Cercano
	rayos := RayosNo
	var a *Aguacero
	agregar := func(rumbo, dist, fuerza float64) {
		if dist > 0 && dist <= si.AlcanceKm && fuerza > 0 {
			lista = append(lista, Cercano{Rumbo: cuentas.Rumbo(rumbo), Distancia: dist, Fuerza: fuerza})
			if a.Rayos {
				if dist < c.cfg.Lluvia.Rayos.CercaKm {
					rayos = RayosCerca
				} else {
					rayos = max(rayos, RayosLejos)
				}
			}
		}
	}
	for _, grupo := range aqui {
		for i := range grupo {
			a = &grupo[i]
			if a.Visto && t >= a.Inicio-a.venir && t < a.Inicio {
				// Viene derecho hacia el lugar.
				falta := a.Inicio - t
				dist := float64(si.VelocidadLlegadaKmh*falta) / 60
				f := cuentas.Mezcla(si.FuerzaAlVenir[0], si.FuerzaAlVenir[1], tramo(a.Inicio-a.venir, a.Inicio, t))
				agregar(a.VieneDe, dist, float64(f*c.PicoAlcanzado(a)))
			}
			if t >= a.Fin() && t < a.Fin()+a.vida {
				// Ya pasó: se aleja mientras le quede vida.
				dist := float64(a.seVaKmh*(t-a.Fin())) / 60
				f := cuentas.Mezcla(si.FuerzaAlIrse[0], si.FuerzaAlIrse[1], tramo(a.Fin(), a.Fin()+a.vida, t))
				agregar(a.seVaRumbo, dist, float64(f*c.PicoAlcanzado(a)))
			}
		}
	}
	for _, grupo := range noLlegan {
		for i := range grupo {
			a = &grupo[i]
			tau := t - a.Inicio
			if tau < 0 || tau >= a.Duracion {
				continue
			}
			x := a.x0 + float64(a.vx*tau)
			y := a.y0 + float64(a.vy*tau)
			dist := math.Sqrt(float64(x*x) + float64(y*y))
			rumbo := float64(cuentas.Atan2(x, y) * (180 / math.Pi))
			agregar(rumbo, dist, c.intensidad(a, tau))
		}
	}
	sort.Slice(lista, func(i, j int) bool { return lista[i].Distancia < lista[j].Distancia })
	return lista, rayos
}

// ---- Regla 3: las nubes ------------------------------------------------------------------

func (c *Clima) nubesNudo(k int64) float64 {
	N := c.cfg.Nubes.NudoMinutos
	tk := float64(float64(k) * N)
	abs := int64(math.Floor(tk / 1440))
	h := int(math.Floor((tk - float64(abs*1440)) / 60))
	d := c.dia(abs)
	e, a := c.nombreEpoca[d.Epoca], c.cfg.Animos[d.Animo]
	mov := c.cfg.Nubes.Movimiento[e][a]
	return c.cfg.Nubes.Curva[e][a][h] + d.desvioNubes + float64(mov*azar.Normal(c.semilla, eNubesHora, uint64(k)))
}

func (c *Clima) nubes(t float64, aguaceros [][]Aguacero) float64 {
	n := c.cfg.Nubes
	k := int64(math.Floor(t / n.NudoMinutos))
	v := cuentas.Mezcla(c.nubesNudo(k), c.nubesNudo(k+1), (t-float64(float64(k)*n.NudoMinutos))/n.NudoMinutos)

	extra, piso := 0.0, 0.0
	for _, grupo := range aguaceros {
		for i := range grupo {
			a := &grupo[i]
			nivel := n.Aguacero.NivelLloviendo
			if c.cfg.Lluvia.Clases[a.Clase].LoFuerteMinutos != nil {
				nivel = n.Aguacero.NivelLloviendoFuerte
			}
			switch {
			case t < a.Inicio:
				extra = math.Max(extra, cuentas.Tabla(n.Aguacero.Antes, t-a.Inicio))
			case t < a.Fin():
				extra = math.Max(extra, cuentas.Tabla(n.Aguacero.Despues, 0))
				piso = math.Max(piso, float64(nivel*tramo(a.Inicio, a.Inicio+n.Aguacero.RampaAlEmpezarMinutos, t)))
			default:
				extra = math.Max(extra, cuentas.Tabla(n.Aguacero.Despues, t-a.Fin()))
				piso = math.Max(piso, float64(nivel*tramo(a.Fin()+n.Aguacero.RampaAlTerminarMinutos, a.Fin(), t)))
			}
		}
	}
	return cuentas.Limitar(math.Max(v+extra, piso), n.Piso, n.Techo)
}

// ---- Regla 4: la temperatura -------------------------------------------------------------

// entreMeses dice, para pasar suave de un mes al siguiente, entre qué dos meses cae un día
// (índices de 0 a 11) y qué tanto va del primero al segundo: cada mes vale su número a mitad de
// mes, y entre dos mitades se va en línea recta. Sale solo de la fecha.
func entreMeses(d *Dia) (int, int, float64) {
	dias := float64(diaAbs(d.Anio, d.Mes+1, 1) - diaAbs(d.Anio, d.Mes, 1))
	pos := float64(d.Mes-1) + (float64(d.Fecha)-0.5)/dias - 0.5
	i := int(math.Floor(pos))
	return (i + 12) % 12, (i + 13) % 12, pos - float64(i)
}

// minMax da la mínima y la máxima de un día, pasando suave de un mes al siguiente.
func (c *Clima) minMax(d *Dia) (float64, float64) {
	tc := c.cfg.Temperatura
	a, b, f := entreMeses(d)
	return cuentas.Mezcla(tc.MinimaPorMes[a], tc.MinimaPorMes[b], f), cuentas.Mezcla(tc.MaximaPorMes[a], tc.MaximaPorMes[b], f)
}

// aguaDelDia da el multiplicador del agua de los aguaceros de un día (regla 2, punto 7),
// pasando suave de un mes al siguiente como la temperatura: el número de un mes vale justo a
// mitad de mes, y entre dos mitades se va en línea recta. En los meses de 30 días la mitad cae
// entre el 15 y el 16, así que ningún día lleva justo el número del mes (con 1 y 2 a los lados,
// el 15 y el 16 de junio dan 1.98). Si los dos meses valen 1, da 1 exacto.
func (c *Clima) aguaDelDia(d *Dia) float64 {
	a, b, f := entreMeses(d)
	return cuentas.Mezcla(c.agua[a], c.agua[b], f)
}

func (c *Clima) temperaturaNudo(k int64) float64 {
	abs := int64(math.Floor(float64(k) / 24))
	h := int(k - abs*24)
	d := c.dia(abs)
	lo, hi := c.minMax(d)
	e := c.nombreEpoca[d.Epoca]
	hi += c.cfg.Temperatura.AnimoEnLaMaxima[e][c.cfg.Animos[d.Animo]]
	return cuentas.Mezcla(lo, hi, c.cfg.Temperatura.Curva[e][h]) + d.desvioTemp
}

func (c *Clima) temperatura(t float64, aguaceros [][]Aguacero) float64 {
	k := int64(math.Floor(t / 60))
	v := cuentas.Mezcla(c.temperaturaNudo(k), c.temperaturaNudo(k+1), (t-float64(k*60))/60)
	corte := 0.0
	for _, grupo := range aguaceros {
		for i := range grupo {
			a := &grupo[i]
			perfil := c.cfg.Temperatura.Aguacero[c.nombreEpoca[a.epoca]]
			x := cuentas.Tabla(perfil, t-a.Inicio)
			if c.cortePorHora != nil {
				x = float64(x * c.parteDelCorte(a))
			}
			corte = math.Min(corte, x)
		}
	}
	return v + corte
}

// parteDelCorte da qué parte del corte le toca a un aguacero según la hora del día en que empieza
// (punto 5): la configuración trae un número por hora en punto, y entre dos horas se va en línea
// recta. Sale solo del aguacero, así que no depende de por dónde se llegó.
func (c *Clima) parteDelCorte(a *Aguacero) float64 {
	curva := c.cortePorHora[a.epoca]
	m := a.Inicio - float64(math.Floor(a.Inicio/1440)*1440) // minutos desde la medianoche
	h := int(math.Floor(m / 60))
	return cuentas.Mezcla(curva[h%24], curva[(h+1)%24], (m-float64(h*60))/60)
}

// ---- Regla 5: el viento ------------------------------------------------------------------

func (c *Clima) vientoNudo(k int64) (float64, float64, string, int) {
	abs := int64(math.Floor(float64(k) / 24))
	h := int(k - abs*24)
	e := c.nombreEpoca[c.dia(abs).Epoca]
	v := c.cfg.Viento.PorEpoca[e]
	return v.Fuerza[h], v.Rumbo[h], e, h
}

func (c *Clima) ruido(etiqueta uint64, t, nudo float64) float64 {
	k := int64(math.Floor(t / nudo))
	return cuentas.Mezcla(azar.Normal(c.semilla, etiqueta, uint64(k)), azar.Normal(c.semilla, etiqueta, uint64(k+1)), (t-float64(float64(k)*nudo))/nudo)
}

func (c *Clima) viento(t float64, aguaceros [][]Aguacero) (float64, float64) {
	vc := c.cfg.Viento
	k := int64(math.Floor(t / 60))
	f := (t - float64(k*60)) / 60
	f1, r1, e, h := c.vientoNudo(k)
	f2, r2, _, _ := c.vientoNudo(k + 1)
	base := cuentas.Mezcla(f1, f2, f)
	rumbo := cuentas.GiroPor(r1, r2, vc.RumboDePaso, f)

	// Lo que se mueve solo (punto 3), con ratos de calma.
	factor := math.Max(0, 1+float64(vc.Movimiento.Fuerza*c.ruido(eVientoF, t, vc.Movimiento.NudoMinutos)))
	if azar.U(c.semilla, eVientoCalm, uint64(k)) < vc.PorEpoca[e].Calma[h] {
		borde := math.Min(t-float64(k*60), float64((k+1)*60)-t)
		rampa := math.Max(vc.Movimiento.CalmaRampaMinutos, 1e-9)
		factor = float64(factor * (1 - cuentas.Limitar(borde/rampa, 0, 1)))
	}
	fuerza := float64(base * factor)
	rumbo = cuentas.Rumbo(rumbo + float64(vc.Movimiento.Rumbo*c.ruido(eVientoR, t, vc.Movimiento.NudoMinutos)))

	// La brisa del aguacero (punto 4).
	b := vc.Brisa
	brisa := 1.0
	for _, grupo := range aguaceros {
		for i := range grupo {
			a := &grupo[i]
			antes := a.Inicio - b.AntesMinutos
			switch {
			case t >= antes && t < a.Inicio:
				brisa = math.Max(brisa, cuentas.Mezcla(1, b.Factor, tramo(antes, a.Inicio, t)))
			case t >= a.Inicio && t < a.Inicio+b.AflojaMinutos:
				brisa = math.Max(brisa, cuentas.Mezcla(b.Factor, 1, tramo(a.Inicio, a.Inicio+b.AflojaMinutos, t)))
			}
			if a.conFuerte {
				ini, fin := a.Inicio+a.fuerteIni, a.Inicio+a.fuerteFin
				if t >= ini-b.AflojaMinutos && t < fin+b.AflojaMinutos {
					x := math.Min(tramo(ini-b.AflojaMinutos, ini, t), tramo(fin+b.AflojaMinutos, fin, t))
					brisa = math.Max(brisa, cuentas.Mezcla(1, b.Factor, x))
				}
			}
		}
	}
	if brisa > 1 {
		fuerza = math.Max(fuerza, float64(base*brisa))
	}
	return fuerza, rumbo
}
