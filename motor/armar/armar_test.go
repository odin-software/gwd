package armar_test

import (
	"encoding/json"
	"os"
	"path"
	"strings"
	"testing"
	"testing/fstest"
	"time"

	"gwd/motor/armar"
	"gwd/motor/calor"
	"gwd/motor/clima"
	"gwd/motor/crecer"
	"gwd/motor/energia"
	"gwd/motor/mundo"
	"gwd/motor/nombres"
	"gwd/motor/notar"
	"gwd/motor/tiempo"
)

const rutaVivo = "../config/pruebas/vivo/demo.json"

// Un mundo vivo inventado, armado solo con archivos (sin ningún paquete de demo): los sistemas
// salen en el orden de la lista, mojarse va uno por cada mata, y notar y la energía leen cada uno
// su parte del mismo archivo de entes.
func TestUnMundoSoloDeArchivos(t *testing.T) {
	m, err := armar.Cargar(rutaVivo)
	if err != nil {
		t.Fatal(err)
	}
	ss := m.Sistemas()
	var nombresDe []string
	for _, s := range ss {
		nombresDe = append(nombresDe, s.Nombre())
	}
	quiere := []string{"tiempo", "", "", "mojarse: prado-del-rio", "mojarse: prado-alto", "mojarse: prado-bajo", "crecer", "", ""}
	if len(ss) != len(quiere) {
		t.Fatalf("sistemas: %v", nombresDe)
	}
	for i, q := range quiere {
		if q != "" && nombresDe[i] != q {
			t.Errorf("sistema %d: %q, quería %q (%v)", i, nombresDe[i], q, nombresDe)
		}
	}
	_, ok0 := ss[0].(*tiempo.Sistema)
	_, ok1 := ss[1].(*clima.Clima)
	_, ok2 := ss[2].(*calor.Sistema)
	_, ok6 := ss[6].(*crecer.Sistema)
	nt, ok7 := ss[7].(*notar.QueSigue)
	en, ok8 := ss[8].(*energia.Sistema)
	if !ok0 || !ok1 || !ok2 || !ok6 || !ok7 || !ok8 {
		t.Fatalf("los sistemas no van en el orden de la lista: %v", nombresDe)
	}
	if m.Tiempo != ss[0] || m.Clima != ss[1] || m.PasoMs != 600000 || m.Demo.Nacimiento != "prueba" {
		t.Fatalf("el mundo no quedó a mano: %+v", m)
	}

	// Notar: cada ente con los números de su clase y su tamaño.
	cfg := nt.Config()
	if cfg.Manera != notar.ManeraSeguir || cfg.PasoSegundos != 600 || len(cfg.Entes) != 3 {
		t.Fatalf("notar: manera %q, paso %g, %d entes", cfg.Manera, cfg.PasoSegundos, len(cfg.Entes))
	}
	if e := cfg.Entes[0]; e.Clase != "liebre" || e.Tamano != 4 || e.CuerpoDosTerciosMinutos != 25 || e.Lista[0].Sitio != "madriguera" {
		t.Errorf("liebre-grande: %+v", e)
	}
	if e := cfg.Entes[2]; e.Clase != "garza" || e.Tamano != 3 || e.CuerpoDosTerciosMinutos != 15 {
		t.Errorf("garza-1: %+v", e)
	}
	// Energía: lo del ente pisa lo de su clase.
	topes := en.Topes()
	if topes["liebre-grande"] != 30 || topes["liebre-chica"] != 20 || topes["garza-1"] != 4 {
		t.Errorf("topes: %v", topes)
	}

	// Vive 40 días: la mata junto al agua no baja de 1; las otras se secan; la energía va de 0 a 1.
	v, err := m.Vivo()
	if err != nil {
		t.Fatal(err)
	}
	t0 := time.Date(2026, 6, 1, 0, 0, 0, 0, m.Tiempo.Zona())
	v.Nacer(t0.UnixMilli())
	minAlto := 1.0
	for v.Instante()+v.PasoMs() <= t0.AddDate(0, 0, 40).UnixMilli() {
		v.Paso()
		p := v.Ultima()
		if x := p.Valores[nombres.DeCosa("prado-del-rio", "mojado")]; x != 1 {
			t.Fatalf("%s: la mata junto al agua bajó a %g", p.Momento, x)
		}
		if x := p.Valores[nombres.DeCosa("prado-alto", "mojado")]; x < minAlto {
			minAlto = x
		}
		for _, e := range cfg.Entes {
			if x := p.Valores[nombres.DeEnte(e.Nombre, energia.Energia)]; x < 0 || x > 1 {
				t.Fatalf("%s: %s con energía %g", p.Momento, e.Nombre, x)
			}
		}
	}
	if minAlto >= 0.3 {
		t.Errorf("prado-alto no se secó nunca (mínimo %g)", minAlto)
	}

	// La memoria pasa a un mundo nuevo armado de los mismos archivos sin avisos.
	b, err := json.Marshal(v.Memoria())
	if err != nil {
		t.Fatal(err)
	}
	var mem mundo.Memoria
	if err := json.Unmarshal(b, &mem); err != nil {
		t.Fatal(err)
	}
	m2, err := armar.Cargar(rutaVivo)
	if err != nil {
		t.Fatal(err)
	}
	v2, err := m2.Vivo()
	if err != nil {
		t.Fatal(err)
	}
	if avisos, err := v2.Recordar(mem); err != nil || len(avisos) > 0 {
		t.Fatalf("recordar: %v %v", avisos, err)
	}
}

