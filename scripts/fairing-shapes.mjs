// Panneaux de carénage : contour relevé sur le dessin éclaté, galbe tendu entre des points de profondeur estimés.
//
// Le catalogue ne donne qu'une vue de chaque panneau. Son contour est fidèle à cette vue ; sa profondeur, elle, est approchée.
import { ShapeGeometry, Vector3 } from 'three';
import { evenly, revolve, ring } from './model-kit.mjs';
import { block, cylinder, mesh, mirror, outline, paint, side } from './model-shapes.mjs';

/**
 * Convertit un contour relevé en pixels en points [x, y] de la moto. `from` : pixel qui tombe en `at`. `lean` : écart latéral gagné par
 * millimètre vers l'arrière, quand le panneau s'ouvre vers l'arrière au lieu d'être parallèle à la moto.
 */
export const tracer = (scale) => (pixels, from, at, lean = 0) => pixels.map(([px, py, ...rest]) => {
  const dx = (-(px - from[0]) * scale) / (0.712 + 0.7027 * lean);
  return [at[0] + dx, at[1] + ((from[1] - py) * scale + 0.12 * dx) / 0.95, ...rest];
});

/** Surface lisse passant par des points [x, y, z] (plaque tendue, noyau linéaire). */
export function relief(points) {
  const n = points.length;
  const size = n + 3;
  const a = Array.from({ length: size }, () => new Array(size + 1).fill(0));
  points.forEach(([x, y, z], i) => {
    points.forEach(([u, w], j) => { a[i][j] = Math.hypot(x - u, y - w); });
    [1, x, y].forEach((value, k) => { a[i][n + k] = value; a[n + k][i] = value; });
    a[i][size] = z;
  });
  for (let c = 0; c < size; c += 1) {
    let best = c;
    for (let r = c + 1; r < size; r += 1) if (Math.abs(a[r][c]) > Math.abs(a[best][c])) best = r;
    [a[c], a[best]] = [a[best], a[c]];
    for (let r = 0; r < size; r += 1) {
      if (r === c) continue;
      const f = a[r][c] / a[c][c];
      if (f) for (let k = c; k <= size; k += 1) a[r][k] -= f * a[c][k];
    }
  }
  const w = a.map((row, i) => row[size] / row[i]);
  return (x, y) => points.reduce((sum, [u, v], i) => sum + w[i] * Math.hypot(x - u, y - v), w[n] + w[n + 1] * x + w[n + 2] * y);
}
const segment = (x, y, [x0, y0], [x1, y1]) => {
  const t = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / ((x1 - x0) ** 2 + (y1 - y0) ** 2)));
  return Math.hypot(x - x0 - t * (x1 - x0), y - y0 - t * (y1 - y0));
};
/** Arête de style : relief en toit le long d'une ligne brisée. */
export const crease = (line, height, width) => (x, y) => height * Math.max(0, 1 - Math.min(...line.slice(1).map((p, i) => segment(x, y, line[i], p))) / width);
/** Creux (ou bossage si `depth` est négatif) aux bords inclinés, dans un contour. */
export const pocket = (points, depth, slope = 12) => (x, y) => {
  let inside = false;
  let distance = Infinity;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length];
    distance = Math.min(distance, segment(x, y, p, q));
    if (p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0]) inside = !inside;
  });
  return inside ? -depth * Math.min(1, distance / slope) : 0;
};
export const blend = (...functions) => (x, y) => functions.reduce((sum, f) => sum + f(x, y), 0);

