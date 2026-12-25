// Formes courantes et mise en place des modèles construits d'après un dessin éclaté du catalogue.
//
// Repère des assemblages posés sur la moto : millimètres, X vers l'avant, Y vers le haut, Z vers la droite de la moto.
// `assembly` lit la position finale de chaque pièce sur le dessin, en pixels : écarté, le modèle reprend la disposition du catalogue.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Box3, BufferGeometry, CatmullRomCurve3, CurvePath, Float32BufferAttribute, LineCurve3, Matrix4, Path, QuadraticBezierCurve3, Quaternion, Shape,
  TubeGeometry, Vector2, Vector3
} from 'three';
import { aim, around, circle, coil, evenly, extrude, finish, finishes, merge, polar, polygon, revolve, ring, sector, socketScrew, TAU, toothed, writeAssembly } from './model-kit.mjs';

const v = (point) => new Vector3(...point);

export const paints = {
  ...finishes,
  'plastique noir': { color: [0.035, 0.037, 0.04], metalness: 0, roughness: 0.62 },
  'plastique gris': { color: [0.13, 0.135, 0.14], metalness: 0, roughness: 0.6 },
  'plastique clair': { color: [0.36, 0.37, 0.36], metalness: 0, roughness: 0.5 },
  'peinture rouge': { color: [0.42, 0.012, 0.018], metalness: 0.1, roughness: 0.28 },
  fonte: { color: [0.2, 0.207, 0.215], metalness: 0.55, roughness: 0.6 },
  laiton: { color: [0.62, 0.4, 0.13], metalness: 0.85, roughness: 0.34 },
  cuivre: { color: [0.55, 0.22, 0.1], metalness: 0.9, roughness: 0.35 },
  verre: { color: [0.32, 0.38, 0.4], metalness: 0.2, roughness: 0.08 },
  écran: { color: [0.012, 0.018, 0.022], metalness: 0.1, roughness: 0.12 },
  orange: { color: [0.75, 0.2, 0.01], metalness: 0, roughness: 0.3 },
  rouge: { color: [0.5, 0.01, 0.012], metalness: 0, roughness: 0.3 },
  papier: { color: [0.36, 0.25, 0.1], metalness: 0, roughness: 0.9 },
  mousse: { color: [0.06, 0.062, 0.066], metalness: 0, roughness: 1 }
};

// ------------------------------------------------------------------ Placement
/** Place un volume dont l'axe X local suit `x` et l'axe Y local suit au plus près `y`. */
export function pose(geometry, x, y, at = [0, 0, 0]) {
  return geometry.clone().applyMatrix4(frame(x, y).setPosition(...at));
}
const frame = (x, y) => {
  const a = v(x).normalize();
  const c = a.clone().cross(v(y)).normalize();
  return new Matrix4().makeBasis(a, c.clone().cross(a), c);
};
export const turned = (x, y) => new Quaternion().setFromRotationMatrix(frame(x, y)).toArray();
export const move = (geometry, x, y, z) => geometry.clone().translate(x, y, z);

/** Symétrie par rapport au plan médian de la moto (Z) ou selon un autre axe. */
export function mirror(geometry, axis = 'z') {
  const result = geometry.clone();
  const index = 'xyz'.indexOf(axis);
  for (const key of ['position', 'normal']) {
    const { array } = result.attributes[key];
    for (let i = index; i < array.length; i += 3) array[i] = -array[i];
    for (let i = 0; i < array.length; i += 9) for (let k = 3; k < 6; k += 1) [array[i + k], array[i + k + 3]] = [array[i + k + 3], array[i + k]];
  }
  return result;
}

// ------------------------------------------------------------------ Profils plats
/** Polygone à angles arrondis ; un troisième nombre fixe le rayon d'un angle. */
export function rounded(points, radius = 0, Type = Shape) {
  const list = Type === Path ? [...points].reverse() : points;
  const shape = new Type();
  list.forEach(([a, b, own = radius], index) => {
    const here = new Vector2(a, b);
    const before = new Vector2(...list.at(index - 1).slice(0, 2)).sub(here);
    const after = new Vector2(...list[(index + 1) % list.length].slice(0, 2)).sub(here);
    const reach = Math.min(own, before.length() * 0.49, after.length() * 0.49);
    const from = here.clone().add(before.setLength(reach));
    const to = here.clone().add(after.setLength(reach));
    if (index) shape.lineTo(from.x, from.y);
    else shape.moveTo(from.x, from.y);
    if (reach) shape.quadraticCurveTo(here.x, here.y, to.x, to.y);
  });
  shape.closePath();
  return shape;
}
export const spline = (points) => {
  const [first, ...rest] = points.map(([a, b]) => new Vector2(a, b));
  return new Shape().moveTo(first.x, first.y).splineThru([...rest, first]);
};
const oriented = (points) => (points.reduce((sum, [a, b], i) => sum + a * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * b, 0) < 0 ? [...points].reverse() : points);

