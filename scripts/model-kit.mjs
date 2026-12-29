// Outils communs aux modèles 3D construits par script : volumes de révolution, profils extrudés,
// placement éclaté et écriture d'un GLB dont chaque pièce porte son repère du catalogue.
//
// Repère de travail : millimètres, axe de l'assemblage = X. Pour l'embrayage, X va vers l'extérieur de la moto.
// Pour un assemblage vertical (`upright`), X monte, Y va vers la droite de la moto et Z vers l'avant.
import { stat } from 'node:fs/promises';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, weld } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import { BufferGeometry, CatmullRomCurve3, Curve, ExtrudeGeometry, Float32BufferAttribute, LatheGeometry, Matrix4, Path, Quaternion, Shape, TubeGeometry, Vector2, Vector3 } from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { carve, fuse, newTally } from './sculta.mjs';

export const TAU = Math.PI * 2;
export const degrees = (value) => (value * Math.PI) / 180;

/** Permutation cyclique (x, y, z) → (z, x, y) : ce qui est construit le long de Z passe le long de X. */
const alongX = new Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);

/** Garde les arêtes vives et lisse les surfaces courbes. */
export const finish = (geometry, crease = 32) => {
  const smooth = toCreasedNormals(geometry, degrees(crease));
  smooth.deleteAttribute('uv');
  return smooth;
};

/** Extrude un profil du plan transversal entre x0 et x1, avec un léger chanfrein. */
export function extrude(shape, x0, x1, bevel = 0.25, curveSegments = 20) {
  const depth = x1 - x0 - 2 * bevel;
  const geometry = new ExtrudeGeometry(shape, {
    depth, curveSegments, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1
  });
  return finish(geometry.translate(0, 0, x0 + bevel).applyMatrix4(alongX));
}

/** Extrude le long de Y un profil dessiné de côté, en points [z, x]. */
export const extrudeAcross = (shape, y0, y1, bevel, curveSegments) =>
  extrude(shape, y0, y1, bevel, curveSegments).applyMatrix4(new Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));

const facing = (direction) => new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), new Vector3(...direction).normalize()).toArray();

/** Oriente vers `direction` un volume construit le long de X, puis le place. */
export const aim = (geometry, direction, [x, y, z]) =>
  geometry
    .clone()
    .applyQuaternion(new Quaternion(...facing(direction)))
    .translate(x, y, z);

/** Vis à six pans creux d'axe X : appui de tête à l'origine, tige vers les X négatifs. */
export function socketScrew(diameter, length) {
  const r = diameter / 2;
  const head = diameter * 0.78;
  const thread = Array.from({ length: Math.floor(length * 0.7) }, (_, index) => [[-length + 1 + index, r * 0.87], [-length + 1.5 + index, r]]).flat();
  const body = revolve([[-length, 0.01], [-length, r * 0.75], ...thread, [-length * 0.28, r], [0, r], [0, head - 0.2], [0.2, head], [diameter - 0.3, head], [diameter, head - 0.3], [diameter, 0.01]], 24);
  return carve(body, extrude(polygon(6, diameter * 0.8), diameter * 0.4, diameter + 2, 0));
}

/** Tube fermé à ses deux bouts, plein ou creux (`inner`), le long d'une courbe. */
export function tube(curve, segments, radius, sides, inner = 0) {
  const positions = [];
  const normals = [];
  const wall = (r, way) => {
    const { position, normal } = new TubeGeometry(curve, segments, r, sides).attributes;
    const at = (j, i) => {
      const k = j * (sides + 1) + (i % sides);
      return [[position.getX(k), position.getY(k), position.getZ(k)], [normal.getX(k) * way, normal.getY(k) * way, normal.getZ(k) * way]];
    };
    for (let j = 0; j < segments; j += 1) {
      for (let i = 0; i < sides; i += 1) {
        const [a, b, c, d] = [at(j, i), at(j + 1, i), at(j + 1, i + 1), at(j, i + 1)];
        for (const [p, n] of way > 0 ? [a, b, d, b, c, d] : [a, d, b, b, d, c]) { positions.push(...p); normals.push(...n); }
      }
    }
    return at;
  };
  const outside = wall(radius, 1);
  const inside = inner ? wall(inner, -1) : null;
  for (const [j, t, way] of [[0, 0, -1], [segments, 1, 1]]) {
    const normal = curve.getTangentAt(t).multiplyScalar(way).toArray();
    const center = curve.getPointAt(t).toArray();
    const cap = (...points) => (way > 0 ? points : points.reverse()).forEach((p) => { positions.push(...p); normals.push(...normal); });
    for (let i = 0; i < sides; i += 1) {
      const [p, q] = [outside(j, i)[0], outside(j, i + 1)[0]];
      if (!inside) { cap(center, q, p); continue; }
      const [r, s] = [inside(j, i)[0], inside(j, i + 1)[0]];
      cap(p, r, q);
      cap(q, r, s);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  return geometry;
}

/** Câble ou durite passant par des points donnés. */
export function hose(points, radius) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return tube(curve, points.length * 14, radius, 10);
}

/** Volume de révolution autour de X ; le profil fermé est une suite de points [x, rayon]. */
export function revolve(profile, segments = 72) {
  const closed = [...profile, profile[0]];
  // Une aire orientée positive garantit des faces tournées vers l'extérieur.
  const area = closed.slice(1).reduce((sum, [x, r], index) => sum + closed[index][0] * r - x * closed[index][1], 0);
  const points = (area > 0 ? [...closed].reverse() : closed).map(([x, r]) => new Vector2(r, x));
  // LatheGeometry tourne autour de Y : (x, y, z) → (y, z, x).
  const toX = new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1);
  return finish(new LatheGeometry(points, segments).toNonIndexed().applyMatrix4(toX));
}

