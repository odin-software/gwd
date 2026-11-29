"""Une y descifra los METAR de Las Américas (MDSD, ISD 784850) 2005–2025.

Entrada: los CSV crudos que baja `bajar_datos.sh` (ISD de NOAA y METAR de IEM).
Salida:  metar_mdsd.csv.gz — un renglón por reporte, con los campos descifrados.

Uso: python -I parsear_metar.py <carpeta_isd> <carpeta_iem> <salida.csv.gz>
"""
import csv
import glob
import gzip
import os
import re
import sys
from datetime import datetime, timedelta

ISD_DIR, IEM_DIR, SALIDA = sys.argv[1:4]

# ---------------------------------------------------------------- reunir
reportes = {}  # datetime UTC -> (fuente, texto)


def cuerpo(texto):
    """Devuelve el METAR desde la hora 'ddhhmmZ' en adelante, sin '='."""
    m = re.search(r"MDSD\s+(\d{6}Z.*)", texto)
    return m.group(1).rstrip("=; ").strip() if m else None


for f in sorted(glob.glob(os.path.join(ISD_DIR, "*_78485099999.csv"))):
    for r in csv.DictReader(open(f)):
        if r["REPORT_TYPE"].strip() not in ("FM-15", "FM-16"):
            continue
        rem = r.get("REM") or ""
        c = cuerpo(rem)
        if not c:
            continue
        t = datetime.fromisoformat(r["DATE"])
        es_speci = "SPECI" in rem[:20] or r["REPORT_TYPE"].strip() == "FM-16"
        reportes.setdefault(t, ("isd", c, es_speci))

for f in sorted(glob.glob(os.path.join(IEM_DIR, "MDSD_*.csv"))):
    for r in csv.DictReader(open(f)):
        if not r.get("metar"):
            continue
        c = cuerpo(r["metar"])
        if not c:
            continue
        t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M")
        reportes.setdefault(t, ("iem", c, "SPECI" in r["metar"][:12]))

# ---------------------------------------------------------------- descifrar
RUMBOS = {"N", "NE", "E", "SE", "S", "SW", "W", "NW", "ALL"}
OKTAS = {"FEW": 1.5, "SCT": 3.5, "BKN": 6.0, "OVC": 8.0}
LLUVIA = re.compile(r"^([-+]?)(VC)?((?:TS|SH)*)((?:RA|DZ|GR|GS)*)$")
OSCURO = {"HZ", "BR", "DU", "FG", "FU", "SA"}


