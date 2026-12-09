---
tipo: propuesta
sesion: arquitecto
fecha: 2026-12-09
estado: aprobada, se volvió A-0002
propuso: Claude (arquitecto)
---

# Propuesta — El motor, aparte de los demos

Lo que hay hoy está en [[como-esta-organizado-hoy|Cómo está organizado todo hoy]].

## En corto

Los sistemas salen de la carpeta del Demo 1 a una carpeta propia, `motor/`, en el mismo repositorio. Cada demo se queda solo con lo suyo: qué sistemas lleva, sus números, su contrato y su vista. Ningún demo importa a otro demo; todos importan el motor.

## Cómo quedaría

```
gwd/
├── motor/                 módulo Go gwd/motor
│   ├── comun/             la pizarra (y la convención cosa:/ente: de nombres)
│   ├── tiempo/  clima/  mojarse/  calor/  notar/     los sistemas
│   ├── azar/  cuentas/    lo que todos usan para dar lo mismo en cualquier máquina
│   ├── mundo/             correr sistemas en orden y leer JSON
│   ├── taller/            el reloj, las órdenes y las guardias de D-0018
│   └── vista/             las piezas de vista que ya se repiten (cielo, nubes, cortina)
└── demos/
    └── demo-NN/
        ├── sim/           armar (qué sistemas lleva), su servidor, sus medidas, su binario
        ├── config/        los números del lugar
        ├── contrato/
        └── vista/         lo propio de su vista
```

## Las reglas que propongo

1. **Un sistema vive en `motor/` desde que nace**, aunque solo lo use un demo. Si un sistema está bien escrito, no nombra ningún lugar (D-0022), así que no tiene por qué vivir en un demo. Esto evita que el Demo 3 dependa del Demo 2.
2. **Un demo es composición, no código de sistema:** qué sistemas lleva y en qué orden, con qué números, qué datos sirve y cómo se ven.
3. **Ningún demo importa a otro.** Si algo de un demo le sirve a otro, sube al motor.
4. **Que un sistema sea general no se da por hecho** (D-0022). Vivir en `motor/` no lo declara general: dice que no es de ningún lugar. Lo prueba un segundo mundo, como Tucson probó el clima.
5. **La vista sigue la misma regla, pero solo con lo que ya se repite.** Hoy eso es cielo, nubes y cortina. Lo mueve `visual`, que es dueña de las vistas.

## Por qué

- **Ya se repite de verdad.** El Demo 2 usa siete paquetes del Demo 1 y tres archivos de su vista. No es diseñar por adelantado: es ordenar lo que dos demos ya mostraron.
- **Evita la cadena entre demos.** Con el `replace` de hoy, cada demo nuevo dependería del anterior que tenga lo que necesita. Eso es lo que [[d-0026-cada-demo-es-otro-lugar|D-0026]] no quiere: que los demos sean una evolución uno del otro.
- **Mover cuesta poco ahora y caro después.** Son ~8.000 líneas en dos demos. Con cinco demos, son cinco `go.mod` que reescribir.
- **Se puede comprobar que no cambió nada.** Mover código no cambia un número: las huellas de 2026 de Santo Domingo, Tucson y el mundo inventado tienen que salir iguales, bit por bit.

## Lo que dejo fuera, a propósito

- **Separar en varios repositorios.** Un solo repositorio sigue sirviendo ([[d-0012-un-solo-repositorio-con-el-vault-adentro|D-0012]]). Se piensa cuando haya algo que publicar aparte (una landing, un mundo público).
- **Dónde caen la landing, lo narrativo o lo físico.** Primero `master` y Kendry deciden qué piezas tiene GWD.
- **Cambiar la pizarra** (que solo guarde números, y el texto vaya como número de orden). Lo anoto como algo a mirar: con un tercer demo con entes se verá si la convención aguanta.

## Cuándo

Después de que m-0017 entre a `main`, como un encargo de `arquitecto` para `chief-of-staff`: mover sin cambiar nada, con las huellas iguales y todas las pruebas pasando. La parte de las vistas, como encargo para `visual`. m-0017 no se frena; a `chief-of-staff` ya se le avisó que no reorganice por su cuenta.
