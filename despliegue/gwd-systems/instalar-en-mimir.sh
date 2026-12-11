#!/bin/bash
# Se corre en mimir, como root (idempotente: se puede repetir). Desde la raiz del repositorio, en la Mac:
#   rsync -a --delete despliegue/gwd-systems/ mimir:~/gwd-systems-despliegue/ && ssh -t mimir 'sudo bash ~/gwd-systems-despliegue/instalar-en-mimir.sh'
# Antes: registros A `gwd.systems` y `www.gwd.systems` -> IP de mimir en Cloudflare (sin proxy), para que certbot pueda validar.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
DOMINIO=gwd.systems
WWW=www.$DOMINIO
SITIO=/etc/nginx/sites-available/$DOMINIO

[ "$(id -u)" -eq 0 ] || { echo "Corre esto con sudo"; exit 1; }

install -d -m 755 /var/www/$DOMINIO
install -m 755 "$AQUI/gwd-systems-deploy" /usr/local/bin/gwd-systems-deploy
install -m 644 "$AQUI/gwd-systems-cabeceras.conf" /etc/nginx/snippets/gwd-systems-cabeceras.conf

# Pagina provisional hasta el primer deploy (el health check no aplica aqui).
[ -f /var/www/$DOMINIO/index.html ] || printf '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>GWD</title><p>Pronto.\n' > /var/www/$DOMINIO/index.html

# No pisar un vhost que certbot ya modifico (perderia el bloque 443 y el redirect).
if grep -q "managed by Certbot" "$SITIO" 2>/dev/null; then
    echo "AVISO: el vhost de $DOMINIO ya lo gestiona certbot; no se sobrescribe. Compara con despliegue/gwd-systems/nginx-gwd.systems.conf si cambio." >&2
else
    RESPALDO=""
    [ -f "$SITIO" ] && { RESPALDO="$(mktemp)"; cp "$SITIO" "$RESPALDO"; }
    install -m 644 "$AQUI/nginx-gwd.systems.conf" "$SITIO"
    ln -sfn "$SITIO" /etc/nginx/sites-enabled/$DOMINIO
    if ! nginx -t; then
        if [ -n "$RESPALDO" ]; then cp "$RESPALDO" "$SITIO"; else rm -f "$SITIO" /etc/nginx/sites-enabled/$DOMINIO; fi
        echo "Error: nginx -t fallo; se revirtio el vhost." >&2; exit 1
    fi
fi
nginx -t && systemctl reload nginx

# Registro para gh-deploy (no se parchea gh-deploy) y llave propia, limitada a este servicio.
gh-deploy-registrar gwd-systems sitio $DOMINIO
gh-deploy-key gwd-systems "$AQUI/gh-actions-gwd-systems.pub" gwd-systems

# Certificado para los dos nombres, si el DNS de ambos ya apunta aqui.
apunta() {
    local dns
    dns="$(getent ahostsv4 "$1" | awk 'NR==1{print $1}' || true)"
    if hostname -I | tr ' ' '\n' | grep -qxF "${dns:-ninguna}"; then return 0; fi
    echo "AVISO: $1 resuelve a '${dns:-nada}', no a esta maquina ($(hostname -I | cut -d' ' -f1))." >&2
    return 1
}
if [ -d /etc/letsencrypt/live/$DOMINIO ]; then
    echo "Certificado ya existe."
elif apunta $DOMINIO && apunta $WWW; then
    certbot --nginx -d $DOMINIO -d $WWW --non-interactive --redirect
    nginx -t && systemctl reload nginx
else
    echo "Crea los registros A que faltan y vuelve a correr este script." >&2
    exit 1
fi
echo "Listo: $DOMINIO servido desde /var/www/$DOMINIO ($WWW redirige); servicio 'gwd-systems' registrado con la llave 'gwd-systems'."
