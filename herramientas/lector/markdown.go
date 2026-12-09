package main

import (
	"bytes"
	"html/template"
	"net/url"
	"path"
	"regexp"
	"strconv"
	"strings"
	"unicode"

	"github.com/yuin/goldmark"
	"github.com/yuin/goldmark/ast"
	"github.com/yuin/goldmark/extension"
	"github.com/yuin/goldmark/parser"
	"github.com/yuin/goldmark/renderer"
	"github.com/yuin/goldmark/text"
	"github.com/yuin/goldmark/util"
)

// Nota es una nota lista para mostrar.
type Nota struct {
	Ruta        string
	Titulo      string
	Propiedades []Propiedad // el frontmatter, que se muestra plegado
	HTML        template.HTML
}

// Propiedad es una línea del frontmatter.
type Propiedad struct{ Clave, Valor string }

var claveDocumento = parser.NewContextKey() // la ruta de la nota que se está pintando
var claveIndice = parser.NewContextKey()

var md = goldmark.New(
	goldmark.WithExtensions(extension.GFM, extension.Footnote),
	goldmark.WithParserOptions(
		parser.WithAutoHeadingID(),
		parser.WithInlineParsers(util.Prioritized(&enlaceObsidian{}, 199)),
		parser.WithASTTransformers(util.Prioritized(&enlacesRelativos{}, 100)),
	),
	// Las notas traen HTML suelto (sobre todo <br> en tablas), como lo permite Obsidian. Pasa
	// solo una lista corta de etiquetas (ver sanearHTML); lo demás se ve como texto.
	goldmark.WithRendererOptions(renderer.WithNodeRenderers(util.Prioritized(&htmlSuelto{}, 100))),
)

// Pintar convierte el texto de una nota en HTML. ruta es la de la nota dentro del vault.
func Pintar(fuente []byte, ruta string, ix *Indice) Nota {
	props, cuerpo := separarFrontmatter(fuente)
	pc := parser.NewContext(parser.WithIDs(&ids{usados: map[string]int{}}))
	pc.Set(claveDocumento, ruta)
	pc.Set(claveIndice, ix)
	var b bytes.Buffer
	if err := md.Convert(cuerpo, &b, parser.WithContext(pc)); err != nil {
		b.Reset()
		b.WriteString("<pre>" + template.HTMLEscapeString(string(cuerpo)) + "</pre>")
	}
	salida := envolverTablas(b.String())
	return Nota{Ruta: ruta, Titulo: tituloDe(cuerpo, props, ruta), Propiedades: props, HTML: template.HTML(salida)}
}

// envolverTablas mete cada tabla en un div que se desliza de lado en un celular.
func envolverTablas(s string) string {
	s = strings.ReplaceAll(s, "<table>", `<div class="tabla"><table>`)
	return strings.ReplaceAll(s, "</table>", "</table></div>")
}

// separarFrontmatter quita el bloque --- del principio y lo devuelve como propiedades.
func separarFrontmatter(fuente []byte) ([]Propiedad, []byte) {
	s := string(fuente)
	s = strings.TrimPrefix(s, "\ufeff")
	if !strings.HasPrefix(s, "---\n") && !strings.HasPrefix(s, "---\r\n") {
		return nil, fuente
	}
	resto := s[strings.Index(s, "\n")+1:]
	var props []Propiedad
	for {
		i := strings.Index(resto, "\n")
		linea := resto
		if i >= 0 {
			linea = resto[:i]
		}
		if strings.TrimRight(linea, "\r ") == "---" {
			if i < 0 {
				return props, nil
			}
			return props, []byte(resto[i+1:])
		}
		if i < 0 {
			return nil, fuente // nunca se cerró: no era frontmatter
		}
		linea = strings.TrimRight(linea, "\r")
		if strings.TrimSpace(linea) != "" {
			if k, v, ok := strings.Cut(linea, ":"); ok && !strings.HasPrefix(linea, " ") && !strings.HasPrefix(linea, "-") {
				props = append(props, Propiedad{Clave: strings.TrimSpace(k), Valor: strings.TrimSpace(v)})
			} else if len(props) > 0 {
				// listas y valores de varias líneas: se pegan al valor anterior
				p := &props[len(props)-1]
				p.Valor = strings.TrimSpace(p.Valor + " " + strings.TrimSpace(linea))
			}
		}
		resto = resto[i+1:]
	}
}

