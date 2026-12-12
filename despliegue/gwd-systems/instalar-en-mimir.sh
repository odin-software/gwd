#!/bin/bash
# Pasa gwd.systems de sitio estático a gwd, el servicio binario (A-0008). Se corre en mimir, como
# root; idempotente. Desde la raíz del repositorio, en la Mac:
#   rsync -a --delete despliegue/gwd-systems/ mimir:~/gwd-systems-despliegue/ && ssh -t mimir 'sudo bash ~/gwd-systems-despliegue/instalar-en-mimir.sh'
# Deja: el servicio gwd (systemd, DynamicUser, 127.0.0.1:8098), gwd-systems registrado como
# binario con su misma llave, y el vhost listo para pasar a proxy. nginx sigue sirviendo el sitio
# estático hasta que gwd responde: si el binario ya está, cambia ahora; si no, lo cambia el primer
# deploy (push a main). El sitio nunca queda caído en el medio.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
PUERTO=8098

[ "$(id -u)" -eq 0 ] || { echo "Corre esto con sudo"; exit 1; }

# El puerto tiene que estar libre, o ser ya de gwd.
if ss -ltnH "sport = :$PUERTO" | grep -q . && ! systemctl is-active -q gwd; then
    echo "Error: algo que no es gwd ya escucha en el puerto $PUERTO:" >&2; ss -ltnp "sport = :$PUERTO" >&2; exit 1
fi

install -m 755 "$AQUI/gwd-systems-deploy" /usr/local/bin/gwd-systems-deploy
install -m 755 "$AQUI/gwd-systems-nginx" /usr/local/sbin/gwd-systems-nginx
install -d -m 755 /usr/local/share/gwd-systems
install -m 644 "$AQUI/nginx-gwd.systems.conf" "$AQUI/nginx-gwd-systems-zonas.conf" /usr/local/share/gwd-systems/
install -m 644 "$AQUI/gwd.service" /etc/systemd/system/gwd.service
systemctl daemon-reload
systemctl enable gwd
# Si ya corre, que tome la unidad nueva.
systemctl try-restart gwd

# Registro para gh-deploy (no se parchea gh-deploy): ahora llega un binario, no un sitio. La
# llave es la misma, limitada a gwd-systems.
gh-deploy-registrar gwd-systems binario gwd.systems
gh-deploy-key gwd-systems "$AQUI/gh-actions-gwd-systems.pub" gwd-systems

if [ -x /usr/local/bin/gwd ]; then
    sleep 2
    /usr/local/sbin/gwd-systems-nginx
else
    echo "Falta el binario: nginx sigue con el sitio estático. El primer deploy (push a main, o"
    echo "gh workflow run gwd.yml) instala gwd y cambia nginx a proxy."
fi
echo "Listo: servicio gwd (127.0.0.1:$PUERTO) y gwd-systems registrado como binario."
