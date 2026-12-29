// Habillage de la TRK 502 X : une seule surface pour tout le flanc de la moto, et les contours des panneaux qui la découpent.
//
// Les contours [x, y] sont relevés en millimètres sur la vue de profil publiée par Benelli, mise à l'échelle par l'empattement (1 505 mm).
// La largeur, elle, n'est cotée nulle part : elle est estimée sur les vues de face et de trois quarts. Repère de la moto : X vers l'avant,
// Y vers le haut, Z vers la droite, origine au sol à l'aplomb de l'axe arrière.
import { cylinder, mesh, outline, shell, side } from './model-shapes.mjs';
import { panel } from './fairing-shapes.mjs';
import { carve, common, list, unite } from './sculta.mjs';

/** Surface sans pli passant par des points [x, y, z] : plaque mince, calculée en décimètres. */
export function surface(points) {
  const kernel = (r2) => (r2 > 1e-12 ? r2 * Math.log(r2) : 0);
  const p = points.map(([x, y, z]) => [x / 100, y / 100, z]);
  const n = p.length;
  const size = n + 3;
  const a = Array.from({ length: size }, () => new Array(size + 1).fill(0));
  p.forEach(([x, y, z], i) => {
    p.forEach(([u, w], j) => { a[i][j] = kernel((x - u) ** 2 + (y - w) ** 2); });
    [1, x, y].forEach((value, k) => { a[i][n + k] = value; a[n + k][i] = value; });
    a[i][size] = z;
  });
  for (let c = 0; c < size; c += 1) {
    let best = c;
    for (let r = c + 1; r < size; r += 1) if (Math.abs(a[r][c]) > Math.abs(a[best][c])) best = r;
    [a[c], a[best]] = [a[best], a[c]];
    for (let r = 0; r < size; r += 1) {
      const f = r === c ? 0 : a[r][c] / a[c][c];
      if (f) for (let k = c; k <= size; k += 1) a[r][k] -= f * a[c][k];
    }
  }
  const w = a.map((row, i) => row[size] / row[i]);
  return (x, y) => {
    const [u, v] = [x / 100, y / 100];
    return p.reduce((sum, [a0, b0], i) => sum + w[i] * kernel((u - a0) ** 2 + (v - b0) ** 2), w[n] + w[n + 1] * u + w[n + 2] * v);
  };
}

/** Demi-largeur du flanc, du bec à l'arrière du réservoir. */
export const flankWidth = surface([
  [1705, 838, 22], [1690, 893, 26], [1620, 948, 62], [1650, 865, 58], [1560, 895, 104], [1510, 1025, 112], [1400, 890, 158], [1420, 1035, 148],
  [1310, 1078, 172], [1300, 960, 206], [1290, 860, 204], [1200, 1110, 178], [1190, 1010, 222], [1200, 880, 224], [1230, 720, 200], [1180, 640, 184],
  [1080, 640, 190], [1070, 780, 214], [1080, 900, 226], [1070, 1010, 212], [1040, 1088, 160], [960, 1050, 180], [960, 960, 212], [950, 1122, 104],
  [960, 700, 186], [860, 720, 158], [860, 850, 176], [850, 960, 188], [860, 1050, 160], [800, 1144, 62], [740, 1132, 66], [700, 1110, 84], [740, 1040, 142],
  [740, 940, 160], [650, 1066, 88], [655, 960, 134], [655, 835, 128], [600, 990, 92], [600, 890, 116], [550, 890, 98], [720, 780, 146]
]);
/** Demi-largeur de l'arrière, sous la selle et le long de la boucle arrière. */
export const tailWidth = surface([
  [-345, 960, 40], [-300, 880, 78], [-130, 953, 104], [-110, 900, 116], [50, 925, 122], [70, 840, 134], [185, 865, 128], [170, 745, 132], [265, 782, 124],
  [265, 690, 122], [435, 730, 116], [350, 680, 114], [560, 760, 118], [640, 830, 122]
]);