/** Bague à arêtes chanfreinées. */
export function ring(x0, x1, inner, outer, bevel = 0.3, segments = 72) {
  const b = Math.min(bevel, (x1 - x0) / 3, (outer - inner) / 3);
  return revolve(
    [[x0, inner + b], [x0, outer - b], [x0 + b, outer], [x1 - b, outer], [x1, outer - b], [x1, inner + b], [x1 - b, inner], [x0 + b, inner]],
    segments
  );
}

export const polar = (radius, angle) => new Vector2(radius * Math.cos(angle), radius * Math.sin(angle));

export function circle(radius, centerRadius = 0, angle = 0) {
  const center = polar(centerRadius, angle);
  return new Path().absarc(center.x, center.y, radius, 0, TAU, true);
}

/** Contour cranté : `tooth` décrit une dent par des couples [fraction du pas, rayon]. */
export function toothed(count, tooth, Type = Shape) {
  const points = [];
  for (let index = 0; index < count; index += 1) {
    for (const [fraction, radius] of tooth) points.push(polar(radius, ((index + fraction) * TAU) / count));
  }
  return new Type(Type === Path ? points.reverse() : points);
}

/** Portion de couronne entre deux angles. */
export function sector(inner, outer, from, to, Type = Shape) {
  const path = new Type();
  path.absarc(0, 0, outer, from, to, false);
  path.absarc(0, 0, inner, to, from, true);
  path.closePath();
  return path;
}

export function polygon(sides, acrossFlats, center = new Vector2(), Type = Shape) {
  const radius = acrossFlats / 2 / Math.cos(Math.PI / sides);
  const points = Array.from({ length: sides }, (_, index) => polar(radius, (index * TAU) / sides).add(center));
  return new Type(Type === Path ? points.reverse() : points);
}

/** Ressort hélicoïdal d'axe X, spires d'extrémité rapprochées. */
export function coil(x0, x1, radius, wire, turns, sides = 8) {
  class Helix extends Curve {
    getPoint(t, target = new Vector3()) {
      const eased = t - (0.55 / TAU) * Math.sin(TAU * t);
      return target.set(x0 + wire + (x1 - x0 - 2 * wire) * eased, radius * Math.cos(TAU * turns * t), radius * Math.sin(TAU * turns * t));
    }
  }
  return tube(new Helix(), Math.round(turns * 20), wire, sides);
}

/** Copie un volume autour de l'axe, à chaque angle donné. */
export const around = (geometry, angles) => angles.map((angle) => geometry.clone().rotateX(angle));
export const evenly = (count, start = 0) => Array.from({ length: count }, (_, index) => start + (index * TAU) / count);

/** Finitions communes ; couleurs linéaires. */
export const finishes = {
  aluminium: { color: [0.37, 0.385, 0.395], metalness: 0.7, roughness: 0.46 },
  chrome: { color: [0.5, 0.52, 0.55], metalness: 1, roughness: 0.16 },
  acier: { color: [0.3, 0.32, 0.345], metalness: 0.9, roughness: 0.32 },
  'acier sombre': { color: [0.075, 0.08, 0.09], metalness: 0.8, roughness: 0.42 },
  'laqué noir': { color: [0.055, 0.058, 0.064], metalness: 0.35, roughness: 0.5 },
  bronze: { color: [0.42, 0.27, 0.11], metalness: 0.7, roughness: 0.45 },
  caoutchouc: { color: [0.028, 0.029, 0.031], metalness: 0, roughness: 0.85 }
};
export const of = (material, ...geometries) => [{ material, geometry: merge(...geometries) }];

/** Déplacements d'une pièce, étape par étape : `moves` donne la position atteinte à certaines étapes, gardée ensuite. */
export function route(stages, moves) {
  let position = [0, 0, 0];
  return Array.from({ length: stages }, (_, index) => (position = moves[index + 1] ?? position));
}

/** Cylindre tendu entre deux points. */
export function rod(from, to, radius, segments = 8) {
  const axis = new Vector3(...to).sub(new Vector3(...from));
  return aim(ring(0, axis.length(), 0.01, radius, 0.1, segments), axis.toArray(), from);
}

