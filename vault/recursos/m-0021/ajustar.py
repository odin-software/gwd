"""Busca el agua por mes de los meses que se le digan para que la simulación dé la lluvia de la
estación (GHCN 2005-2025), corriendo la herramienta dias en cinco tramos de 150 años (m-0021).
Uso: python -I ajustar.py <tucson.json> <binario dias> <carpeta de trabajo> <meses, p. ej. 11,12,1,2> [vueltas]"""
import json, os, subprocess, sys
import pandas as pd
base, dias_bin, w, meses = sys.argv[1], sys.argv[2], sys.argv[3], [int(x) for x in sys.argv[4].split(",")]
vueltas = int(sys.argv[5]) if len(sys.argv) > 5 else 4
EST = [21.27, 16.84, 9.89, 4.28, 4.12, 7.29, 74.40, 45.80, 28.53, 12.51, 11.60, 22.90]
cfg = json.load(open(base))
agua = list(cfg["clima"]["lluvia"]["agua_por_mes"])
os.makedirs(w, exist_ok=True)
for v in range(vueltas + 1):
    cfg["clima"]["lluvia"]["agua_por_mes"] = agua
    ruta = os.path.join(w, "tucson.json")
    json.dump(cfg, open(ruta, "w"), ensure_ascii=False, indent=1)
    ps = [subprocess.Popen([dias_bin, "-mundo", ruta, "-desde", str(d), "-hasta", str(d + 149)],
                           stdout=open(os.path.join(w, f"dias-{d}.csv"), "w")) for d in (1900, 2050, 2200, 2350, 2500)]
    for p in ps:
        p.wait()
    mm = pd.concat([pd.read_csv(os.path.join(w, f"dias-{d}.csv")) for d in (1900, 2050, 2200, 2350, 2500)])
    por = mm.groupby(["anio", "mes"])["mm"].sum().groupby("mes").mean()
    print(f"vuelta {v}: agua", [round(a, 2) for a in agua])
    print("   sim/est", " ".join(f"{m}:{por[m]:.1f}/{EST[m-1]:.1f}" for m in range(1, 13)))
    if v == vueltas:
        break
    for m in meses:
        agua[m - 1] = round(float(agua[m - 1] * (EST[m - 1] / por[m]) ** 0.9), 2)
