package notar

import (
	"fmt"

	"gwd/motor/lugar"
)

// Los tipos de punto que puede traer la lista de un ente. Son la forma del sistema: qué clase
// de cosa le importa a un ente. El orden, los números y la palabra que se ve en manda son del
// ente (la configuración).
const (
	// Regla 3, punto 1: se resguarda en un sitio cuando se cumple alguna de sus condiciones del
	// cielo (de noche, con lluvia...; m-0034).
	TipoResguardarse = "resguardarse"
	// Regla 3, punto 2, con el margen de la regla 6.
	TipoNoPasarseDeCalor = "no_pasarse_de_calor"
	// Regla 3, punto 3.
	TipoNoAndarFrio = "no_andar_frio"
	// Regla 3, punto 4, con la regla 5.
	TipoCeder = "ceder"
	// Regla 3, punto 5: estar donde está y, a gusto un rato, irse a comer.
	TipoLoDemas = "lo_demas"
	// Demo 3, regla 2 y regla 3: con la energía baja, ir a una mata que tenga lo que come y
	// comer hasta llenarse. Puede estar más de una vez en la lista, con márgenes distintos
	// (D-0040).
	TipoComer = "comer"
	// Demo 3, regla 4: con la energía baja y sin nada que le sirva comer en el lugar, irse.
	// Fuera queda resumido (D-0008) y vuelve de visita cada tanto.
	TipoIrse = "irse"
)

// Las maneras de notar y reaccionar (A-0001).
const (
	// La de siempre (Demo 2): el día se repasa desde un ancla de noche en que todos los entes
	// están en su resguardo.
	ManeraRepaso = "repaso"
	// Sin ancla: cada ente sigue desde su memoria (A-0009, a-0014). Para mundos vivos.
	ManeraSeguir = "seguir"
)

// Config son los números de notar y reaccionar.
type Config struct {
	// La manera: "repaso" (si falta) o "seguir".
	Manera string `json:"manera,omitempty"`
	// Cada cuántos segundos nota y decide un ente. Es del cálculo, no del ente: tiene que ser lo
	// bastante corto para que un ente chico no se pase de calor entre un paso y otro.
	PasoSegundos float64 `json:"paso_segundos"`
	// Solo en la manera repaso. La hora del lugar (0 a 23) en que todos los entes están en su
	// resguardo y se empieza el repaso del día. Tiene que caer de noche (el sol por debajo de la
	// condición de noche del primer punto de cada ente, ver Ente.NocheBajoDe) en todos los días
	// que corre el demo: lo revisa EnUnMundo al armarse, con el sol del lugar.
	ReinicioHora int    `json:"reinicio_hora,omitempty"`
	Entes        []Ente `json:"entes"`
}

// Ente son los números de un ente: lo que nota, lo que le importa y lo que puede hacer.
type Ente struct {
	Nombre string `json:"nombre"`
	// De qué clase es, si el archivo de entes viene por clases (D-0040, ver LeerConfig). Notar no
	// lo usa para decidir: es para el contrato y las medidas.
	Clase string `json:"clase,omitempty"`
	// Para comparar entre entes (regla 5 y quién llega primero).
	Tamano float64 `json:"tamano"`
	// Las cosas que nota (regla 1). Vacío: todas las del lugar.
	Alcance []string `json:"alcance"`
	// Regla 2: lo que tarda el cuerpo en recorrer dos tercios del camino, en minutos.
	CuerpoDosTerciosMinutos float64 `json:"cuerpo_dos_tercios_minutos"`
	// No pasa nunca de este calor. No es una regla: es lo que tiene que salir, y lo vigilan las
	// pruebas y la medida.
	NoPasaNuncaDe float64 `json:"no_pasa_nunca_de"`
	// Regla 5: pedir un sitio ocupado.
	Pedir Pedir `json:"pedir"`
	// Regla 4 con la 6: cuánto mejor tiene que ser otro sitio para cambiarse (grados). 0: se
	// cambia apenas otro es mejor.
	MargenParaCambiar float64 `json:"margen_para_cambiar"`
	// Regla 3: lo que le importa, en orden.
	Lista []Punto `json:"lista"`
	// Las palabras de hace.
	Hace Hace `json:"hace"`
}

// Pedir son los números de la regla 5 para el que pide.
type Pedir struct {
	// Solo puede pedir con el cuerpo a este calor o más. Si falta, el calor no cuenta.
	Desde *float64 `json:"desde,omitempty"`
	// Solo puede pedir con la energía por encima de esta parte de su tope (Demo 3, regla 5). Si
	// falta, o si en el mundo no hay energía, no cuenta.
	EnergiaDesde float64 `json:"energia_desde,omitempty"`
	// Cuánto dura el pedido antes de que el otro decida (minutos).
	DuraMinutos float64 `json:"dura_minutos"`
}

