package mundo_test

import (
	"encoding/json"
	"strings"
	"testing"
	"time"

	"gwd/demo-03/sim/huella"
	"gwd/motor/armar"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/notar"
)

const rutaDemo = "../../config/demo.json"

// La huella de los primeros 30 días de enero de 2026, igual en darwin/arm64 y darwin/amd64
// (Rosetta). Si cambia un número o una regla, cambia: se vuelve a sacar con cmd/huella en las dos
// máquinas y se anota aquí y en LEEME.md.
const huella30Enero = "e3f0b71cee6685f9ce49e3df9f89adf6b714871cd30567bb95517b5e68b4e710"

func TestHuellaDeEnero(t *testing.T) {
	h, err := huella.De(rutaDemo, "2026-01-01", 30, 0)
	if err != nil {
		t.Fatal(err)
	}
	if h != huella30Enero {
		t.Fatalf("la huella de enero cambió: %s", h)
	}
}

// A-0009: apagar y ponerse al día da lo mismo, bit por bit, que no haber apagado. Se prueba en
// enero (lluvias) y en la seca, cuando los gansos se van y vuelven y hay pedidos.
func TestApagarDaLoMismo(t *testing.T) {
	for _, c := range []struct {
		nace string
		dias int
	}{{"2026-01-01", 30}, {"2026-07-01", 30}} {
		seguido, err := huella.De(rutaDemo, c.nace, c.dias, 0)
		if err != nil {
			t.Fatal(err)
		}
		for _, cada := range []int{13, 1000} {
			apagado, err := huella.De(rutaDemo, c.nace, c.dias, cada)
			if err != nil {
				t.Fatal(err)
			}
			if apagado != seguido {
				t.Errorf("%s, apagando cada %d pasos: %s, sin apagar: %s", c.nace, cada, apagado, seguido)
			}
		}
	}
}

func nacido(t *testing.T, fecha string, dias int) (*armar.Mundo, *mundo.Vivo) {
	t.Helper()
	m, err := armar.Cargar(rutaDemo)
	if err != nil {
		t.Fatal(err)
	}
	v, err := m.Vivo()
	if err != nil {
		t.Fatal(err)
	}
	t0, _ := time.ParseInLocation("2006-01-02", fecha, m.Tiempo.Zona())
	v.Nacer(t0.UnixMilli())
	v.Avanzar(t0.AddDate(0, 0, dias).UnixMilli())
	return m, v
}

// A-0009, punto 4: la memoria va por nombre. Lo conocido se toma, lo nuevo nace como dice su
// configuración y lo que ya no existe se deja, anotado.
func TestMemoriaPorNombre(t *testing.T) {
	_, v := nacido(t, "2026-05-01", 20)
	mem := v.Memoria()
	falta := nombres.DeCosa("mata-03", "verde")
	verdeAntes := mem.Valores[falta]
	delete(mem.Valores, falta)
	mem.Valores[nombres.DeCosa("mata-99", "verde")] = 3
	mem.Sistemas["notar y reaccionar"]["ualabi-9"] = json.RawMessage(`{"donde":"fuera"}`)
	delete(mem.Sistemas["notar y reaccionar"], "ganso-2")

	m2, err := armar.Cargar(rutaDemo)
	if err != nil {
		t.Fatal(err)
	}
	v2, _ := m2.Vivo()
	avisos, err := v2.Recordar(mem)
	if err != nil {
		t.Fatal(err)
	}
	todo := strings.Join(avisos, "\n")
	for _, se := range []string{"mata-99", "ualabi-9", "mata-03:verde no estaba"} {
		if !strings.Contains(todo, se) {
			t.Errorf("los avisos no dicen %q:\n%s", se, todo)
		}
	}
	p := v2.Ultima()
	if p.Valores[falta] == verdeAntes {
		t.Errorf("la mata que faltaba no nació como dice la configuración")
	}
	if got, want := p.Valores[falta], 0.5*0.43*95; got != want {
		t.Errorf("mata-03 nace con %g kg de verde, la configuración dice %g", got, want)
	}
	v2.Avanzar(v2.Instante() + 86400000) // y sigue
}

// Un número que no es número, o un ente con datos que no se leen, hacen la memoria inválida.
func TestMemoriaDanada(t *testing.T) {
	_, v := nacido(t, "2026-01-01", 2)
	mem := v.Memoria()
	mem.Sistemas["notar y reaccionar"]["ganso-1"] = json.RawMessage(`{"calor":"caliente"}`)
	m2, _ := armar.Cargar(rutaDemo)
	v2, _ := m2.Vivo()
	if _, err := v2.Recordar(mem); err == nil {
		t.Fatal("una memoria con un ente ilegible se aceptó")
	}
	mem = v.Memoria()
	mem.Instante++
	if _, err := v2.Recordar(mem); err == nil {
		t.Fatal("un instante fuera de paso se aceptó")
	}
}

// En ninguna cosa hay más entes de los que caben, y la energía va de 0 a 1, en un año entero.
// Y nadie come de una cosa inundada (D-0052, m-0045): del barro solo con su mojado bajo el umbral;
// en el año se come de él alguna vez.
func TestCabenYEnergia(t *testing.T) {
	if testing.Short() {
		t.Skip("un año entero")
	}
	m, v := nacido(t, "2026-01-01", 0)
	nt, err := armar.Sistema[*notar.QueSigue](m)
	if err != nil {
		t.Fatal(err)
	}
	barro := m.Lugar.Indice("barro")
	umbral := m.Lugar.Cosas[barro].SeComeConMojadoBajoDe
	if umbral == nil {
		t.Fatal("el barro no dice hasta qué mojado se come")
	}
	comioBarro := 0
	fin := v.Instante() + 365*86400000
	for v.Instante()+v.PasoMs() <= fin {
		v.Paso()
		p := v.Ultima()
		cuenta := map[string]int{}
		for _, e := range nt.EnPalabras(p) {
			cuenta[e.Donde]++
			en := p.Valores[nombres.DeEnte(e.Nombre, "energia")]
			if en < 0 || en > 1 {
				t.Fatalf("%s: %s tiene energía %g", p.Momento, e.Nombre, en)
			}
			if c, ok := p.Valores[nombres.DeEnte(e.Nombre, notar.ComeEn)]; ok && int(c) == barro {
				comioBarro++
				if mj := p.Valores[nombres.DeCosa("barro", nombres.Mojado)]; mj >= *umbral {
					t.Fatalf("%s: %s come del barro con mojado %g (se come bajo %g)", p.Momento, e.Nombre, mj, *umbral)
				}
			}
		}
		for _, c := range m.Lugar.Cosas {
			if cuenta[c.Nombre] > c.Caben {
				t.Fatalf("%s: en %s hay %d y caben %d", p.Momento, c.Nombre, cuenta[c.Nombre], c.Caben)
			}
		}
	}
	if comioBarro == 0 {
		t.Error("en un año nadie comió del barro")
	}
}
