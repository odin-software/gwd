package servidor

// La memoria de los mundos vivos en disco (A-0009, encargo a-0014). El motor da y recibe la
// memoria; aquí se lee al arrancar y se escribe: aparte, y con un cambio de nombre al final, así
// que un corte a mitad no daña el archivo. Si un archivo está dañado, ese mundo no arranca y el
// archivo no se toca. Los mundos sin memoria (demos 1 y 2) no guardan nada.
//
// Dónde: en mimir, /var/lib/gwd/ (StateDirectory=gwd en gwd.service); en la Mac, .gwd/ en la raíz
// del repositorio, que git ignora y juntar.sh no copia.
//
// Cómo se llama (a-0015): <mundo>.snapshot.json. El respaldo diario de mimir copia y revisa todo
// *.snapshot.json de /var/lib/private (donde systemd pone el StateDirectory de un DynamicUser), y
// avisa de cualquier otro archivo, salvo *.snapshot.json.tmp: por eso el archivo aparte termina
// así, y nunca se confunde con una memoria.

import (
	"errors"
	"fmt"
	"io/fs"
	"log"
	"os"
	"path/filepath"
)

// leerMemoria lee el archivo de memoria de un mundo, o nil si no existe. Si no existe pero está
// el de su nombre viejo (antes de a-0015), lee ese: el primer guardado lo deja con el nombre nuevo
// y después borra el viejo (ver guardador).
func leerMemoria(dir, nombre, viejo string) ([]byte, error) {
	if dir == "" {
		return nil, nil
	}
	b, err := os.ReadFile(filepath.Join(dir, nombre))
	if errors.Is(err, fs.ErrNotExist) && viejo != "" {
		b, err = os.ReadFile(filepath.Join(dir, viejo))
		if err == nil {
			log.Printf("gwd: %s no está; leo la memoria de %s, y se guardará con el nombre nuevo", nombre, viejo)
		}
	}
	if errors.Is(err, fs.ErrNotExist) {
		return nil, nil
	}
	return b, err
}

// escribirMemoria escribe el archivo aparte y le cambia el nombre al final.
func escribirMemoria(dir, nombre string, b []byte) error {
	if err := os.MkdirAll(dir, 0o750); err != nil {
		return err
	}
	// .<azar>.<nombre>.tmp: termina en .snapshot.json.tmp, que el respaldo no toma.
	f, err := os.CreateTemp(dir, ".*."+nombre+".tmp")
	if err != nil {
		return err
	}
	tmp := f.Name()
	defer os.Remove(tmp) // si el cambio de nombre salió bien, ya no existe
	if _, err := f.Write(b); err != nil {
		f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	if err := os.Rename(tmp, filepath.Join(dir, nombre)); err != nil {
		return err
	}
	// Que el cambio de nombre también quede en el disco.
	d, err := os.Open(dir)
	if err != nil {
		return err
	}
	defer d.Close()
	return d.Sync()
}

// guardador da la función que guarda la memoria de un mundo y anota en el registro si falla.
// Después del primer guardado que sale bien, borra el archivo de nombre viejo, si queda. Se llama
// siempre en fila (con el candado del mundo), así que no hace falta otro candado.
func guardador(dir, nombre, viejo string) func([]byte) {
	if dir == "" {
		return nil
	}
	sinViejo := viejo == ""
	return func(b []byte) {
		if err := escribirMemoria(dir, nombre, b); err != nil {
			log.Printf("gwd: no pude guardar la memoria de %s: %v", nombre, err)
			return
		}
		if sinViejo {
			return
		}
		sinViejo = true
		err := os.Remove(filepath.Join(dir, viejo))
		switch {
		case err == nil:
			log.Printf("gwd: la memoria ya va en %s; borré %s", nombre, viejo)
		case !errors.Is(err, fs.ErrNotExist):
			log.Printf("gwd: no pude borrar %s (la memoria ya va en %s): %v", viejo, nombre, err)
		}
	}
}

// MemoriaPorDefecto es dónde va la memoria: en local, .gwd/ en la raíz del repositorio; en
// público, /var/lib/gwd.
func MemoriaPorDefecto(local bool, raiz string) string {
	if local {
		return filepath.Join(raiz, ".gwd")
	}
	return "/var/lib/gwd"
}

func errorDeMundo(nombre string, err error) error {
	return fmt.Errorf("%s no arranca y su memoria queda como está: %w", nombre, err)
}