// fsDe arma un fs con los archivos del mundo vivo inventado, todos en la raíz, para cambiarlos.
func fsDe(t *testing.T) fstest.MapFS {
	t.Helper()
	fsys := fstest.MapFS{}
	dir := "../config/pruebas/vivo"
	ls, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	for _, e := range ls {
		b, err := os.ReadFile(path.Join(dir, e.Name()))
		if err != nil {
			t.Fatal(err)
		}
		fsys[e.Name()] = &fstest.MapFile{Data: b}
	}
	b, err := os.ReadFile("../config/pruebas/inventado.json")
	if err != nil {
		t.Fatal(err)
	}
	fsys["inventado.json"] = &fstest.MapFile{Data: b}
	cambiar(t, fsys, "demo.json", `"../inventado.json"`, `"inventado.json"`)
	return fsys
}

func cambiar(t *testing.T, fsys fstest.MapFS, archivo, de, a string) {
	t.Helper()
	s := string(fsys[archivo].Data)
	if !strings.Contains(s, de) {
		t.Fatalf("%s no tiene %s", archivo, de)
	}
	fsys[archivo] = &fstest.MapFile{Data: []byte(strings.Replace(s, de, a, 1))}
}

// Cada sistema revisa al armarse lo que le toca, con el lugar y el tiempo en la mano.
func TestCadaSistemaRevisaLoSuyo(t *testing.T) {
	if _, err := armar.CargarDe(fsDe(t), "demo.json"); err != nil {
		t.Fatalf("sin cambios no arma: %v", err)
	}
	// El notar de siempre (manera repaso), sin energía: una liebre que duerme de noche.
	repaso := `{"paso_segundos": 10, "reinicio_hora": 3, "entes": [{"nombre": "liebre", "tamano": 2,
	 "cuerpo_dos_tercios_minutos": 25, "pedir": {"dura_minutos": 10},
	 "lista": [{"tipo": "resguardarse", "sitio": "madriguera", "cuando": [{"dato": "sol_altura", "menos_de": 0}]},
	  {"tipo": "no_pasarse_de_calor", "empieza_a": 38, "baja_hasta": 34}, {"tipo": "lo_demas"}],
	 "hace": {"al_sol": "mira", "resguardado": "duerme", "pide": "pide", "fuera": "fuera"}}]}`
	sinVida := func(fsys fstest.MapFS) {
		cambiar(t, fsys, "demo.json", `{"sistema": "mojarse", "config": "mojarse.json", "manera": "seguir", "por_cada": "mata"},`, ``)
		cambiar(t, fsys, "demo.json", `{"sistema": "crecer", "config": "crecer.json"},`, ``)
		cambiar(t, fsys, "demo.json", `{"sistema": "notar", "config": "entes.json", "manera": "seguir"},`, `{"sistema": "notar", "config": "repaso.json"}`)
		cambiar(t, fsys, "demo.json", `{"sistema": "energia", "config": "entes.json"}`, ``)
		fsys["repaso.json"] = &fstest.MapFile{Data: []byte(repaso)}
	}
	{
		fsys := fsDe(t)
		sinVida(fsys)
		if _, err := armar.CargarDe(fsys, "demo.json"); err != nil {
			t.Fatalf("notar en repaso, reinicio a las 3: %v", err)
		}
	}
	{
		// Lo que crece no tiene que ser de clase "mata" (el barro del Demo 3, m-0042): basta que
		// crecer lo nombre y que el lugar le dé área; mojarse va por cada cosa de su clase con
		// otra pieza de la lista.
		fsys := fsDe(t)
		cambiar(t, fsys, "lugar.json", `{"nombre": "prado-bajo", "clase": "mata"`, `{"nombre": "prado-bajo", "clase": "barro"`)
		cambiar(t, fsys, "demo.json", `"por_cada": "mata"},`, `"por_cada": "mata"},
  {"sistema": "mojarse", "config": "mojarse.json", "manera": "seguir", "por_cada": "barro"},`)
		m, err := armar.CargarDe(fsys, "demo.json")
		if err != nil {
			t.Fatalf("crecer en una cosa de clase barro: %v", err)
		}
		cr, err := armar.Sistema[*crecer.Sistema](m)
		if err != nil {
			t.Fatal(err)
		}
		if cr.Tope("prado-bajo") <= 0 {
			t.Error("crecer no hace crecer prado-bajo, de clase barro")
		}
		hay := false
		for _, s := range m.Sistemas() {
			hay = hay || s.Nombre() == "mojarse: prado-bajo"
		}
		if !hay {
			t.Error("no hay mojarse para prado-bajo, de clase barro")
		}
	}
	{
		// Una cosa que solo se come con poca agua (D-0052) arma si alguien deja su mojado.
		fsys := fsDe(t)
		cambiar(t, fsys, "lugar.json", `{"nombre": "prado-bajo", "clase": "mata",`, `{"nombre": "prado-bajo", "clase": "mata", "se_come_con_mojado_bajo_de": 0.5,`)
		if _, err := armar.CargarDe(fsys, "demo.json"); err != nil {
			t.Fatalf("una mata que se come con poca agua, con su mojarse: %v", err)
		}
	}
	casos := []struct {
		nombre string
		cambio func(fstest.MapFS)
		dice   string
	}{
		{"una cosa que se come con poca agua, sin quien deje su mojado", func(f fstest.MapFS) {
			cambiar(t, f, "lugar.json", `{"nombre": "seto", "clase": "sombra",`, `{"nombre": "seto", "clase": "sombra", "se_come_con_mojado_bajo_de": 0.5,`)
		}, "necesita cosa:seto:mojado, y ningún sistema que corre antes lo deja"},
		{"su mojado lo deja un sistema que corre después", func(f fstest.MapFS) {
			cambiar(t, f, "lugar.json", `{"nombre": "prado-bajo", "clase": "mata",`, `{"nombre": "prado-bajo", "clase": "mata", "se_come_con_mojado_bajo_de": 0.5,`)
			cambiar(t, f, "demo.json", `{"sistema": "mojarse", "config": "mojarse.json", "manera": "seguir", "por_cada": "mata"},`, ``)
			cambiar(t, f, "demo.json", `{"sistema": "energia", "config": "entes.json"}`, `{"sistema": "energia", "config": "entes.json"},
  {"sistema": "mojarse", "config": "mojarse.json", "manera": "seguir", "por_cada": "mata"}`)
		}, "necesita cosa:prado-bajo:mojado"},
		{"se_come_con_mojado_bajo_de fuera de rango", func(f fstest.MapFS) {
			cambiar(t, f, "lugar.json", `{"nombre": "prado-bajo", "clase": "mata",`, `{"nombre": "prado-bajo", "clase": "mata", "se_come_con_mojado_bajo_de": 0,`)
		}, "se_come_con_mojado_bajo_de va de más de 0 a 1"},
		{"una mata de crecer que no es del lugar", func(f fstest.MapFS) {
			cambiar(t, f, "crecer.json", `"prado-bajo": {"planta": "trebol"}`, `"seto": {"planta": "trebol"}`)
		}, "no es una mata del lugar"},
		{"una mata del lugar sin planta", func(f fstest.MapFS) {
			cambiar(t, f, "crecer.json", `,
  "prado-bajo": {"planta": "trebol"}`, ``)
		}, "la mata prado-bajo no dice de qué planta es"},
		{"un sistema que no está en el catálogo", func(f fstest.MapFS) {
			cambiar(t, f, "demo.json", `{"sistema": "clima"}`, `{"sistema": "volcan"}`)
		}, `"volcan" no está en el catálogo`},
		{"por_cada en un sistema que no va por cosa", func(f fstest.MapFS) {
			cambiar(t, f, "demo.json", `{"sistema": "crecer", "config": "crecer.json"}`, `{"sistema": "crecer", "config": "crecer.json", "por_cada": "mata"}`)
		}, "no va por cada cosa"},
		{"dos maneras distintas", func(f fstest.MapFS) {
			cambiar(t, f, "mojarse.json", `"dato": "mojado",`, `"dato": "mojado", "manera": "repaso",`)
		}, `el archivo dice manera "repaso" y el mundo pide "seguir"`},
		{"un ente de una clase que no está", func(f fstest.MapFS) {
			cambiar(t, f, "entes.json", `"clase": "garza", "tamano": 3`, `"clase": "garzon", "tamano": 3`)
		}, `la clase "garzon" no está`},
		{"un número de energía mal escrito", func(f fstest.MapFS) {
			cambiar(t, f, "entes.json", `"energia": {"tope_mj": 30`, `"energia": {"tope": 30`)
		}, "liebre-grande: energia"},
		{"notar seguir sin mundo vivo", func(f fstest.MapFS) {
			cambiar(t, f, "demo.json", `"paso_minutos": 10,`, ``)
		}, "la manera seguir va en un mundo vivo"},
		{"un mundo vivo sin nacimiento", func(f fstest.MapFS) {
			cambiar(t, f, "demo.json", `"nacimiento": "prueba",`, ``)
		}, "un mundo vivo (con paso_minutos) lo lleva"},
		{"clase en el archivo de siempre", func(f fstest.MapFS) {
			sinVida(f)
			cambiar(t, f, "repaso.json", `"nombre": "liebre",`, `"nombre": "liebre", "clase": "liebre",`)
		}, "clase va solo en el archivo por clases"},
		{"un nombre de clase que nadie conoce", func(f fstest.MapFS) {
			cambiar(t, f, "entes.json", `"cuerpo_dos_tercios_minutos": 15,`, `"cuerpo_dos_tercios_minutos": 15, "alas": 2,`)
		}, `unknown field "alas"`},
		{"un nombre de ente que nadie conoce", func(f fstest.MapFS) {
			cambiar(t, f, "entes.json", `"clase": "garza", "tamano": 3`, `"clase": "garza", "tamano": 3, "edad": 1`)
		}, `unknown field "edad"`},
		{"el reinicio de día", func(f fstest.MapFS) {
			sinVida(f)
			cambiar(t, f, "repaso.json", `"reinicio_hora": 3`, `"reinicio_hora": 12`)
		}, "no cae de noche"},
	}
	for _, c := range casos {
		fsys := fsDe(t)
		c.cambio(fsys)
		_, err := armar.CargarDe(fsys, "demo.json")
		if err == nil || !strings.Contains(err.Error(), c.dice) {
			t.Errorf("%s: %v (quería que dijera %q)", c.nombre, err, c.dice)
		}
	}
}
