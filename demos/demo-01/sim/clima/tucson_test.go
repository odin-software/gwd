package clima_test

// Tucson con lo de m-0016: la máxima que se parece a la de ayer y las tardes con rayos. Se mira
// en tres tramos de 60 años, no en uno solo.

import (
	"testing"

	"gwd/demo-01/sim/medida"
	"gwd/demo-01/sim/mundo"
)

const rutaTucson = "../config/tucson.json"

func TestTucsonArrastreYRayos(t *testing.T) {
	m, err := mundo.Cargar(rutaTucson)
	if err != nil {
		t.Fatal(err)
	}
	if m.Clima.Config().Lluvia.Rayos == nil || m.Clima.Config().Temperatura.ArrastreDelDia == 0 {
		t.Fatal("tucson.json no trae rayos o arrastre")
	}
	abrSep := func(mes int) bool { return mes >= 4 && mes <= 9 }
	for _, desde := range []int{1900, 2200, 2500} {
		r := medida.Correr(m.Clima, m.Tiempo.Zona(), desde, desde+59, 20)
		// La estación da 0.71 en pares de días secos (maxima_con_ayer.py).
		if c, _, _ := r.ConAyer(abrSep, true); c < 0.65 || c > 0.76 {
			t.Errorf("desde %d: la máxima de un día seco con la de ayer, %.2f; la estación, 0.71", desde, c)
		}
		tardes, conLluvia := 0.0, 0.0
		for mes := 3; mes <= 8; mes++ {
			tardes += float64(r.TardesRayos[mes]) / float64(r.Anios)
			conLluvia += float64(r.TardesRayosLluvia[mes]) / float64(r.Anios)
		}
		// La estación da 23.7 tardes con rayos y lluvia aquí. Las tardes con rayos en total quedan
		// cortas (unas 40 contra 59): faltan las tormentas lejanas que el clima no sortea.
		if conLluvia < 21 || conLluvia > 27 {
			t.Errorf("desde %d: %.1f tardes con rayos y lluvia aquí de abril a septiembre; la estación, 23.7", desde, conLluvia)
		}
		if tardes < 35 || tardes > 45 {
			t.Errorf("desde %d: %.1f tardes con rayos de abril a septiembre (se esperaba unas 40)", desde, tardes)
		}
	}
}