def descifrar(t, cuerpo_txt, es_speci):
    principal, _, rmk = cuerpo_txt.partition(" RMK ")
    # tendencia (TEMPO/BECMG/NOSIG) no es lo observado: se corta
    principal = re.split(r"\s(?:TEMPO|BECMG|NOSIG)\b", principal)[0]
    # separa cosas pegadas como '8000-RA' o '9999-TS'
    principal = re.sub(
        r"(?<![\d/])(\d{4})((?:[-+]|VC|TS|SH|RA|DZ|HZ|BR|DU|FG)[A-Z/]*)(?=\s|$)",
        r"\1 \2", principal)
    toks = principal.split()
    d = dict(
        utc=t.strftime("%Y-%m-%dT%H:%M"), speci=int(es_speci),
        dir="", kt="", rafaga="", vis="", temp="", rocio="",
        lluvia=0, intensidad="", tormenta=0, vc_lluvia=0, vc_ts=0,
        reciente="", oscuro="", nubes_total="", nubes_bajas="",
        cb=0, tcu=0, cb_rumbos="", tcu_rumbos="", capas="",
    )
    capas = []
    rumbos_cb, rumbos_tcu = set(), set()
    ultimo = None  # 'CB' o 'TCU' para rumbos sueltos que siguen
    for tok in toks[1:]:
        m = re.fullmatch(r"(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT", tok)
        if m:
            d["dir"] = "" if m.group(1) == "VRB" else int(m.group(1))
            d["kt"] = int(m.group(2))
            d["rafaga"] = int(m.group(3)) if m.group(3) else ""
            if m.group(1) == "VRB":
                d["dir"] = "VRB"
            continue
        if tok == "CAVOK":
            d["vis"] = 10000
            capas.append(("CAVOK", None, ""))
            continue
        if re.fullmatch(r"\d{4}", tok) and d["vis"] == "" and d["kt"] != "":
            d["vis"] = int(tok)
            continue
        m = re.fullmatch(r"(M?\d{2})/(M?\d{2})", tok)
        if m:
            d["temp"] = int(m.group(1).replace("M", "-"))
            d["rocio"] = int(m.group(2).replace("M", "-"))
            continue
        m = re.fullmatch(r"(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?", tok)
        if m:
            capas.append((m.group(1), int(m.group(2)) * 100, m.group(3) or ""))
            continue
        if tok in ("NSC", "SKC", "NCD", "CLR"):
            capas.append((tok, None, ""))
            continue
        # CB/SW, CB/S/SW, TCU/NE, CB/ALL, o 'CB' seguido de rumbos sueltos
        partes = tok.split("/")
        if partes[0] in ("CB", "TCU"):
            dest = rumbos_cb if partes[0] == "CB" else rumbos_tcu
            dest.update(p for p in partes[1:] if p in RUMBOS)
            ultimo = dest
            continue
        if ultimo is not None and set(partes) <= RUMBOS and partes != [""]:
            ultimo.update(partes)
            continue
        if tok.startswith("RE") and len(tok) > 2:
            d["reciente"] = (d["reciente"] + " " + tok).strip()
            continue
        # tiempo presente, incluidos los no estándar 'TS/VCSH', 'TSVCSH', 'HZ/ALL'
        for w in re.split(r"/", tok):
            if w in RUMBOS or w in ("QDS", "QUAD", "QUADS", ""):
                continue
            if "VC" in w and not w.startswith("VC") and not w.startswith(("-", "+")):
                # 'TSVCSH' = TS en la estación + chubasco en las cercanías
                a, b = w.split("VC", 1)
                sub = [a, "VC" + b]
            else:
                sub = [w]
            for s in sub:
                mm = LLUVIA.fullmatch(s)
                if mm and (mm.group(3) or mm.group(4)):
                    signo, vc, ts_sh, prec = mm.groups()
                    if vc:
                        if "TS" in ts_sh:
                            d["vc_ts"] = 1
                        if "SH" in ts_sh or prec:
                            d["vc_lluvia"] = 1
                        continue
                    if "TS" in ts_sh:
                        d["tormenta"] = 1
                    if prec or "SH" in ts_sh:
                        d["lluvia"] = 1
                        inten = {"-": "ligera", "+": "fuerte", "": "moderada"}[signo]
                        orden = ["", "ligera", "moderada", "fuerte"]
                        if orden.index(inten) > orden.index(d["intensidad"]):
                            d["intensidad"] = inten
                    continue
                base = s.lstrip("-+")
                if base in OSCURO:
                    if base not in d["oscuro"].split():
                        d["oscuro"] = (d["oscuro"] + " " + base).strip()
    # En las observaciones (RMK) solo se toman los nubarrones con rumbo y la bruma;
    # la lluvia del RMK (RERA y similares) es lluvia pasada y no cuenta.
    ultimo = None
    for tok in rmk.split():
        partes = tok.split("/")
        if partes[0] in ("CB", "TCU"):
            dest = rumbos_cb if partes[0] == "CB" else rumbos_tcu
            dest.update(p for p in partes[1:] if p in RUMBOS)
            ultimo = dest
            continue
        if ultimo is not None and set(partes) <= RUMBOS and partes != [""]:
            ultimo.update(partes)
            continue
        ultimo = None
        for w in partes:
            base = w.lstrip("-+")
            if base in OSCURO and base not in d["oscuro"].split():
                d["oscuro"] = (d["oscuro"] + " " + base).strip()
    # CB/TCU también en las capas (FEW016CB)
    if any(c[2] == "CB" for c in capas) or rumbos_cb:
        d["cb"] = 1
    if any(c[2] == "TCU" for c in capas) or rumbos_tcu:
        d["tcu"] = 1
    d["cb_rumbos"] = " ".join(sorted(rumbos_cb))
    d["tcu_rumbos"] = " ".join(sorted(rumbos_tcu))
    # nubes: fracción del cielo
    if capas:
        cub = [OKTAS[c[0]] / 8 for c in capas if c[0] in OKTAS]
        bajas = [OKTAS[c[0]] / 8 for c in capas if c[0] in OKTAS and c[1] < 10000]
        d["nubes_total"] = round(max(cub), 3) if cub else 0.0
        d["nubes_bajas"] = round(max(bajas), 3) if bajas else 0.0
        d["capas"] = " ".join(f"{c[0]}{'' if c[1] is None else c[1]}{c[2]}" for c in capas)
    return d


filas = [descifrar(t, *v[1:]) for t, v in sorted(reportes.items())]
fuente = {}
for t, v in reportes.items():
    fuente[v[0]] = fuente.get(v[0], 0) + 1
with gzip.open(SALIDA, "wt", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(filas[0].keys()))
    w.writeheader()
    w.writerows(filas)
print(f"{len(filas)} reportes; por fuente: {fuente}")