/** Profil percé : `holes` mêle des trous ronds [a, b, rayon] et des contours. */
export function outline(points, { r = 0, holes = [], smooth = false } = {}) {
  const shape = points instanceof Shape ? points : smooth ? spline(oriented(points)) : rounded(oriented(points), r);
  for (const item of holes) shape.holes.push(typeof item[0] === 'number' ? new Path().absarc(item[0], item[1], item[2], 0, TAU, true) : rounded(oriented(item), r / 2, Path));
  return shape;
}
const flat = (points, from, to, { bevel = 0.8, segments = 10, ...options } = {}) =>
  extrude(outline(points, options), Math.min(from, to), Math.max(from, to), Math.min(bevel, Math.abs(to - from) / 3), segments);
// extrude() : profil (a, b) dans (Y, Z), épaisseur selon X.
/** Vu de côté, points [x, y], épaisseur selon Z. */
export const side = (points, z0, z1, options) => flat(points, z0, z1, options).applyMatrix4(new Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1));
/** Vu de dessus, points [x, z], épaisseur selon Y. */
export const top = (points, y0, y1, options) => {
  // (x, z, y) est un repère gauche : le profil est retourné, l'extrusion descend.
  const g = flat(points, -y1, -y0, options);
  return g.applyMatrix4(new Matrix4().set(0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
};
/** Vu de l'avant, points [y, z], épaisseur selon X. */
export const front = (points, x0, x1, options) => flat(points, x0, x1, options);

/** Bloc à arêtes adoucies, centré sur `at`. */
export const block = (dx, dy, dz, at = [0, 0, 0], r = 1.5, bevel = Math.min(r, 1.5)) =>
  front([[-dy / 2, -dz / 2], [dy / 2, -dz / 2], [dy / 2, dz / 2], [-dy / 2, dz / 2]], -dx / 2, dx / 2, { r, bevel }).translate(...at);
export const cylinder = (from, to, radius, segments = 28, bevel = 0.6) => {
  const axis = v(to).sub(v(from));
  return aim(ring(0, axis.length(), 0.01, radius, bevel, segments), axis.toArray(), from);
};
export const sleeve = (from, to, inner, outer, segments = 32, bevel = 0.5) => {
  const axis = v(to).sub(v(from));
  return aim(ring(0, axis.length(), inner, outer, bevel, segments), axis.toArray(), from);
};

// ------------------------------------------------------------------ Volumes libres
const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3);
function resample(rows, steps, linear = false) {
  if (steps === 1) return rows;
  const out = [];
  for (let i = 0; i < rows.length - 1; i += 1) {
    for (let k = 0; k < steps; k += 1) {
      const t = k / steps;
      const at = (j) => rows[Math.max(0, Math.min(rows.length - 1, j))];
      out.push(rows[i].map((_, c) => (linear ? rows[i][c] * (1 - t) + rows[i + 1][c] * t : cr(at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c], t))));
    }
  }
  out.push(rows.at(-1));
  return out;
}
export function mesh(triangles, crease = 40) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(triangles.flat(2), 3));
  geometry.setAttribute('uv', new Float32BufferAttribute(new Float32Array(triangles.length * 6), 2));
  return finish(geometry, crease);
}

/**
 * Volume tendu sur des sections le long de X : [x, centre y, centre z, demi-hauteur y, demi-largeur z, exposant].
 * Exposant 2 : ellipse ; 4 et plus : rectangle à angles arrondis.
 */
