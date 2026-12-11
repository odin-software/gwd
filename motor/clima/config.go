package clima

import (
	"bytes"
	"encoding/json"
	"fmt"
	"sort"
)

// Config son los números de un clima: la segunda parte de las reglas del clima (D-0022). La
// forma está en el código de este paquete; nada aquí nombra un lugar.
type Config struct {
	// El sorteo de los ánimos va encadenado desde este año: el 1 de enero de cada año mira al
	// 31 de diciembre del anterior. Los años antes de este empiezan sueltos.
	AnioDePartida int      `json:"anio_de_partida"`
	Epocas        []Epoca  `json:"epocas"`
	Animos        []string `json:"animos"`
	// Para cada mes (12 filas), qué parte de los días toca a cada ánimo.
	RepartoPorMes [][]float64 `json:"reparto_por_mes"`
	// Para cada época, la tabla de pegado: fila el ánimo de ayer, columna el de hoy.
	Pegado      map[string][][]float64 `json:"pegado"`
	Lluvia      Lluvia                 `json:"lluvia"`
	Nubes       Nubes                  `json:"nubes"`
	Temperatura Temperatura            `json:"temperatura"`
	Viento      Viento                 `json:"viento"`
}

type Epoca struct {
	Nombre string `json:"nombre"`
	Meses  []int  `json:"meses"`
}

// Lluvia: regla 2.
type Lluvia struct {
	// La ventana de la tarde: horas desde (incluida) hasta (sin incluir).
	Ventana struct {
		Desde int `json:"desde"`
		Hasta int `json:"hasta"`
	} `json:"ventana"`
	// Para cada época, 24 pesos: qué tan seguido empieza un aguacero a cada hora.
	HoraDeInicio map[string][]float64 `json:"hora_de_inicio"`
	// Para cada ánimo y cada época.
	PorAnimo map[string]map[string]LluviaDeUnAnimo `json:"por_animo"`
	Clases   []Clase                               `json:"clases"`
	Forma    Forma                                 `json:"forma"`
	Sitio    Sitio                                 `json:"sitio"`
	// Punto 7: por mes (12 números, de enero a diciembre), cuánto se multiplica el agua que deja
	// cada aguacero. Si falta, vale 1 todo el año. No cambia cuántos hay ni cuánto duran.
	AguaPorMes []float64 `json:"agua_por_mes,omitempty"`
	// Punto 7, el de los rayos: si falta, el clima no dice nada de rayos.
	Rayos *Rayos `json:"rayos,omitempty"`
}

// Rayos dice qué aguaceros traen rayos y desde dónde están cerca. El sistema solo dice si hay
// rayos y si están cerca o lejos; no cuenta cada uno.
type Rayos struct {
	// Una tormenta con rayos está cerca hasta esta distancia (km); más allá, y a la vista, lejos.
	CercaKm float64 `json:"cerca_km"`
	// Para cada ánimo y cada época, qué parte de los aguaceros (los de aquí y los de cerca)
	// trae rayos.
	Parte map[string]map[string]float64 `json:"parte"`
}

type LluviaDeUnAnimo struct {
	Llueve    float64 `json:"llueve"`     // probabilidad de que llueva aquí
	Segundo   float64 `json:"segundo"`    // si llueve, probabilidad de un segundo aguacero
	EnVentana float64 `json:"en_ventana"` // parte de los aguaceros que empieza en la ventana
	// Una parte por clase, en el orden de Clases.
	RepartoDeFuerza []float64 `json:"reparto_de_fuerza"`
	// Tabla de cuantiles [parte, horas].
	DuracionHoras [][2]float64 `json:"duracion_horas"`
	// Regla 2, punto 5: qué parte de los de aquí se ve venir, según empiecen dentro de la
	// ventana de la tarde o fuera de ella; y qué parte se sigue viendo al alejarse.
	SeVenVenir [2]float64 `json:"se_ven_venir"`
	SeVenIrse  float64    `json:"se_ven_irse"`
	// Punto 6: cuántos caen cerca sin llegar, en promedio por día, y a qué horas empiezan
	// (24 pesos; si falta, se usa hora_de_inicio de la época).
	NoLleganPorDia float64   `json:"no_llegan_por_dia"`
	NoLleganHora   []float64 `json:"no_llegan_hora,omitempty"`
}