// ------------------------------------------------------------------ Contours relevés
export const contours = {
  // Lame peinte qui prolonge le réservoir vers le bec.
  blade: [[985, 1010], [1035, 1050], [1090, 1065], [1150, 1090], [1200, 1112], [1300, 1078], [1400, 1040], [1500, 990], [1612, 935], [1580, 925], [1480, 960], [1300, 1010], [1190, 1035], [1140, 1025], [1085, 1010]],
  // Bec noir et ses bras, sous la lame.
  beak: [[1708, 836], [1690, 893], [1620, 929], [1584, 921], [1556, 890], [1492, 884], [1400, 886], [1470, 872], [1548, 874], [1650, 850], [1694, 836]],
  // Conduit d'air entre la lame et le panneau « TRK ».
  duct: [[1206, 1016], [1300, 1005], [1480, 955], [1572, 922], [1550, 893], [1492, 888], [1404, 888], [1396, 878], [1310, 975], [1290, 1000], [1212, 1012]],
  mouth: [[1355, 950], [1375, 978], [1420, 963], [1438, 940], [1430, 928], [1380, 918]],
  gill: [[1626, 868], [1690, 850], [1696, 868], [1678, 888], [1632, 912]],
  // Panneau « TRK », peint.
  side: [[925, 940], [945, 952], [1065, 960], [1165, 1012], [1200, 1008], [1280, 994], [1300, 976], [1404, 865], [1355, 835], [1310, 832], [1230, 740], [1225, 690], [1180, 645], [1140, 650], [1070, 632], [1050, 640], [1050, 700], [1080, 760], [1100, 850], [1085, 880], [1000, 898], [950, 905]],
  // Baguette grise sous le panneau, avec son lobe bas.
  rail: [[1186, 642], [1232, 688], [1238, 738], [1314, 828], [1345, 830], [1298, 768], [1262, 712], [1250, 672], [1190, 600], [1160, 572], [1130, 584], [1136, 640]],
  // Conduit intérieur, contre le radiateur.
  inlet: [[1062, 628], [1130, 645], [1182, 640], [1228, 690], [1236, 742], [1312, 836], [1290, 868], [1180, 884], [1110, 850], [1092, 758], [1062, 700]],
  inletMouth: [[1120, 700], [1180, 700], [1216, 770], [1150, 790]],
  // Flanc de réservoir, peint.
  tank: [[606, 890], [622, 948], [648, 1010], [680, 1062], [716, 1096], [760, 1118], [840, 1122], [950, 1106], [1030, 1078], [1046, 1064], [1000, 1053], [960, 1046], [890, 973], [870, 964], [750, 941], [650, 833], [632, 818]],
  inlay: [[676, 948], [760, 972], [872, 990], [950, 1034], [880, 1040], [770, 1026], [700, 990]],
  // Panneau noir sous le réservoir.
  low: [[654, 828], [752, 937], [890, 962], [962, 1002], [1088, 1008], [1100, 860], [1080, 766], [1000, 768], [962, 720], [948, 645], [862, 702], [852, 750], [918, 846], [870, 866]],
  // Cache triangulaire du cadre.
  triangle: [[704, 800], [866, 838], [806, 710]],
  // Arrière : panneau peint et bas de caisse.
  tail: [[-130, 953], [-50, 945], [-45, 920], [50, 925], [150, 897], [188, 862], [268, 780], [430, 732], [420, 705], [350, 680], [250, 720], [170, 742], [100, 820], [60, 845], [-100, 900]],
  tailBand: [[-96, 938], [-58, 934], [-52, 912], [48, 914], [140, 888], [178, 856], [160, 852], [64, 884], [-90, 912]],
  tailLow: [[-300, 958], [-140, 944], [-108, 894], [54, 840], [96, 812], [164, 738], [250, 714], [130, 716], [40, 776], [-60, 832], [-230, 884]]
};

