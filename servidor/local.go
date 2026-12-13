package servidor

// gwd -local tiene dos procesos. El de afuera (Vigilar) abre los puertos, compila gwd y lo
// arranca como hijo pasándole los puertos ya abiertos; luego mira los archivos del repositorio:
//   - si cambia Go o una configuración, recompila y cambia al hijo por uno nuevo (si no compila,
//     el viejo sigue y se escribe el error);
//   - si cambia una vista, le dice al hijo "recarga" y el hijo se lo pasa a las páginas;
//   - si cambia la landing, corre pnpm build y después lo mismo.
// Como los puertos los tiene el de afuera, nadie ve "conexión rechazada" mientras el hijo cambia:
// las peticiones esperan al nuevo.

import (
	"bufio"
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"net"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync/atomic"
	"syscall"
	"time"
)

// Raiz busca la raíz del repositorio desde la carpeta actual hacia arriba: la que tiene
// servidor/go.mod y motor/go.mod.
func Raiz() (string, error) {
	d, err := os.Getwd()
	if err != nil {
		return "", err
	}
	for {
		if esArchivo(filepath.Join(d, "servidor", "go.mod")) && esArchivo(filepath.Join(d, "motor", "go.mod")) {
			return d, nil
		}
		arriba := filepath.Dir(d)
		if arriba == d {
			return "", fmt.Errorf("no encuentro la raíz del repositorio (la carpeta con servidor/ y motor/); corre gwd desde ahí o pásala con -repo")
		}
		d = arriba
	}
}

func esArchivo(p string) bool {
	fi, err := os.Stat(p)
	return err == nil && !fi.IsDir()
}

// Tailscale da la IP de Tailscale de esta máquina y su nombre de MagicDNS, o vacío si no hay.
func Tailscale() (ip, nombre string) {
	ts, err := exec.LookPath("tailscale")
	if err != nil {
		ts = "/Applications/Tailscale.app/Contents/MacOS/Tailscale"
	}
	out, err := exec.Command(ts, "ip", "-4").Output()
	if err != nil {
		return "", ""
	}
	ip = strings.TrimSpace(strings.SplitN(string(out), "\n", 2)[0])
	if net.ParseIP(ip) == nil {
		return "", ""
	}
	if out, err := exec.Command(ts, "status", "--self", "--json").Output(); err == nil {
		var st struct{ Self struct{ DNSName string } }
		if json.Unmarshal(out, &st) == nil {
			nombre = strings.TrimSuffix(st.Self.DNSName, ".")
		}
	}
	return ip, nombre
}

// ---- El de afuera ---------------------------------------------------------------------------

// Vigilar es gwd -local: compila y arranca al hijo con los oyentes ya abiertos, y lo cambia o le
// pide recargar cuando cambia algo en raiz. hosts van a la guardia del hijo. No vuelve hasta que
// le llega Ctrl-C.
func Vigilar(raiz string, oyentes []net.Listener, hosts []string, memoria string) error {
	var archivos []*os.File
	for _, ln := range oyentes {
		f, err := ln.(*net.TCPListener).File()
		if err != nil {
			return err
		}
		archivos = append(archivos, f)
	}
	bin := filepath.Join(raiz, "servidor", ".bin", "gwd")
	v := &vigia{raiz: raiz, bin: bin, archivos: archivos, hosts: hosts, memoria: memoria}

	if !esArchivo(filepath.Join(raiz, rutaLanding, "index.html")) {
		v.landing()
	}
	if err := v.compilar(); err != nil {
		return err
	}
	if h := v.arrancar(); h != nil {
		v.cambiarA(h)
	}

	senal := make(chan os.Signal, 1)
	signal.Notify(senal, os.Interrupt, syscall.SIGTERM)
	antes := foto(raiz)
	tic := time.NewTicker(300 * time.Millisecond)
	defer tic.Stop()
	for {
		select {
		case <-senal:
			v.parar(v.actual)
			return nil
		case <-tic.C:
		}
		ahora := foto(raiz)
		cambios := diferencias(antes, ahora)
		if len(cambios) == 0 {
			continue
		}
		// Un editor puede escribir en varios pasos: se espera un momento y se vuelve a mirar.
		time.Sleep(150 * time.Millisecond)
		ahora = foto(raiz)
		cambios = append(cambios, diferencias(antes, ahora)...)
		antes = ahora
		clases := map[string]bool{}
		for _, c := range cambios {
			clases[clase(c)] = true
		}
		fmt.Fprintf(os.Stderr, "gwd: cambió %s\n", strings.Join(unicos(cambios), ", "))
		switch {
		case clases["go"]:
			if err := v.compilar(); err != nil {
				fmt.Fprintf(os.Stderr, "gwd: no compila; sigue el de antes\n")
				continue
			}
			// El de antes guarda la memoria y la congela, para que el nuevo siga desde ahí, y sigue
			// atendiendo hasta que el nuevo diga que está listo.
			v.guardar()
			if h := v.arrancar(); h != nil {
				v.cambiarA(h)
			} else {
				fmt.Fprintf(os.Stderr, "gwd: el nuevo no arrancó; sigue el de antes\n")
				if v.actual != nil {
					_, _ = io.WriteString(v.actual.entrada, "seguir\n")
				}
			}
		case clases["landing"]:
			v.landing()
			v.recargar()
		case clases["vista"]:
			v.recargar()
		}
	}
}

