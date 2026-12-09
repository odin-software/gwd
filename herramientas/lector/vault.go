package main

import (
	"errors"
	"io"
	"io/fs"
	"os"
	"path"
	"sort"
	"strings"
)

// Vault da acceso de solo lectura a la carpeta del vault. Todo pasa por os.Root, que no deja
// salir de la carpeta ni con ".." ni con un enlace simbólico que apunte afuera.
type Vault struct {
	root *os.Root
}

// AbrirVault abre la carpeta del vault.
func AbrirVault(carpeta string) (*Vault, error) {
	r, err := os.OpenRoot(carpeta)
	if err != nil {
		return nil, err
	}
	return &Vault{root: r}, nil
}

var errRutaNoPermitida = errors.New("ruta no permitida")

// limpiar convierte una ruta pedida (con / y relativa a la raíz del vault) en una ruta limpia.
// Rechaza lo que sale del vault ("..") y lo que esconde Obsidian: toda carpeta o archivo que
// empieza con punto (.obsidian, .trash, .git). La ruta vacía es la raíz.
func limpiar(ruta string) (string, error) {
	if strings.ContainsAny(ruta, "\x00\\") {
		return "", errRutaNoPermitida
	}
	for _, seg := range strings.Split(ruta, "/") {
		if strings.HasPrefix(seg, ".") {
			return "", errRutaNoPermitida
		}
	}
	limpia := strings.TrimPrefix(path.Clean("/"+ruta), "/")
	return limpia, nil
}

// Leer devuelve el contenido de un archivo regular del vault.
func (v *Vault) Leer(ruta string) ([]byte, error) {
	f, err := v.Abrir(ruta)
	if err != nil {
		return nil, err
	}
	defer f.Close()
	return io.ReadAll(f)
}

// Abrir abre un archivo regular del vault (no una carpeta).
func (v *Vault) Abrir(ruta string) (*os.File, error) {
	limpia, err := limpiar(ruta)
	if err != nil {
		return nil, err
	}
	if limpia == "" {
		return nil, fs.ErrNotExist
	}
	if err := v.sinEnlaces(limpia); err != nil {
		return nil, err
	}
	f, err := v.root.Open(limpia)
	if err != nil {
		return nil, err
	}
	info, err := f.Stat()
	if err != nil || !info.Mode().IsRegular() {
		f.Close()
		return nil, fs.ErrNotExist
	}
	return f, nil
}

// EsCarpeta dice si la ruta es una carpeta visible del vault.
func (v *Vault) EsCarpeta(ruta string) bool {
	limpia, err := limpiar(ruta)
	if err != nil {
		return false
	}
	if limpia == "" {
		return true
	}
	if v.sinEnlaces(limpia) != nil {
		return false
	}
	info, err := v.root.Stat(limpia)
	return err == nil && info.IsDir()
}

// sinEnlaces rechaza la ruta si alguno de sus tramos es un enlace simbólico, aunque apunte
// dentro del vault: así un enlace a .obsidian no la deja ver, como tampoco la ve el índice.
func (v *Vault) sinEnlaces(limpia string) error {
	segs := strings.Split(limpia, "/")
	for i := range segs {
		info, err := v.root.Lstat(strings.Join(segs[:i+1], "/"))
		if err != nil {
			return err
		}
		if info.Mode()&fs.ModeSymlink != 0 {
			return errRutaNoPermitida
		}
	}
	return nil
}

// Indice es la lista de archivos del vault en un momento. Se arma en cada pedido: el vault
// tiene unos cientos de archivos y recorrerlo toma milisegundos, así que una nota recién
// escrita se encuentra al recargar.
type Indice struct {
	Archivos  []string            // rutas relativas, con /, en orden
	porNombre map[string][]string // nombre de archivo en minúsculas → rutas
	porRuta   map[string]string   // ruta en minúsculas → ruta
}

