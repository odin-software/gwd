// Package servidor deja ver el mundo del Demo 1 por HTTP con el servidor del motor
// (motor/servir): los datos del contrato, un flujo que los empuja, las órdenes del taller (solo
// en local) y, propio de este demo, un día entero en el mismo formato del día de ejemplo. gwd
// (servidor/ en la raíz) lo monta en /demos/demo-1/ y pone la guardia y los archivos de la vista.
// Ver LEEME.md.
//
// Los datos los arma el motor con el archivo del contrato (contrato/datos.json; A-0012, punto
// 3). Lo único propio de este demo son los días enteros en CSV (/dia y /dia-cerca), con las
// columnas de los días de ejemplo del contrato: ningún otro demo los sirve.
package servidor

import (
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"gwd/motor/comun"
	"gwd/motor/mundo"
	"gwd/motor/servir"
	"gwd/motor/taller"
)

// Reloj es el reloj del taller, del motor.
type Reloj = taller.Reloj

// NuevoReloj arranca a la hora real, a ritmo 1.
func NuevoReloj(ahora func() time.Time) *Reloj { return taller.NuevoReloj(ahora) }

// Servidor atiende la vista: el del motor, con los datos del contrato y los días enteros.
type Servidor struct {
	*servir.Servidor[servir.Datos]
	mundo *mundo.Mundo
	datos func(*comun.Pizarra) servir.Datos
}

// Nuevo arma el servidor con el mundo y su contrato (servir.CargarContrato). El mundo tiene que
// llevar el sistema de tiempo (la hora del lugar).
func Nuevo(m *mundo.Mundo, l *servir.Lectura, r *Reloj) (*Servidor, error) {
	if m.Tiempo == nil {
		return nil, fmt.Errorf("el mundo %s no lleva el sistema de tiempo", m.Nombre)
	}
	s := &Servidor{Servidor: servir.Nuevo(m.En, m.Tiempo.Zona(), r, l.Datos), mundo: m, datos: l.Datos}
	s.Ruta("GET /dia", s.dia)
	s.Ruta("GET /dia-cerca", s.diaCerca)
	return s, nil
}

// Respuesta es lo que dan /estado, /flujo y /orden.
type Respuesta = servir.Respuesta[servir.Datos]

// diaPedido lee ?fecha=AAAA-MM-DD&paso=minutos.
func (s *Servidor) diaPedido(r *http.Request) (time.Time, int, error) {
	q := r.URL.Query()
	f := q.Get("fecha")
	if f == "" {
		return time.Time{}, 0, fmt.Errorf("falta fecha=AAAA-MM-DD")
	}
	t, err := time.ParseInLocation("2006-01-02", f, s.mundo.Tiempo.Zona())
	if err != nil {
		return time.Time{}, 0, fmt.Errorf("fecha debe ser como 2026-08-15")
	}
	paso := 10
	if p := q.Get("paso"); p != "" {
		paso, err = strconv.Atoi(p)
		if err != nil || paso < 1 || paso > 60 {
			return time.Time{}, 0, fmt.Errorf("paso va en minutos, de 1 a 60")
		}
	}
	return t, paso, nil
}

// dia da un día entero como CSV, con las mismas columnas del día de ejemplo del contrato.
func (s *Servidor) dia(w http.ResponseWriter, r *http.Request) {
	inicio, paso, err := s.diaPedido(r)
	if err != nil {
		taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	_, _ = w.Write([]byte(DiaCSV(s.mundo, s.datos, inicio, paso)))
}

// DiaCSV es el día que empieza en inicio (medianoche del lugar), una fila cada paso minutos,
// con las columnas del día de ejemplo del contrato. Lo da /dia. datos son los del contrato
// (servir.Lectura.Datos).
func DiaCSV(m *mundo.Mundo, datos func(*comun.Pizarra) servir.Datos, inicio time.Time, paso int) string {
	var b strings.Builder
	// La columna rayos va solo si el mundo trae rayos (Demo 2), al final.
	_, conRayos := m.En(inicio.UnixMilli()).Valores["rayos"]
	b.WriteString("momento," + strings.Join(columnas, ","))
	if conRayos {
		b.WriteString(",rayos")
	}
	b.WriteString("\n")
	for minuto := 0; minuto < 1440; minuto += paso {
		d := datos(m.En(inicio.Add(time.Duration(minuto) * time.Minute).UnixMilli()))
		b.WriteString(d.Texto("momento"))
		for _, k := range columnas {
			fmt.Fprintf(&b, ",%g", d.Numero(k))
		}
		if conRayos {
			b.WriteString("," + d.Texto("rayos"))
		}
		b.WriteString("\n")
	}
	return b.String()
}

// diaCerca da la lluvia de cerca de un día, como dia-de-ejemplo-lluvia-cerca.csv.
func (s *Servidor) diaCerca(w http.ResponseWriter, r *http.Request) {
	inicio, paso, err := s.diaPedido(r)
	if err != nil {
		taller.ErrorJSON(w, http.StatusBadRequest, err.Error())
		return
	}
	w.Header().Set("Content-Type", "text/csv; charset=utf-8")
	_, _ = w.Write([]byte(DiaCercaCSV(s.mundo, s.datos, inicio, paso)))
}

// columnas son las del día de ejemplo del contrato, después de momento.
var columnas = []string{"sol_altura", "sol_rumbo", "luna_altura", "luna_rumbo", "luna_iluminada", "lluvia", "nubes",
	"temperatura", "viento_fuerza", "viento_rumbo", "mojado"}

// DiaCercaCSV es la lluvia de cerca del día que empieza en inicio, una fila por nube cercana cada
// paso minutos. Lo da /dia-cerca.
func DiaCercaCSV(m *mundo.Mundo, datos func(*comun.Pizarra) servir.Datos, inicio time.Time, paso int) string {
	var b strings.Builder
	b.WriteString("momento,rumbo,distancia,fuerza\n")
	for minuto := 0; minuto < 1440; minuto += paso {
		d := datos(m.En(inicio.Add(time.Duration(minuto) * time.Minute).UnixMilli()))
		for _, c := range d.Lista("lluvia_cerca") {
			fmt.Fprintf(&b, "%s,%g,%g,%g\n", d.Texto("momento"), c.Numero("rumbo"), c.Numero("distancia"), c.Numero("fuerza"))
		}
	}
	return b.String()
}