/** Coque de contour [x, y] et de profondeur z(x, y), face extérieure vers +Z. Le maillage se resserre là où la surface tourne. */
export function panel(points, depth, { thickness = 3, r = 6, holes = [], coarse = 60, fine = 9, tolerance = 0.7, sharp = 28 } = {}) {
  const flat = new ShapeGeometry(outline(points, { r, holes }), 5);
  const position = flat.getAttribute('position');
  const index = flat.getIndex().array;
  const key = ([x, y]) => `${Math.round(x * 50)},${Math.round(y * 50)}`;
  let faces = [];
  for (let i = 0; i < index.length; i += 3) faces.push([0, 1, 2].map((k) => [position.getX(index[i + k]), position.getY(index[i + k])]));
  const cache = new Map();
  const z = (p) => { const id = key(p); if (!cache.has(id)) cache.set(id, depth(...p)); return cache.get(id); };
  const split = (p, q) => {
    const length = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (length < fine) return false;
    if (length > coarse) return true;
    return [0.25, 0.5, 0.75].some((t) => Math.abs(z([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]) - z(p) * (1 - t) - z(q) * t) > tolerance);
  };
  const middle = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  for (let pass = 0; pass < 8; pass += 1) {
    let changed = false;
    faces = faces.flatMap(([a, b, c]) => {
      const cuts = [split(a, b), split(b, c), split(c, a)];
      const count = cuts.filter(Boolean).length;
      if (!count) return [[a, b, c]];
      changed = true;
      const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
      if (count === 3) return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
      const turn = count === 1 ? cuts.indexOf(true) : (cuts.indexOf(false) + 1) % 3;
      const [p, q, s] = [[a, b, c], [b, c, a], [c, a, b]][turn];
      const [pq, qs] = [middle(p, q), middle(q, s)];
      return count === 1 ? [[p, pq, s], [pq, q, s]] : [[pq, q, qs], [p, pq, qs], [p, qs, s]];
    });
    if (!changed) break;
  }
  const normal = ([x, y]) => new Vector3(depth(x - 1, y) - depth(x + 1, y), depth(x, y - 1) - depth(x, y + 1), 2).normalize();
  const outer = (p) => [p[0], p[1], z(p)];
  const inner = (p) => { const n = normal(p); return [p[0] - n.x * thickness, p[1] - n.y * thickness, z(p) - n.z * thickness]; };
  const edges = new Map();
  const triangles = [];
  for (const face of faces) {
    triangles.push(face.map(outer), [...face].reverse().map(inner));
    face.forEach((p, i) => {
      const q = face[(i + 1) % 3];
      if (!edges.delete(`${key(q)}|${key(p)}`)) edges.set(`${key(p)}|${key(q)}`, [p, q]);
    });
  }
  for (const [p, q] of edges.values()) triangles.push([outer(p), inner(p), inner(q)], [outer(p), inner(q), outer(q)]);
  return mesh(triangles, sharp);
}
/** Le même panneau du côté demandé : s = 1 à droite, -1 à gauche. */
export const onSide = (geometry, s) => (s > 0 ? geometry : mirror(geometry, 'z'));

/** Patte de fixation soudée au dos d'un panneau. */
export const lug = ([x, y, z], s, size = 18) => side([[x - size / 2, y - size / 2], [x + size / 2, y - size / 2], [x + size / 2, y + size / 2], [x - size / 2, y + size / 2]], s * z - 1.4, s * z + 1.4, { r: 6, bevel: 0.6, holes: [[x, y, 3]] });

/** Clignotant à corps allongé, axe X vers l'extérieur de la moto. */
export const indicator = () => paint(
  'plastique noir', cylinder([-34, 0, 0], [-6, 0, 0], 7, 28, 1), cylinder([-22, 0, 0], [-4, 0, 0], 10, 28, 1.5), revolve([[-6, 0.01], [-6, 10], [2, 14], [40, 17], [62, 14], [66, 0.01]], 36).scale(1, 0.86, 1.1), 'orange', revolve([[12, 0.01], [12, 12], [38, 15.4], [60, 12.6], [70, 5], [71, 0.01]], 32).scale(1, 0.86, 1.1).translate(0, 0, 3.2)
);
/** Pastille Benelli, axe X. */
export const roundBadge = (r = 27) => paint('laqué noir', cylinder([0, 0, 0], [2, 0, 0], r, 56, 0.6), 'acier', ring(1.7, 2.6, r * 0.86, r * 0.93, 0.2, 56), block(1, r * 0.33, r * 1.25, [2.4, 0, 0], 1.5), evenly(18).map((a) => block(0.8, 3, 2, [2.2, r * 0.72, 0], 0.4).rotateX(a)));
/** Point de fixation : le sommet `i` du contour, rentré vers le centre du panneau et posé sur sa surface, du côté `s`. */
export const pin = (points, depth, i, s, { inset = 0.12, lift = 0 } = {}) => {
  const center = [0, 1].map((k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
  const [x, y] = [0, 1].map((k) => points[i][k] + (center[k] - points[i][k]) * inset);
  return [x, y, s * (depth(x, y) + lift)];
};
