package clima

import (
	"math"
	"time"

	"gwd/motor/azar"
	"gwd/motor/cuentas"
)

// Etiquetas de cada sorteo. Cada cosa que se sortea tiene la suya, así agregar un sorteo
// nuevo no mueve los que ya estaban (por eso los aguaceros de cerca no cambian los de aquí).
var (
	eInicio     = azar.Etiqueta("animo-inicio")
	eAnimo      = azar.Etiqueta("animo")
	eLlueve     = azar.Etiqueta("llueve")
	eSegundo    = azar.Etiqueta("segundo")
	eVentana    = azar.Etiqueta("ventana")
	eHora       = azar.Etiqueta("hora")
	eMinuto     = azar.Etiqueta("minuto")
	eClase      = azar.Etiqueta("clase")
	eDuracion   = azar.Etiqueta("duracion")
	ePico       = azar.Etiqueta("pico")
	eFuerte     = azar.Etiqueta("lo-fuerte")
	eRecio      = azar.Etiqueta("recio")
	eVisto      = azar.Etiqueta("sitio-visto")
	eRumbo      = azar.Etiqueta("sitio-rumbo")
	eVida       = azar.Etiqueta("sitio-vida")
	eVenir      = azar.Etiqueta("sitio-venir")
	eIrse       = azar.Etiqueta("sitio-irse")
	eCerca      = azar.Etiqueta("cerca")
	eRayos      = azar.Etiqueta("rayos")
	eNubesDia   = azar.Etiqueta("nubes-dia")
	eNubesHora  = azar.Etiqueta("nubes-hora")
	eTempDia    = azar.Etiqueta("temperatura-dia")
	eVientoF    = azar.Etiqueta("viento-fuerza")
	eVientoR    = azar.Etiqueta("viento-rumbo")
	eVientoCalm = azar.Etiqueta("viento-calma")
)

// Dia es lo que el piso del día decidió para una fecha.
type Dia struct {
	Abs              int64 // días desde el 1 de enero de 1970
	Anio, Mes, Fecha int
	Animo, Epoca     int
	Aqui             []Aguacero // los que caen aquí
	Cerca            []Aguacero // los que caen cerca y no llegan
	desvioNubes      float64
	desvioTemp       float64
}

// Aguacero es uno de la zona. Los tiempos van en minutos locales desde 1970.
type Aguacero struct {
	Inicio, Duracion float64
	Clase            int
	Pico             float64 // mm/h, el de la forma, sin el agua del mes
	Agua             float64 // regla 2, punto 7: cuánto se multiplica su agua (el del día en que empieza)
	Rayos            bool    // regla 2, punto 7 (el de los rayos): si trae rayos
	epoca            int
	cola             float64 // minutos de cola al final
	// Solo la clase con "lo fuerte" (minutos desde el inicio).
	conFuerte                      bool
	recioFin, fuerteIni, fuerteFin float64
	// Sitio de los de aquí (regla 2, punto 5).
	Visto     bool
	VieneDe   float64 // rumbo desde el que llega, si se ve venir
	venir     float64 // minutos antes de llegar desde los que se ve venir
	seVaRumbo float64
	seVaKmh   float64
	vida      float64 // minutos que dura a la vista después de irse
	// Sitio de los de cerca (punto 6): posición al empezar y velocidad, en km y km/min.
	x0, y0, vx, vy float64
}

// DesvioTemp es lo que se corre la temperatura de ese día (regla 4, punto 4), en grados.
func (d Dia) DesvioTemp() float64 { return d.desvioTemp }

// SeVeIrse dice si se sigue viendo al alejarse.
func (a *Aguacero) SeVeIrse() bool { return a.vida > 0 }

// Fin es el minuto en que deja de llover.
func (a *Aguacero) Fin() float64 { return a.Inicio + a.Duracion }

// diaAbs da los días desde 1970 de una fecha.
func diaAbs(anio, mes, dia int) int64 {
	return time.Date(anio, time.Month(mes), dia, 0, 0, 0, 0, time.UTC).Unix() / 86400
}

func fechaDe(abs int64) (int, int, int) {
	t := time.Unix(abs*86400, 0).UTC()
	return t.Year(), int(t.Month()), t.Day()
}

