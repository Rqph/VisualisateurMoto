// Moto entière : réunit les modèles des assemblages dans un seul fichier allégé. Usage : node --experimental-strip-types scripts/build-moto.mjs
//
// À relancer après toute modification d'un modèle réuni ici. Le carénage, le cadre, les freins, etc. ont déjà été construits dans le
// repère de la moto : X vers l'avant, Y vers le haut, Z vers la droite, origine au sol à l'aplomb de l'axe arrière. Seuls les roues, la
// chaîne, la fourche, le moteur et le filtre à air sont posés ici. Aucune cote d'implantation n'est donnée par le manuel : les raccords
// entre assemblages sont ajustés à vue.
//
// Chaque nœud porte pour `part` le numéro du dessin : toucher la moto désigne un assemblage, pas une pièce.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import { BufferAttribute, BufferGeometry, Matrix4, Quaternion, Vector3 } from 'three';
import { modelPath } from '../src/catalog.ts';
import { finish, merge, writeAssembly } from './model-kit.mjs';
import { flexible, hoseClamp, pose } from './model-shapes.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');

// ------------------------------------------------------------------ Implantation
const rearAxle = [0, 322, 0];
const frontAxle = [1510, 330, 0];
/** Axes X, Y, Z du modèle exprimés dans le repère de la moto, puis position de son origine. */
const place = (x, y, z, at) => new Matrix4().makeBasis(new Vector3(...x), new Vector3(...y), new Vector3(...z)).setPosition(...at);
const shift = (...at) => new Matrix4().makeTranslation(...at);
/** Roues et chaîne : X vers la gauche, Z vers l'avant. */
const wheel = (at) => place([0, 0, -1], [0, 1, 0], [1, 0, 0], at);

// Fourche : X monte le long des tubes, Z vers l'avant ; inclinée comme la colonne du cadre.
const rake = Math.atan2(84, 184);
const [s, c] = [Math.sin(rake), Math.cos(rake)];
const forkAxle = [-830, 8];
const forkTop = [frontAxle[0] + s * forkAxle[0] - c * forkAxle[1], frontAxle[1] - c * forkAxle[0] - s * forkAxle[1], 0];

// Moteur : l'arbre de sortie est à l'entraxe de la chaîne tendue, 686 mm.
const crank = [798, 460, 0];
const output = [crank[0] - 131, crank[1] + 22];
const chainRise = Math.atan2(output[1] - rearAxle[1], output[0] - rearAxle[0]);
// La couronne du modèle de roue est à 66 mm du plan médian, le pignon du moteur à 98 mm : la chaîne va de l'une à l'autre.
const chainDrift = Math.atan2(98 - 66, 686);

/**
 * `move` : déplacement final, vue écartée. `stage` : étape où l'assemblage commence à bouger, de l'extérieur vers le cœur.
 * `sides` : les pièces de gauche et de droite partent chacune de leur côté, de cette distance en plus.
 * `apart` : pièces à traiter à part, éloignées du reste ou dessinées hors de leur place ; `from` les reconnaît à leur centre, `by` les remet en place.
 * `extra` : pièces redessinées pour la moto entière. `skip` : repères laissés de côté, parce qu'un autre modèle les montre déjà.
 */