// Hace son las palabras de lo que hace el ente, según dónde está.
type Hace struct {
	AlSol       string `json:"al_sol"`      // en un sitio al que le da el sol
	Resguardado string `json:"resguardado"` // en un sitio sin sol
	Pide        string `json:"pide"`        // pidiendo un sitio
	Fuera       string `json:"fuera"`       // fuera del lugar
	// Demo 3: comiendo de una mata, y de vuelta de visita sin decidir si se queda. Hacen falta si
	// la lista trae comer o irse.
	Come   string `json:"come,omitempty"`
	Visita string `json:"visita,omitempty"`
}

// Punto es un punto de la lista. Cada tipo usa sus números.
type Punto struct {
	Tipo string `json:"tipo"`
	// La palabra que se ve en manda; si falta, el tipo.
	Nombre string `json:"nombre,omitempty"`
	// La palabra de hace mientras manda este punto. Si falta, hace sale de si al sitio le da el
	// sol (como en el Demo 2).
	Hace string `json:"hace,omitempty"`

	// resguardarse: va a sitio cuando se cumple al menos una de las condiciones de cuando
	// (m-0034). De noche se escribe {"dato": "sol_altura", "menos_de": 0}; de día, "mas_de": 0;
	// con lluvia, {"dato": "lluvia", "mas_de": 0}; con el sol alto, sol_altura "mas_de" una altura.
	Sitio  string      `json:"sitio,omitempty"`
	Cuando []Condicion `json:"cuando,omitempty"`

	// comer: empieza con la energía por debajo de energia_bajo_de (parte del tope) y manda hasta
	// llegar a hasta (1: lleno). Come de las reservas de come, en ese orden de preferencia; una
	// mata le sirve si le quedan al menos minimo_kg de alguna.
	// irse: manda con la energía por debajo de energia_bajo_de y sin ninguna mata que le sirva a
	// sus puntos comer. Vuelve de visita a llega_a tras visita_dias, sorteado entre los dos.
	EnergiaBajoDe float64    `json:"energia_bajo_de,omitempty"`
	Hasta         float64    `json:"hasta,omitempty"`
	Come          []string   `json:"come,omitempty"`
	MinimoKg      float64    `json:"minimo_kg,omitempty"`
	VisitaDias    [2]float64 `json:"visita_dias,omitempty"`
	LlegaA        string     `json:"llega_a,omitempty"`

	// no_pasarse_de_calor: empieza con el cuerpo a empieza_a y manda hasta bajar a baja_hasta.
	EmpiezaA  float64 `json:"empieza_a,omitempty"`
	BajaHasta float64 `json:"baja_hasta,omitempty"`

	// no_andar_frio: manda con el cuerpo por debajo de bajo_de. Va a la más caliente de las
	// cosas a las que les da el sol, sin comparar su calor con el del cuerpo; si no hay
	// ninguna, a sin_sol_se_queda_en.
	BajoDe          float64 `json:"bajo_de,omitempty"`
	SinSolSeQuedaEn string  `json:"sin_sol_se_queda_en,omitempty"`

	// ceder: manda mientras dura_minutos después de perder un sitio; el que cedió no vuelve a
	// pedirlo en no_vuelve_a_pedir_minutos.
	DuraMinutos           float64 `json:"dura_minutos,omitempty"`
	NoVuelveAPedirMinutos float64 `json:"no_vuelve_a_pedir_minutos,omitempty"`

	// lo_demas: a gusto entre a_gusto[0] y a_gusto[1]; tras tras_a_gusto_minutos seguidos a
	// gusto se va del lugar entre fuera_minutos[0] y fuera_minutos[1], sorteado.
	AGusto            [2]float64 `json:"a_gusto,omitempty"`
	TrasAGustoMinutos float64    `json:"tras_a_gusto_minutos,omitempty"`
	FueraMinutos      [2]float64 `json:"fuera_minutos,omitempty"`
}

// Los datos del cielo que puede mirar una condición (los lee notar de la pizarra).
const (
	DatoSolAltura = "sol_altura" // grados sobre el horizonte
	DatoLluvia    = "lluvia"     // mm por hora
)

// Condicion es una condición sobre un dato del cielo: se cumple con el dato por debajo de
// menos_de o por encima de mas_de (uno de los dos, sin igualdad). Es la forma de "cuándo" en
// resguardarse (regla 3 del Demo 3, cambio del 2026-12-13); el margen es del ente.
type Condicion struct {
	Dato    string   `json:"dato"`
	MenosDe *float64 `json:"menos_de,omitempty"`
	MasDe   *float64 `json:"mas_de,omitempty"`
}

