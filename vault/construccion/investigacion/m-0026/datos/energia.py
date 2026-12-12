"""Cuentas de energía de los candidatos del m-0026. Todas son estimaciones con ecuaciones publicadas.

Uso: python3 -I energia.py

Fuentes de cada número (numeradas como en ../lo-que-gasta.md):
- Macrópodos: basal 213, mantenimiento 411, pastando en el campo ~480 kJ/kg^0.75/día (Pahl 2019).
- Ganado: basal 353, mantenimiento 472, pastando 764 kJ/kg^0.75/día (Pahl 2019); se usa para el búfalo.
- Consumo de materia seca, macrópodos: 0.084 LW^0.588 (forraje bueno), 0.065 LW^0.537 (malo), kg/día (Pahl 2019).
- Consumo, ganado: 0.101 LW^0.744 (bueno), 0.101 LW^0.643 (malo) (Pahl 2019).
- Mamíferos en general: g MS/día = 0.323 M(g)^0.744 (Nagy 2001).
- Costo de andar: 10.7 M(kg)^-0.32 J por kg y por metro, el mínimo (Taylor y otros 1982).
- Energía que el cuerpo saca de un gramo de planta: 11.5 kJ (fermentador) o 10.0 (no fermentador) (Nagy 2001);
  energía bruta del pasto ~18.4 kJ/g (Feedipedia); pasto seco de mala calidad ~6.7 kJ/g (Feedipedia).
- Q10 de un animal de sangre fría con E = 0.62 eV (Gillooly y otros 2001).
"""
import math

K = 8.617e-5  # eV/K


def macropodo(kg):
    m = kg ** 0.75
    return dict(basal=213 * m, mant=411 * m, campo=480 * m,
                come_bueno=0.084 * kg ** 0.588, come_malo=0.065 * kg ** 0.537)


def bovino(kg):
    m = kg ** 0.75
    return dict(basal=353 * m, mant=472 * m, campo=764 * m,
                come_bueno=0.101 * kg ** 0.744, come_malo=0.101 * kg ** 0.643)


def andar_kj_por_km(kg):
    return 10.7 * kg ** -0.32 * kg * 1000 / 1000


print("## Ualabí ágil y búfalo: gasto (kJ/día) y lo que come (kg MS/día)\n")
print("| Animal | Basal | Mantenimiento | Pastando en el campo | Come, forraje bueno | Come, forraje malo | Andar 1 km, kJ | 1 km, % del día en el campo |")
print("|---|---|---|---|---|---|---|---|")
for nombre, kg, f in (("Ualabí hembra", 12, macropodo), ("Ualabí macho", 20, macropodo), ("Búfalo", 500, bovino)):
    d = f(kg)
    a = andar_kj_por_km(kg)
    print(f"| {nombre} ({kg} kg) | {d['basal']:.0f} | {d['mant']:.0f} | {d['campo']:.0f} | {d['come_bueno']:.2f} | {d['come_malo']:.2f} | {a:.0f} | {100*a/d['campo']:.1f} % |")

print("\n## El ualabí en la seca: ¿le alcanza?\n")
for kg in (12, 20):
    d = macropodo(kg)
    lluvia = d["come_bueno"] * 11.5 * 1000
    seca = d["come_malo"] * 6.7 * 1000
    print(f"- {kg} kg: en la lluvia saca {lluvia:.0f} kJ/día (necesita {d['campo']:.0f} pastando); "
          f"en la seca, {seca:.0f} kJ/día: {100*seca/d['campo']:.0f} % de lo que gasta.")

print("\n## Rata oscura (150 g) y ganso urraca (2.5 kg)\n")
rata = 0.323 * 150 ** 0.744
print(f"- Rata de 150 g: {rata:.1f} g MS/día (Nagy, todos los mamíferos); con 11.5 kJ/g, {rata*11.5:.0f} kJ/día. "
      f"Andar 1 km: {andar_kj_por_km(0.15):.1f} kJ, {100*andar_kj_por_km(0.15)/(rata*11.5):.1f} % del día.")
ganso = 150
print(f"- Ganso de 2.5 kg, ~{ganso} g MS/día (quien-come.md): con 46 % de la energía bruta aprovechada, "
      f"{ganso*18.4*0.46:.0f} kJ/día.")

print("\n## Sangre fría: cuánto sube el gasto con 10 °C más de cuerpo (E = 0.62 eV; 0.41 y 0.74 para el rango)\n")
for t1 in (10, 20, 30):
    q = [math.exp(e / K * (1 / (273.15 + t1) - 1 / (273.15 + t1 + 10))) for e in (0.41, 0.62, 0.74)]
    print(f"- De {t1} a {t1+10} °C: x{q[1]:.2f} (entre x{q[0]:.2f} y x{q[2]:.2f})")