type Clase struct {
	Nombre              string     `json:"nombre"`
	Pico                [2]float64 `json:"pico"` // mm/h, de-hasta
	DuracionMinimaHoras float64    `json:"duracion_minima_horas"`
	// Solo la clase que tiene "lo fuerte": cuánto dura lo fuerte de verdad, cuánto la lluvia
	// recia que lo rodea, y la fuerza de esa lluvia recia.
	LoFuerteMinutos *[2]float64 `json:"lo_fuerte_minutos,omitempty"`
	RecioMinutos    *[2]float64 `json:"recio_minutos,omitempty"`
	NivelRecio      float64     `json:"nivel_recio,omitempty"`
}

// Forma del aguacero: regla 2, punto 4.
type Forma struct {
	EntradaMinutos  float64            `json:"entrada_minutos"`
	NivelEntrada    float64            `json:"nivel_entrada"` // mm/h
	SubidaMinutos   float64            `json:"subida_minutos"`
	NivelTrasSubida float64            `json:"nivel_tras_subida"` // parte del pico
	FraccionDelPico float64            `json:"fraccion_del_pico"` // dónde cae el pico, parte de la duración
	Cola            map[string]float64 `json:"cola"`              // por época, parte de la duración
	NivelCola       float64            `json:"nivel_cola"`        // mm/h
	// En un aguacero corto, la entrada y la subida no pasan de esta parte de la duración.
	EntradaParteMaxima float64 `json:"entrada_parte_maxima"`
	SubidaParteMaxima  float64 `json:"subida_parte_maxima"`
	// En la clase con "lo fuerte": minutos para subir y bajar de lo recio a lo fuerte, dónde
	// cae lo fuerte dentro de lo recio (parte desde el comienzo) y cuántos minutos de bajada
	// quedan como mínimo después de lo recio.
	FuerteRampaMinutos  float64 `json:"fuerte_rampa_minutos"`
	FuerteDentroDeRecio float64 `json:"fuerte_dentro_de_recio"`
	BajadaMinimaMinutos float64 `json:"bajada_minima_minutos"`
}

// entradaYSubida da los minutos de entrada y de subida de un aguacero que dura d minutos.
func (f Forma) entradaYSubida(d float64) (float64, float64) {
	return min(f.EntradaMinutos, float64(f.EntradaParteMaxima*d)), min(f.SubidaMinutos, float64(f.SubidaParteMaxima*d))
}

// Sitio: regla 2, puntos 5 y 6.
type Sitio struct {
	// Desde cuánto antes de llegar se ve venir: tabla de cuantiles [parte, horas].
	VenirDesdeHoras     [][2]float64 `json:"venir_desde_horas"`
	Rumbos              []Sector     `json:"rumbos"` // dónde están, según la hora
	VelocidadLlegadaKmh float64      `json:"velocidad_llegada_kmh"`
	// Cuánto se sigue viendo al alejarse, si se ve: tabla de cuantiles [parte, horas].
	VidaAlIrseHoras [][2]float64 `json:"vida_al_irse_horas"`
	FuerzaAlVenir   [2]float64   `json:"fuerza_al_venir"` // parte del pico, al aparecer y al llegar
	FuerzaAlIrse    [2]float64   `json:"fuerza_al_irse"`  // parte del pico, al irse y al acabarse
	DerivaRumbo     float64      `json:"deriva_rumbo"`    // hacia dónde se corren
	DerivaKmh       float64      `json:"deriva_kmh"`
	AlcanceKm       float64      `json:"alcance_km"` // hasta dónde se ven
	// Los que no llegan: cuánto duran (cuantiles [parte, horas]) y a qué distancia caen.
	NoLleganDuracionHoras [][2]float64 `json:"no_llegan_duracion_horas"`
	NoLleganDistanciaKm   [2]float64   `json:"no_llegan_distancia_km"`
	NoLleganMinimaKm      float64      `json:"no_llegan_distancia_minima_km"`
}

// Sector dice hacia dónde están los aguaceros que empiezan de las horas desde (incluida) hasta
// (sin incluir); puede dar la vuelta a medianoche (desde 22 hasta 12). Trae varios abanicos con
// su peso.
type Sector struct {
	Desde    int       `json:"desde"`
	Hasta    int       `json:"hasta"`
	Abanicos []Abanico `json:"abanicos"`
}

// Abanico es un tramo de rumbos: centro y ancho en grados, y qué tan seguido toca.
type Abanico struct {
	Centro float64 `json:"centro"`
	Ancho  float64 `json:"ancho"`
	Peso   float64 `json:"peso"`
}

// Nubes: regla 3.
type Nubes struct {
	Curva        map[string]map[string][]float64    `json:"curva"`          // época, ánimo, 24 horas
	DesvioDelDia map[string]map[string][][2]float64 `json:"desvio_del_dia"` // cuantiles
	Movimiento   map[string]map[string]float64      `json:"movimiento"`     // desvío de una hora
	NudoMinutos  float64                            `json:"nudo_minutos"`
	Aguacero     NubesDelAguacero                   `json:"aguacero"`
	Piso         float64                            `json:"piso"`
	Techo        float64                            `json:"techo"`
}

