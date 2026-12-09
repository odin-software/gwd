"""Une y descifra los METAR del aeropuerto de Tucson (KTUS, ISD 722740-23160), 2005-2025.

Encargo m-0014. Repite el método de Santo Domingo
(vault/recursos/clima-santo-domingo/estaciones/parsear_metar.py, m-0002) con lo propio de los
METAR de Estados Unidos: visibilidad en millas, la temperatura en décimas del grupo T del RMK, la
lluvia de la hora (grupo P, en centésimas de pulgada), los rayos (LTG), la virga, el polvo y la
ráfaga más fuerte (PK WND).

Entrada: los CSV crudos que baja `bajar_datos.sh` (ISD de NOAA y METAR de IEM).
Salida:  metar_ktus.csv.gz, un renglón por reporte, con los campos descifrados. La hora va en UTC.

Uso: python -I parsear_metar.py <carpeta_isd> <carpeta_iem> <salida.csv.gz>
"""
import csv
import glob
import gzip
import os
import re
import sys
from datetime import datetime

ISD_DIR, IEM_DIR, SALIDA = sys.argv[1:4]

# ---------------------------------------------------------------- reunir
reportes = {}  # datetime UTC -> (fuente, texto, es_speci)


def cuerpo(texto):
    """Devuelve el METAR desde la hora 'ddhhmmZ' en adelante, sin '=' ni lo que agrega IEM."""
    m = re.search(r"KTUS\s+(\d{6}Z.*)", texto)
    if not m:
        return None
    c = m.group(1).rstrip("=; ").strip()
    c = re.sub(r"\s*\([A-Z]{2}\)", "", c)          # iniciales del observador, '(JJ)'
    c = c.replace("IEM_GHCNH", "").strip()
    return c


for f in sorted(glob.glob(os.path.join(ISD_DIR, "*_72274023160.csv"))):
    for r in csv.DictReader(open(f)):
        if r["REPORT_TYPE"].strip() not in ("FM-15", "FM-16"):
            continue
        rem = r.get("REM") or ""
        c = cuerpo(rem)
        if not c:
            continue
        t = datetime.fromisoformat(r["DATE"])
        es_speci = "SPECI" in rem[:40] or r["REPORT_TYPE"].strip() == "FM-16"
        reportes.setdefault(t.replace(second=0), ("isd", c, es_speci))

for f in sorted(glob.glob(os.path.join(IEM_DIR, "TUS_*.csv"))):
    for r in csv.DictReader(open(f)):
        if not r.get("metar"):
            continue
        c = cuerpo(r["metar"])
        if not c:
            continue
        t = datetime.strptime(r["valid"], "%Y-%m-%d %H:%M")
        # El rutinario de Tucson sale a las :53; el resto son especiales.
        reportes.setdefault(t, ("iem", c, t.minute != 53))

# ---------------------------------------------------------------- descifrar
RUMBOS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
OKTAS = {"FEW": 1.5, "SCT": 3.5, "BKN": 6.0, "OVC": 8.0}
TIEMPO = re.compile(r"^([-+]|VC)?(MI|PR|BC|DR|BL|SH|TS|FZ)*((?:DZ|RA|SN|SG|IC|PL|GR|GS|UP)*)"
                    r"((?:BR|FG|FU|VA|DU|SA|HZ|PY)*)((?:PO|SQ|FC|SS|DS)*)$")
PREC = re.compile(r"DZ|RA|SN|SG|IC|PL|GR|GS|UP")


def rumbos_de(tokens):
    """Rumbos de una lista de palabras del RMK: 'NE', 'E-SW', 'N AND W', 'ALQDS', 'OHD'."""
    out = set()
    for tok in tokens:
        if tok in ("ALQDS", "ALQS"):
            out.update(RUMBOS)
        elif tok == "OHD":
            out.add("OHD")
        elif tok in RUMBOS:
            out.add(tok)
        elif "-" in tok:
            a, _, b = tok.partition("-")
            if a in RUMBOS and b in RUMBOS:
                i, j = RUMBOS.index(a), RUMBOS.index(b)
                k = i
                while True:  # de a hasta b en el sentido del reloj
                    out.add(RUMBOS[k])
                    if k == j:
                        break
                    k = (k + 1) % 8
    return out


def vis_km(tok, sig):
    """'10SM', '1/2SM', '1 1/2SM' (sig = token anterior si era un entero), 'M1/4SM'."""
    t = tok[:-2].lstrip("PM")
    if "/" in t:
        a, b = t.split("/")
        v = float(a) / float(b)
        if sig is not None:
            v += sig
    else:
        v = float(t)
    return round(v * 1.609, 2)


