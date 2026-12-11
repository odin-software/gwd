# Arma la propuesta del lugar (demos/demo-02/vista/herramientas/lugar-propuesta.json) para el
# encuadre (V-0012, el rincón junto de V-0015) y comprueba a qué le da el sol, hora por hora.
# El contrato (demos/demo-02/contrato/lugar.json) es de master: no se escribe desde aquí; se le
# pide con un encargo que copie la propuesta.
# Uso: python3 demos/demo-02/vista/herramientas/lugar.py   (desde la raíz del repositorio)
# El sol: fórmulas de NOAA (Spencer); Tucson, 32.24 N, 111.17 O, hora UTC-7.
import math, json
lat=math.radians(32.24); lon=-111.17
def pos(doy,hora_local):  # MST = UTC-7
    g=2*math.pi/365*(doy-1+(hora_local-12)/24)
    decl=0.006918-0.399912*math.cos(g)+0.070257*math.sin(g)-0.006758*math.cos(2*g)+0.000907*math.sin(2*g)-0.002697*math.cos(3*g)+0.00148*math.sin(3*g)
    eqt=229.18*(0.000075+0.001868*math.cos(g)-0.032077*math.sin(g)-0.014615*math.cos(2*g)-0.040849*math.sin(2*g))
    tst=hora_local*60+eqt+4*lon-60*(-7)
    ha=math.radians(tst/4-180)
    cz=math.sin(lat)*math.sin(decl)+math.cos(lat)*math.cos(decl)*math.cos(ha)
    z=math.acos(cz); alt=90-math.degrees(z)
    az=math.degrees(math.atan2(math.sin(ha),math.cos(ha)*math.sin(lat)-math.tan(decl)*math.cos(lat)))+180
    return alt,az
A=math.radians(25)  # la cámara mira a 25°
def mundo(u,v,z): return [round(u*math.cos(A)+v*math.sin(A),2), round(-u*math.sin(A)+v*math.cos(A),2), z]
cresta={"desde":200,"hasta":330,"altura":8}
cosas=[
 {"nombre":"piedra-buena","caben":1,"posicion":[0.19,-0.31,0.7],"mira":150,"inclinacion":25,
  "tapa":[cresta,{"desde":280,"hasta":325,"altura":20}]},
 {"nombre":"piedra-peor","caben":1,"posicion":[-1.14,0.64,0.45],"mira":250,"inclinacion":15,
  "tapa":[cresta,{"desde":45,"hasta":120,"altura":40}]},
 {"nombre":"grieta","caben":2,"posicion":[1.04,-0.67,0.3],"mira":205,"inclinacion":90,
  "tapa":[{"desde":0,"hasta":360,"altura":90}]},
 {"nombre":"sombra","caben":1,"posicion":[2.34,-0.87,0.1],"mira":90,"inclinacion":0,
  "tapa":[{"desde":120,"hasta":330,"altura":85}]},
]
def tapado(c,alt,az):
    for t in c["tapa"]:
        d,h=t["desde"],t["hasta"]
        dentro = d<=az<=h if d<=h else (az>=d or az<=h)
        if dentro and alt<t["altura"]: return True
    return False
def sol(c,alt,az):
    if alt<=0 or tapado(c,alt,az): return 0
    # coseno entre el sol y la normal de la cara
    i=math.radians(c["inclinacion"]); m=math.radians(c["mira"])
    n=(math.sin(i)*math.sin(m), math.sin(i)*math.cos(m), math.cos(i))
    a=math.radians(alt); z=math.radians(az)
    s=(math.cos(a)*math.sin(z), math.cos(a)*math.cos(z), math.sin(a))
    return max(0,sum(p*q for p,q in zip(n,s)))
horas=[x/2 for x in range(10,40)]
for nombre,doy in [("15 abr",105),("21 jun",172),("15 sep",258)]:
    print(nombre)
    for c in cosas:
        fila="".join(" .:-=+*#%@"[min(9,int(sol(c,*pos(doy,h))*9.99))] for h in horas)
        primero=next((h for h in horas if sol(c,*pos(doy,h))>0),None)
        print(f"  {c['nombre']:13} {fila}  primer sol {primero}")
print("  horas         "+"".join(str(int(h)%10) if h==int(h) else ' ' for h in horas))
json.dump({"cosas":cosas},open('demos/demo-02/vista/herramientas/lugar-propuesta.json','w'),ensure_ascii=False,indent=2)

print("TABLA")
fino=[x/12 for x in range(5*12,20*12)]
def hhmm(h): return f"{int(h)}:{int(round((h%1)*60)):02d}"
for c in cosas:
    fila=[]
    for nombre,doy in [("15 abr",105),("21 jun",172),("1 ago",213),("15 sep",258)]:
        con=[h for h in fino if sol(c,*pos(doy,h))>0]
        tramos=[]
        if con:
            ini=con[0]; prev=con[0]
            for h in con[1:]:
                if h-prev>0.1: tramos.append((ini,prev)); ini=h
                prev=h
            tramos.append((ini,prev))
        fila.append(", ".join(f"{hhmm(a)}–{hhmm(b)}" for a,b in tramos) or "nunca")
    print(f"| `{c['nombre']}` | "+" | ".join(fila)+" |")
