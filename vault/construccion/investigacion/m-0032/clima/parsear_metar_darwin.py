"""Descifra los METAR del aeropuerto de Darwin (YPDN), 2005-2025. Encargo m-0032.

Repite parsear_metar.py de Tucson (vault/recursos/sonora/clima/serie/, m-0014) con lo propio de
los METAR de Australia:
- la visibilidad va en metros (9999, 8000, 2000NW), no en millas;
- traen pronóstico de tendencia pegado al final (TEMPO, BECMG, INTER, FM, NOSIG): se corta ahí,
  porque lo que dice el TEMPO no es lo que se ve ("TEMPO ... TSRA" no es una tormenta);
- no traen la lluvia de la hora (grupo P) ni los rayos (LTG): el agua se ajusta con la lluvia diaria
  (GHCN), como en Santo Domingo, y la tormenta se lee de TS y VCTS;
- RERA, RETS (tiempo reciente) no cuentan: es lo que pasó antes del parte;
- CAVOK cuenta como cielo sin nubes bajo 5 000 pies (nubes_total 0, como NSC).
El rutinario sale a las :00 y a las :30 (desde 2006; antes, solo a las :00). Los demás son especiales.

Entrada: los CSV del IEM (YPDN_AAAA.csv, columna metar), bajados con bajar_darwin.sh.
Salida:  un CSV comprimido, un renglón por parte, con las mismas columnas que el de Tucson (las de
rayos, virga y lluvia de la hora quedan vacías). La hora va en UTC.

Uso: python3 -I parsear_metar_darwin.py <carpeta_iem> <salida.csv.gz>
"""
import csv
import glob
import gzip
import os
import re
import sys
from datetime import datetime

IEM_DIR, SALIDA = sys.argv[1:3]

OKTAS = {"FEW": 1.5, "SCT": 3.5, "BKN": 6.0, "OVC": 8.0}
TIEMPO = re.compile(r"^([-+]|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)*((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP)*)"
                    r"((?:BR|FG|FU|VA|DU|SA|HZ|PY)*)((?:PO|SQ|FC|SS|DS)*)$")
CORTE = {"TEMPO", "BECMG", "INTER", "NOSIG", "RMK", "PROB30", "PROB40"}


def cuerpo(texto):
    m = re.search(r"YPDN\s+(\d{6}Z.*)", texto)
    if not m:
        return None
    toks = []
    for tok in m.group(1).rstrip("=; ").split():
        if tok in CORTE or re.fullmatch(r"FM\d{4,6}", tok):
            break
        toks.append(tok)
    return toks


def descifrar(t, toks, es_speci):
    d = dict(
        utc=t.strftime("%Y-%m-%dT%H:%M"), speci=int(es_speci), auto=int("AUTO" in toks),
        dir="", kt="", rafaga="", vis_km="", temp="", rocio="",
        lluvia=0, intensidad="", tormenta=0, vc_lluvia=0, vc_ts=0, granizo=0,
        tiempo="", oscuro="", nubes_total="", nubes_bajas="", capas="",
        cb=0, tcu=0, cb_rumbos="",
        ltg=0, ltg_dsnt=0, ltg_rumbos="", virga=0, virga_rumbos="",
        pk_kt="", p_in="", rmk_ts="", mov="",
    )
    capas = []
    for tok in toks[1:]:
        m = re.fullmatch(r"(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT", tok)
        if m:
            d["dir"] = "VRB" if m.group(1) == "VRB" else int(m.group(1))
            d["kt"] = int(m.group(2))
            d["rafaga"] = int(m.group(3)) if m.group(3) else ""
            continue
        if re.fullmatch(r"\d{4}", tok) and d["vis_km"] == "":
            d["vis_km"] = int(tok) / 1000
            continue
        if tok == "CAVOK":
            d["vis_km"] = 10
            capas.append(("NSC", None, ""))
            continue
        m = re.fullmatch(r"(M?\d{2})/(M?\d{2})?", tok)
        if m:
            d["temp"] = int(m.group(1).replace("M", "-"))
            if m.group(2):
                d["rocio"] = int(m.group(2).replace("M", "-"))
            continue
        m = re.fullmatch(r"(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU|///)?", tok)
        if m:
            capas.append((m.group(1), int(m.group(2)) * 100, (m.group(3) or "").replace("///", "")))
            continue
        m = re.fullmatch(r"VV(\d{3})", tok)
        if m:
            capas.append(("OVC", int(m.group(1)) * 100, ""))
            continue
        if tok in ("CLR", "SKC", "NSC", "NCD"):
            capas.append((tok, None, ""))
            continue
        mm = TIEMPO.fullmatch(tok)
        if mm and len(tok) >= 2 and any(mm.groups()[1:]):
            d["tiempo"] = (d["tiempo"] + " " + tok).strip()
            signo = mm.group(1) or ""
            prec = mm.group(3)
            if signo == "VC":
                if "TS" in tok:
                    d["vc_ts"] = 1
                if "SH" in tok or prec:
                    d["vc_lluvia"] = 1
                continue
            if "TS" in tok:
                d["tormenta"] = 1
            if "GR" in prec or "GS" in prec:
                d["granizo"] = 1
            if prec or "SH" in tok:
                d["lluvia"] = 1
                inten = {"-": "ligera", "+": "fuerte", "": "moderada"}[signo]
                orden = ["", "ligera", "moderada", "fuerte"]
                if orden.index(inten) > orden.index(d["intensidad"]):
                    d["intensidad"] = inten
            for o in re.findall(r"BR|FG|FU|DU|SA|HZ|SS|DS|PO", tok):
                if o not in d["oscuro"].split():
                    d["oscuro"] = (d["oscuro"] + " " + o).strip()
    if any(c[2] == "CB" for c in capas):
        d["cb"] = 1
    if any(c[2] == "TCU" for c in capas):
        d["tcu"] = 1
    if capas:
        cub = [OKTAS[c[0]] / 8 for c in capas if c[0] in OKTAS]
        bajas = [OKTAS[c[0]] / 8 for c in capas if c[0] in OKTAS and c[1] < 10000]
        d["nubes_total"] = round(max(cub), 3) if cub else 0.0
        d["nubes_bajas"] = round(max(bajas), 3) if bajas else 0.0
        d["capas"] = " ".join(f"{c[0]}{'' if c[1] is None else c[1]}{c[2]}" for c in capas)
    return d


reportes = {}
for f in sorted(glob.glob(os.path.join(IEM_DIR, "YPDN_*.csv"))):
    for r in csv.DictReader(open(f)):
        if not r.get("metar"):
            continue
        toks = cuerpo(r["metar"])
        if not toks:
            continue
        t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M")
        es_speci = r["metar"].lstrip().startswith("SPECI") or t.minute not in (0, 30)
        reportes.setdefault(t, (toks, es_speci))

filas = [descifrar(t, *v) for t, v in sorted(reportes.items())]
with gzip.open(SALIDA, "wt", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(filas[0].keys()))
    w.writeheader()
    w.writerows(filas)
print(f"{len(filas)} partes")
