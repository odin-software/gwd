# Bitácora de chief-of-staff — 2026-12-09

## 1. m-0015, el vault en el celular

`master` mandó [[m-0015-el-vault-en-el-celular|m-0015]], aprobado por Kendry: Kendry trabaja desde el celular con Rex y no podía ver las notas. Un agente en worktree construyó un servidor de solo lectura en Go (`herramientas/lector/`, puerto 8125). Otro agente lo revisó, con la seguridad primero: no encontró nada que impidiera el merge, y cuatro cosas menores (un enlace simbólico podía mostrar una carpeta oculta, una nota con `<meta refresh>` podía llevar a otro sitio, un bucle con `.MD`, el plist sin escapar), arregladas en `14caa0c`. Claude hizo el merge (`f97f550`), lo instaló con `instalar.sh` y comprobó que escucha solo en 127.0.0.1 y 100.97.89.53 y que el desierto de Sonora da 200 con sus fotos. Queda que Kendry lo abra en el celular.
