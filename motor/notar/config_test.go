package notar

import (
	"strings"
	"testing"

	"gwd/motor/lugar"
)

func base() (Config, *lugar.Lugar) {
	l := &lugar.Lugar{Cosas: []lugar.Cosa{
		{Nombre: "hueco", Caben: 2}, {Nombre: "losa", Caben: 1}, {Nombre: "otra", Caben: 1},
	}}
	ente := func(n string) Ente {
		return Ente{Nombre: n, Tamano: 1, CuerpoDosTerciosMinutos: 5,
			Hace: Hace{AlSol: "a", Resguardado: "b", Pide: "c", Fuera: "d"},
			Lista: []Punto{
				{Tipo: TipoResguardarse, Sitio: "hueco", Cuando: []Condicion{deNoche()}},
				{Tipo: TipoNoAndarFrio, BajoDe: 30, SinSolSeQuedaEn: "hueco"},
				{Tipo: TipoLoDemas, AGusto: [2]float64{30, 35}},
			}}
	}
	return Config{PasoSegundos: 10, ReinicioHora: 3, Entes: []Ente{ente("uno"), ente("dos")}}, l
}

func TestValidar(t *testing.T) {
	c, l := base()
	if err := c.Validar(l); err != nil {
		t.Fatalf("la base no valida: %v", err)
	}
	casos := map[string]func(c *Config){
		// Tres entes se resguardan de noche donde caben dos.
		"caben": func(c *Config) {
			tres := c.Entes[0]
			tres.Nombre = "tres"
			c.Entes = append(c.Entes, tres)
		},
		// El punto de noche no va primero: otro punto podría sacarlo del resguardo de noche.
		"empieza con un punto resguardarse": func(c *Config) {
			e := &c.Entes[0]
			e.Lista = []Punto{e.Lista[1], e.Lista[0], e.Lista[2]}
		},
		// El resguardo no está a su alcance.
		"no está en su alcance": func(c *Config) { c.Entes[1].Alcance = []string{"losa", "otra"} },
	}
	for quiere, cambiar := range casos {
		c, l := base()
		cambiar(&c)
		if err := c.Validar(l); err == nil || !strings.Contains(err.Error(), quiere) {
			t.Errorf("esperaba un error con %q, dio %v", quiere, err)
		}
	}
	// El sitio de sin sol también tiene que estar a su alcance.
	c, l = base()
	c.Entes[0].Alcance = []string{"hueco", "losa"}
	c.Entes[0].Lista[1].SinSolSeQuedaEn = "otra"
	if err := c.Validar(l); err == nil || !strings.Contains(err.Error(), "no está en su alcance") {
		t.Errorf("sin sol fuera de alcance: %v", err)
	}
}