type vigia struct {
	raiz, bin string
	archivos  []*os.File
	hosts     []string
	memoria   string
	actual    *hijo
}

// lineaGuardado es lo que contesta un hijo cuando guardó su memoria.
const lineaGuardado = "gwd: guardado"

// hijo es un gwd arrancado por el de afuera.
type hijo struct {
	cmd      *exec.Cmd
	entrada  io.WriteCloser
	termino  chan struct{}
	guardado chan struct{} // un aviso por cada "gwd: guardado"
	parado   atomic.Bool   // se paró a propósito: que no avise que se cayó
}

func (v *vigia) compilar() error {
	fmt.Fprintln(os.Stderr, "gwd: compilando…")
	c := exec.Command(goBin(), "build", "-o", v.bin, "./cmd/gwd")
	c.Dir = filepath.Join(v.raiz, "servidor")
	c.Stdout, c.Stderr = os.Stderr, os.Stderr
	return c.Run()
}

// arrancar arranca un hijo y espera a que diga "gwd: listo". Si muere antes (una configuración
// que no carga) o tarda demasiado, da nil.
func (v *vigia) arrancar() *hijo {
	args := []string{"-hijo", fmt.Sprint(len(v.archivos)), "-repo", v.raiz}
	if len(v.hosts) > 0 {
		args = append(args, "-host", strings.Join(v.hosts, ","))
	}
	if v.memoria != "" {
		args = append(args, "-memoria", v.memoria)
	}
	c := exec.Command(v.bin, args...)
	c.ExtraFiles = v.archivos
	c.Stderr = os.Stderr
	salida, err := c.StdoutPipe()
	if err != nil {
		fmt.Fprintf(os.Stderr, "gwd: %v\n", err)
		return nil
	}
	entrada, err := c.StdinPipe()
	if err != nil {
		fmt.Fprintf(os.Stderr, "gwd: %v\n", err)
		return nil
	}
	if err := c.Start(); err != nil {
		fmt.Fprintf(os.Stderr, "gwd: no arranca: %v\n", err)
		return nil
	}
	h := &hijo{cmd: c, entrada: entrada, termino: make(chan struct{}), guardado: make(chan struct{}, 1)}
	listo := make(chan struct{})
	go func() {
		// Lo que escribe el hijo pasa tal cual; la línea "gwd: listo" dice que ya atiende.
		sc := bufio.NewScanner(salida)
		avisado := false
		for sc.Scan() {
			fmt.Println(sc.Text())
			if !avisado && sc.Text() == "gwd: listo" {
				avisado = true
				close(listo)
			}
			if sc.Text() == lineaGuardado {
				select {
				case h.guardado <- struct{}{}:
				default:
				}
			}
		}
	}()
	go func() {
		err := c.Wait()
		close(h.termino)
		if !h.parado.Load() {
			fmt.Fprintf(os.Stderr, "gwd: el servidor terminó (%v)\n", err)
		}
	}()
	select {
	case <-listo:
		return h
	case <-h.termino:
	case <-time.After(30 * time.Second):
		fmt.Fprintln(os.Stderr, "gwd: el nuevo no dijo que estaba listo en 30 s")
		v.parar(h)
	}
	return nil
}

// guardar le pide al hijo de ahora que guarde y congele la memoria, y espera a que diga que lo
// hizo: así el nuevo la lee como quedó.
func (v *vigia) guardar() {
	h := v.actual
	if h == nil {
		return
	}
	select { // un aviso viejo no cuenta
	case <-h.guardado:
	default:
	}
	if _, err := io.WriteString(h.entrada, "guardar\n"); err != nil {
		return
	}
	select {
	case <-h.guardado:
	case <-h.termino:
	case <-time.After(30 * time.Second):
		fmt.Fprintln(os.Stderr, "gwd: el de antes no guardó su memoria en 30 s; el nuevo arranca con la que hay")
	}
}