// ------------------------------------------------------------------ Mise en forme
const inside = (points, x, y) => points.reduce((odd, p, i) => {
  const q = points[(i + 1) % points.length];
  return p[1] > y !== q[1] > y && x < ((q[0] - p[0]) * (y - p[1])) / (q[1] - p[1]) + p[0] ? !odd : odd;
}, false);
const reach = (points, x, y) => Math.min(...points.map((p, i) => {
  const q = points[(i + 1) % points.length];
  const t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 || 1)));
  return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1]));
}));
/** Point d'attache près du sommet `i` d'un contour, à `depth` mm du bord, toujours dans la matière. */
export function near(points, i, margin = 13) {
  // Au-delà du nombre de sommets : milieu d'un côté.
  const [p, q] = [points[i % points.length], points[(i + 1) % points.length]];
  const [x, y] = i < points.length ? p : [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  let best = [x, y, -1];
  for (let k = 0; k < 48; k += 1) for (const far of [1, 1.5]) {
    const [u, w] = [x + margin * far * Math.cos((k * Math.PI) / 24), y + margin * far * Math.sin((k * Math.PI) / 24)];
    const room = inside(points, u, w) ? reach(points, u, w) : -1;
    if (room > best[2] + 0.5) best = [u, w, room];
  }
  return best.slice(0, 2);
}
/** Place d'une fixation sur un panneau, du côté `s` (1 à droite, -1 à gauche). */
export const spot = ([points, depth], i, s, lift = 0) => { const [x, y] = near(points, i); return [x, y, s * (depth(x, y) + lift)]; };

/** Bord roulé : la surface plonge de `drop` mm sur les `width` derniers millimètres du contour. */
export const rolled = (points, depth, drop = 5, width = 22) => (x, y) => {
  const d = inside(points, x, y) ? reach(points, x, y) : 0;
  return depth(x, y) - drop * Math.max(0, 1 - d / width) ** 2;
};
const along = (line, x, y) => Math.min(...line.slice(1).map((q, i) => {
  const p = line[i];
  const t = Math.max(0, Math.min(1, ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / ((q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)));
  return Math.hypot(x - p[0] - t * (q[0] - p[0]), y - p[1] - t * (q[1] - p[1]));
}));
/** Nervure adoucie le long d'une ligne brisée, ou gorge si `height` est négatif. */
export const ridge = (line, height, width) => (x, y) => {
  const d = along(line, x, y) / width;
  return d < 1 ? height * (1 - d * d) ** 2 : 0;
};
/** Creux à fond plat et flancs doux, dans un contour. */
export const dish = (points, depth, slope = 14) => (x, y) => {
  if (!inside(points, x, y)) return 0;
  const t = Math.min(1, reach(points, x, y) / slope);
  return -depth * t * t * (3 - 2 * t);
};
export const blend = (...parts) => (x, y) => parts.reduce((sum, part) => sum + part(x, y), 0);

/** Dalle galbée couvrant le contour : maillage régulier de `cell` mm, assez dense pour que les reflets restent propres. */
function slab(points, depth, thickness, cell) {
  const [xs, ys] = [0, 1].map((k) => {
    const values = points.map((p) => p[k]);
    const [low, high] = [Math.min(...values) - 3.3, Math.max(...values) + 3.7];
    const count = Math.ceil((high - low) / cell);
    return Array.from({ length: count + 1 }, (_, i) => low + ((high - low) * i) / count);
  });
  // Une maille éloignée du contour ne sert à rien : elle n'est pas construite.
  const used = (i, j) => {
    const [x, y] = [(xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2];
    return i >= 0 && j >= 0 && i < xs.length - 1 && j < ys.length - 1 && (inside(points, x, y) || reach(points, x, y) < cell * 2.2);
  };
  const cache = new Map();
  const corner = (i, j, k) => {
    const key = i * 100000 + j * 10 + k;
    if (!cache.has(key)) {
      const [x, y] = [xs[i], ys[j]];
      const z = depth(x, y);
      const slope = [depth(x + 1, y) - z, depth(x, y + 1) - z];
      cache.set(key, [x, y, k ? z - thickness * Math.min(2, Math.hypot(1, ...slope)) : z]);
    }
    return cache.get(key);
  };
  const triangles = [];
  for (let i = 0; i < xs.length - 1; i += 1) for (let j = 0; j < ys.length - 1; j += 1) {
    if (!used(i, j)) continue;
    const quad = (p, q, r, t) => triangles.push([p, q, r], [p, r, t]);
    const c = (di, dj, k) => corner(i + di, j + dj, k);
    quad(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0));
    quad(c(0, 0, 1), c(0, 1, 1), c(1, 1, 1), c(1, 0, 1));
    if (!used(i, j - 1)) quad(c(0, 0, 1), c(1, 0, 1), c(1, 0, 0), c(0, 0, 0));
    if (!used(i + 1, j)) quad(c(1, 0, 1), c(1, 1, 1), c(1, 1, 0), c(1, 0, 0));
    if (!used(i, j + 1)) quad(c(1, 1, 1), c(0, 1, 1), c(0, 1, 0), c(1, 1, 0));
    if (!used(i - 1, j)) quad(c(0, 1, 1), c(0, 0, 1), c(0, 0, 0), c(0, 1, 0));
  }
  return mesh(triangles, 40);
}

/**
 * Panneau : la dalle galbée est recoupée dans Sculta par le contour extrudé. `screws` y creuse des logements de vis,
 * `cuts` des volumes, `adds` y soude des renforts.
 */
export function plate(points, depth, { screws = [], cuts = [], adds = [], thickness = 3, r = 6, holes = [], cell = 6.5 } = {}) {
  const levels = points.map(([x, y]) => depth(x, y));
  const mould = side(points, Math.min(...levels) - 90, Math.max(...levels) + 90, { r, holes, bevel: 0, segments: 5 });
  // Quand une maille tombe pile sur le contour, la coupe peut rester ouverte : un autre pas de maillage règle la question.
  let made;
  for (const step of [cell, cell * 0.93, cell * 1.07, cell * 0.86]) {
    try { made = common(slab(points, depth, thickness, step), mould); break; } catch (error) { if (step === cell * 0.86) throw error; }
  }
  if (adds.length) made = unite(made, adds);
  const seats = screws.map(([x, y]) => cylinder([x, y, depth(x, y) - 1.2], [x, y, depth(x, y) + 30], 8, 24, 0));
  return polish(seats.length || cuts.length ? carve(made, seats, cuts) : made, depth);
}

/** Sur la face extérieure, les normales viennent de la surface elle-même et non des facettes. */
function polish(geometry, depth) {
  const { position, normal } = geometry.attributes;
  for (let i = 0; i < position.count; i += 1) {
    const [x, y, z] = [position.getX(i), position.getY(i), position.getZ(i)];
    if (Math.abs(depth(x, y) - z) > 0.35) continue;
    const n = [depth(x - 1.5, y) - depth(x + 1.5, y), depth(x, y - 1.5) - depth(x, y + 1.5), 3];
    const size = Math.hypot(...n);
    if ((n[0] * normal.getX(i) + n[1] * normal.getY(i) + n[2] * normal.getZ(i)) / size > 0.8) normal.setXYZ(i, n[0] / size, n[1] / size, n[2] / size);
  }
  return geometry;
}

/** Décor de faible épaisseur qui épouse une surface : le contour, extrudé, est recoupé dans Sculta par la peau du panneau. */
export function decal(points, depth, { lift = 0.8, thickness = 0.8, r = 1.5, holes = [], coarse = 26 } = {}) {
  return panel(points, (x, y) => depth(x, y) + lift, { thickness, r, holes, coarse, fine: 7, tolerance: 0.25 });
}
// Lettres larges du logo : contours dans un carré unité, trous à part.
const glyphs = {
  T: [[[0, 1], [0.94, 1], [0.94, 0.74], [0.61, 0.74], [0.61, 0], [0.33, 0], [0.33, 0.74], [0, 0.74]]],
  R: [[[0, 0], [0, 1], [0.76, 1], [0.94, 0.84], [0.94, 0.54], [0.76, 0.4], [0.96, 0], [0.65, 0], [0.48, 0.36], [0.27, 0.36], [0.27, 0]], [[0.27, 0.58], [0.27, 0.78], [0.66, 0.78], [0.66, 0.58]]],
  K: [[[0, 0], [0, 1], [0.27, 1], [0.27, 0.64], [0.63, 1], [0.98, 1], [0.5, 0.53], [0.98, 0], [0.63, 0], [0.27, 0.4], [0.27, 0]]],
  X: [[[0, 0], [0.32, 0.5], [0, 1], [0.32, 1], [0.49, 0.71], [0.66, 1], [0.98, 1], [0.66, 0.5], [0.98, 0], [0.66, 0], [0.49, 0.29], [0.32, 0]]],
  5: [[[0, 0], [0, 0.22], [0.6, 0.22], [0.6, 0.42], [0, 0.42], [0, 1], [0.86, 1], [0.86, 0.78], [0.26, 0.78], [0.26, 0.64], [0.72, 0.64], [0.86, 0.52], [0.86, 0.12], [0.74, 0]]],
  0: [[[0.12, 0], [0, 0.12], [0, 0.88], [0.12, 1], [0.76, 1], [0.88, 0.88], [0.88, 0.12], [0.76, 0]], [[0.26, 0.22], [0.26, 0.78], [0.62, 0.78], [0.62, 0.22]]],
  2: [[[0, 0], [0, 0.48], [0.14, 0.62], [0.6, 0.62], [0.6, 0.78], [0, 0.78], [0, 1], [0.74, 1], [0.86, 0.88], [0.86, 0.52], [0.74, 0.4], [0.26, 0.4], [0.26, 0.22], [0.86, 0.22], [0.86, 0]]]
};
/**
 * Mot couché sur la surface, une lettre par volume. `box` : [arrière, bas, longueur, hauteur] ; `s` : côté où il doit se lire,
 * l'avant de la moto étant à droite du côté droit et à gauche du côté gauche. `fall` : pente de la ligne vers l'avant.
 */
export function word(text, depth, [x0, y0, length, height], s, { slant = 0.25, fall = 0, lift = 1, thickness = 1 } = {}) {
  const pitch = length / text.length;
  const at = ([u, w], i) => {
    const run = (i + u * 0.92) * pitch + w * height * slant;
    const x = s > 0 ? x0 + run : x0 + length + height * slant - run;
    return [x, y0 + w * height - (x - x0) * fall];
  };
  return [...text].map((letter, i) => {
    const [line, ...holes] = glyphs[letter].map((points) => points.map((p) => at(p, i)));
    return decal(line, depth, { lift, thickness, r: height * 0.04, holes, coarse: 40 });
  });
}

/**
 * Coque posée à cheval sur l'axe de la moto. Chaque rangée donne son milieu [x, y], son bord [x, y] et sa demi-largeur ;
 * `power` règle le galbe entre les deux.
 */
export const deck = (rows, thickness = 3, { power = 2.4, steps = 4, cut } = {}) => shell(rows.map(([x, y, u, w, half]) => [-1, -0.88, -0.6, -0.3, 0, 0.3, 0.6, 0.88, 1].map((t) => {
  const k = Math.abs(t) ** power;
  return [x + (u - x) * k, y + (w - y) * k, half * t];
})), thickness, { steps, cut });
/** Tamis : le contour percé d'un quadrillage de losanges. */
export function sieve(points, depth, { pitch = 11, bar = 2.2, thickness = 1.6 } = {}) {
  const [xs, ys] = [0, 1].map((k) => points.map((p) => p[k]));
  const holes = [];
  const half = (pitch - bar) / 2;
  for (let j = 0, y = Math.min(...ys); y < Math.max(...ys); j += 1, y += pitch / 2) {
    for (let x = Math.min(...xs) + (j % 2 ? pitch / 2 : 0); x < Math.max(...xs); x += pitch) {
      if (inside(points, x, y) && reach(points, x, y) > half + bar) holes.push([[x - half, y], [x, y - half], [x + half, y], [x, y + half]]);
    }
  }
  return panel(points, depth, { r: 3, holes, thickness, coarse: 400, fine: 200, tolerance: 6 });
}
export { list, outline };