export function loft(sections, { steps = 6, around: count = 40, linear = false, crease = 40 } = {}) {
  const rows = resample(sections.map(([x, y, z, ry, rz, n = 2.4]) => [x, y, z, ry, rz, n]), steps, linear);
  const sign = Math.sign(rows.at(-1)[0] - rows[0][0]) || 1;
  const rings = rows.map(([x, y, z, ry, rz, n]) => Array.from({ length: count }, (_, i) => {
    const angle = (sign * i * TAU) / count;
    const [c, s] = [Math.cos(angle), Math.sin(angle)];
    return [x, y + Math.max(0.01, ry) * Math.sign(c) * Math.abs(c) ** (2 / n), z + Math.max(0.01, rz) * Math.sign(s) * Math.abs(s) ** (2 / n)];
  }));
  const triangles = [];
  const at = (j, i) => rings[j][i % count];
  for (let j = 0; j < rings.length - 1; j += 1) {
    for (let i = 0; i < count; i += 1) triangles.push([at(j, i), at(j, i + 1), at(j + 1, i + 1)], [at(j, i), at(j + 1, i + 1), at(j + 1, i)]);
  }
  for (const [j, flip] of [[0, true], [rings.length - 1, false]]) {
    const center = rows[j].slice(0, 3);
    for (let i = 0; i < count; i += 1) triangles.push(flip ? [center, at(j, i + 1), at(j, i)] : [center, at(j, i), at(j, i + 1)]);
  }
  return mesh(triangles, crease);
}

/**
 * Coque mince tendue sur une grille de points 3D (rangées de même longueur) : carénages, garde-boue, tôles galbées.
 * `cut(u, v)` retire les mailles dont le centre, en fractions de grille, tombe dans une ouverture.
 */