// cambiarA para al hijo de antes y deja a h.
func (v *vigia) cambiarA(h *hijo) {
	viejo := v.actual
	v.actual = h
	v.parar(viejo)
}

func (v *vigia) parar(h *hijo) {
	if h == nil {
		return
	}
	h.parado.Store(true)
	_ = h.entrada.Close()
	_ = h.cmd.Process.Signal(syscall.SIGTERM)
	select {
	case <-h.termino:
	case <-time.After(3 * time.Second):
		_ = h.cmd.Process.Kill()
		<-h.termino
	}
}

func (v *vigia) recargar() {
	if v.actual != nil {
		_, _ = io.WriteString(v.actual.entrada, "recarga\n")
	}
}

// landing corre pnpm build en landing/. Si falla, lo dice y sigue con lo que había.
func (v *vigia) landing() {
	pnpm, entorno, err := buscarPnpm()
	if err != nil {
		fmt.Fprintf(os.Stderr, "gwd: no puedo construir la landing: %v\n", err)
		return
	}
	dir := filepath.Join(v.raiz, "landing")
	pasos := [][]string{{"build"}}
	if _, err := os.Stat(filepath.Join(dir, "node_modules")); err != nil {
		pasos = [][]string{{"install", "--frozen-lockfile"}, {"build"}}
	}
	for _, p := range pasos {
		fmt.Fprintf(os.Stderr, "gwd: pnpm %s en landing/…\n", strings.Join(p, " "))
		c := exec.Command(pnpm, p...)
		c.Dir, c.Env = dir, entorno
		if out, err := c.CombinedOutput(); err != nil {
			fmt.Fprintf(os.Stderr, "%s\ngwd: pnpm %s falló (%v); sigue la landing de antes\n", out, p[0], err)
			return
		}
	}
}

// buscarPnpm encuentra pnpm y un node para correrlo: primero en el PATH; si no, pnpm en
// ~/Library/pnpm y node en la versión más nueva de ~/.nvm (nvm a veces solo existe como función
// del shell, que gwd no ve).
func buscarPnpm() (string, []string, error) {
	home, _ := os.UserHomeDir()
	pnpm, err := exec.LookPath("pnpm")
	if err != nil {
		pnpm = filepath.Join(home, "Library", "pnpm", "pnpm")
		if !esArchivo(pnpm) {
			return "", nil, fmt.Errorf("no encuentro pnpm en el PATH ni en ~/Library/pnpm; instálalo (corepack enable pnpm) o agrégalo al PATH")
		}
	}
	entorno := os.Environ()
	if _, err := exec.LookPath("node"); err != nil {
		versiones, _ := filepath.Glob(filepath.Join(home, ".nvm", "versions", "node", "v*", "bin", "node"))
		if len(versiones) == 0 {
			return "", nil, fmt.Errorf("no encuentro node en el PATH ni en ~/.nvm")
		}
		sort.Slice(versiones, func(i, j int) bool { return versionMenor(versiones[i], versiones[j]) })
		dir := filepath.Dir(versiones[len(versiones)-1])
		entorno = append(entorno, "PATH="+dir+string(os.PathListSeparator)+os.Getenv("PATH"))
	}
	return pnpm, entorno, nil
}

// versionMenor compara dos rutas .../vX.Y.Z/bin/node por su versión.
func versionMenor(a, b string) bool {
	num := func(p string) [3]int {
		var v [3]int
		fmt.Sscanf(filepath.Base(filepath.Dir(filepath.Dir(p))), "v%d.%d.%d", &v[0], &v[1], &v[2])
		return v
	}
	va, vb := num(a), num(b)
	for i := range va {
		if va[i] != vb[i] {
			return va[i] < vb[i]
		}
	}
	return false
}

func goBin() string {
	if g, err := exec.LookPath("go"); err == nil {
		return g
	}
	return filepath.Join(runtime.GOROOT(), "bin", "go")
}

// ---- Qué se mira ----------------------------------------------------------------------------