/** Écrou à six pans d'axe X, embase du côté des X négatifs. */
export function flangedNut(x0, x1, bore, acrossFlats, flange) {
  const hexagon = polygon(6, acrossFlats);
  hexagon.holes.push(circle(bore));
  return merge(extrude(hexagon, x0 + 1.5, x1, 0.4), ring(x0, x0 + 2, bore, flange, 0.4, 40));
}

/**
 * Place les pièces les unes après les autres sur l'axe, dans l'ordre de montage.
 * Le résultat est centré sur l'assemblage monté, pour que la vue ne dérive pas en s'écartant.
 */
function layOut(groups) {
  const extents = groups.map(({ bodies }) => {
    const xs = bodies.map(({ geometry }) => (geometry.computeBoundingBox(), geometry.boundingBox));
    return [Math.min(...xs.map(({ min }) => min.x)), Math.max(...xs.map(({ max }) => max.x))];
  });
  let cursor = 0;
  const offsets = extents.map(([min, max], index) => {
    const offset = cursor - min;
    cursor += max - min + (groups[index].gap ?? 12);
    return offset;
  });
  const start = Math.min(...extents.map(([min]) => min));
  const end = Math.max(...extents.map(([, max]) => max));
  const total = cursor - (groups.at(-1).gap ?? 12);
  return offsets.map((offset) => offset + (start + end - total) / 2);
}

/**
 * Écrit l'assemblage. `groups` suit l'ordre de montage :
 * { part: repère du catalogue, shape: clé de forme partagée, bodies: [{ material, geometry }], angles: [positions], gap }.
 * Chaque pièce devient un nœud portant { part, step, spread } : repère, rang de montage, déplacement en mm à l'écartement 1.
 *
 * Un assemblage qui ne s'ouvre pas sur un seul axe donne à la place, par groupe,
 * `places: [{ at: position, toward: orientation de l'axe, path: [étapes] }]` : le nœud porte alors `path`, ses déplacements successifs en mm.
 */
export async function writeAssembly(target, name, materials, groups, { upright = false, yaw = 0, solid = true } = {}) {
  const tally = newTally();
  await MeshoptEncoder.ready;
  const document = new Document();
  const buffer = document.createBuffer();
  const root = document.createNode(name).setScale([0.001, 0.001, 0.001]);
  if (upright) root.setRotation([0, 0, Math.SQRT1_2, Math.SQRT1_2]);
  if (yaw) root.setRotation([0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)]);
  document.createScene(name).addChild(root);
  const gltfMaterials = Object.fromEntries(
    Object.entries(materials).map(([key, { color, metalness, roughness }]) => [
      key,
      document.createMaterial(key).setBaseColorFactor([...color, 1]).setMetallicFactor(metalness).setRoughnessFactor(roughness)
    ])
  );

  const meshes = new Map();
  const meshFor = ({ shape, bodies }) => {
    if (meshes.has(shape)) return meshes.get(shape);
    const mesh = document.createMesh(shape);
    for (const { material, geometry: source } of bodies) {
      const geometry = solid ? fuse(source, `${shape} ${material}`, { tally }) : source;
      const attribute = (key) => document.createAccessor().setBuffer(buffer).setType('VEC3').setArray(new Float32Array(geometry.attributes[key].array));
      mesh.addPrimitive(
        document.createPrimitive().setMaterial(gltfMaterials[material]).setAttribute('POSITION', attribute('position')).setAttribute('NORMAL', attribute('normal'))
      );
    }
    meshes.set(shape, mesh);
    return mesh;
  };

  const spreads = groups.some(({ places }) => places) ? [] : layOut(groups);
  const seen = {};
  groups.forEach((group, index) => {
    const places =
      group.places ??
      (group.angles ?? [0]).map((angle) => ({ angle, at: [group.x ?? 0, 0, 0], spread: [Math.round((spreads[index] - (group.x ?? 0)) * 100) / 100, 0, 0] }));
    for (const { angle = 0, at = [0, 0, 0], toward, rotation, spread, path } of places) {
      seen[group.part] = (seen[group.part] ?? 0) + 1;
      root.addChild(
        document
          .createNode(`${name}-${group.part}-${seen[group.part]}`)
          .setMesh(meshFor(group))
          .setTranslation(at)
          .setRotation(rotation ?? (toward ? facing(toward) : [Math.sin(angle / 2), 0, 0, Math.cos(angle / 2)]))
          .setExtras({ part: group.part, step: index + 1, ...(path ? { path } : { spread }) })
      );
    }
  });

  await document.transform(weld(), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 14 }));
  await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(target, document);
  const pieces = Object.values(seen).reduce((sum, count) => sum + count, 0);
  console.log(`${target} : ${pieces} pièces, ${Object.keys(seen).length} repères, ${((await stat(target)).size / 1024).toFixed(0)} Kio${solid ? `, ${tally.solid} corps sur ${tally.bodies} vérifiés solides par Sculta` : ''}`);
  if (tally.open.length) console.log(`  restés tels quels : ${tally.open.join(', ')}`);
}

export const merge = (...geometries) => mergeGeometries(geometries.flat(Infinity));