export function shell(grid, thickness = 2.5, { steps = 5, crease = 45, cut } = {}) {
  const across = grid.map((row) => resample(row, steps));
  const rows = resample(across.map((row) => row.flat()), steps).map((row) => Array.from({ length: row.length / 3 }, (_, i) => v(row.slice(i * 3, i * 3 + 3))));
  const [h, w] = [rows.length, rows[0].length];
  const back = rows.map((row, j) => row.map((point, i) => {
    const du = row[Math.min(w - 1, i + 1)].clone().sub(row[Math.max(0, i - 1)]);
    const dv = rows[Math.min(h - 1, j + 1)][i].clone().sub(rows[Math.max(0, j - 1)][i]);
    const normal = du.cross(dv);
    return normal.lengthSq() > 1e-9 ? point.clone().addScaledVector(normal.normalize(), -thickness) : point.clone();
  }));
  const kept = (j, i) => j >= 0 && i >= 0 && j < h - 1 && i < w - 1 && !cut?.((i + 0.5) / (w - 1), (j + 0.5) / (h - 1));
  const triangles = [];
  const quad = (a, b, c, d) => {
    for (const face of [[a, b, c], [a, c, d]]) if (face[1].clone().sub(face[0]).cross(face[2].clone().sub(face[0])).lengthSq() > 1e-8) triangles.push(face.map((p) => p.toArray()));
  };
  for (let j = 0; j < h - 1; j += 1) {
    for (let i = 0; i < w - 1; i += 1) {
      if (!kept(j, i)) continue;
      quad(rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
      quad(back[j][i], back[j + 1][i], back[j + 1][i + 1], back[j][i + 1]);
      const edge = (p, q) => quad(rows[p[0]][p[1]], back[p[0]][p[1]], back[q[0]][q[1]], rows[q[0]][q[1]]);
      if (!kept(j - 1, i)) edge([j, i], [j, i + 1]);
      if (!kept(j, i + 1)) edge([j, i + 1], [j + 1, i + 1]);
      if (!kept(j + 1, i)) edge([j + 1, i + 1], [j + 1, i]);
      if (!kept(j, i - 1)) edge([j + 1, i], [j, i]);
    }
  }
  return mesh(triangles, crease);
}

// ------------------------------------------------------------------ Tubes et durites
const clean = (geometry) => {
  const result = geometry.toNonIndexed();
  result.deleteAttribute('uv');
  return result;
};
const reversed = (geometry) => {
  const result = geometry.clone();
  for (const key of ['position', 'normal']) {
    const { array } = result.attributes[key];
    for (let i = 0; i < array.length; i += 9) for (let k = 3; k < 6; k += 1) [array[i + k], array[i + k + 3]] = [array[i + k + 3], array[i + k]];
    if (key === 'normal') for (let i = 0; i < array.length; i += 1) array[i] = -array[i];
  }
  return result;
};
function along(curve, radius, inner, segments, sides) {
  const parts = [clean(new TubeGeometry(curve, segments, radius, sides))];
  if (inner) parts.push(reversed(clean(new TubeGeometry(curve, segments, inner, sides))));
  for (const t of [0, 1]) {
    const tangent = curve.getTangentAt(t).multiplyScalar(t ? 1 : -1);
    const point = curve.getPointAt(t).addScaledVector(tangent, -0.5);
    parts.push(aim(ring(0, 0.5, inner || 0.01, radius, 0.02, sides), tangent.toArray(), point.toArray()));
  }
  return merge(parts);
}
const lengthOf = (points) => points.slice(1).reduce((sum, point, i) => sum + v(point).distanceTo(v(points[i])), 0);
/** Durite souple passant par les points ; `inner` la rend creuse. */
export function flexible(points, radius, { inner = 0, sides = 12, step = Math.max(3, radius * 1.2) } = {}) {
  return along(new CatmullRomCurve3(points.map(v), false, 'centripetal'), radius, inner, Math.max(points.length * 4, Math.min(240, Math.round(lengthOf(points) / step))), sides);
}
/** Tube cintré : segments droits raccordés par des coudes de rayon `bend`. */
export function bent(points, radius, { bend = radius * 3, inner = 0, sides = 14, step = Math.max(3, radius * 0.8) } = {}) {
  const curve = new CurvePath();
  let from = v(points[0]);
  points.slice(1, -1).forEach((corner, i) => {
    const here = v(corner);
    const before = v(points[i]).sub(here);
    const after = v(points[i + 2]).sub(here);
    const reach = Math.min(bend, before.length() * 0.48, after.length() * 0.48);
    const start = here.clone().add(before.setLength(reach));
    const end = here.clone().add(after.setLength(reach));
    curve.add(new LineCurve3(from, start));
    curve.add(new QuadraticBezierCurve3(start, here, end));
    from = end;
  });
  curve.add(new LineCurve3(from, v(points.at(-1))));
  return along(curve, radius, inner, Math.max(points.length * 6, Math.min(260, Math.round(lengthOf(points) / step))), sides);
}
/** Durite annelée. */
export function ribbed(points, radius, pitch = 5, inner = radius * 0.8) {
  const curve = new CatmullRomCurve3(points.map(v), false, 'centripetal');
  const count = Math.round(curve.getLength() / pitch);
  const rings = Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return aim(revolve([[-pitch * 0.32, radius * 0.86], [-pitch * 0.2, radius], [pitch * 0.2, radius], [pitch * 0.32, radius * 0.86]], 20), curve.getTangentAt(t).toArray(), curve.getPointAt(t).toArray());
  });
  return merge(flexible(points, radius * 0.88, { inner, sides: 20 }), rings);
}