// animosDelAnio da el ánimo de cada día del año (regla 1). Encadena desde el año de partida.
// Hay que tener c.mu.
func (c *Clima) animosDelAnio(anio int) []uint8 {
	if a, ok := c.anios[anio]; ok {
		return a
	}
	desde := anio
	if anio > c.cfg.AnioDePartida {
		desde = c.cfg.AnioDePartida
		for y := anio - 1; y > c.cfg.AnioDePartida; y-- {
			if _, ok := c.anios[y]; ok {
				desde = y + 1
				break
			}
		}
	}
	for y := desde; y <= anio; y++ {
		if _, ok := c.anios[y]; ok {
			continue
		}
		var ayer int
		if prev, ok := c.anios[y-1]; ok && y > c.cfg.AnioDePartida {
			ayer = int(prev[len(prev)-1])
		} else {
			ayer = cuentas.Escoger(c.cfg.RepartoPorMes[11], azar.U(c.semilla, eInicio, azar.Entero(int64(y))))
		}
		n := int(diaAbs(y+1, 1, 1) - diaAbs(y, 1, 1))
		dias := make([]uint8, n)
		pesos := make([]float64, len(c.cfg.Animos))
		inicio := diaAbs(y, 1, 1)
		for i := 0; i < n; i++ {
			_, mes, _ := fechaDe(inicio + int64(i))
			e := c.epocaDeMes[mes]
			for j := range pesos {
				pesos[j] = float64(c.cfg.RepartoPorMes[mes-1][j] * c.pegado[e][ayer][j])
			}
			hoy := cuentas.Escoger(pesos, azar.U(c.semilla, eAnimo, azar.Entero(int64(y)), uint64(i)))
			dias[i] = uint8(hoy)
			ayer = hoy
		}
		c.anios[y] = dias
	}
	return c.anios[anio]
}

// dia da el plan de un día (regla 2 y los sorteos del día de las reglas 3 y 4). Hay que tener c.mu.
func (c *Clima) dia(abs int64) *Dia {
	if d, ok := c.dias[abs]; ok {
		return d
	}
	if len(c.dias) > 4096 {
		c.dias = map[int64]*Dia{}
	}
	anio, mes, fecha := fechaDe(abs)
	animos := c.animosDelAnio(anio)
	d := &Dia{Abs: abs, Anio: anio, Mes: mes, Fecha: fecha}
	d.Animo = int(animos[abs-diaAbs(anio, 1, 1)])
	d.Epoca = c.epocaDeMes[mes]
	s, D := c.semilla, uint64(abs)
	l := c.lluvia[d.Animo][d.Epoca]

	// Lo que cae aquí: puntos 1 a 4. Se sortea igual que si no hubiera aguaceros de cerca.
	n := 0
	if azar.U(s, eLlueve, D) < l.Llueve {
		n = 1
		if azar.U(s, eSegundo, D) < l.Segundo {
			n = 2
		}
	}
	for k := 0; k < n; k++ {
		a := c.sortearAguacero(d, eLlueve, uint64(k), false)
		// Punto 5: su sitio, con etiquetas propias.
		si := c.cfg.Lluvia.Sitio
		hora := int(math.Floor((a.Inicio - float64(abs*1440)) / 60))
		pVer := l.SeVenVenir[1]
		if c.enVentana[hora] {
			pVer = l.SeVenVenir[0]
		}
		a.Visto = azar.U(s, eVisto, D, uint64(k)) < pVer
		if a.Visto {
			a.VieneDe = c.rumboDeLaHora(hora, azar.U(s, eRumbo, D, uint64(k)), azar.U(s, eRumbo, D, uint64(k), 1))
			a.venir = float64(60 * cuentas.Tabla(si.VenirDesdeHoras, azar.U(s, eVenir, D, uint64(k))))
			a.seVaRumbo = cuentas.Rumbo(a.VieneDe + 180)
			a.seVaKmh = si.VelocidadLlegadaKmh
		} else {
			a.seVaRumbo = si.DerivaRumbo
			a.seVaKmh = si.DerivaKmh
		}
		if azar.U(s, eIrse, D, uint64(k)) < l.SeVenIrse {
			a.vida = float64(60 * cuentas.Tabla(si.VidaAlIrseHoras, azar.U(s, eVida, D, uint64(k))))
		}
		if c.rayos != nil {
			a.Rayos = azar.U(s, eRayos, D, uint64(k)) < c.rayos[d.Animo][d.Epoca]
		}
		d.Aqui = append(d.Aqui, a)
	}

	// Punto 6: los que caen cerca y no llegan.
	nc := int(math.Floor(l.NoLleganPorDia))
	if azar.U(s, eCerca, D, 1000) < l.NoLleganPorDia-float64(nc) {
		nc++
	}
	for k := 0; k < nc; k++ {
		if a, ok := c.sortearCercano(d, uint64(k)); ok {
			if c.rayos != nil {
				a.Rayos = azar.U(s, eRayos, eCerca, D, uint64(k)) < c.rayos[d.Animo][d.Epoca]
			}
			d.Cerca = append(d.Cerca, a)
		}
	}

	// Lo que se corre el día: regla 3, punto 2, y regla 4, punto 4.
	desv := c.cfg.Nubes.DesvioDelDia[c.nombreEpoca[d.Epoca]][c.cfg.Animos[d.Animo]]
	d.desvioNubes = cuentas.Tabla(desv, azar.U(s, eNubesDia, D))
	d.desvioTemp = c.desvioTemp(abs, d.Epoca)

	c.dias[abs] = d
	return d
}

