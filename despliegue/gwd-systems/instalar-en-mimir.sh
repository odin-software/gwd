#!/bin/bash
# Se corre en mimir, como root (idempotente: se puede repetir). Desde la raiz del repositorio, en la Mac:
#   rsync -a --delete despliegue/gwd-systems/ mimir:~/gwd-systems-despliegue/ && ssh -t mimir 'sudo bash ~/gwd-systems-despliegue/instalar-en-mimir.sh'
# Antes: registros A `gwd.systems` y `www.gwd.systems` -> IP de mimir en Cloudflare (sin proxy), para que certbot pueda validar.
set -euo pipefail
AQUI="$(cd "$(dirname "$0")" && pwd)"
DOMINIO=gwd.systems
WWW=www.$DOMINIO
# Las rutas se pueden cambiar solo para probar el script en un contenedor; en mimir van las de siempre.
NGINX="${GWD_SYSTEMS_NGINX:-/etc/nginx}"
WEBROOT="${GWD_SYSTEMS_WEBROOT:-/var/www/$DOMINIO}"
SITIO=$NGINX/sites-available/$DOMINIO
INCLUDE_DIAS="include snippets/gwd-systems-dias.conf;"

[ "$(id -u)" -eq 0 ] || { echo "Corre esto con sudo"; exit 1; }

install -d -m 755 "$WEBROOT"
install -m 755 "$AQUI/gwd-systems-deploy" /usr/local/bin/gwd-systems-deploy
# Los snippets se reinstalan en cada corrida; si con ellos nginx -t falla, se reponen los de antes
# (el server es compartido: un snippet roto romperia el proximo reload de cualquier sitio).
SNIPS_ANTES="$(mktemp -d)"; trap 'rm -rf "$SNIPS_ANTES"' EXIT
for s in gwd-systems-cabeceras.conf gwd-systems-dias.conf; do
    [ -f "$NGINX/snippets/$s" ] && cp -p "$NGINX/snippets/$s" "$SNIPS_ANTES/"
    install -m 644 "$AQUI/$s" "$NGINX/snippets/$s"
done
reponer_snippets() {
    for s in gwd-systems-cabeceras.conf gwd-systems-dias.conf; do
        if [ -f "$SNIPS_ANTES/$s" ]; then cp -p "$SNIPS_ANTES/$s" "$NGINX/snippets/$s"; else rm -f "$NGINX/snippets/$s"; fi
    done
    echo "Se repusieron los snippets anteriores de $DOMINIO." >&2
}

# Pagina provisional hasta el primer deploy (el health check no aplica aqui).
[ -f "$WEBROOT/index.html" ] || printf '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>GWD</title><p>Pronto.\n' > "$WEBROOT/index.html"

# No pisar un vhost que certbot ya modifico (perderia el bloque 443 y el redirect).
# Solo se le agrega, una vez, el include de los dias (a-0009), justo antes de `location /assets/`,
# que esta solo en el server principal de gwd.systems. Las lineas de certbot no se tocan.
if grep -q "managed by Certbot" "$SITIO" 2>/dev/null; then
    echo "AVISO: el vhost de $DOMINIO ya lo gestiona certbot; no se sobrescribe. Compara con despliegue/gwd-systems/nginx-gwd.systems.conf si cambio." >&2
    if grep -qE '^[[:space:]]*include snippets/gwd-systems-dias\.conf;' "$SITIO"; then
        echo "El vhost ya incluye los dias."
    else
        [ "$(grep -cE '^[[:space:]]*location /assets/ \{' "$SITIO")" -eq 1 ] ||
            { echo "Error: no encuentro un unico 'location /assets/ {' en $SITIO; agrega a mano '$INCLUDE_DIAS' en el server de $DOMINIO." >&2; reponer_snippets; exit 1; }
        RESPALDO="$SITIO.antes-a-0009"
        cp -p "$SITIO" "$RESPALDO"
        NUEVO="$(mktemp)"
        awk -v inc="$INCLUDE_DIAS" '
            /^[[:space:]]*location \/assets\/ \{/ { match($0, /^[[:space:]]*/); print substr($0, 1, RLENGTH) inc; print "" }
            { print }' "$RESPALDO" > "$NUEVO"
        cat "$NUEVO" > "$SITIO"; rm -f "$NUEVO"
        if ! nginx -t; then
            cp -p "$RESPALDO" "$SITIO"; reponer_snippets
            echo "Error: nginx -t fallo con el include de los dias; se repuso el vhost (copia en $RESPALDO)." >&2; exit 1
        fi
        echo "Agregado '$INCLUDE_DIAS' al vhost (copia anterior en $RESPALDO)."
    fi
else
    RESPALDO=""
    [ -f "$SITIO" ] && { RESPALDO="$(mktemp)"; cp "$SITIO" "$RESPALDO"; }
    install -m 644 "$AQUI/nginx-gwd.systems.conf" "$SITIO"
    ln -sfn "$SITIO" "$NGINX/sites-enabled/$DOMINIO"
    if ! nginx -t; then
        if [ -n "$RESPALDO" ]; then cp "$RESPALDO" "$SITIO"; else rm -f "$SITIO" "$NGINX/sites-enabled/$DOMINIO"; fi
        reponer_snippets
        echo "Error: nginx -t fallo; se revirtio el vhost." >&2; exit 1
    fi
fi
nginx -t || { reponer_snippets; echo "Error: nginx -t fallo; no se recargo nginx." >&2; exit 1; }
systemctl reload nginx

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
echo "Listo: $DOMINIO servido desde $WEBROOT ($WWW redirige); servicio 'gwd-systems' registrado con la llave 'gwd-systems'."