// ------------------------------------------------------------------ Visserie : appui de tête à l'origine, tige vers les X négatifs
const shank = (d, l) => {
  const r = d / 2;
  const turns = Math.min(14, Math.floor((l * 0.65) / 1.2));
  const pitch = (l * 0.65) / Math.max(1, turns);
  const thread = Array.from({ length: turns }, (_, i) => [[-l + 0.8 + i * pitch, r * 0.86], [-l + 0.8 + (i + 0.5) * pitch, r]]).flat();
  return revolve([[-l, 0.01], [-l, r * 0.75], ...thread, [-l * 0.32, r], [0.3, r], [0.3, 0.01]], 16);
};
/** Vis à tête hexagonale à embase. */
export const hexScrew = (d, l, flange = d * 1.05) => merge(extrude(polygon(6, d * 1.6), d * 0.2, d * 0.95, 0.35), ring(0, d * 0.25, 0.01, flange, 0.2, 28), shank(d, l));
/** Vis à tête bombée, empreinte six pans creux. */
export const panScrew = (d, l) => {
  const socket = d * 0.32;
  return merge(revolve([[0, 0.01], [0, d * 0.95], [d * 0.18, d * 0.98], [d * 0.42, d * 0.8], [d * 0.55, socket], [d * 0.25, socket * 0.95], [d * 0.25, 0.01]], 28), shank(d, l));
};
export { socketScrew };
export const stud = (d, l) => merge(shank(d, l), move(ring(-0.4, 0.4, 0.01, d * 0.42, 0.1, 16), 0, 0, 0));
export const nut = (d, height = d * 0.85, flange = 0) => {
  const hexagon = polygon(6, d * 1.6);
  hexagon.holes.push(circle(d * 0.45));
  return merge(extrude(hexagon, flange ? 1 : 0, height, 0.4), flange ? ring(0, 1.6, d * 0.45, flange, 0.3, 28) : []);
};
export const washer = (inner, outer, thickness = 1.2) => ring(-thickness / 2, thickness / 2, inner, outer, 0.25, 32);
/** Rondelle élastique fendue. */
export const springWasher = (inner, outer, thickness = 1.6) => extrude(sector(inner, outer, 0.12, TAU - 0.12), -thickness / 2, thickness / 2, 0.2, 20);
export const oRing = (radius, thickness) => revolve(evenly(8).map((a) => [thickness * Math.sin(a), radius + thickness * Math.cos(a)]), 48);
export const circlip = (radius, thickness = 1.2, width = radius * 0.16) => {
  const eyes = [0.2, TAU - 0.2].map((a) => {
    const p = polar(radius + width * 0.9, a);
    return ring(-thickness / 2, thickness / 2, width * 0.35, width * 0.95, 0.1, 16).translate(0, p.x, p.y);
  });
  return merge(extrude(sector(radius, radius + width, 0.2, TAU - 0.2), -thickness / 2, thickness / 2, 0.15, 28), eyes);
};
export const ballBearing = (inner, outer, width, balls = 9) => {
  const mid = (inner + outer) / 2;
  const race = (outer - inner) * 0.27;
  const r = (outer - inner) * 0.24;
  const ball = revolve(Array.from({ length: 7 }, (_, i) => [-r * Math.cos((i * Math.PI) / 6), Math.max(0.01, r * Math.sin((i * Math.PI) / 6))]), 10).translate(0, mid, 0);
  return [
    { material: 'acier', geometry: merge(ring(-width / 2, width / 2, inner, inner + race, 0.6, 40), ring(-width / 2, width / 2, outer - race, outer, 0.6, 40), around(ball, evenly(balls))) },
    { material: 'bronze', geometry: ring(-width * 0.12, width * 0.12, mid - r * 0.5, mid + r * 0.5, 0.2, 32) }
  ];
};
export const needleBearing = (inner, outer, width, count = 16) => merge(
  ring(-width / 2, width / 2, outer - 1.4, outer, 0.3, 40),
  around(cylinder([-width * 0.4, (inner + outer - 1.4) / 2, 0], [width * 0.4, (inner + outer - 1.4) / 2, 0], (outer - 1.4 - inner) / 2, 8, 0.2), evenly(count))
);
/** Joint à lèvre d'axe X. */
export const lipSeal = (inner, outer, width) => [
  { material: 'caoutchouc', geometry: revolve([[-width / 2, inner + 1.5], [-width / 2, outer], [width / 2, outer], [width / 2, outer - 1.6], [-width / 4, outer - 1.8], [-width / 4, inner + 2], [width / 3, inner + 1.3], [width / 3, inner], [-width / 6, inner + 0.6]], 48) },
  { material: 'acier', geometry: ring(width * 0.05, width * 0.3, inner + 1.2, inner + 2, 0.1, 32) }
];
/** Collier de durite à vis tangente. */
export const hoseClamp = (radius, width = 9) => merge(
  ring(-width / 2, width / 2, radius, radius + 1, 0.2, 40),
  block(width * 1.05, 7, 12, [0, radius + 4, 0], 1.5),
  cylinder([0, radius + 4.5, -9], [0, radius + 4.5, 12], 3, 14),
  extrude(polygon(6, 7), 11, 15, 0.3).applyMatrix4(new Matrix4().makeRotationY(-Math.PI / 2)).translate(0, radius + 4.5, 0)
);
/** Collier élastique à deux oreilles. */
export const springClamp = (radius, width = 7) => merge(
  extrude(sector(radius, radius + 1, 0.12, TAU - 0.12), -width / 2, width / 2, 0.15, 28),
  [-1, 1].map((s) => block(width * 0.6, 7, 1.2, [0, radius + 3.5, s * 2.8], 0.4))
);
/** Agrafe filetée de carénage : une lame en U et son écrou. */
export const clipNut = (d = 5, length = 16, width = 11) => merge(
  top([[-length / 2, -width / 2], [length / 2, -width / 2], [length / 2, width / 2], [-length / 2, width / 2]], 1.4, 2.4, { r: 1.5, holes: [[0, 0, d * 0.55]] }),
  top([[-length / 2, -width / 2], [length / 2, -width / 2], [length / 2, width / 2], [-length / 2, width / 2]], -2.4, -1.4, { r: 1.5, holes: [[0, 0, d * 0.55]] }),
  block(1.2, 4.8, width, [-length / 2, 0, 0], 0.4),
  sleeve([0, -7, 0], [0, -2, 0], d * 0.42, d * 0.75, 16)
);
/** Silentbloc à gorge : axe X. */
export const grommet = (hole, outer, height) => revolve([[-height / 2, hole], [-height / 2, outer * 0.92], [-height * 0.38, outer], [-height * 0.16, outer], [-height * 0.13, outer * 0.72], [height * 0.13, outer * 0.72], [height * 0.16, outer], [height * 0.38, outer], [height / 2, outer * 0.92], [height / 2, hole]], 32);
/** Bague épaulée d'axe X. */
export const flangedBush = (bore, outer, length, flange, thickness = 1.6) => merge(ring(0, thickness, bore, flange, 0.3, 32), ring(-length, 0.3, bore, outer, 0.3, 32));