// Indice recorre el vault. Salta lo que empieza con punto y los enlaces simbólicos.
func (v *Vault) Indice() (*Indice, error) {
	ix := &Indice{porNombre: map[string][]string{}, porRuta: map[string]string{}}
	err := fs.WalkDir(v.root.FS(), ".", func(p string, d fs.DirEntry, err error) error {
		if err != nil {
			return nil // una carpeta que no se puede leer no tumba el índice
		}
		if p == "." {
			return nil
		}
		if strings.HasPrefix(d.Name(), ".") {
			if d.IsDir() {
				return fs.SkipDir
			}
			return nil
		}
		if d.Type()&fs.ModeSymlink != 0 || !d.Type().IsRegular() {
			return nil
		}
		ix.agregar(p)
		return nil
	})
	if err != nil {
		return nil, err
	}
	sort.Strings(ix.Archivos)
	return ix, nil
}

func (ix *Indice) agregar(p string) {
	ix.Archivos = append(ix.Archivos, p)
	nombre := strings.ToLower(path.Base(p))
	ix.porNombre[nombre] = append(ix.porNombre[nombre], p)
	ix.porRuta[strings.ToLower(p)] = p
}

// Existe dice si hay un archivo con esa ruta (sin mirar mayúsculas, como en macOS) y da la
// ruta como está escrita en disco.
func (ix *Indice) Existe(ruta string) (string, bool) {
	r, ok := ix.porRuta[strings.ToLower(ruta)]
	return r, ok
}

// Resolver busca el archivo al que apunta un enlace de Obsidian (lo que va entre [[ y ]], sin
// el #encabezado ni el |texto), escrito en la nota desde.
//
// Como Obsidian: [[nombre]] es nombre.md; [[foto.jpg]] es ese archivo. Se busca por nombre en
// todo el vault. Si el enlace trae carpetas ([[fuentes/nota]]), vale la ruta desde la raíz,
// luego desde la carpeta de la nota, luego cualquier ruta que termine así.
//
// Si hay varios archivos con el mismo nombre: gana el de la misma carpeta que la nota; si no,
// el de ruta más corta (menos carpetas); si empatan, el primero en orden alfabético.
func (ix *Indice) Resolver(enlace, desde string) (string, bool) {
	enlace = strings.TrimSpace(enlace)
	enlace = strings.TrimPrefix(enlace, "/")
	if enlace == "" {
		return "", false
	}
	nombres := []string{enlace + ".md", enlace}
	if strings.HasSuffix(strings.ToLower(enlace), ".md") {
		nombres = []string{enlace}
	}
	carpeta := path.Dir(desde)
	for _, n := range nombres {
		if !strings.Contains(n, "/") {
			if r, ok := ix.elegir(ix.porNombre[strings.ToLower(n)], carpeta); ok {
				return r, true
			}
			continue
		}
		if r, ok := ix.Existe(path.Clean(n)); ok {
			return r, true
		}
		if r, ok := ix.Existe(path.Join(carpeta, n)); ok && !strings.HasPrefix(path.Join(carpeta, n), "..") {
			return r, true
		}
		var cands []string
		sufijo := "/" + strings.ToLower(path.Clean(n))
		for _, a := range ix.Archivos {
			if strings.HasSuffix(strings.ToLower(a), sufijo) {
				cands = append(cands, a)
			}
		}
		if r, ok := ix.elegir(cands, carpeta); ok {
			return r, true
		}
	}
	return "", false
}

func (ix *Indice) elegir(cands []string, carpeta string) (string, bool) {
	switch len(cands) {
	case 0:
		return "", false
	case 1:
		return cands[0], true
	}
	for _, c := range cands {
		if path.Dir(c) == carpeta {
			return c, true
		}
	}
	mejor := cands[0]
	for _, c := range cands[1:] {
		nc, nm := strings.Count(c, "/"), strings.Count(mejor, "/")
		if nc < nm || (nc == nm && c < mejor) {
			mejor = c
		}
	}
	return mejor, true
}

// Nombre es el nombre de una nota sin carpeta ni .md.
func Nombre(ruta string) string {
	return SinMD(path.Base(ruta))
}

// SinMD quita la extensión .md, escrita como sea (.md, .MD, .Md).
func SinMD(ruta string) string {
	if strings.HasSuffix(strings.ToLower(ruta), ".md") {
		return ruta[:len(ruta)-3]
	}
	return ruta
}

// URLDe es la dirección estable de una nota: /n/<ruta sin .md>. Un archivo que no es nota
// va por /f/.
func URLDe(ruta string) string {
	if strings.HasSuffix(strings.ToLower(ruta), ".md") {
		return "/n/" + ruta[:len(ruta)-3]
	}
	return "/f/" + ruta
}
