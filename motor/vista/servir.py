#!/usr/bin/env python3
"""Sirve la vista de un demo, para mirarla en el navegador.

    python3 motor/vista/servir.py <carpeta-del-demo> <puerto>

Sirve dos cosas y nada más:
  /              -> la carpeta del demo (p. ej. demos/demo-02: su vista/ y su contrato/)
  /motor/vista/  -> las piezas de vista del motor (A-0002)
Nunca la raíz del repositorio: el vault no se expone (encargo a-0002).

Escucha en 127.0.0.1 y, si hay Tailscale, también en la dirección de Tailscale de esta
máquina (D-0018). Nunca en 0.0.0.0: el repositorio es privado.
"""
import functools
import http.server
import json
import os
import subprocess
import sys
import threading

MOTOR = os.path.realpath(os.path.dirname(os.path.abspath(__file__)))
PREFIJO = '/motor/vista/'


class Manejador(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, raiz, **kwargs):
        self.raiz = raiz
        super().__init__(*args, directory=raiz, **kwargs)

    def translate_path(self, path):
        ruta = path.split('?', 1)[0].split('#', 1)[0]
        if ruta.startswith(PREFIJO):
            base, resto = MOTOR, ruta[len(PREFIJO):]
        else:
            base, resto = self.raiz, ruta
        # SimpleHTTPRequestHandler ya quita los '..'; además se comprueba que el archivo
        # quede dentro de su base, por si un enlace simbólico apunta afuera.
        self.directory = base
        traducida = super().translate_path('/' + resto)
        real = os.path.realpath(traducida)
        if real != base and not real.startswith(base + os.sep):
            return os.path.join(base, '__fuera__')
        return traducida

    def log_message(self, *args):
        pass


def direccion_de_tailscale():
    for ts in ('tailscale', '/Applications/Tailscale.app/Contents/MacOS/Tailscale'):
        try:
            ip = subprocess.run([ts, 'ip', '-4'], capture_output=True, text=True, timeout=5).stdout.split()
            estado = json.loads(subprocess.run([ts, 'status', '--self', '--json'], capture_output=True, text=True, timeout=5).stdout)
            nombre = estado.get('Self', {}).get('DNSName', '').rstrip('.')
            if ip:
                return ip[0], nombre
        except (OSError, ValueError, subprocess.SubprocessError):
            continue
    return None, None


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    raiz = os.path.realpath(sys.argv[1])
    puerto = int(sys.argv[2])
    manejador = functools.partial(Manejador, raiz=raiz)
    servidores = [http.server.ThreadingHTTPServer(('127.0.0.1', puerto), manejador)]
    ip, nombre = direccion_de_tailscale()
    if ip:
        servidores.append(http.server.ThreadingHTTPServer((ip, puerto), manejador))
        print(f'Por Tailscale: http://{nombre or ip}:{puerto}/vista/', flush=True)
    else:
        print('Sin Tailscale: solo en 127.0.0.1', flush=True)
    print(f'En esta máquina: http://127.0.0.1:{puerto}/vista/', flush=True)
    for s in servidores[1:]:
        threading.Thread(target=s.serve_forever, daemon=True).start()
    servidores[0].serve_forever()


if __name__ == '__main__':
    main()