/** Pignon droit d'axe X. */
export function gear(teeth, tip, root, x0, x1, bore, { web, holes = 0 } = {}) {
  const tooth = [[0.05, root], [0.28, tip - (tip - root) * 0.25], [0.38, tip], [0.6, tip], [0.7, tip - (tip - root) * 0.25], [0.93, root]];
  const rim = root - Math.max(3, (tip - root) * 1.1);
  const shape = toothed(teeth, tooth);
  if (!web) {
    shape.holes.push(circle(bore));
    for (const angle of evenly(holes)) shape.holes.push(circle((rim - bore) * 0.28, (rim + bore) / 2, angle));
    return extrude(shape, x0, x1, 0.4, 24);
  }
  shape.holes.push(circle(rim));
  const middle = (x0 + x1) / 2;
  const disc = new Shape().absarc(0, 0, rim + 0.4, 0, TAU, false);
  const hub = bore + Math.max(3, bore * 0.35);
  disc.holes.push(circle(bore));
  for (const angle of evenly(holes)) disc.holes.push(circle((rim - hub) * 0.32, (rim + hub) / 2, angle));
  return merge(extrude(shape, x0, x1, 0.4, 24), extrude(disc, middle - web / 2, middle + web / 2, 0.3, 28), ring(x0, x1, bore, hub, 0.5, 40));
}
/** Ressort d'axe X entre deux points, avec crochets si demandé. */
export const spring = (from, to, radius, wire, turns, hooks = false) => {
  const axis = v(to).sub(v(from));
  const l = axis.length();
  const inset = hooks ? radius * 1.6 : 0;
  const body = [coil(inset, l - inset, radius, wire, turns, 7)];
  if (hooks) {
    for (const [end, s] of [[0, 1], [l, -1]]) {
      body.push(flexible([[end + s * inset, 0, radius], [end + s * radius * 1.7, 0, 0], [end + s * radius, radius * 0.75, 0], [end, 0, 0], [end + s * radius * 0.7, -radius * 0.7, 0]], wire, { sides: 7, step: 3 }));
    }
  }
  return aim(merge(body), axis.toArray(), from);
};

// ------------------------------------------------------------------ Assemblage d'après le dessin
const viewDirection = v([0.85, 0.55, 1]).normalize();

/**
 * `scale` : millimètres par pixel du dessin. `anchor` : { px: [x, y], at: [x, y, z] }, point de la moto qui garde sa place.
 * `yaw` : rotation, en degrés, qui présente l'assemblage du même côté que le dessin.
 */
