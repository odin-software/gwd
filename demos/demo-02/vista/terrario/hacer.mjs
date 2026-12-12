// Arma el terrario en un solo archivo, como lo pide Ghost Arcade (sin red, sin import map, hasta
// 512 KB): pega lagarto.js y terrario.js en un módulo que solo importa 'three'.
//   node hacer.mjs   →  terrario.html (para Ghost Arcade) y terrario-prueba.html (para el navegador:
//                        el mismo, con Three.js r184 de jsdelivr)

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const leer = (f) => readFileSync(join(aqui, f), 'utf8');
const sinComentarios = (s) => s.split('\n').filter((l) => !/^\s*\/\//.test(l) && l.trim()).join('\n');

const lagarto = sinComentarios(leer('../lagarto.js'))
  .replace(/^import \* as THREE from 'three';\n/m, '')
  .replace(/^export /gm, '');
const terrario = sinComentarios(leer('terrario.js'))
  .replace(/^import .*\n/gm, '');

const modulo = `import * as THREE from 'three';
const { crearLagarto, crearSuperficie } = (() => {
${lagarto}
return { crearLagarto, crearSuperficie };
})();
${terrario}`;

for (const mal of [/\bfetch\(/, /https?:\/\//, /gl_FragColor|void main/]) {
  if (mal.test(modulo)) throw new Error(`el módulo tiene algo que Ghost Arcade no acepta: ${mal}`);
}

const pagina = (mapa) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>GWD — terrario de lagartos</title>
<style>html, body { margin: 0; height: 100%; background: #000; overflow: hidden; } canvas { display: block; }</style>
${mapa}</head>
<body>
<script type="module">
${modulo}
</script>
</body>
</html>
`;

const final = pagina('');
writeFileSync(join(aqui, 'terrario.html'), final);
writeFileSync(join(aqui, 'terrario-prueba.html'), pagina(`<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js" } }
</script>
`));
const kb = Buffer.byteLength(final) / 1024;
console.log(`terrario.html: ${kb.toFixed(1)} KB (tope 512)`);
if (kb > 512) process.exit(1);