def descifrar(t, cuerpo_txt, es_speci):
    principal, _, rmk = cuerpo_txt.partition(" RMK ")
    toks = principal.split()
    d = dict(
        utc=t.strftime("%Y-%m-%dT%H:%M"), speci=int(es_speci), auto=int("AUTO" in toks),
        dir="", kt="", rafaga="", vis_km="", temp="", rocio="",
        lluvia=0, intensidad="", tormenta=0, vc_lluvia=0, vc_ts=0, granizo=0,
        tiempo="", oscuro="", nubes_total="", nubes_bajas="", capas="",
        cb=0, tcu=0, cb_rumbos="",
        ltg=0, ltg_dsnt=0, ltg_vc=0, ltg_rumbos="", virga=0, virga_rumbos="",
        pk_kt="", p_in="", rmk_ts="", mov="",
    )
    capas = []
    entero_suelto = None
    for i, tok in enumerate(toks[1:]):
        m = re.fullmatch(r"(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT", tok)
        if m:
            d["dir"] = "VRB" if m.group(1) == "VRB" else int(m.group(1))
            d["kt"] = int(m.group(2))
            d["rafaga"] = int(m.group(3)) if m.group(3) else ""
            continue
        if re.fullmatch(r"\d", tok):
            entero_suelto = float(tok)
            continue
        if re.fullmatch(r"[PM]?\d+(/\d+)?SM", tok):
            d["vis_km"] = vis_km(tok, entero_suelto)
            entero_suelto = None
            continue
        m = re.fullmatch(r"(M?\d{2})/(M?\d{2})?", tok)
        if m:
            d["temp"] = int(m.group(1).replace("M", "-"))
            if m.group(2):
                d["rocio"] = int(m.group(2).replace("M", "-"))
            continue
        m = re.fullmatch(r"(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?", tok)
        if m:
            capas.append((m.group(1), int(m.group(2)) * 100, m.group(3) or ""))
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
                for o in ("DU", "SA", "DS", "SS", "FU", "HZ"):
                    if o in tok and o not in d["oscuro"].split():
                        d["oscuro"] = (d["oscuro"] + " VC" + o).strip()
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
                o2 = ("BL" + o) if "BL" in tok and o in ("DU", "SA") else o
                if o2 not in d["oscuro"].split():
                    d["oscuro"] = (d["oscuro"] + " " + o2).strip()
            continue
    # ------------------------------------------------ RMK
    rt = rmk.split()
    for i, tok in enumerate(rt):
        m = re.fullmatch(r"T([01])(\d{3})([01])(\d{3})", tok)
        if m:
            d["temp"] = round((-1 if m.group(1) == "1" else 1) * int(m.group(2)) / 10, 1)
            d["rocio"] = round((-1 if m.group(3) == "1" else 1) * int(m.group(4)) / 10, 1)
            continue
        m = re.fullmatch(r"P(\d{4})", tok)
        if m:
            d["p_in"] = int(m.group(1)) / 100
            continue
        if tok == "PK" and i + 2 < len(rt) and rt[i + 1] == "WND":
            m = re.match(r"(\d{3})(\d{2,3})/", rt[i + 2])
            if m:
                d["pk_kt"] = int(m.group(2))
            continue
        if tok.startswith("LTG"):
            d["ltg"] = 1
            sig = rt[i + 1:i + 8]
            # cortar en la siguiente palabra que no sea rumbo ni conector
            cola = []
            for w in sig:
                if w in ("DSNT", "VC", "OHD", "AND", "ALQDS", "ALQS") or w in RUMBOS or \
                        ("-" in w and all(x in RUMBOS for x in w.split("-"))):
                    cola.append(w)
                else:
                    break
            if "DSNT" in cola:
                d["ltg_dsnt"] = 1
            if "VC" in cola or "OHD" in cola:
                d["ltg_vc"] = 1
            if not cola:
                d["ltg_vc"] = 1  # 'LTG' solo: en la estación o cerca
            d["ltg_rumbos"] = " ".join(sorted(set(d["ltg_rumbos"].split()) | rumbos_de(cola)))
            continue
        if tok == "VIRGA":
            d["virga"] = 1
            cola = [w for w in rt[i + 1:i + 4] if w in RUMBOS or w in ("DSNT", "OHD", "ALQDS") or
                    ("-" in w and all(x in RUMBOS for x in w.split("-")))]
            d["virga_rumbos"] = " ".join(sorted(rumbos_de(cola)))
            continue
        if tok in ("CB", "CBMAM", "TCU"):
            if tok == "TCU":
                d["tcu"] = 1
            else:
                d["cb"] = 1
            cola = [w for w in rt[i + 1:i + 5] if w in RUMBOS or w in ("DSNT", "OHD", "ALQDS", "AND") or
                    ("-" in w and all(x in RUMBOS for x in w.split("-")))]
            d["cb_rumbos"] = " ".join(sorted(set(d["cb_rumbos"].split()) | rumbos_de(cola)))
            continue
        if tok in ("MOV", "MOVG", "MOVD") and i + 1 < len(rt) and rt[i + 1] in RUMBOS:
            d["mov"] = (d["mov"] + " " + rt[i + 1]).strip()
            continue
        if re.fullmatch(r"TS[BE]\d.*", tok) or (tok == "TS" and i + 1 < len(rt)):
            d["rmk_ts"] = (d["rmk_ts"] + " " + tok).strip()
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


filas = [descifrar(t, *v[1:]) for t, v in sorted(reportes.items())]
fuente = {}
for t, v in reportes.items():
    fuente[v[0]] = fuente.get(v[0], 0) + 1
with gzip.open(SALIDA, "wt", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=list(filas[0].keys()))
    w.writeheader()
    w.writerows(filas)
print(f"{len(filas)} reportes; por fuente: {fuente}")
