package servidor

import (
	"embed"
	"fmt"
	"io/fs"
)

// contenido es lo que el binario lleva dentro para mimir: lo copia juntar.sh antes de go build,
// con las rutas del repositorio. En el repositorio solo está .gitkeep.
//
//go:embed all:contenido
var contenido embed.FS

// Contenido da lo que el binario lleva dentro, o un error si se compiló sin correr juntar.sh.
func Contenido() (fs.FS, error) {
	sub, err := fs.Sub(contenido, "contenido")
	if err != nil {
		return nil, err
	}
	if _, err := fs.Stat(sub, rutaLanding+"/index.html"); err != nil {
		return nil, fmt.Errorf("este gwd no lleva el contenido dentro: corre servidor/juntar.sh antes de go build, o usa -local o -repo")
	}
	return sub, nil
}