export function assembly({ file, name, stages = 3, scale, anchor, yaw = 0, depth = 0.4 }) {
  const angle = (yaw * Math.PI) / 180;
  const direction = viewDirection.clone().applyAxisAngle(new Vector3(0, 1, 0), -angle);
  const right = new Vector3(0, 1, 0).cross(direction).normalize();
  const up = direction.clone().cross(right);
  const base = v(anchor.at);
  const groups = [];

  /** `places` : [position montée, pixel d'arrivée, orientation de l'axe X ou quaternion]. Sans pixel, la pièce ne bouge pas. */
  function add(part, stage, bodies, ...places) {
    const box = new Box3();
    for (const { geometry } of bodies) box.union((geometry.computeBoundingBox(), geometry.boundingBox));
    const middle = box.getCenter(new Vector3());
    groups.push({ part: String(part), shape: `${part}-${groups.length}`, bodies, places: (places.length ? places : [[]]).map(([position, to, turn, own]) => {
      const at = position?.length ? position : [0, 0, 0];
      const rotation = turn?.length === 4 ? turn : turn && new Quaternion().setFromUnitVectors(new Vector3(1, 0, 0), v(turn).normalize()).toArray();
      const center = middle.clone();
      if (rotation) center.applyQuaternion(new Quaternion(...rotation));
      center.add(v(at)).sub(base);
      const final = [0, 0, 0];
      if (to) {
        const [dx, dy] = [(to[0] - anchor.px[0]) * scale, (anchor.px[1] - to[1]) * scale];
        const goal = right.clone().multiplyScalar(dx).addScaledVector(up, dy).addScaledVector(direction, center.dot(direction) * depth);
        goal.sub(center).toArray(final);
      }
      const reached = final.map((value) => Math.round(value * 10) / 10);
      const begin = own ?? stage;
      return { at, ...(rotation ? { rotation } : {}), path: Array.from({ length: stages }, (_, i) => (i >= begin - 1 ? reached : [0, 0, 0])) };
    }) });
  }
  const write = () => {
    const used = new Set(groups.flatMap(({ bodies }) => bodies.map(({ material }) => material)));
    const materials = Object.fromEntries(Object.entries(paints).filter(([key]) => used.has(key)));
    for (const key of used) if (!paints[key]) throw new Error(`Matière inconnue : ${key}`);
    const target = path.resolve(path.dirname(fileURLToPath(import.meta.url)), `../public/models/${file}.glb`);
    return writeAssembly(target, name, materials, groups, { yaw: angle });
  };
  return { add, write };
}

/** Corps d'une ou plusieurs matières : paint('acier', a, b, 'caoutchouc', c). */
export function paint(...items) {
  const bodies = [];
  for (const item of items.flat(Infinity)) {
    if (typeof item === 'string') bodies.push({ material: item, list: [] });
    else bodies.at(-1).list.push(item);
  }
  return bodies.filter(({ list }) => list.length).map(({ material, list }) => ({ material, geometry: merge(list) }));
}

/**
 * Volume vertical dont chaque niveau reprend le même contour, vu de dessus en points [x, z] : [y, échelle x, échelle z, décalage x, décalage z].
 * Un parcours qui monte par l'extérieur puis redescend par l'intérieur donne un bac ouvert.
 */
export function stack(points, levels, { r = 0, crease = 35, segments = 5 } = {}) {
  const contour = rounded(oriented(points), r).getPoints(segments);
  if (contour[0].distanceTo(contour.at(-1)) < 1e-6) contour.pop();
  const rings = levels.map(([y, sx = 1, sz = sx, dx = 0, dz = 0]) => contour.map((p) => [p.x * sx + dx, y, p.y * sz + dz]));
  const n = contour.length;
  const triangles = [];
  for (let j = 0; j < rings.length - 1; j += 1) {
    for (let i = 0; i < n; i += 1) {
      const [a, b, c, d] = [rings[j][i], rings[j][(i + 1) % n], rings[j + 1][(i + 1) % n], rings[j + 1][i]];
      triangles.push([a, c, b], [a, d, c]);
    }
  }
  for (const [ringPoints, end] of [[rings[0], false], [rings.at(-1), true]]) {
    const center = [0, 1, 2].map((k) => ringPoints.reduce((sum, p) => sum + p[k], 0) / n);
    for (let i = 0; i < n; i += 1) triangles.push(end ? [center, ringPoints[(i + 1) % n], ringPoints[i]] : [center, ringPoints[i], ringPoints[(i + 1) % n]]);
  }
  return mesh(triangles, crease);
}