func (c Condicion) validar() error {
	switch c.Dato {
	case DatoSolAltura, DatoLluvia:
	default:
		return fmt.Errorf("el dato %q no existe (hay %s y %s)", c.Dato, DatoSolAltura, DatoLluvia)
	}
	if (c.MenosDe == nil) == (c.MasDe == nil) {
		return fmt.Errorf("la condición sobre %s lleva menos_de o mas_de, uno de los dos", c.Dato)
	}
	return nil
}

// NocheBajoDe da la altura del sol por debajo de la cual le aplica al ente su primer punto, si
// es resguardarse y tiene alguna condición de noche (sol_altura con menos_de; con varias, la más
// alta). La manera repaso lo necesita: a la hora de reinicio el ente tiene que estar en su
// resguardo.
func (e Ente) NocheBajoDe() (float64, bool) {
	if len(e.Lista) == 0 || e.Lista[0].Tipo != TipoResguardarse {
		return 0, false
	}
	alto, hay := 0.0, false
	for _, c := range e.Lista[0].Cuando {
		if c.Dato == DatoSolAltura && c.MenosDe != nil && (!hay || *c.MenosDe > alto) {
			alto, hay = *c.MenosDe, true
		}
	}
	return alto, hay
}

// Palabra es lo que se ve en manda.
func (p Punto) Palabra() string {
	if p.Nombre != "" {
		return p.Nombre
	}
	return p.Tipo
}

