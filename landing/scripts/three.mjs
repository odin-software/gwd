// A-0011. Las vistas y la portada se actualizan juntas.
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const motor = new URL('../../motor/vista/three/', import.meta.url);
const npm = new URL('../node_modules/three/', import.meta.url);
const paquete = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const { version } = JSON.parse(readFileSync(new URL('package.json', npm)));
assert.equal(paquete.dependencies.three, version, 'Fija la versión exacta de Three.js');
const archivos = [
  'LICENSE', 'build/three.module.js', 'build/three.core.js',
  'examples/jsm/controls/OrbitControls.js', 'examples/jsm/geometries/ConvexGeometry.js',
  'examples/jsm/math/ConvexHull.js', 'examples/jsm/utils/BufferGeometryUtils.js',
];
for (const archivo of archivos) {
  const ruta = archivo.replace(/^(build|examples\/jsm)\//, '');
  const original = readFileSync(new URL(archivo, npm));
  const copia = readFileSync(new URL(ruta, motor));
  assert(copia.equals(original), ruta + ' no coincide con Three.js ' + version);
}