var reTitulo = regexp.MustCompile(`(?m)^# +(.+?)\s*#*\s*$`)

func tituloDe(cuerpo []byte, props []Propiedad, ruta string) string {
	if m := reTitulo.FindSubmatch(cuerpo); m != nil {
		return string(m[1])
	}
	for _, p := range props {
		if strings.EqualFold(p.Clave, "title") || strings.EqualFold(p.Clave, "titulo") {
			return strings.Trim(p.Valor, `"'`)
		}
	}
	return Nombre(ruta)
}

// Ancla convierte el texto de un encabezado en el id que lleva en la página. Se usa igual al
// pintar el encabezado y al pintar un enlace [[nota#encabezado]], así que siempre coinciden.
func Ancla(texto string) string {
	var b strings.Builder
	guion := false
	for _, r := range strings.ToLower(strings.TrimSpace(texto)) {
		switch {
		case unicode.IsLetter(r) || unicode.IsDigit(r):
			b.WriteRune(r)
			guion = false
		case unicode.IsSpace(r) || r == '-' || r == '_':
			if !guion && b.Len() > 0 {
				b.WriteByte('-')
				guion = true
			}
		}
	}
	return strings.TrimSuffix(b.String(), "-")
}

// ids da a cada encabezado su ancla (ver Ancla); si se repite, le pone -1, -2…
type ids struct{ usados map[string]int }

func (x *ids) Generate(valor []byte, _ ast.NodeKind) []byte {
	a := Ancla(string(valor))
	if a == "" {
		a = "seccion"
	}
	n := x.usados[a]
	x.usados[a] = n + 1
	if n > 0 {
		a += "-" + strconv.Itoa(n)
	}
	return []byte(a)
}

func (x *ids) Put(valor []byte) { x.usados[string(valor)]++ }

// ---- [[enlaces]] y ![[incrustados]] de Obsidian --------------------------------------------

type enlaceObsidian struct{}

func (*enlaceObsidian) Trigger() []byte { return []byte{'[', '!'} }

var extensionesImagen = map[string]bool{
	".png": true, ".jpg": true, ".jpeg": true, ".gif": true, ".webp": true, ".svg": true,
	".avif": true, ".bmp": true,
}

var reTamano = regexp.MustCompile(`^(\d+)(?:x(\d+))?$`)