type NubesDelAguacero struct {
	Antes                  [][2]float64 `json:"antes"`   // minutos antes de empezar, cuánto sube
	Despues                [][2]float64 `json:"despues"` // minutos después de acabar
	NivelLloviendo         float64      `json:"nivel_lloviendo"`
	NivelLloviendoFuerte   float64      `json:"nivel_lloviendo_fuerte"`
	RampaAlEmpezarMinutos  float64      `json:"rampa_al_empezar_minutos"`
	RampaAlTerminarMinutos float64      `json:"rampa_al_terminar_minutos"`
}

// Temperatura: regla 4.
type Temperatura struct {
	MinimaPorMes    []float64                     `json:"minima_por_mes"`
	MaximaPorMes    []float64                     `json:"maxima_por_mes"`
	Curva           map[string][]float64          `json:"curva"` // época, 24 horas, de 0 (mínima) a 1 (máxima)
	AnimoEnLaMaxima map[string]map[string]float64 `json:"animo_en_la_maxima"`
	// Punto 4: cuánto se corre un día. Un número para todo el año, o uno por época (m-0023).
	DesvioDelDia NumeroPorEpoca `json:"desvio_del_dia"`
	// Punto 4: cuánto de lo que se corrió ayer arrastra hoy, de 0 (cada día por su cuenta) a
	// menos de 1. Si falta, vale 0.
	ArrastreDelDia float64                 `json:"arrastre_del_dia,omitempty"`
	Aguacero       map[string][][2]float64 `json:"aguacero"` // época: minutos desde que empieza, grados
	// Punto 5: por época, 24 números, uno por hora del día (de 0:00 a 23:00): qué parte de
	// Aguacero corta un aguacero que empieza a esa hora. Entre dos horas se pasa en línea recta.
	// Si falta, vale 1 a toda hora.
	AguaceroPorHora map[string][]float64 `json:"aguacero_por_hora,omitempty"`
}

// NumeroPorEpoca es un número que puede venir de dos maneras (D-0030, escalones 1 y 2): uno
// solo para todo el año, como 4, o una tabla con uno por época, como {"invierno": 6,
// "primavera": 4, "monzon": 4}. Con la tabla hacen falta todas las épocas; no hay paso suave
// entre una y otra: cada mes toma el número de su época, como las demás tablas por época.
type NumeroPorEpoca struct {
	Uno      float64            // el número para todo el año, si no viene tabla
	PorEpoca map[string]float64 // la tabla; nil si vino un solo número
}

func (n *NumeroPorEpoca) UnmarshalJSON(b []byte) error {
	b = bytes.TrimSpace(b)
	if len(b) > 0 && b[0] == '{' {
		n.Uno = 0
		return json.Unmarshal(b, &n.PorEpoca)
	}
	n.PorEpoca = nil
	return json.Unmarshal(b, &n.Uno)
}

func (n NumeroPorEpoca) MarshalJSON() ([]byte, error) {
	if n.PorEpoca != nil {
		return json.Marshal(n.PorEpoca)
	}
	return json.Marshal(n.Uno)
}

// De da el número de la época que se llama así.
func (n NumeroPorEpoca) De(epoca string) float64 {
	if n.PorEpoca != nil {
		return n.PorEpoca[epoca]
	}
	return n.Uno
}

// validar revisa que el número no sea negativo y que la tabla traiga todas las épocas y ninguna
// de más.
func (n NumeroPorEpoca) validar(nombre string, epocas []Epoca) error {
	if n.PorEpoca == nil {
		if !(n.Uno >= 0) {
			return fmt.Errorf("clima: %s no puede ser negativo", nombre)
		}
		return nil
	}
	for e, x := range n.PorEpoca {
		if !(x >= 0) {
			return fmt.Errorf("clima: %s de %s no puede ser negativo", nombre, e)
		}
	}
	hay := map[string]bool{}
	for _, e := range epocas {
		hay[e.Nombre] = true
		if _, ok := n.PorEpoca[e.Nombre]; !ok {
			return fmt.Errorf("clima: %s no trae la época %s", nombre, e.Nombre)
		}
	}
	for e := range n.PorEpoca {
		if !hay[e] {
			return fmt.Errorf("clima: %s trae la época %s, que no existe", nombre, e)
		}
	}
	return nil
}

