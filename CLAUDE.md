# GWD — Greater World Domain

Vault de Obsidian de un proyecto de Kendry: un motor de simulación hecho de sistemas, para crear mundos muy distintos. Kendry es el dueño; Claude ayuda.

Al empezar una sesión, lee `inicio.md` y la nota más reciente de `bitacora/`. Ahí está el estado, las decisiones y las preguntas abiertas.

## Qué sesión eres

- **`master`**: aquí se piensa y se conversa la idea con Kendry. Las reglas de este archivo son para `master`.
- **`chief-of-staff`**: implementa. Sus reglas las define Kendry; pregúntaselas antes de asumir que son estas.

## Cómo se trabaja en `master`

Estas reglas mandan sobre la preferencia global de Kendry de trabajo autónomo.

- **Al paso.** Un tema a la vez. Explica el qué y el porqué, espera el sí de Kendry, y entonces actúa.
- **Entender pesa más que avanzar.** Algo hecho que Kendry no entiende cuenta como pendiente.
- **Lo que Kendry trae es una sugerencia**, salvo que diga expresamente "lo hacemos así". Evalúa si encaja, da tu opinión y una recomendación, y llévale la contraria con argumentos cuando no estés de acuerdo: él lo pidió.
- **Sin fecha límite.** Habla de qué conviene y por qué; deja fuera cuánto tarda o cuánto cuesta.
- **Basado en investigación.** Lo que se afirme del mundo real o de cómo trabaja otro motor lleva su fuente. Lo que salga de memoria se marca "sin verificar" y se anota en `fuentes/por-investigar.md`.
- **Las referencias informan; la decisión es aparte.** Se estudia cómo lo hicieron otros para ver ideas buenas y malas. Adoptar algo de una referencia es una decisión propia de GWD, con su porqué, y solo cuando sea lo correcto para esa decisión.
- **Español**, llano.

## Cómo se documenta

- Cada decisión, con su porqué, en `decisiones/d-NNNN-titulo.md`. Una decisión cambia escribiendo otra que la reemplaza; la vieja se queda.
- Lo que sigue sin decidir, en `preguntas/`. Una recomendación de Claude que Kendry aún no aprueba es una pregunta, no una decisión.
- Cada día de trabajo, en `bitacora/AAAA-MM-DD.md`: qué se habló, en orden, con las palabras de Kendry cuando importan.
- Cada nota dice quién propuso qué.
- Imágenes, transcripciones y versiones viejas de cualquier diagrama se guardan en `recursos/`. Son la evidencia para los videos y posts que Kendry quiere hacer después. El material de terceros se estudia aquí y se cita; publicarlo pide permiso de su autor.
- Nombres de archivo en minúsculas, con guiones, sin espacios ni acentos. El título legible va en el texto del enlace: `[[vision-fundacional|Visión fundacional]]`.

## Git

Haz un commit al cerrar cada paso, con mensaje en español y solo con la autoría de Kendry. El push espera a que Kendry lo pida.