// foto da la hora y el tamaño de cada archivo que se mira.
func foto(raiz string) map[string]string {
	f := map[string]string{}
	anotar := func(p string, fi fs.FileInfo) {
		rel, _ := filepath.Rel(raiz, p)
		f[filepath.ToSlash(rel)] = fmt.Sprint(fi.ModTime().UnixNano(), fi.Size())
	}
	// Árboles enteros (Go, configuraciones, la landing).
	for _, d := range []string{"motor", "servidor", "demos/demo-01/sim", "demos/demo-02/sim", "demos/demo-03/sim", "landing/src", "landing/public"} {
		_ = filepath.WalkDir(filepath.Join(raiz, d), func(p string, e fs.DirEntry, err error) error {
			if err != nil {
				return nil
			}
			if e.IsDir() {
				switch e.Name() {
				case ".bin", "contenido", "node_modules", "dist":
					if p != filepath.Join(raiz, d) {
						return filepath.SkipDir
					}
				}
				return nil
			}
			if fi, err := e.Info(); err == nil {
				anotar(p, fi)
			}
			return nil
		})
	}
	// Solo el primer nivel: las vistas, motor/vista, el lugar de cada demo y la página de la landing.
	for _, d := range []string{"demos/demo-01/vista", "demos/demo-02/vista", "demos/demo-03/vista", "motor/vista", "demos/demo-01/contrato", "demos/demo-02/contrato", "demos/demo-03/contrato", "landing"} {
		es, _ := os.ReadDir(filepath.Join(raiz, d))
		for _, e := range es {
			if e.IsDir() {
				continue
			}
			if fi, err := e.Info(); err == nil {
				anotar(filepath.Join(raiz, d, e.Name()), fi)
			}
		}
	}
	return f
}

func diferencias(a, b map[string]string) []string {
	var d []string
	for k, v := range b {
		if a[k] != v {
			d = append(d, k)
		}
	}
	for k := range a {
		if _, ok := b[k]; !ok {
			d = append(d, k)
		}
	}
	return d
}

// clase dice qué hacer con un archivo que cambió: "go" (recompilar y reiniciar), "landing"
// (pnpm build y recargar), "vista" (recargar) o "" (nada).
func clase(rel string) string {
	switch {
	case strings.HasPrefix(rel, "landing/"):
		if strings.HasPrefix(rel, "landing/src/") || strings.HasPrefix(rel, "landing/public/") ||
			rel == "landing/index.html" || rel == "landing/package.json" || strings.HasPrefix(rel, "landing/vite.config.") {
			return "landing"
		}
		return ""
	case strings.HasPrefix(rel, "demos/demo-01/vista/"), strings.HasPrefix(rel, "demos/demo-02/vista/"), strings.HasPrefix(rel, "demos/demo-03/vista/"), strings.HasPrefix(rel, "motor/vista/"):
		return "vista"
	case strings.HasSuffix(rel, ".go"), strings.HasSuffix(rel, "/go.mod"), strings.HasSuffix(rel, ".json"):
		return "go"
	}
	return ""
}

func unicos(xs []string) []string {
	m := map[string]bool{}
	var u []string
	for _, x := range xs {
		if !m[x] {
			m[x] = true
			u = append(u, x)
		}
	}
	sort.Strings(u)
	return u
}

// ---- El hijo --------------------------------------------------------------------------------

// Oyentes toma los n oyentes que el de afuera le pasó (descriptores 3, 4...).
func Oyentes(n int) ([]net.Listener, error) {
	var ls []net.Listener
	for i := 0; i < n; i++ {
		f := os.NewFile(uintptr(3+i), fmt.Sprintf("oyente-%d", i))
		ln, err := net.FileListener(f)
		if err != nil {
			return nil, fmt.Errorf("oyente %d: %w", i, err)
		}
		_ = f.Close()
		ls = append(ls, ln)
	}
	return ls, nil
}

// EscucharAlDeAfuera lee la entrada: "recarga" recarga las páginas; "guardar" guarda la memoria
// de los mundos vivos y los congela (va a arrancar un hijo nuevo, que la lee), y contesta
// "gwd: guardado"; "seguir" los descongela (el nuevo no arrancó). Cuando la entrada se cierra (el
// de afuera terminó o cambió de hijo), el hijo guarda, si no está congelado, y sale.
func (s *Servidor) EscucharAlDeAfuera(r io.Reader) {
	sc := bufio.NewScanner(r)
	for sc.Scan() {
		switch strings.TrimSpace(sc.Text()) {
		case "recarga":
			s.Recargar()
		case "guardar":
			s.Congelar()
			fmt.Println(lineaGuardado)
		case "seguir":
			s.Descongelar()
		}
	}
	s.Cerrar()
	os.Exit(0)
}