// Viento: regla 5.
type Viento struct {
	PorEpoca    map[string]VientoDeUnaEpoca `json:"por_epoca"`
	RumboDePaso float64                     `json:"rumbo_de_paso"`
	Movimiento  struct {
		Fuerza            float64 `json:"fuerza"` // desvío, en parte de la fuerza de la hora
		Rumbo             float64 `json:"rumbo"`  // desvío, en grados
		NudoMinutos       float64 `json:"nudo_minutos"`
		CalmaRampaMinutos float64 `json:"calma_rampa_minutos"`
	} `json:"movimiento"`
	Brisa struct {
		AntesMinutos  float64 `json:"antes_minutos"`
		Factor        float64 `json:"factor"`
		AflojaMinutos float64 `json:"afloja_minutos"`
	} `json:"brisa"`
}

type VientoDeUnaEpoca struct {
	Fuerza []float64 `json:"fuerza"` // km/h, 24 horas
	Calma  []float64 `json:"calma"`  // probabilidad de que una hora sea de calma
	Rumbo  []float64 `json:"rumbo"`  // grados, 24 horas
}

// Validar revisa la configuración y dice en qué falla.
func (c *Config) Validar() error {
	na := len(c.Animos)
	if na == 0 {
		return fmt.Errorf("clima: no hay ánimos")
	}
	if len(c.Epocas) == 0 {
		return fmt.Errorf("clima: no hay épocas")
	}
	visto := map[int]bool{}
	for _, e := range c.Epocas {
		for _, m := range e.Meses {
			if m < 1 || m > 12 || visto[m] {
				return fmt.Errorf("clima: el mes %d está fuera de rango o en dos épocas", m)
			}
			visto[m] = true
		}
	}
	if len(visto) != 12 {
		return fmt.Errorf("clima: las épocas no cubren los 12 meses")
	}
	if len(c.RepartoPorMes) != 12 {
		return fmt.Errorf("clima: reparto_por_mes debe tener 12 filas")
	}
	for i, f := range c.RepartoPorMes {
		if len(f) != na || suma(f) <= 0 {
			return fmt.Errorf("clima: reparto_por_mes, mes %d: hace falta un número por ánimo", i+1)
		}
	}
	if len(c.Lluvia.Clases) == 0 {
		return fmt.Errorf("clima: no hay clases de lluvia")
	}
	for _, cl := range c.Lluvia.Clases {
		if (cl.LoFuerteMinutos == nil) != (cl.RecioMinutos == nil) {
			return fmt.Errorf("clima: la clase %s necesita lo_fuerte_minutos y recio_minutos juntos", cl.Nombre)
		}
	}
	if n := len(c.Lluvia.AguaPorMes); n != 0 && n != 12 {
		return fmt.Errorf("clima: agua_por_mes necesita 12 números (o ninguno)")
	}
	for i, x := range c.Lluvia.AguaPorMes {
		if !(x > 0) {
			return fmt.Errorf("clima: agua_por_mes, mes %d: debe ser mayor que 0", i+1)
		}
	}
	if c.Nubes.NudoMinutos <= 0 || c.Viento.Movimiento.NudoMinutos <= 0 {
		return fmt.Errorf("clima: nudo_minutos debe ser mayor que 0")
	}
	if r := c.Lluvia.Rayos; r != nil {
		if !(r.CercaKm > 0) {
			return fmt.Errorf("clima: rayos.cerca_km debe ser mayor que 0")
		}
		for _, a := range c.Animos {
			for _, e := range c.Epocas {
				p, ok := r.Parte[a][e.Nombre]
				if !ok || !(p >= 0 && p <= 1) {
					return fmt.Errorf("clima: rayos.parte de %s en %s debe ir de 0 a 1", a, e.Nombre)
				}
			}
		}
	}
	if err := c.Temperatura.DesvioDelDia.validar("desvio_del_dia de la temperatura", c.Epocas); err != nil {
		return err
	}
	if a := c.Temperatura.ArrastreDelDia; !(a >= 0 && a < 1) {
		return fmt.Errorf("clima: arrastre_del_dia debe ir de 0 a menos de 1")
	}
	if len(c.Temperatura.MinimaPorMes) != 12 || len(c.Temperatura.MaximaPorMes) != 12 {
		return fmt.Errorf("clima: la temperatura necesita 12 mínimas y 12 máximas")
	}
	for _, e := range c.Epocas {
		n := e.Nombre
		p, ok := c.Pegado[n]
		if !ok || len(p) != na {
			return fmt.Errorf("clima: falta el pegado de la época %s, %dx%d", n, na, na)
		}
		for _, f := range p {
			if len(f) != na {
				return fmt.Errorf("clima: pegado de %s: cada fila lleva %d números", n, na)
			}
		}
		if len(c.Lluvia.HoraDeInicio[n]) != 24 || suma(c.Lluvia.HoraDeInicio[n]) <= 0 {
			return fmt.Errorf("clima: hora_de_inicio de %s necesita 24 pesos", n)
		}
		if len(c.Temperatura.Curva[n]) != 24 {
			return fmt.Errorf("clima: la curva de temperatura de %s necesita 24 valores", n)
		}
		if len(c.Temperatura.Aguacero[n]) == 0 {
			return fmt.Errorf("clima: falta el efecto del aguacero en la temperatura de %s", n)
		}
		if ph := c.Temperatura.AguaceroPorHora; ph != nil {
			if len(ph[n]) != 24 {
				return fmt.Errorf("clima: aguacero_por_hora de %s necesita 24 números", n)
			}
			for h, x := range ph[n] {
				if !(x >= 0) {
					return fmt.Errorf("clima: aguacero_por_hora de %s, hora %d: no puede ser negativo", n, h)
				}
			}
		}
		v, ok := c.Viento.PorEpoca[n]
		if !ok || len(v.Fuerza) != 24 || len(v.Rumbo) != 24 || len(v.Calma) != 24 {
			return fmt.Errorf("clima: el viento de %s necesita 24 fuerzas, 24 rumbos y 24 calmas", n)
		}
		for _, a := range c.Animos {
			l, ok := c.Lluvia.PorAnimo[a][n]
			if !ok {
				return fmt.Errorf("clima: falta la lluvia de %s en %s", a, n)
			}
			if len(l.RepartoDeFuerza) != len(c.Lluvia.Clases) {
				return fmt.Errorf("clima: reparto_de_fuerza de %s en %s: un número por clase", a, n)
			}
			if len(l.DuracionHoras) == 0 || !ordenada(l.DuracionHoras) {
				return fmt.Errorf("clima: duracion_horas de %s en %s debe ir ordenada", a, n)
			}
			if len(c.Nubes.Curva[n][a]) != 24 {
				return fmt.Errorf("clima: la curva de nubes de %s en %s necesita 24 valores", a, n)
			}
			if d := c.Nubes.DesvioDelDia[n][a]; len(d) == 0 || !ordenada(d) {
				return fmt.Errorf("clima: desvio_del_dia de %s en %s debe ir ordenado", a, n)
			}
			if _, ok := c.Nubes.Movimiento[n][a]; !ok {
				return fmt.Errorf("clima: falta el movimiento de las nubes de %s en %s", a, n)
			}
		}
	}
	for _, a := range c.Animos {
		if len(c.Lluvia.PorAnimo[a]) == 0 {
			return fmt.Errorf("clima: falta la lluvia del ánimo %s", a)
		}
	}
	if !ordenada(c.Nubes.Aguacero.Antes) || !ordenada(c.Nubes.Aguacero.Despues) {
		return fmt.Errorf("clima: las tablas del aguacero en las nubes deben ir ordenadas")
	}
	s := c.Lluvia.Sitio
	if s.VelocidadLlegadaKmh <= 0 || s.AlcanceKm <= 0 {
		return fmt.Errorf("clima: sitio necesita velocidad_llegada_kmh y alcance_km mayores que 0")
	}
	for _, t := range [][][2]float64{s.VenirDesdeHoras, s.VidaAlIrseHoras, s.NoLleganDuracionHoras} {
		if len(t) == 0 || !ordenada(t) {
			return fmt.Errorf("clima: las tablas de horas de sitio deben existir e ir ordenadas")
		}
	}
	for _, sec := range s.Rumbos {
		pesos := 0.0
		for _, a := range sec.Abanicos {
			pesos += a.Peso
		}
		if pesos <= 0 {
			return fmt.Errorf("clima: el sector de rumbos de %d a %d no tiene abanicos con peso", sec.Desde, sec.Hasta)
		}
	}
	for _, a := range c.Animos {
		for _, e := range c.Epocas {
			if h := c.Lluvia.PorAnimo[a][e.Nombre].NoLleganHora; len(h) != 0 && (len(h) != 24 || suma(h) <= 0) {
				return fmt.Errorf("clima: no_llegan_hora de %s en %s necesita 24 pesos", a, e.Nombre)
			}
		}
	}
	return nil
}

func suma(xs []float64) float64 {
	t := 0.0
	for _, x := range xs {
		t += x
	}
	return t
}

func ordenada(t [][2]float64) bool {
	return sort.SliceIsSorted(t, func(i, j int) bool { return t[i][0] < t[j][0] })
}
