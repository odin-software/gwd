"""Estudio privado de lectura. Solo GET y solo recursos de las vistas."""
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from http.client import HTTPConnection
from urllib.parse import urlsplit
from threading import Thread
import mimetypes, os, re

base=Path(__file__).resolve().parent
raiz=base.parents[4]
landing=Path(os.getenv('GWD_LANDING',raiz/'landing'))
modulos=Path(os.getenv('GWD_THREE',base/'three'))
estudio={'inicio.js','inicio.css','mundos.html','mundos.js','mundos.css','mundo-1.jpg','mundo-2.jpg','mundo-3.jpg','index.html','estilo.css','lectura.js','diagramas.js','marca.html','marca.js','sistemas.js','marcas.css','a.svg','b.svg','c.svg'}
three={'three.module.js','controls/OrbitControls.js','utils/BufferGeometryUtils.js','geometries/ConvexGeometry.js','math/ConvexHull.js'}

class Vista(BaseHTTPRequestHandler):
    def enviar(self,contenido,tipo):
        self.send_response(200)
        self.send_header('Content-Type',tipo)
        self.send_header('Content-Length',str(len(contenido)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(contenido)

    def archivo(self,f):
        self.enviar(f.read_bytes(),mimetypes.guess_type(f.name)[0] or 'application/octet-stream')

    def datos(self):
        conexion=HTTPConnection('127.0.0.1',8120,timeout=25)
        try:
            conexion.request('GET',self.path)
            r=conexion.getresponse()
            if r.status!=200:return self.send_error(r.status)
            if urlsplit(self.path).path.endswith('/flujo'):
                self.send_response(200)
                self.send_header('Content-Type','text/event-stream')
                self.send_header('Cache-Control','no-cache')
                self.end_headers()
                while linea:=r.readline():
                    self.wfile.write(linea)
            else:self.enviar(r.read(),r.getheader('Content-Type'))
        finally:conexion.close()

    def inicio(self):
        # Adaptación de navegación exclusiva del estudio. No escribe en landing.
        html=(landing/'dist/index.html').read_text()
        html=re.sub(r'<link rel="icon" [^>]+>', '<link rel="icon" href="/c.svg">',html)
        html=html.replace('</head>', '<link rel="stylesheet" href="/inicio.css"></head>')
        html=html.replace('aria-label="GWD, volver arriba">GWD', 'aria-label="GWD, volver arriba"><img alt="" src="/c.svg">GWD')
        html=html.replace('<nav class="nav__links" aria-label="Secciones">','<nav class="nav__links" aria-label="Secciones"><button id="menu" aria-expanded="false" aria-controls="secciones">Menú</button><div id="secciones">')
        html=html.replace('</nav>','</div></nav>',1)
        html=html.replace('</body>','<script src="/inicio.js"></script></body>')
        html=html.replace('</nav>', '<a class="entrada" href="/mundos.html">Explorar mundos ↗</a></nav>',1)
        for n in [1,2,3]:
            html=html.replace(f'href="/demos/demo-{n}/"',f'href="/?m={n}"')
        html=html.replace('<div class="demos">','<div class="demos"><a class="entrada" href="/mundos.html">Ver todos los mundos ↗</a>',1)
        self.enviar(html.encode(),'text/html; charset=utf-8')

    def do_GET(self):
        ruta=urlsplit(self.path).path
        try:
            if ruta=='/inicio.html':return self.inicio()
            if re.fullmatch(r'/assets/[a-zA-Z0-9_-]+[.](css|js|woff2)',ruta):
                return self.archivo(landing/'dist'/ruta[1:])
            if ruta=='/':ruta='/index.html'
            if ruta[1:] in estudio:return self.archivo(base/ruta[1:])
            if ruta.startswith('/lib/') and ruta[5:] in three:return self.archivo(modulos/ruta[5:])
            if ruta in ['/geist.woff2','/geist-mono.woff2']:
                nombre=Path(ruta).stem
                return self.archivo(landing/'node_modules/@fontsource-variable'/nombre/'files'/(nombre+'-latin-wght-normal.woff2'))
            if re.fullmatch(r'/motor/vista/(cielo|cortina|rumbos|nubes)\.js',ruta):
                return self.archivo(raiz/ruta[1:])
            m=re.fullmatch(r'/demos/demo-([123])/([a-z0-9.-]*)',ruta)
            if not m:return self.send_error(404)
            n,nombre=m.groups()
            if nombre in ['estado','flujo','lugar.json'] or (n=='1' and nombre in ['dia','dia-cerca']):
                return self.datos()
            carpeta=raiz/f'demos/demo-0{n}/vista'
            if not nombre:
                html=(carpeta/'index.html').read_text()
                if all((modulos/f).is_file() for f in three):
                    for sub in ['build','examples/jsm']:
                        html=html.replace(f'https://cdn.jsdelivr.net/npm/three@0.170.0/{sub}/','/lib/')
                html=html.replace('</head>','<style>body>:not(canvas){display:none!important}</style></head>')
                return self.enviar(html.encode(),'text/html; charset=utf-8')
            if not re.fullmatch(r'[a-z0-9-]+\.(js|css)',nombre):return self.send_error(404)
            if nombre=='main.js':
                # Solo la copia de lectura tiene acceso a la proyección de cada sitio.
                js=(carpeta/nombre).read_text()
                if n!='1':js+='''\nconst proyectar=p=>{
                  const v=p.clone().project(camara);
                  return [50*(1+v.x),50*(1-v.y),v.z];
                };\n'''
                if n=='2':js+='window.posiciones=()=>Object.fromEntries(Object.entries(partes.cosas).map(([id,c])=>[id,proyectar(c.punto)]));'
                if n=='3':js+='''
                  window.posiciones=()=>{
                    const sitios={};
                    for(const c of lugar.cosas){
                      const [e,z]=c.posicion;
                      const p=c.junto_al_agua?sitioDe(c.nombre,0,1):new THREE.Vector3(-e,altura(-e,z),z);
                      sitios[c.nombre]=proyectar(p);
                    }
                    for(const [id,v] of entes){
                      if(!v.meta||!v.malla.visible)continue;
                      const p=v.malla.position.clone();
                      p.y+=v.altura+(v.alza||0)*v.malla.scale.x*.01;
                      sitios[id]=proyectar(p);
                    }
                    return sitios;
                  };
                '''
                return self.enviar(js.encode(),'text/javascript; charset=utf-8')
            return self.archivo(carpeta/nombre)
        except (BrokenPipeError,ConnectionResetError):pass
        except FileNotFoundError:self.send_error(404)
        except OSError:self.send_error(503)

ThreadingHTTPServer.request_queue_size=64
servidores=[ThreadingHTTPServer((ip,8140),Vista) for ip in ('127.0.0.1',os.environ['GWD_TAILSCALE'])]
Thread(target=servidores[0].serve_forever,daemon=True).start()
servidores[1].serve_forever()
