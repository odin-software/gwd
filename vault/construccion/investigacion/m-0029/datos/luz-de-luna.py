"""Luz de la luna con el modelo de Krisciunas y Schaefer (1991, PASP 103:1033).
Ec. 20: I* = 10^(-0.4(3.84 + 0.026|a| + 4e-9 a^4)) en pie-candelas (a = angulo de fase, grados).
Ec. 14: masa de aire hacia la luna  X = [cos Z + 0.025 e^(-11 cos Z)]^-1.
Ec. 3:  masa de aire del cielo      X = (1 - 0.96 sin^2 Z)^-0.5.
Ec. 21: f(rho) = 10^5.36 [1.06 + cos^2 rho] + 10^(6.15 - rho/40).
Ec. 15: B_luna = f(rho) I* 10^(-0.4 k X(Zm)) [1 - 10^(-0.4 k X(Z))]   (nanoLambert).
Ec. 1:  B = 34.08 exp(20.7233 - 0.92104 V)  ->  V = (20.7233 - ln(B/34.08)) / 0.92104.
k = extincion en V (mag por masa de aire). Mauna Kea 0.172; a nivel del mar en el tropico se toma 0.25 (sin verificar).
"""
import math
FC = 10.764  # lux por pie-candela
def I_estrella(a): return 10**(-0.4*(3.84 + 0.026*abs(a) + 4e-9*a**4))
def X_luna(Z): c = math.cos(math.radians(Z)); return 1/(c + 0.025*math.exp(-11*c))
def X_cielo(Z): return (1 - 0.96*math.sin(math.radians(Z))**2)**-0.5
def f(rho): return 10**5.36*(1.06 + math.cos(math.radians(rho))**2) + 10**(6.15 - rho/40)
def fase_a_angulo(F): return math.degrees(math.acos(2*F - 1))  # F = fraccion iluminada
def lux_suelo(F, alt, k):
    if alt <= 0: return 0.0
    a = fase_a_angulo(F); Z = 90 - alt
    return I_estrella(a)*FC*10**(-0.4*k*X_luna(Z))*math.sin(math.radians(alt))
def cielo_cenit(F, alt, k):
    if alt <= 0: return None
    a = fase_a_angulo(F); Zm = 90 - alt; rho = Zm  # cielo en el cenit: separacion = distancia cenital de la luna
    B = f(rho)*I_estrella(a)*10**(-0.4*k*X_luna(Zm))*(1 - 10**(-0.4*k*X_cielo(0)))
    return B, (20.7233 - math.log(B/34.08))/0.92104
def suma_mag(m1, m2): return -2.5*math.log10(10**(-0.4*m1) + 10**(-0.4*m2))
k = 0.25
print(f"k = {k}.  Iluminancia horizontal de la luna en el suelo, en mililux (sin nubes):")
alts = [5, 15, 30, 45, 60, 90]
print("fraccion  angulo_fase  " + "  ".join(f"alt{a:>3}" for a in alts))
for F in [1.0, 0.9, 0.75, 0.5, 0.25, 0.1]:
    print(f"{F:<9} {fase_a_angulo(F):>6.0f}      " + "  ".join(f"{1000*lux_suelo(F, a, k):6.1f}" for a in alts))
print("\nBrillo del cielo en el cenit solo por la luna (mag/arcsec2), y sumado a un fondo:")
for F in [1.0, 0.5, 0.25]:
    for a in [15, 45, 75]:
        B, V = cielo_cenit(F, a, k)
        print(f"F={F:<4} alt={a:>2}  luna sola {V:5.2f}   con fondo natural 22.0 -> {suma_mag(V, 22.0):5.2f}   con Fogg Dam 21.85 -> {suma_mag(V, 21.85):5.2f}   con Santo Domingo 17.3 -> {suma_mag(V, 17.3):5.2f}")
print("\nCheque: luna llena en el cenit, k=0.172 ->", round(lux_suelo(1.0, 90, 0.172), 3), "lux (Kyba y otros 2017 estiman ~0.32 lux para la superluna de 2016 en el cenit)")
print("\nIluminancia horizontal del resplandor, suponiendo el cielo parejo con el brillo del cenit (E = pi L; se queda corto porque el horizonte brilla mas):")
for nombre, m in [("natural sin luna", 22.0), ("Fogg Dam (zona 2a)", 21.85), ("Darwin centro (zona 6a)", 19.2), ("Santo Domingo, borde de la zona 7b", 17.8), ("Santo Domingo, supuesto", 17.3), ("Santo Domingo, si fuera 16.5", 16.5)]:
    L = 10.8e4*10**(-0.4*m)  # cd/m2 (conversion de Falchi y otros 2016)
    print(f"  {nombre:<36} {m:5.2f} mag/arcsec2 -> {1000*L:6.2f} mcd/m2 -> {1000*math.pi*L:6.1f} mililux")