const layout = {
  248100: { move: [150, 0, 0], sides: 620, stage: 1 },
  248099: { move: [0, 560, 0], sides: 330, stage: 1 },
  248109: { move: [520, 420, 0], stage: 1 },
  248098: { move: [760, 40, 0], stage: 1 },
  // Le sabot moteur est sur la planche de la selle.
  248110: { move: [-420, 520, 0], stage: 1, apart: { from: ([, y]) => y < 340, by: [0, 0, 0], move: [80, -640, 0] } },
  248115: { move: [-420, 250, 0], sides: 260, stage: 1 },
  248111: { move: [-620, 60, 0], stage: 1 },
  // Le phare se dessine à part du bec : il monte ici dans son entourage. Le feu arrière, montré à côté, rejoint la coque arrière.
  248112: { move: [420, 160, 0], stage: 2, place: shift(-30, 195, 0), apart: { from: ([, , z]) => z < -200, by: [-1580, -170, 300], move: [-800, 220, 0] } },
  248097: { move: [0, 700, 0], stage: 2 },
  248113: { move: [520, 380, 0], stage: 2 },
  248105: { move: [0, -160, 0], sides: 380, stage: 2 },
  248106: { move: [-80, 0, 0], sides: 330, stage: 2 },
  248095: { move: [-60, -160, 620], stage: 2 },
  248107: { move: [-120, -330, 0], stage: 3 },
  248096: { move: [0, 430, 0], stage: 3, place: shift(129, 60, 0) },
  // Le dessin laisse pendre la durite basse ; ici elle rejoint la pompe à eau, à gauche du moteur.
  248103: {
    move: [330, -60, 0], stage: 3, skip: ['5'], apart: { from: ([x, y]) => x < 960 && y < 260 },
    extra: [
      ['caoutchouc', flexible([[1088, 446, -120], [1064, 404, -124], [990, 356, -128], [880, 342, -126], [796, 356, -106]], 17, { sides: 14 })],
      ['acier', pose(hoseClamp(18.5, 10), [1, -0.14, -0.2], [0, 1, 0], [818, 352, -112])]
    ]
  },
  248108: { move: [160, 420, 0], stage: 3 },
  248102: { move: [0, -20, 420], stage: 3 },
  248118: { move: [-200, 0, -420], stage: 3, place: wheel(rearAxle).multiply(new Matrix4().makeRotationX(-chainRise)).multiply(shift(66, 0, 0)).multiply(new Matrix4().makeRotationY(chainDrift)), skip: ['3'] },
  248093: { move: [640, -90, 0], stage: 4, place: wheel(frontAxle) },
  248094: { move: [-560, -90, 0], stage: 4, place: wheel(rearAxle), skip: ['13'] },
  248092: { move: [400, 60, 0], stage: 4, place: place([-s, c, 0], [0, 0, 1], [c, s, 0], forkTop) },
  248101: { move: [-300, -40, 0], stage: 5 },
  248079: { move: [0, -480, 0], stage: 5, place: shift(...crank) },
  248104: { stage: 6 }
};
const stages = 5;

// ------------------------------------------------------------------ Lecture et allègement
await Promise.all([MeshoptDecoder.ready, MeshoptSimplifier.ready]);
MeshoptSimplifier.useExperimentalFeatures = true;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
/** Écart toléré avec la surface d'origine, en millimètres : invisible quand la moto entière tient à l'écran. */
const tolerance = 1.4;
/** En dessous, une pièce ne se voit pas à cette échelle : filetages, rondelles, petites vis. */
const smallest = 15;

function simplified(positions) {
  // Sommets soudés d'après leur seule position ; les arêtes vives sont recalculées ensuite.
  const seen = new Map();
  const points = [];
  const index = new Uint32Array(positions.length / 3);
  for (let i = 0; i < index.length; i += 1) {
    const point = [0, 1, 2].map((k) => Math.round(positions[i * 3 + k] * 20) / 20);
    const key = point.join();
    if (!seen.has(key)) {
      seen.set(key, points.length / 3);
      points.push(...point);
    }
    index[i] = seen.get(key);
  }
  const solid = [];
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, d] = index.subarray(i, i + 3);
    if (a !== b && b !== d && a !== d) solid.push(a, b, d);
  }
  if (!solid.length) return null;
  const vertices = new Float32Array(points);
  const [kept] = MeshoptSimplifier.simplify(new Uint32Array(solid), vertices, 3, 0, tolerance, ['ErrorAbsolute', 'Prune']);
  if (!kept.length) return null;
  const flat = new Float32Array(kept.length * 3);
  kept.forEach((vertex, i) => flat.set(vertices.subarray(vertex * 3, vertex * 3 + 3), i * 3));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(flat, 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array((flat.length / 3) * 2), 2));
  return finish(geometry, 38);
}