// Validar revisa los números contra el lugar.
func (c *Config) Validar(l *lugar.Lugar) error {
	seguir := false
	switch c.Manera {
	case "", ManeraRepaso:
	case ManeraSeguir:
		seguir = true
	default:
		return fmt.Errorf("notar: manera %q no existe (hay repaso y seguir)", c.Manera)
	}
	if c.PasoSegundos <= 0 || (!seguir && c.PasoSegundos > 60) {
		return fmt.Errorf("notar: paso_segundos va de más de 0 a 60 (en la manera seguir, sin tope)")
	}
	if c.ReinicioHora < 0 || c.ReinicioHora > 23 {
		return fmt.Errorf("notar: reinicio_hora va de 0 a 23")
	}
	if len(c.Entes) == 0 {
		return fmt.Errorf("notar: no hay entes")
	}
	vistos := map[string]bool{}
	resguardos := map[string]int{} // cuántos entes tiene cada resguardo de noche
	sitio := func(e, n string) error {
		if l.Indice(n) < 0 {
			return fmt.Errorf("notar: %s: la cosa %q no está en el lugar", e, n)
		}
		return nil
	}
	for _, e := range c.Entes {
		if e.Nombre == "" || vistos[e.Nombre] {
			return fmt.Errorf("notar: cada ente lleva un nombre, y no se repite (%q)", e.Nombre)
		}
		vistos[e.Nombre] = true
		if e.Tamano <= 0 || e.CuerpoDosTerciosMinutos <= 0 || e.Pedir.DuraMinutos < 0 {
			return fmt.Errorf("notar: %s: tamano y cuerpo_dos_tercios_minutos deben ser mayores que 0", e.Nombre)
		}
		for _, a := range e.Alcance {
			if err := sitio(e.Nombre, a); err != nil {
				return err
			}
		}
		// Los sitios a los que lo manda su lista (el resguardo, el de sin sol) tienen que estar a su
		// alcance: un ente no va a lo que no nota.
		alcanza := func(n string) error {
			if err := sitio(e.Nombre, n); err != nil {
				return err
			}
			if len(e.Alcance) == 0 {
				return nil
			}
			for _, a := range e.Alcance {
				if a == n {
					return nil
				}
			}
			return fmt.Errorf("notar: %s: su lista lo manda a %s, que no está en su alcance", e.Nombre, n)
		}
		if e.Hace.AlSol == "" || e.Hace.Resguardado == "" || e.Hace.Pide == "" || e.Hace.Fuera == "" {
			return fmt.Errorf("notar: %s: faltan palabras de hace", e.Nombre)
		}
		if e.Pedir.EnergiaDesde < 0 || e.Pedir.EnergiaDesde > 1 {
			return fmt.Errorf("notar: %s: energia_desde va de 0 a 1", e.Nombre)
		}
		tipos := map[string]bool{}
		for _, p := range e.Lista {
			// Comer puede ir más de una vez, con márgenes distintos (D-0040); lo demás, una.
			if tipos[p.Tipo] && p.Tipo != TipoComer {
				return fmt.Errorf("notar: %s: el tipo %s va una sola vez en la lista", e.Nombre, p.Tipo)
			}
			tipos[p.Tipo] = true
			if p.Tipo != TipoResguardarse && len(p.Cuando) > 0 {
				return fmt.Errorf("notar: %s: cuando va solo en resguardarse", e.Nombre)
			}
			switch p.Tipo {
			case TipoResguardarse:
				if err := alcanza(p.Sitio); err != nil {
					return err
				}
				if len(p.Cuando) == 0 {
					return fmt.Errorf("notar: %s: resguardarse necesita al menos una condición en cuando", e.Nombre)
				}
				for _, c := range p.Cuando {
					if err := c.validar(); err != nil {
						return fmt.Errorf("notar: %s: resguardarse: %w", e.Nombre, err)
					}
				}
			case TipoNoPasarseDeCalor:
				if p.BajaHasta > p.EmpiezaA {
					return fmt.Errorf("notar: %s: baja_hasta no puede pasar de empieza_a", e.Nombre)
				}
			case TipoNoAndarFrio:
				if err := alcanza(p.SinSolSeQuedaEn); err != nil {
					return err
				}
			case TipoCeder:
				if p.DuraMinutos < 0 || p.NoVuelveAPedirMinutos < 0 {
					return fmt.Errorf("notar: %s: los minutos de ceder no pueden ser negativos", e.Nombre)
				}
			case TipoLoDemas:
				if p.AGusto[0] > p.AGusto[1] || p.FueraMinutos[0] > p.FueraMinutos[1] || p.FueraMinutos[0] < 0 {
					return fmt.Errorf("notar: %s: a_gusto y fuera_minutos van de menor a mayor", e.Nombre)
				}
			case TipoComer:
				if p.EnergiaBajoDe <= 0 || p.EnergiaBajoDe > p.Hasta || p.Hasta > 1 || len(p.Come) == 0 || p.MinimoKg < 0 {
					return fmt.Errorf("notar: %s: comer pide 0 < energia_bajo_de <= hasta <= 1, come y minimo_kg no negativo", e.Nombre)
				}
				if e.Hace.Come == "" {
					return fmt.Errorf("notar: %s: con comer en la lista, hace necesita la palabra come", e.Nombre)
				}
			case TipoIrse:
				if p.EnergiaBajoDe <= 0 || p.EnergiaBajoDe > 1 || p.VisitaDias[0] <= 0 || p.VisitaDias[0] > p.VisitaDias[1] {
					return fmt.Errorf("notar: %s: irse pide energia_bajo_de de 0 a 1 y visita_dias de menor a mayor, mayores que 0", e.Nombre)
				}
				if err := alcanza(p.LlegaA); err != nil {
					return err
				}
				if e.Hace.Visita == "" {
					return fmt.Errorf("notar: %s: con irse en la lista, hace necesita la palabra visita", e.Nombre)
				}
			default:
				return fmt.Errorf("notar: %s: tipo de punto desconocido %q", e.Nombre, p.Tipo)
			}
		}
		if !tipos[TipoResguardarse] {
			return fmt.Errorf("notar: %s: la lista necesita un punto resguardarse", e.Nombre)
		}
		if tipos[TipoIrse] && !tipos[TipoComer] {
			return fmt.Errorf("notar: %s: irse mira lo que le sirve a sus puntos comer, y no tiene", e.Nombre)
		}
		if !seguir {
			// El repaso de cada día empieza con el ente en su resguardo de noche (ver Escribir). Para
			// que eso sea lo que de verdad pasaba, de noche nada lo puede sacar de ahí: el punto de
			// noche va primero en la lista, y en el resguardo caben todos los que lo tienen (abajo).
			if _, ok := e.NocheBajoDe(); !ok {
				return fmt.Errorf("notar: %s: la lista empieza con un punto resguardarse con una condición de noche (sol_altura con menos_de)", e.Nombre)
			}
			if tipos[TipoIrse] {
				return fmt.Errorf("notar: %s: irse (días fuera) no cabe en el repaso de un día: va con la manera seguir", e.Nombre)
			}
			resguardos[e.Lista[0].Sitio]++
		}
		if !tipos[TipoLoDemas] {
			return fmt.Errorf("notar: %s: la lista necesita un punto lo_demas, que aplica siempre", e.Nombre)
		}
	}
	for _, c := range l.Cosas {
		if k := resguardos[c.Nombre]; k > c.Caben {
			return fmt.Errorf("notar: %d entes se resguardan de noche en %s, y caben %d", k, c.Nombre, c.Caben)
		}
	}
	return nil
}

// Resguardo da el nombre del sitio de su primer punto resguardarse: donde pasa la noche en la
// manera repaso (va primero) y donde nace en la manera seguir.
func (e Ente) Resguardo() string {
	for _, p := range e.Lista {
		if p.Tipo == TipoResguardarse {
			return p.Sitio
		}
	}
	return ""
}
