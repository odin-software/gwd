package armar

import (
	"fmt"

	"gwd/motor/calor"
	"gwd/motor/clima"
	"gwd/motor/comun"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/lugar"
	"gwd/motor/mojarse"
	"gwd/motor/mundo"
	"gwd/motor/notar"
	"gwd/motor/tiempo"
)

// Con es lo que un sistema tiene en la mano al construirse: su archivo, el mundo (el tiempo, el
// clima y la semilla), el lugar, el paso del mundo vivo, la manera que pide la lista y, si va uno
// por cada cosa, la cosa.
type Con struct {
	Archivo     []byte // nil si la lista no le da archivo
	Mundo       mundo.Config
	Lugar       *lugar.Lugar // nil si el mundo no trae lugar
	PasoMinutos float64      // 0 si el mundo no es vivo
	Manera      string
	Cosa        *lugar.Cosa // solo con por_cada
}

// entrada es cómo se construye un sistema del catálogo.
type entrada struct {
	hacer   func(Con) (comun.Sistema, error)
	porCada bool // si puede ir uno por cada cosa
}

// catalogo son los sistemas que un mundo puede pedir por su nombre. Un sistema nuevo entra aquí.
// Lo que cada sistema revisa al construirse (con el lugar y el tiempo) lo hace el sistema; aquí
// solo se le pasa lo que pide.
var catalogo = map[string]entrada{
	"tiempo":  {hacer: hacerTiempo},
	"clima":   {hacer: hacerClima},
	"calor":   {hacer: hacerCalor},
	"mojarse": {hacer: hacerMojarse, porCada: true},
	"crecer":  {hacer: hacerCrecer},
	"notar":   {hacer: hacerNotar},
	"energia": {hacer: hacerEnergia},
}

func hacerTiempo(c Con) (comun.Sistema, error) {
	if err := sinArchivoNiManera(c); err != nil {
		return nil, err
	}
	return tiempo.Nuevo(c.Mundo.Tiempo)
}

func hacerClima(c Con) (comun.Sistema, error) {
	if err := sinArchivoNiManera(c); err != nil {
		return nil, err
	}
	if c.Mundo.Clima == nil {
		return nil, fmt.Errorf("falta el clima en el archivo del mundo")
	}
	return clima.Nuevo(c.Mundo.Clima, c.Mundo.Semilla)
}

func hacerCalor(c Con) (comun.Sistema, error) {
	var cfg calor.Config
	if err := leer(c, &cfg); err != nil {
		return nil, err
	}
	if err := conLugar(c); err != nil {
		return nil, err
	}
	return calor.Nuevo(cfg, c.Lugar)
}

func hacerMojarse(c Con) (comun.Sistema, error) {
	var cfg mojarse.Config
	if err := leer(c, &cfg); err != nil {
		return nil, err
	}
	m, err := manera(cfg.Manera, c.Manera)
	if err != nil {
		return nil, err
	}
	cfg.Manera = m
	if c.Cosa != nil {
		cfg = cfg.ParaCosa(*c.Cosa)
	}
	return mojarse.Armar(cfg)
}

func hacerCrecer(c Con) (comun.Sistema, error) {
	var cfg crecer.Config
	if err := leer(c, &cfg); err != nil {
		return nil, err
	}
	if err := conLugar(c); err != nil {
		return nil, err
	}
	return crecer.Nuevo(cfg, c.Lugar)
}

func hacerNotar(c Con) (comun.Sistema, error) {
	if c.Archivo == nil {
		return nil, fmt.Errorf("le falta su archivo (config)")
	}
	cfg, err := notar.LeerConfig(c.Archivo)
	if err != nil {
		return nil, err
	}
	if c.Lugar == nil {
		return nil, fmt.Errorf("pide un lugar, y el mundo no trae")
	}
	return notar.EnUnMundo(cfg, c.Manera, c.PasoMinutos, c.Lugar, c.Mundo.Tiempo, c.Mundo.Semilla)
}

func hacerEnergia(c Con) (comun.Sistema, error) {
	if c.Archivo == nil {
		return nil, fmt.Errorf("le falta su archivo (config)")
	}
	if err := conLugar(c); err != nil {
		return nil, err
	}
	cfg, err := energia.LeerConfig(c.Archivo)
	if err != nil {
		return nil, err
	}
	return energia.EnUnLugar(cfg, c.Lugar)
}

// leer lee el archivo del sistema a v, sin aceptar nombres que no conoce.
func leer(c Con, v any) error {
	if c.Archivo == nil {
		return fmt.Errorf("le falta su archivo (config)")
	}
	return mundo.JSONEstricto(c.Archivo, v)
}

func conLugar(c Con) error {
	if c.Manera != "" {
		return fmt.Errorf("tiene una sola manera: no lleva manera")
	}
	if c.Lugar == nil {
		return fmt.Errorf("pide un lugar, y el mundo no trae")
	}
	return nil
}

func sinArchivoNiManera(c Con) error {
	if c.Archivo != nil || c.Manera != "" {
		return fmt.Errorf("lee el archivo del mundo: no lleva config ni manera")
	}
	return nil
}

// manera junta la manera del archivo con la que pide la lista: si están las dos, son la misma.
func manera(archivo, lista string) (string, error) {
	if lista == "" {
		return archivo, nil
	}
	if archivo != "" && archivo != lista {
		return "", fmt.Errorf("el archivo dice manera %q y el mundo pide %q", archivo, lista)
	}
	return lista, nil
}