const materials = {};
/** Même nom et même couleur : une seule matière dans le fichier. */
function materialKey(material) {
  const color = material.getBaseColorFactor().slice(0, 3);
  const entry = { color, metalness: material.getMetallicFactor(), roughness: material.getRoughnessFactor() };
  let key = material.getName();
  while (materials[key] && JSON.stringify(materials[key]) !== JSON.stringify(entry)) key += ' bis';
  materials[key] = entry;
  return key;
}

const groups = [];
for (const [diagramId, { move = [0, 0, 0], sides = 0, stage, place: placement = new Matrix4(), skip = [], apart, extra = [] }] of Object.entries(layout)) {
  const document = await io.read(path.join(root, modelPath(diagramId)));
  const [assembly] = document.getRoot().listScenes()[0].listChildren();
  const halves = { left: {}, middle: {}, right: {}, apart: {} };
  for (const [key, geometry] of extra) (halves.middle[key] ??= []).push(simplified(geometry.attributes.position.array));
  for (const node of assembly.listChildren()) {
    if (skip.includes(node.getExtras().part)) continue;
    const matrix = placement.clone().multiply(new Matrix4().compose(new Vector3(...node.getTranslation()), new Quaternion(...node.getRotation()), new Vector3(...node.getScale())));
    const point = new Vector3();
    const bodies = node.getMesh().listPrimitives().map((primitive) => {
      const accessor = primitive.getAttribute('POSITION');
      const index = primitive.getIndices();
      const count = index ? index.getCount() : accessor.getCount();
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) point.fromArray(accessor.getElement(index ? index.getScalar(i) : i, [])).applyMatrix4(matrix).toArray(positions, i * 3);
      return { key: materialKey(primitive.getMaterial()), positions };
    });
    const [min, max] = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    for (const { positions } of bodies) positions.forEach((value, i) => { min[i % 3] = Math.min(min[i % 3], value); max[i % 3] = Math.max(max[i % 3], value); });
    if (Math.max(...max.map((value, k) => value - min[k])) < smallest) continue;
    const middle = (min[2] + max[2]) / 2;
    const out = apart?.from(min.map((value, k) => (value + max[k]) / 2));
    if (out && !apart.by) continue;
    if (out) for (const { positions } of bodies) positions.forEach((value, i) => { positions[i] = value + apart.by[i % 3]; });
    const half = halves[out ? 'apart' : !sides || Math.abs(middle) < 45 ? 'middle' : middle < 0 ? 'left' : 'right'];
    for (const { key, positions } of bodies) {
      const geometry = simplified(positions);
      if (geometry) (half[key] ??= []).push(geometry);
    }
  }
  for (const [side, bodies] of Object.entries(halves)) {
    if (!Object.keys(bodies).length) continue;
    const reached = side === 'apart' ? apart.move : [move[0], move[1], move[2] + sides * { left: -1, middle: 0, right: 1 }[side]];
    groups.push({
      part: diagramId,
      shape: `${diagramId}-${side}`,
      bodies: Object.entries(bodies).map(([material, list]) => ({ material, geometry: merge(list) })),
      places: [{ path: Array.from({ length: stages }, (_, i) => (i >= stage - 1 ? reached : [0, 0, 0])) }]
    });
  }
}
const triangles = (list) => list.reduce((sum, { geometry }) => sum + geometry.attributes.position.count / 3, 0);
const weights = {};
for (const { part, bodies } of groups) weights[part] = (weights[part] ?? 0) + triangles(bodies);
console.log(Object.entries(weights).map(([part, count]) => `${part} ${Math.round(count)}`).join(', '), `total ${groups.reduce((sum, { bodies }) => sum + triangles(bodies), 0)}`);
await writeAssembly(path.join(root, 'models/moto-entiere.glb'), 'moto', materials, groups, { solid: false });
