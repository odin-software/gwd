---
tipo: propuesta
fecha: 2026-12-13
de: arquitecto
estado: por aprobar
---

# Propuesta — Un mundo es su configuración

[[d-0031-gwd-es-primero-para-kendry|D-0031]] le dejó esto a `arquitecto`: que un mundo sea, cada vez más, solo su configuración. Antes se esperó a que un tercer demo mostrara qué se repite. Ya está el tercero.

## Lo que hay

Hoy un demo es configuración más dos piezas de código:

- **`armar`**, que dice qué sistemas lleva el mundo, en qué orden, y los conecta: 55 líneas en el Demo 1, 123 en el Demo 2 y 242 en el Demo 3.
- **Un servidor** con las rutas de su contrato. Esta pieza ya está encargada: [[a-0018-un-servidor-de-demo-en-el-motor|a-0018]] la deja en el motor, y a cada demo solo le queda `DatosDe`, que pasa la pizarra a los datos de su contrato.

Al leer los tres `armar` juntos, todos hacen lo mismo:

1. leer `demo.json` y, desde ahí, el archivo de cada sistema;
2. construir los sistemas en un orden fijo: tiempo, clima, calor, mojarse, crecer, notar, energía;
3. pegarlos a mano.

El pegado es lo único que cambia de verdad, y cae en tres casos:

- **Un sistema que va una vez por cosa:** el Demo 3 arma un mojarse por cada mata, y el que está junto al agua no baja de 1.
- **Un archivo que reparten dos sistemas:** las clases de ente del Demo 3 dan su parte a notar y su parte a energía.
- **Revisiones que cruzan dos sistemas:** que la hora de reinicio de notar caiga de noche según el sol del tiempo, o que cada mata de crecer exista en el lugar.

Ninguno de los tres es propio de un demo. Son cosas que un sistema puede saber hacer solo.

## Lo que propongo

Dos pasos, en este orden.

### 1. La lista de sistemas, en el archivo del mundo

`demo.json` dice qué sistemas lleva el mundo, en qué orden y con qué archivo cada uno:

```json
{
  "sistemas": [
    { "sistema": "tiempo" },
    { "sistema": "clima" },
    { "sistema": "calor", "config": "calor.json" },
    { "sistema": "mojarse", "config": "mojarse.json", "por_cada": "mata" },
    { "sistema": "crecer", "config": "crecer.json" },
    { "sistema": "notar", "config": "entes.json" },
    { "sistema": "energia", "config": "entes.json" }
  ]
}
```

- **El motor tiene un catálogo**: el nombre de cada sistema y cómo se construye, a partir de su configuración, el lugar y la semilla. Un sistema nuevo entra al catálogo; un mundo lo pide por su nombre.
- **El pegado pasa a los sistemas.** `por_cada` arma uno por cada cosa de esa clase. Cada sistema lee del archivo de entes solo lo suyo. Cada uno revisa lo que le toca al construirse, con el lugar y el tiempo en la mano.
- **`armar` desaparece de los demos**, y queda uno solo en el motor que lee la lista.
- **El orden lo sigue diciendo la lista**, a la vista en el archivo. Deducirlo de lo que cada sistema lee y deja queda para después ([[como-se-hablan-dos-sistemas-sin-conocerse|¿Cómo se hablan dos sistemas sin conocerse?]]).

### 2. El contrato, como datos

`DatosDe` es lo último que queda de código en cada demo, y también es mecánico: tal nombre de la pizarra va a tal campo, con tantos decimales; uno por cada cosa y uno por cada ente. Pasa a ser un archivo del contrato que dice eso campo por campo, y que lee el servidor del motor.

El contrato sigue siendo de `master`. Solo cambia que, además de la nota, tendrá un archivo que el programa lee.

### Lo que queda

**Un mundo nuevo sería una carpeta de archivos (el mundo, el lugar, cada sistema y su contrato) más su vista.** La simulación no pediría código nuevo, salvo que traiga un sistema nuevo, y entonces el sistema entra al motor, como hoy.

La vista seguiría siendo código de `visual`. Qué de las vistas puede ser común es otra conversación, que no entra aquí.

**Cómo se comprueba:** las huellas de los tres demos, que tienen que dar igual bit por bit con `armar` y sin `armar`. Eso hace que esta mudanza sea segura, igual que la del motor (A-0002).

## Lo que no hace

- No cambia el contrato, ni una regla, ni un número, ni cómo se ve nada.
- No es todavía la herramienta que genera un mundo desde una descripción. D-0031 dice que eso viene después. Esto deja listo lo que esa herramienta tendría que escribir: archivos.

## La pregunta para Kendry

**¿Hacemos esto ahora, con los tres demos que hay, o esperamos a que el Demo 4 lo pida?**

**Recomiendo hacerlo ahora**, después de a-0018:

- con tres demos ya se ve qué se repite, y no hay que adivinar;
- las huellas hacen segura la mudanza;
- así, el Demo 4 nace solo con configuración, y es la prueba de que funciona. Si se espera, el Demo 4 nace con su propio `armar` y luego hay que mudar cuatro en vez de tres.

La razón para esperar sería no mover el código mientras se ajustan los números del Demo 3. No estorba: los números viven en los archivos y no se tocan.
