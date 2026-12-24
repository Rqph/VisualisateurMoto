// Compresse les modèles GLB sans simplifier leur géométrie :
// sommets fusionnés, quantification et compression meshopt.
// Les pièces restent des maillages séparés, indispensables à la vue éclatée.
//
// Usage : node scripts/optimize-models.mjs <dossier source> <dossier cible>
import { mkdir, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { NodeIO, Logger } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, getBounds, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const [sourceDirectory, targetDirectory] = process.argv.slice(2);
if (!sourceDirectory || !targetDirectory) {
  console.error('Usage : node scripts/optimize-models.mjs <dossier source> <dossier cible>');
  process.exit(1);
}
if (path.resolve(sourceDirectory) === path.resolve(targetDirectory)) {
  console.error('Le dossier cible doit être différent du dossier source.');
  process.exit(1);
}

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
await mkdir(targetDirectory, { recursive: true });

function createIo() {
  return new NodeIO()
    .setLogger(new Logger(Logger.Verbosity.ERROR))
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
}

function describe(document) {
  const scene = document.getRoot().listScenes()[0];
  const { min, max } = getBounds(scene);
  let triangles = 0;
  let parts = 0;
  scene.traverse((node) => {
    const mesh = node.getMesh();
    if (!mesh) return;
    parts += 1;
    for (const primitive of mesh.listPrimitives()) {
      const count = primitive.getIndices()?.getCount() ?? primitive.getAttribute('POSITION').getCount();
      triangles += count / 3;
    }
  });
  return { size: max.map((value, axis) => value - min[axis]), triangles, parts };
}

let before = 0;
let after = 0;
const files = (await readdir(sourceDirectory)).filter((file) => file.endsWith('.glb'));

for (const file of files) {
  const source = path.join(sourceDirectory, file);
  const target = path.join(targetDirectory, file);
  const document = await createIo().read(source);
  const reference = describe(document);

  await document.transform(
    // Les doublons de matériaux disparaissent, les pièces restent distinctes.
    dedup({ propertyTypes: ['Material', 'Accessor'] }),
    prune(),
    weld(),
    meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14 })
  );
  await createIo().write(target, document);

  const result = describe(await createIo().read(target));
  const largest = Math.max(...reference.size);
  const drift = Math.max(...result.size.map((value, axis) => Math.abs(value - reference.size[axis]))) / largest;
  if (result.parts !== reference.parts || drift > 0.002 || result.triangles < reference.triangles * 0.97) {
    throw new Error(`${file} : géométrie altérée (${JSON.stringify({ reference, result, drift })})`);
  }

  const [sourceSize, targetSize] = [(await stat(source)).size, (await stat(target)).size];
  before += sourceSize;
  after += targetSize;
  console.log(`${file.padEnd(46)} ${(sourceSize / 1e6).toFixed(1)} → ${(targetSize / 1e6).toFixed(2)} Mo · ${result.parts} pièces`);
}
console.log(`Total : ${(before / 1e6).toFixed(1)} → ${(after / 1e6).toFixed(1)} Mo (${files.length} modèles)`);