/** Chaîne tendue autour de pignons, dans le plan (Y, Z) : [y, z, rayon primitif] pour chacun. */
export function chainLoop(sprockets, pitch, width) {
  // Le brin tendu suit l'enveloppe convexe des cercles primitifs.
  const cloud = sprockets.flatMap(([y, z, r]) => evenly(120).map((a) => [y + r * Math.cos(a), z + r * Math.sin(a)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const hull = [];
    for (const p of list) {
      while (hull.length > 1) {
        const [a, b] = hull.slice(-2);
        if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 1e-9) break;
        hull.pop();
      }
      hull.push(p);
    }
    return hull.slice(0, -1);
  };
  const path = [...half(cloud), ...half([...cloud].reverse())].map(([a, b]) => new Vector2(a, b));
  const lengths = [0];
  for (let i = 1; i <= path.length; i += 1) lengths.push(lengths[i - 1] + path[i % path.length].distanceTo(path[i - 1]));
  const count = 2 * Math.round(lengths.at(-1) / pitch / 2);
  const point = (s) => {
    const goal = (s % 1) * lengths.at(-1);
    const i = Math.max(1, lengths.findIndex((l) => l >= goal));
    return path[i - 1].clone().lerp(path[i % path.length], (goal - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1));
  };
  const w = pitch * 0.36;
  const link = new Shape().absarc(0, 0, w, Math.PI / 2, 1.5 * Math.PI, false).lineTo(pitch * 0.5, -w * 0.72).absarc(pitch, 0, w, -Math.PI / 2, Math.PI / 2, false).lineTo(pitch * 0.5, w * 0.72).closePath();
  const plate = extrude(link, -0.5, 0.5, 0, 4);
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const [a, b] = [point(i / count), point((i + 1) / count)];
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    const offset = i % 2 ? width / 2 : width / 2 - 1.1;
    for (const s of [-1, 1]) parts.push(plate.clone().rotateX(angle).translate(s * offset, a.x, a.y));
    parts.push(ring(-width / 2 - 0.9, width / 2 + 0.9, 0.01, pitch * 0.19, 0, 8).translate(0, a.x, a.y));
  }
  return merge(parts);
}

/** Cylindre d'axe X dont le rayon varie en long et en tour : `radius(x, angle)`. */
export function drum(x0, x1, radius, { steps = 60, sides = 72, crease = 40 } = {}) {
  const at = (j, i) => {
    const [x, a] = [x0 + ((x1 - x0) * j) / steps, ((i % sides) * TAU) / sides];
    const r = radius(x, a);
    return [x, r * Math.cos(a), r * Math.sin(a)];
  };
  const triangles = [];
  for (let i = 0; i < sides; i += 1) {
    for (let j = 0; j < steps; j += 1) triangles.push([at(j, i), at(j, i + 1), at(j + 1, i + 1)], [at(j, i), at(j + 1, i + 1), at(j + 1, i)]);
    triangles.push([[x0, 0, 0], at(0, i + 1), at(0, i)], [[x1, 0, 0], at(steps, i), at(steps, i + 1)]);
  }
  return mesh(triangles, crease);
}

/**
 * Planche sans vraie position sur la moto (outils, composants électriques) : les pièces sont posées dans le plan du dessin.
 * `at(x, y, avant)` place un pixel ; `turn(angle, bascule)` oriente l'axe X de la pièce, en degrés à l'écran, l'axe Z vers l'observateur.
 */
export function sheet(anchor, scale) {
  const right = v([0, 1, 0]).cross(viewDirection).normalize();
  const up = viewDirection.clone().cross(right);
  const at = (x, y, front = 0) => right.clone().multiplyScalar((x - anchor[0]) * scale).addScaledVector(up, (anchor[1] - y) * scale).addScaledVector(viewDirection, front).toArray();
  const turn = (angle, tip = 0) => {
    const [a, t] = [(angle * Math.PI) / 180, (tip * Math.PI) / 180];
    const along = right.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
    const across = right.clone().multiplyScalar(-Math.sin(a)).addScaledVector(up, Math.cos(a));
    return turned(along.multiplyScalar(Math.cos(t)).addScaledVector(viewDirection, Math.sin(t)).toArray(), across.toArray());
  };
  return { at, turn };
}
