// Package medida corre el Demo 3 varios años, paso a paso, y cuenta lo que pide el encargo m-0032
// (las siete cuentas). Lo usan cmd/medir y las pruebas. No cambia nada del mundo: solo mira.
package medida

import (
	"sort"
	"time"

	"gwd/motor/armar"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

// Anio son las cuentas de un año.
type Anio struct {
	Anio int
	// 1. Las matas de sabana: el primer día del año en que lo verde pasa a lo seco (se ponen
	// amarillas) y el primero, después, en que lo verde vuelve a pasar a lo seco (verdes), y por
	// mes la parte de verde y de seco (promedio de las matas de sabana).
	Amarillas, Verdes string
	VerdeMes, SecoMes [12]float64
	MojadoMes         [12]float64
	// 2. A qué horas come cada clase: pasos comiendo por hora del día.
	ComeHora map[string]*[24]int
	// 3. La energía de cada ente por mes (promedio y mínimo) y los días con algún paso agotado.
	EnergiaMes    map[string]*[12]float64
	EnergiaMinMes map[string]*[12]float64
	DiasAgotado   map[string]int
	// 4. Los gansos: cada vez que se va, vuelve de visita y se queda o se vuelve a ir.
	Gansos []Suceso
	// Días fuera por mes, sumados de los gansos.
	FueraMes [12]float64
	// 5. Pedidos y quién cede, por mes: pedidos[mes][clase que pide], cede[mes]["chico>grande"].
	Pedidos [12]map[string]int
	Cede    [12]map[string]int
	// 6. La mata del agua: parte de verde por mes, y lo que se come de ella cada clase (kilos).
	AguaVerdeMes [12]float64
	AguaComio    [12]map[string]float64
	// 7. La sabana: kilos de verde que hay, que crecen y que se comen, por mes.
	SabanaVerdeKg  [12]float64
	SabanaComeKg   [12]float64
	SabanaComeSeco [12]float64
	// 8. Lo que camina cada ente (metros por mes), los pedidos de cada uno por mes, dónde pasa
	// los pasos (por cosa, por mes) y de qué cosa come (por cosa, por mes). Desde m-0036.
	AnduvoMes map[string]*[12]float64
	PidioMes  map[string]*[12]int
	DondeMes  [12]map[string]map[string]int
	ComeEnMes [12]map[string]map[string]int
	// 9. Lo que crece y no es mata (el barro de los bulbos, m-0042): kilos de verde por mes
	// (promedio), kilos que se comen por mes, y el primer día desde mayo en que lo verde baja de
	// 0,2 kg (lo mínimo que come un ente: se acabó) y el primero, después, en que vuelve a pasar.
	OtraVerdeKg map[string]*[12]float64
	OtraComeKg  map[string]*[12]float64
	OtraAcaba   map[string]string
	OtraVuelve  map[string]string
	// Desde m-0045: su mojado por mes (promedio) y, si solo se come con poca agua (D-0052), el
	// primer día desde marzo en que su mojado baja del umbral (se puede comer) y el primero,
	// después, en que vuelve a llegar a él (se inunda). Medido a medianoche.
	OtraMojadoMes map[string]*[12]float64
	OtraSeCome    map[string]string
	OtraSeInunda  map[string]string

	pasosMes [12]int
	diasMes  [12]int
}

// Suceso es algo que le pasa a un ganso.
type Suceso struct {
	Ente, Que string // "se va", "visita y se queda", "visita y se vuelve a ir"
	Cuando    time.Time
}

// Correr hace nacer el mundo el 1 de enero de nace y corre hasta el 31 de diciembre de hasta;
// cuenta desde el 1 de enero de desde.
func Correr(m *armar.Mundo, nace, desde, hasta int) ([]*Anio, error) {
	nt, err := armar.Sistema[*notar.QueSigue](m)
	if err != nil {
		return nil, err
	}
	cr, err := armar.Sistema[*crecer.Sistema](m)
	if err != nil {
		return nil, err
	}
	v, err := m.Vivo()
	if err != nil {
		return nil, err
	}
	zona := m.Tiempo.Zona()
	v.Nacer(time.Date(nace, 1, 1, 0, 0, 0, 0, zona).UnixMilli())
	v.Avanzar(time.Date(desde, 1, 1, 0, 0, 0, 0, zona).UnixMilli())
	horasPaso := float64(m.PasoMs) / 3600000

	var sabana []string
	agua := ""
	for _, c := range m.Lugar.Cosas {
		if c.Clase != "mata" {
			continue
		}
		if c.JuntoAlAgua {
			agua = c.Nombre
		} else {
			sabana = append(sabana, c.Nombre)
		}
	}
	entes := nt.Nombres()
	clase := nt.Config().Clases()
	idxAgua := m.Lugar.Indice(agua)
	sabanaIdx := map[int]bool{}
	for _, n := range sabana {
		sabanaIdx[m.Lugar.Indice(n)] = true
	}
	// Lo que crece sin ser mata: las cosas con tope de crecer que no son de clase "mata".
	var otras []string
	otraIdx := map[int]string{}
	umbral := map[string]*float64{}
	for i, c := range m.Lugar.Cosas {
		if c.Clase != "mata" && cr.Tope(c.Nombre) > 0 {
			otras = append(otras, c.Nombre)
			otraIdx[i] = c.Nombre
			umbral[c.Nombre] = c.SeComeConMojadoBajoDe
		}
	}
	topeSabana := 0.0
	for _, n := range sabana {
		topeSabana += cr.Tope(n)
	}

	var anios []*Anio
	antes := map[string]string{} // lo que hacía cada ganso en el paso anterior: "fuera", "visita", ""
	mandaAntes := map[string]string{}
	for a := desde; a <= hasta; a++ {
		r := &Anio{Anio: a, ComeHora: map[string]*[24]int{}, EnergiaMes: map[string]*[12]float64{},
			EnergiaMinMes: map[string]*[12]float64{}, DiasAgotado: map[string]int{},
			AnduvoMes: map[string]*[12]float64{}, PidioMes: map[string]*[12]int{},
			OtraVerdeKg: map[string]*[12]float64{}, OtraComeKg: map[string]*[12]float64{},
			OtraAcaba: map[string]string{}, OtraVuelve: map[string]string{},
			OtraMojadoMes: map[string]*[12]float64{}, OtraSeCome: map[string]string{}, OtraSeInunda: map[string]string{}}
		for _, o := range otras {
			r.OtraVerdeKg[o], r.OtraComeKg[o], r.OtraMojadoMes[o] = &[12]float64{}, &[12]float64{}, &[12]float64{}
		}
		for i := range r.Pedidos {
			r.Pedidos[i], r.Cede[i], r.AguaComio[i] = map[string]int{}, map[string]int{}, map[string]float64{}
			r.DondeMes[i], r.ComeEnMes[i] = map[string]map[string]int{}, map[string]map[string]int{}
			for _, e := range entes {
				r.DondeMes[i][e], r.ComeEnMes[i][e] = map[string]int{}, map[string]int{}
			}
		}
		for _, e := range entes {
			r.AnduvoMes[e], r.PidioMes[e] = &[12]float64{}, &[12]int{}
			r.EnergiaMes[e], r.EnergiaMinMes[e] = &[12]float64{}, &[12]float64{}
			for i := range r.EnergiaMinMes[e] {
				r.EnergiaMinMes[e][i] = 1
			}
			if r.ComeHora[clase[e]] == nil {
				r.ComeHora[clase[e]] = &[24]int{}
			}
		}
		agotadoHoy := map[string]bool{}
		dia := -1
		verdeAyer := -1.0
		estado := "" // "verde" o "amarilla"
		fin := time.Date(a+1, 1, 1, 0, 0, 0, 0, zona).UnixMilli()
		for v.Instante()+v.PasoMs() <= fin {
			v.Paso()
			p := v.Ultima()
			mo := p.Momento
			mes := int(mo.Month()) - 1
			r.pasosMes[mes]++
			if mo.YearDay() != dia {
				dia = mo.YearDay()
				r.diasMes[mes]++
				for e, si := range agotadoHoy {
					if si {
						r.DiasAgotado[e]++
					}
				}
				agotadoHoy = map[string]bool{}
				// 1. Cambio de color de la sabana, día por día (a medianoche).
				var vd, sc float64
				for _, n := range sabana {
					vd += p.ValorO(nombres.DeCosa(n, crecer.Verde), 0)
					sc += p.ValorO(nombres.DeCosa(n, crecer.Seco), 0)
				}
				hoy := "verde"
				if vd < sc {
					hoy = "amarilla"
				}
				if verdeAyer >= 0 && hoy != estado {
					if hoy == "amarilla" && r.Amarillas == "" {
						r.Amarillas = mo.Format("01-02")
					}
					if hoy == "verde" && r.Amarillas != "" && r.Verdes == "" {
						r.Verdes = mo.Format("01-02")
					}
				}
				estado, verdeAyer = hoy, vd
				for _, o := range otras {
					kg := p.ValorO(nombres.DeCosa(o, crecer.Verde), 0)
					switch {
					case mo.Month() >= 5 && r.OtraAcaba[o] == "" && kg < 0.2:
						r.OtraAcaba[o] = mo.Format("01-02")
					case r.OtraAcaba[o] != "" && r.OtraVuelve[o] == "" && kg >= 0.2:
						r.OtraVuelve[o] = mo.Format("01-02")
					}
					if u := umbral[o]; u != nil {
						mj := p.ValorO(nombres.DeCosa(o, nombres.Mojado), 1)
						switch {
						case mo.Month() >= 3 && r.OtraSeCome[o] == "" && mj < *u:
							r.OtraSeCome[o] = mo.Format("01-02")
						case r.OtraSeCome[o] != "" && r.OtraSeInunda[o] == "" && mj >= *u:
							r.OtraSeInunda[o] = mo.Format("01-02")
						}
					}
				}
			}
			for _, o := range otras {
				r.OtraVerdeKg[o][mes] += p.ValorO(nombres.DeCosa(o, crecer.Verde), 0)
				r.OtraMojadoMes[o][mes] += p.ValorO(nombres.DeCosa(o, nombres.Mojado), 0)
			}
			var vd, sc, mj float64
			for _, n := range sabana {
				vd += p.ValorO(nombres.DeCosa(n, crecer.Verde), 0)
				sc += p.ValorO(nombres.DeCosa(n, crecer.Seco), 0)
				mj += p.ValorO(nombres.DeCosa(n, "mojado"), 0)
			}
			r.VerdeMes[mes] += vd / topeSabana
			r.SecoMes[mes] += sc / topeSabana
			r.MojadoMes[mes] += mj / float64(len(sabana))
			r.SabanaVerdeKg[mes] += vd
			r.AguaVerdeMes[mes] += p.ValorO(nombres.DeCosa(agua, crecer.Verde), 0) / cr.Tope(agua)

			ds := nt.EnPalabras(p)
			for i, e := range ds {
				n := entes[i]
				cl := clase[n]
				en := p.ValorO(nombres.DeEnte(n, energia.Energia), 0)
				r.EnergiaMes[n][mes] += en
				if en < r.EnergiaMinMes[n][mes] {
					r.EnergiaMinMes[n][mes] = en
				}
				if p.ValorO(nombres.DeEnte(n, energia.Agotado), 0) > 0 {
					agotadoHoy[n] = true
				}
				come := int(p.ValorO(nombres.DeEnte(n, notar.ComeEn), -1))
				if come >= 0 {
					r.ComeHora[cl][mo.Hour()]++
				}
				kgV := p.ValorO(nombres.DeEnte(n, energia.Comio+":verde"), 0)
				kgS := p.ValorO(nombres.DeEnte(n, energia.Comio+":seco"), 0)
				if come == idxAgua {
					r.AguaComio[mes][cl] += kgV + kgS
				}
				if o, ok := otraIdx[come]; ok {
					r.OtraComeKg[o][mes] += kgV + kgS
				}
				if sabanaIdx[come] {
					r.SabanaComeKg[mes] += kgV
					r.SabanaComeSeco[mes] += kgS
				}
				if p.ValorO(nombres.DeEnte(n, notar.Pidio), 0) > 0 {
					r.Pedidos[mes][cl]++
					r.PidioMes[n][mes]++
				}
				r.AnduvoMes[n][mes] += p.ValorO(nombres.DeEnte(n, notar.Anduvo), 0)
				r.DondeMes[mes][n][e.Donde]++
				if come >= 0 {
					r.ComeEnMes[mes][n][m.Lugar.Cosas[come].Nombre]++
				}
				if e.Manda == "ceder" && mandaAntes[n] != "ceder" && e.Ante != "" {
					r.Cede[mes][cl+" ante "+clase[e.Ante]]++
				}
				mandaAntes[n] = e.Manda
				// 4. Los gansos.
				if cl == "ganso" {
					ahora := ""
					switch {
					case e.Donde == "fuera":
						ahora = "fuera"
						r.FueraMes[mes] += horasPaso / 24
					case e.Hace == "visita":
						ahora = "visita"
					}
					switch {
					case ahora == "fuera" && antes[n] == "":
						r.Gansos = append(r.Gansos, Suceso{n, "se va", mo})
					case ahora == "fuera" && antes[n] == "visita":
						r.Gansos = append(r.Gansos, Suceso{n, "visita y se vuelve a ir", mo})
					case ahora == "" && antes[n] == "visita":
						r.Gansos = append(r.Gansos, Suceso{n, "visita y se queda", mo})
					}
					antes[n] = ahora
				}
			}
		}
		for e, si := range agotadoHoy {
			if si {
				r.DiasAgotado[e]++
			}
		}
		for i := 0; i < 12; i++ {
			k := float64(r.pasosMes[i])
			if k == 0 {
				continue
			}
			r.VerdeMes[i] /= k
			r.SecoMes[i] /= k
			r.MojadoMes[i] /= k
			r.AguaVerdeMes[i] /= k
			r.SabanaVerdeKg[i] /= k
			for _, o := range otras {
				r.OtraVerdeKg[o][i] /= k
				r.OtraMojadoMes[o][i] /= k
			}
			for _, e := range entes {
				r.EnergiaMes[e][i] /= k
			}
		}
		sort.SliceStable(r.Gansos, func(i, j int) bool { return r.Gansos[i].Cuando.Before(r.Gansos[j].Cuando) })
		anios = append(anios, r)
	}
	return anios, nil
}