func (*enlaceObsidian) Parse(parent ast.Node, block text.Reader, pc parser.Context) ast.Node {
	linea, _ := block.PeekLine()
	incrustado := false
	inicio := 2
	switch {
	case bytes.HasPrefix(linea, []byte("![[")):
		incrustado, inicio = true, 3
	case bytes.HasPrefix(linea, []byte("[[")):
	default:
		return nil
	}
	fin := bytes.Index(linea[inicio:], []byte("]]"))
	if fin < 0 {
		return nil
	}
	dentro := string(linea[inicio : inicio+fin])
	if strings.TrimSpace(dentro) == "" || strings.Contains(dentro, "[[") {
		return nil
	}
	block.Advance(inicio + fin + 2)

	// destino#encabezado|texto. En una tabla el | va escrito \|.
	destino, alias, conAlias := strings.Cut(dentro, "|")
	destino = strings.TrimSuffix(destino, `\`)
	destino, encabezado, _ := strings.Cut(destino, "#")
	destino = strings.TrimSpace(destino)
	encabezado = strings.TrimSpace(encabezado)

	desde, _ := pc.Get(claveDocumento).(string)
	ix, _ := pc.Get(claveIndice).(*Indice)

	var ruta string
	encontrado := false
	if destino == "" {
		ruta, encontrado = desde, true // [[#encabezado]] dentro de la misma nota
	} else if ix != nil {
		ruta, encontrado = ix.Resolver(destino, desde)
	}

	if incrustado && encontrado && extensionesImagen[strings.ToLower(path.Ext(ruta))] {
		l := ast.NewLink()
		l.Destination = []byte(URLDe(ruta))
		alt := Nombre(ruta)
		img := ast.NewImage(l)
		if conAlias {
			if m := reTamano.FindStringSubmatch(strings.TrimSpace(alias)); m != nil {
				img.SetAttributeString("width", []byte(m[1]))
				if m[2] != "" {
					img.SetAttributeString("height", []byte(m[2]))
				}
			} else if strings.TrimSpace(alias) != "" {
				alt = strings.TrimSpace(alias)
			}
		}
		img.AppendChild(img, textoCrudo(alt))
		img.SetAttributeString("loading", []byte("lazy"))
		return img
	}

	l := ast.NewLink()
	visible := strings.TrimSpace(alias)
	if !conAlias || visible == "" {
		// Sin texto, como Obsidian: "nota", "nota › encabezado" o solo "encabezado".
		switch {
		case encabezado == "":
			visible = destino
		case destino == "":
			visible = encabezado
		default:
			visible = destino + " › " + encabezado
		}
	}
	if encontrado {
		dest := URLDe(ruta)
		if destino == "" {
			dest = ""
		}
		if encabezado != "" {
			dest += "#" + Ancla(encabezado)
		}
		l.Destination = []byte(dest)
		l.SetAttributeString("class", []byte("interno"))
	} else {
		// Como Obsidian: el enlace a una nota que no existe se ve, pero apagado. Lleva a la
		// búsqueda por ese nombre.
		l.Destination = []byte("/buscar?q=" + url.QueryEscape(destino))
		l.SetAttributeString("class", []byte("roto"))
	}
	if incrustado {
		// ![[otra-nota]] no se incrusta: queda como un enlace marcado.
		l.SetAttributeString("class", []byte("incrustado"))
		visible = "↳ " + visible
	}
	l.AppendChild(l, textoCrudo(visible))
	return l
}

func textoCrudo(s string) *ast.String {
	t := ast.NewString([]byte(s))
	t.SetRaw(true)
	return t
}

// ---- enlaces e imágenes de markdown con rutas relativas -------------------------------------

type enlacesRelativos struct{}

var reEsquema = regexp.MustCompile(`^[a-zA-Z][a-zA-Z0-9+.-]*:`)

func (*enlacesRelativos) Transform(doc *ast.Document, _ text.Reader, pc parser.Context) {
	desde, _ := pc.Get(claveDocumento).(string)
	ix, _ := pc.Get(claveIndice).(*Indice)
	if ix == nil {
		return
	}
	_ = ast.Walk(doc, func(n ast.Node, entrando bool) (ast.WalkStatus, error) {
		if !entrando {
			return ast.WalkContinue, nil
		}
		var dest *[]byte
		switch x := n.(type) {
		case *ast.Link:
			if c, ok := x.AttributeString("class"); ok && c != nil {
				return ast.WalkContinue, nil // ya es de Obsidian
			}
			dest = &x.Destination
		case *ast.Image:
			if strings.HasPrefix(string(x.Destination), "/f/") {
				return ast.WalkContinue, nil
			}
			dest = &x.Destination
		default:
			return ast.WalkContinue, nil
		}
		if nuevo, ok := resolverRelativo(string(*dest), desde, ix); ok {
			*dest = []byte(nuevo)
		}
		return ast.WalkContinue, nil
	})
}

// resolverRelativo cambia el destino de un enlace de markdown ([texto](otra.md),
// ![](../recursos/foto.jpg)) por la dirección del lector. Deja quietos los enlaces a otros
// sitios, a anclas de la misma página y los absolutos.
func resolverRelativo(dest, desde string, ix *Indice) (string, bool) {
	if dest == "" || strings.HasPrefix(dest, "#") || strings.HasPrefix(dest, "/") || reEsquema.MatchString(dest) {
		return "", false
	}
	destino, ancla, _ := strings.Cut(dest, "#")
	if d, err := url.PathUnescape(destino); err == nil {
		destino = d
	}
	var ruta string
	ok := false
	completa := path.Join(path.Dir(desde), destino)
	if !strings.HasPrefix(completa, "..") {
		ruta, ok = ix.Existe(completa)
		if !ok && !strings.HasSuffix(strings.ToLower(completa), ".md") {
			ruta, ok = ix.Existe(completa + ".md")
		}
	}
	if !ok {
		ruta, ok = ix.Resolver(destino, desde)
	}
	if !ok {
		return "", false
	}
	nuevo := URLDe(ruta)
	if ancla != "" {
		if a, err := url.PathUnescape(ancla); err == nil {
			ancla = a
		}
		nuevo += "#" + Ancla(ancla)
	}
	return nuevo, true
}

// ---- HTML suelto dentro de las notas ---------------------------------------------------------

// htmlSuelto pinta el HTML que traen las notas, pasándolo por sanearHTML.
type htmlSuelto struct{}

func (*htmlSuelto) RegisterFuncs(reg renderer.NodeRendererFuncRegisterer) {
	reg.Register(ast.KindRawHTML, func(w util.BufWriter, fuente []byte, n ast.Node, entrando bool) (ast.WalkStatus, error) {
		if entrando {
			var b strings.Builder
			segs := n.(*ast.RawHTML).Segments
			for i := 0; i < segs.Len(); i++ {
				s := segs.At(i)
				b.Write(s.Value(fuente))
			}
			_, _ = w.WriteString(sanearHTML(b.String()))
		}
		return ast.WalkSkipChildren, nil
	})
	reg.Register(ast.KindHTMLBlock, func(w util.BufWriter, fuente []byte, n ast.Node, entrando bool) (ast.WalkStatus, error) {
		if entrando {
			bloque := n.(*ast.HTMLBlock)
			var b strings.Builder
			for i := 0; i < bloque.Lines().Len(); i++ {
				s := bloque.Lines().At(i)
				b.Write(s.Value(fuente))
			}
			if bloque.HasClosure() {
				b.Write(bloque.ClosureLine.Value(fuente))
			}
			_, _ = w.WriteString(sanearHTML(b.String()))
		}
		return ast.WalkSkipChildren, nil
	})
}

// etiquetasPermitidas son las únicas etiquetas de HTML que una nota puede traer. Las que podrían
// llevarse la página a otro lado o cargar algo (meta, base, link, iframe, object, embed, form,
// script, style…) no están: salen escritas como texto.
var etiquetasPermitidas = map[string]bool{
	"br": true, "sup": true, "sub": true, "details": true, "summary": true, "kbd": true,
	"span": true, "div": true, "img": true, "b": true, "i": true, "u": true, "s": true,
	"em": true, "strong": true, "small": true, "mark": true, "abbr": true, "del": true,
	"ins": true, "p": true, "hr": true, "code": true, "pre": true, "ul": true, "ol": true,
	"li": true, "blockquote": true, "figure": true, "figcaption": true, "center": true,
}

var (
	reComentarioHTML = regexp.MustCompile(`(?s)<!--.*?-->`)
	reEtiqueta       = regexp.MustCompile(`</?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>?`)
)

// sanearHTML quita los comentarios (Obsidian no los muestra) y escapa toda etiqueta que no esté
// en la lista. Los atributos de las permitidas no corren nada: la página no deja correr scripts
// ni cargar imágenes de afuera.
func sanearHTML(s string) string {
	s = reComentarioHTML.ReplaceAllString(s, "")
	return reEtiqueta.ReplaceAllStringFunc(s, func(t string) string {
		nombre := strings.ToLower(reEtiqueta.FindStringSubmatch(t)[1])
		if etiquetasPermitidas[nombre] && strings.HasSuffix(t, ">") {
			return t
		}
		return template.HTMLEscapeString(t)
	})
}