// sortearAguacero sortea hora, clase, duración y pico de un aguacero (regla 2, puntos 2 a 4).
// grupo y k separan los sorteos de los de aquí y los de cerca.
//
// Los de aquí (cercano falso) usan la ventana de la tarde y la duración del ánimo. Los de cerca
// usan sus propias horas (no_llegan_hora) y su propia duración (no_llegan_duracion_horas).
func (c *Clima) sortearAguacero(d *Dia, grupo, k uint64, cercano bool) Aguacero {
	s, D := c.semilla, uint64(d.Abs)
	l := c.lluvia[d.Animo][d.Epoca]
	lc := c.cfg.Lluvia
	horas := lc.HoraDeInicio[c.nombreEpoca[d.Epoca]]

	pesos := make([]float64, 24)
	if cercano {
		if len(l.NoLleganHora) == 24 {
			horas = l.NoLleganHora
		}
		copy(pesos, horas)
	} else {
		dentro := azar.U(s, grupo, eVentana, D, k) < l.EnVentana
		for h := 0; h < 24; h++ {
			if c.enVentana[h] == dentro {
				pesos[h] = horas[h]
			}
		}
	}
	h := cuentas.Escoger(pesos, azar.U(s, grupo, eHora, D, k))
	if h < 0 { // la ventana no tiene peso: se usan todas las horas
		h = cuentas.Escoger(horas, azar.U(s, grupo, eHora, D, k))
	}
	minuto := float64(60 * azar.U(s, grupo, eMinuto, D, k))

	clase := cuentas.Escoger(l.RepartoDeFuerza, azar.U(s, grupo, eClase, D, k))
	if clase < 0 {
		clase = 0
	}
	cl := lc.Clases[clase]
	tablaDur := l.DuracionHoras
	if cercano {
		tablaDur = lc.Sitio.NoLleganDuracionHoras
	}
	dur := float64(60 * cuentas.Tabla(tablaDur, azar.U(s, grupo, eDuracion, D, k)))
	dur = math.Max(dur, float64(60*cl.DuracionMinimaHoras))
	dur = math.Max(dur, 1)

	a := Aguacero{
		Inicio:   float64(d.Abs*1440) + float64(h*60) + minuto,
		Duracion: dur,
		Clase:    clase,
		Pico:     cuentas.Mezcla(cl.Pico[0], cl.Pico[1], azar.U(s, grupo, ePico, D, k)),
		Agua:     c.aguaDelDia(d),
		epoca:    d.Epoca,
	}
	a.cola = float64(lc.Forma.Cola[c.nombreEpoca[d.Epoca]] * dur)
	if cl.LoFuerteMinutos != nil {
		f := lc.Forma
		E, S := f.entradaYSubida(dur)
		F := cuentas.Mezcla(cl.LoFuerteMinutos[0], cl.LoFuerteMinutos[1], azar.U(s, grupo, eFuerte, D, k))
		R := cuentas.Mezcla(cl.RecioMinutos[0], cl.RecioMinutos[1], azar.U(s, grupo, eRecio, D, k))
		// Lo recio cabe dentro del aguacero, dejando la bajada mínima.
		R = math.Min(R, dur-E-S-a.cola-f.BajadaMinimaMinutos)
		F = math.Min(F, R)
		if F > 0 {
			a.conFuerte = true
			a.recioFin = E + S + R
			// Lo fuerte va hacia el comienzo de lo recio, para que el pico caiga antes de la mitad.
			a.fuerteIni = E + S + float64((R-F)*f.FuerteDentroDeRecio)
			a.fuerteFin = a.fuerteIni + F
		}
	}
	return a
}

