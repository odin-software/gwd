// Package huella saca la huella del Demo 3: corre el mundo vivo paso a paso desde que nace y
// junta, bit por bit, todos los valores de la pizarra de cada paso (SHA-256). Si dos máquinas dan
// la misma huella, el mundo da lo mismo en las dos (D-0020). Con apagados, cada tanto guarda la
// memoria, arma un mundo nuevo desde la configuración y sigue desde la memoria: la regla de
// A-0009 dice que la huella tiene que dar igual que sin apagar.
package huella

import (
	"crypto/sha256"
	"encoding/binary"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"math"
	"sort"
	"time"

	"gwd/demo-03/sim/armar"
	"gwd/motor/mundo"
)

// De corre dias días desde que el mundo nace (a medianoche del lugar de la fecha nace) y da la
// huella. Si apagarCada > 0, cada tantos pasos se apaga y se pone al día con un mundo nuevo
// armado desde rutaDemo, pasando la memoria por JSON como si fuera el archivo.
func De(rutaDemo, nace string, dias, apagarCada int) (string, error) {
	m, err := armar.Cargar(rutaDemo)
	if err != nil {
		return "", err
	}
	v, err := m.Vivo()
	if err != nil {
		return "", err
	}
	t0, err := time.ParseInLocation("2006-01-02", nace, m.Tiempo.Zona())
	if err != nil {
		return "", err
	}
	v.Nacer(t0.UnixMilli())
	fin := t0.AddDate(0, 0, dias).UnixMilli()
	h := sha256.New()
	var b [8]byte
	n := 0
	for v.Instante()+v.PasoMs() <= fin {
		v.Paso()
		n++
		p := v.Ultima()
		var ks []string
		for k := range p.Valores {
			ks = append(ks, k)
		}
		sort.Strings(ks)
		for _, k := range ks {
			binary.LittleEndian.PutUint64(b[:], math.Float64bits(p.Valores[k]))
			h.Write([]byte(k))
			h.Write(b[:])
		}
		if apagarCada > 0 && n%apagarCada == 0 {
			// Apagar: la memoria sale como archivo y un mundo nuevo la toma.
			js, err := json.Marshal(v.Memoria())
			if err != nil {
				return "", err
			}
			var mem mundo.Memoria
			if err := json.Unmarshal(js, &mem); err != nil {
				return "", err
			}
			m2, err := armar.Cargar(rutaDemo)
			if err != nil {
				return "", err
			}
			v2, err := m2.Vivo()
			if err != nil {
				return "", err
			}
			avisos, err := v2.Recordar(mem)
			if err != nil {
				return "", err
			}
			if len(avisos) > 0 {
				return "", fmt.Errorf("al recordar quedaron avisos: %v", avisos)
			}
			v = v2
		}
	}
	return hex.EncodeToString(h.Sum(nil)), nil
}
