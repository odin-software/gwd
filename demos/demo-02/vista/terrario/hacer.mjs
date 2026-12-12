// Arma el terrario en un solo archivo, como lo pide Ghost Arcade (sin red, sin import map, hasta
// 512 KB): pega lagarto.js y terrario.js en un módulo que solo importa 'three'.
//   node hacer.mjs   →  terrario.html (para Ghost Arcade) y terrario-prueba.html (para el navegador:
//                        el mismo, con Three.js r184 de jsdelivr); terrario-chuckwalla.html y su
//                        -prueba, iguales pero siguiendo al chuckwalla (2.2 veces),
//                        y terrario-chuckwalla-cerca.html y su -prueba (3.2 veces)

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
// El que sigue al chuckwalla: el mismo, con otros valores de entrada en los controles.
const chuck = final
  .replace("sigue: 'no', acerca: 1 }", "sigue: 'chuckwalla', acerca: 2.2 }")
  .replace("default: 'no', label: 'A quién sigue'", "default: 'chuckwalla', label: 'A quién sigue'")
  .replace("max: 4, default: 1, label", "max: 4, default: 2.2, label")
  .replace('<title>GWD — terrario de lagartos</title>', '<title>GWD — terrario, siguiendo al chuckwalla</title>');
if (chuck === final || (chuck.match(/chuckwalla', acerca: 2.2|default: 'chuckwalla'|default: 2.2/g) || []).length !== 3) throw new Error('no se pudo armar el del chuckwalla');
writeFileSync(join(aqui, 'terrario-chuckwalla.html'), chuck);
// Y uno más de cerca (Kendry: "un close up un poco más").
const cerca = chuck.replace("acerca: 2.2 }", "acerca: 3.2 }").replace("max: 4, default: 2.2, label", "max: 4, default: 3.2, label")
  .replace('siguiendo al chuckwalla</title>', 'el chuckwalla de cerca</title>');
if ((cerca.match(/3\.2/g) || []).length !== 2) throw new Error('no se pudo armar el de cerca');
writeFileSync(join(aqui, 'terrario-chuckwalla-cerca.html'), cerca);
writeFileSync(join(aqui, 'terrario-chuckwalla-cerca-prueba.html'), cerca.replace('</style>\n', `</style>
<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js" } }
</script>
`));
writeFileSync(join(aqui, 'terrario-chuckwalla-prueba.html'), chuck.replace('</style>\n', `</style>
<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js" } }
</script>
`));
writeFileSync(join(aqui, 'terrario-prueba.html'), pagina(`<script type="importmap">
{ "imports": { "three": "https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.js" } }
</script>
`));
const kb = Buffer.byteLength(final) / 1024;
console.log(`terrario.html: ${kb.toFixed(1)} KB (tope 512)`);
if (kb > 512) process.exit(1);