// sortearCercano arma un aguacero que cae cerca y no llega (punto 6).
func (c *Clima) sortearCercano(d *Dia, k uint64) (Aguacero, bool) {
	si := c.cfg.Lluvia.Sitio
	s, D := c.semilla, uint64(d.Abs)
	a := c.sortearAguacero(d, eCerca, k, true)
	hora := int(math.Floor((a.Inicio - float64(d.Abs*1440)) / 60))
	a.vx = float64(cuentas.Seno(si.DerivaRumbo)*si.DerivaKmh) / 60
	a.vy = float64(cuentas.Coseno(si.DerivaRumbo)*si.DerivaKmh) / 60
	// Se prueba un sitio hasta que su camino no pase encima del lugar.
	for intento := uint64(0); intento < 8; intento++ {
		r := c.rumboDeLaHora(hora, azar.U(s, eCerca, eRumbo, D, k, intento), azar.U(s, eCerca, eRumbo, D, k, intento, 1))
		dist := cuentas.Mezcla(si.NoLleganDistanciaKm[0], si.NoLleganDistanciaKm[1], azar.U(s, eCerca, eVida, D, k, intento))
		a.x0 = float64(cuentas.Seno(r) * dist)
		a.y0 = float64(cuentas.Coseno(r) * dist)
		if a.distanciaMinima() >= si.NoLleganMinimaKm {
			return a, true
		}
	}
	return a, false
}

// distanciaMinima es lo más cerca que pasa del lugar un aguacero de cerca mientras llueve.
func (a *Aguacero) distanciaMinima() float64 {
	v2 := float64(a.vx*a.vx) + float64(a.vy*a.vy)
	t := 0.0
	if v2 > 0 {
		t = cuentas.Limitar(-(float64(a.x0*a.vx)+float64(a.y0*a.vy))/v2, 0, a.Duracion)
	}
	x := a.x0 + float64(a.vx*t)
	y := a.y0 + float64(a.vy*t)
	return math.Sqrt(float64(x*x) + float64(y*y))
}

// rumboDeLaHora sortea un rumbo en el sector que toca a esa hora: con u1 escoge el abanico y
// con u2 el rumbo dentro de él. Una hora sin sector da cualquier rumbo.
func (c *Clima) rumboDeLaHora(hora int, u1, u2 float64) float64 {
	for _, s := range c.cfg.Lluvia.Sitio.Rumbos {
		if horaEn(hora, s.Desde, s.Hasta) {
			pesos := make([]float64, len(s.Abanicos))
			for i, a := range s.Abanicos {
				pesos[i] = a.Peso
			}
			a := s.Abanicos[cuentas.Escoger(pesos, u1)]
			return cuentas.Rumbo(a.Centro + float64((u2-0.5)*a.Ancho))
		}
	}
	return cuentas.Rumbo(float64(360 * u2))
}

func horaEn(h, desde, hasta int) bool {
	if desde <= hasta {
		return h >= desde && h < hasta
	}
	return h >= desde || h < hasta
}

// sorteoTemp es lo que sale del sorteo de un día para la temperatura (regla 4, punto 4), sin
// mirar a nadie: de -desvio a +desvio.
func (c *Clima) sorteoTemp(abs int64, desvio float64) float64 {
	return float64((float64(2*azar.U(c.semilla, eTempDia, uint64(abs))) - 1) * desvio)
}

// desvioTemp es lo que se corre la temperatura de un día (regla 4, punto 4): una parte de lo que
// se corrió ayer (el arrastre) y otra de su propio sorteo.
//
// Lo de ayer depende de anteayer, y así hacia atrás. Para que una fecha dé siempre lo mismo sin
// importar por dónde se llegó (D-0020), no se guarda lo de ayer: se vuelve a sacar desde los
// sorteos de los días anteriores, que dependen solo de su fecha. Se mira hacia atrás hasta que lo
// que pesa un día ya no llega a la milésima (c.diasAtras); lo de más atrás no se nota. La escala
// deja la dispersión de un día igual que sin arrastre, así el nivel del mes no cambia y
// desvio_del_dia sigue diciendo cuánto se corre un día; el arrastre solo decide cómo se siguen.
//
// Si desvio_del_dia viene por época (m-0023), todos los sorteos que suma un día se miden con el
// número de la época de ese día, también los de días que cayeron en la época anterior. Así cada
// día se corre lo que dice su época, y una época con el mismo número que antes sale idéntica aunque
// la vecina cambie. El costo: el día que empieza una época el desvío cambia de escala de golpe (de
// 6 a 4 °C, un tercio menos), sin cambiar de signo ni de racha.
//
// Con arrastre cero da exactamente el sorteo del día, como antes de que hubiera arrastre.
func (c *Clima) desvioTemp(abs int64, epoca int) float64 {
	D := c.desvioDia[epoca]
	a := c.cfg.Temperatura.ArrastreDelDia
	if a == 0 {
		return c.sorteoTemp(abs, D)
	}
	x := 0.0
	for j := int64(c.diasAtras); j >= 0; j-- {
		x = float64(a*x) + c.sorteoTemp(abs-j, D)
	}
	return float64(x * c.escalaArrastre)
}
