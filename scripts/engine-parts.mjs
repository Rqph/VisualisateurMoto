// Corps du moteur partagés par les modèles des carters, des couvercles et du moteur complet.
//
// Repère : X vers l'avant, Y vers le haut, Z vers la droite de la moto ; origine sur l'axe du vilebrequin. Les positions viennent de la
// vue de gauche du dessin 248079, mise à l'échelle du pignon de sortie de 14 dents. Les pièces de fonderie sont creuses mais simplifiées.
import { degrees, evenly, ring } from './model-kit.mjs';
import { block, cylinder, front, move, pose, side, sleeve, stack } from './model-shapes.mjs';

export const mainShaft = [-78, 62];
export const outputShaft = [-131, 22];
export const lean = degrees(17);
/** Point du plan incliné des cylindres : `u` vers l'avant, `v` le long du cylindre. */
export const tilted = (u, v) => [u * Math.cos(lean) + v * Math.sin(lean), -u * Math.sin(lean) + v * Math.cos(lean)];
export const cylinderAxis = [Math.sin(lean), Math.cos(lean), 0];
export const cylinderSide = [Math.cos(lean), -Math.sin(lean), 0];
/** Volume dessiné debout, X vers l'avant et Y le long du cylindre, placé à la hauteur `v`. */
export const raise = (geometry, v = 0) => pose(geometry, cylinderSide, cylinderAxis, [...tilted(0, v), 0]);
export const deck = 128;
export const half = 86;

export const scaled = (points, k, [cx, cy] = [0, 0]) => points.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]);
/** Carter creux, ouvert sur le plan de joint (y = 0) : ceinture, deux joues percées et trois paliers. */
function box(profile, center, order, holesLeft, holesRight, wall = 0.93) {
  return [
    // `order` parcourt le contour d'un bord du plan de joint à l'autre ; la ceinture revient par l'intérieur.
    side([...order, ...scaled(order, wall, [center[0], 0]).reverse()], -half, half, { r: 8, bevel: 1.5 }),
    [-66, 0, 66].map((z) => side(web(order), z - 8, z + 8, { r: 3, bevel: 1 })),
    side(profile, -half, -half + 9, { r: 12, bevel: 1.5, holes: holesLeft }), side(profile, half - 9, half, { r: 12, bevel: 1.5, holes: holesRight })
  ];
}

/** Cloison de palier : demi-lunes du vilebrequin et de la boîte au plan de joint. */
function web(order) {
  const s = Math.sign(order[2][1]);
  const arc = (cx, r) => Array.from({ length: 13 }, (_, i) => [cx + r * Math.cos((i * Math.PI) / 12), s * r * Math.sin((i * Math.PI) / 12), 0]);
  const inner = scaled(order, 0.97, [-56, 0]);
  const back = [...arc(0, 20), ...arc(-126, 27)];
  return inner[0][0] < 0 ? [...inner, ...back] : [...inner, ...back.reverse()];
}
export const upperProfile = [[82, 0], [92, 34], [84, 70], [-28, 92], [-70, 112], [-118, 104], [-176, 62], [-196, 0]];
export const lowerProfile = [[-196, 0], [-190, -44], [-150, -92], [-96, -102], [52, -102], [80, -62], [82, 0]];

export function upperCase() {
  const bores = [-39, 39];
  return [
    ...box(upperProfile, [-56, 48], [...upperProfile].reverse(), [[...mainShaft, 21], [-10, 38, 17]], [[...mainShaft, 28], [-10, 38, 14]]),
    // Bloc-cylindres en une pièce avec le demi-carter supérieur.
    raise(stack([[-50, -90], [50, -90], [50, 90], [-50, 90]], [[56, 0.98], [deck - 8, 0.98], [deck - 7, 1.04], [deck, 1.04], [deck, 1.02]], { r: 14 })),
    raise(stack([[-46, -86], [46, -86], [46, 86], [-46, 86]], [[deck, 1], [deck + 0.6, 1], [deck + 0.6, 0.98]], { r: 12 })),
    bores.map((z) => raise(sleeve([0, deck - 4, z], [0, deck + 1.6, z], 34.5, 37.5, 56, 0.4))),
    [-60, -20, 20, 60].map((z) => raise(block(108, 5, 5, [0, 78, z], 1))), [70, 88, 106].map((v) => raise(block(104, 3, 184, [0, v, 0], 1))),
    // Nervures et bossages du dessus de boîte.
    [-52, -10, 32, 62].map((z) => side([[-66, 108], [-120, 100], [-178, 58], [-172, 54], [-116, 90], [-66, 98]], z, z + 5, { r: 2, bevel: 0.6 })),
    [[-186, 8], [70, 8]].flatMap(([x, y]) => [-66, 0, 66].map((z) => sleeve([x, y - 8, z], [x, y + 12, z], 4.4, 11, 28, 1.5))),
    sleeve([-190, 86, -34], [-190, 86, 34], 6.4, 14, 36, 2), block(34, 40, 60, [-176, 72, 0], 8, 3)
  ];
}
/** Alésages ouverts du bloc : la face sombre du cylindre, à poser dans une matière plus foncée. */
export const boreFaces = () => [-39, 39].map((z) => raise(cylinder([0, deck - 1, z], [0, deck + 0.9, z], 34.6, 56, 0.1)));

export function lowerCase() {
  return [
    ...box(lowerProfile, [-56, -48], lowerProfile, [[-70, -46, 16]], [[-84, -40, 30], [30, -50, 14]]),
    [[-186, -8], [70, -8]].flatMap(([x, y]) => [-66, 0, 66].map((z) => sleeve([x, y - 14, z], [x, y + 8, z], 4.4, 11, 28, 1.5))),
    // Appui du filtre et de l'échangeur, à l'avant ; pattes de fixation à l'arrière.
    cylinder([74, -48, 22], [96, -48, 22], 46, 56, 3), [-1, 1].map((s) => sleeve([-196, -70, s * 40 - 14], [-196, -70, s * 40 + 14], 6.4, 15, 36, 2)), block(40, 34, 110, [-180, -58, 0], 8, 3)
  ];
}

// ------------------------------------------------------------------ Couvercle d'alternateur et cache-pignon, à gauche
export const alternatorPlan = [[4, 82], [44, 74], [74, 44], [84, 4], [74, -42], [40, -74], [-6, -84], [-46, -72], [-72, -40], [-70, 4], [-62, 44], [-34, 74]];
export const alternatorEars = [[8, 90], [52, 76], [82, 40], [92, -8], [70, -58], [22, -88], [-34, -86], [-76, -52], [-76, 30], [-46, 74]];
export function alternatorCover() {
  const z = -half;
  const dome = pose(stack(alternatorPlan.map(([x, y]) => [x, y]), [[2, 1.02], [14, 1.02], [18, 0.98], [38, 0.94], [46, 0.86], [50, 0.74], [51, 0.3], [51, 0.24]], { r: 18, segments: 8 }), [1, 0, 0], [0, 0, -1], [0, 0, z]);
  return [
    dome, alternatorEars.map(([x, y]) => sleeve([x, y, z - 2], [x, y, z - 22], 3.3, 8.4, 28, 1.2)),
    evenly(8, 0.3).map((a) => pose(block(24, 4, 9, [0, 0, 0], 1.5), [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [66 * Math.cos(a), 66 * Math.sin(a), z - 42])),
    sleeve([0, 0, z - 49], [0, 0, z - 55], 17, 26, 48, 1.5), sleeve([-34, 40, z - 40], [-34, 40, z - 56], 9.4, 15, 36, 1.5),
    pose(front([[-15, -20], [15, -20], [15, 20], [-15, 20]], 0, 14, { r: 6, bevel: 2 }), [-0.3, 0.85, -0.5], [1, 0, 0], [6, 72, z - 26]),
    block(46, 24, 20, [26, 82, z - 16], 5, 2)
  ];
}
export const sprocketEars = [[-104, 76], [-184, 46], [-176, -34], [-96, -58]];
export function sprocketCover() {
  const z = -half - 22;
  const [cx, cy] = outputShaft;
  const plan = [[-92, 84], [-128, 80], [-178, 58], [-192, 14], [-186, -34], [-164, -66], [-140, -82], [-128, -74], [-96, -62], [-86, -20], [-84, 40]];
  return [
    side(plan, z - 3, z, { r: 12, bevel: 1 }), side(plan, z, z + 20, { r: 12, bevel: 0.6, holes: [scaled(plan, 0.955, [cx, cy])] }),
    pose(ring(0, 7, 38, 43, 2, 56), [0, 0, -1], [0, 1, 0], [cx, cy, z - 2]), cylinder([cx, cy, z - 2], [cx, cy, z - 5], 36, 56, 1.5),
    evenly(8).map((a) => pose(block(34, 3, 5, [18, 0, 0], 1), [Math.cos(a), Math.sin(a), 0], [-Math.sin(a), Math.cos(a), 0], [cx, cy, z - 5])),
    sprocketEars.map(([x, y]) => sleeve([x, y, z - 5], [x, y, z + 20], 3.3, 8, 24, 1)),
    side([[-142, -80], [-128, -76], [-150, -122], [-168, -132], [-172, -122]], z - 3, z + 6, { r: 5, bevel: 1 })
  ];
}

// ------------------------------------------------------------------ Couvercle d'embrayage, à droite
/** Un contour (x, y) couché dans le plan (x, z) de `stack` : une fois relevé, Z local pointe vers le bas. */
export const flipPlan = (points) => points.map(([x, y]) => [x, -y]);
export const clutchPlan = [[96, 34], [84, 62], [44, 74], [18, 108], [-28, 146], [-84, 156], [-138, 136], [-168, 92], [-172, 40], [-148, -10], [-104, -40], [-40, -52], [10, -58], [56, -48], [88, -14]];
export const clutchEars = [[104, 36], [76, 72], [36, 88], [10, 126], [-40, 158], [-94, 164], [-150, 140], [-180, 94], [-182, 36], [-154, -20], [-104, -50], [-40, -62], [18, -68], [70, -52], [100, -10]];
export function clutchCover() {
  const z = half;
  const [cx, cy] = mainShaft;
  const plane = (geometry, depth = 0) => pose(geometry, [1, 0, 0], [0, 0, 1], [0, 0, z + depth]);
  const round = evenly(40).map((a) => [84 * Math.cos(a), 84 * Math.sin(a)]);
  return [
    plane(stack(flipPlan(clutchPlan), [[2, 1.01], [14, 1.01], [20, 0.98], [32, 0.94], [35, 0.9], [35, 0.4]], { r: 20, segments: 8 })),
    plane(move(stack(round, [[18, 1.04], [42, 1], [52, 0.93], [56, 0.84], [56, 0.8], [53, 0.78], [53, 0.2]]), cx, 0, -cy)),
    clutchEars.map(([x, y]) => sleeve([x, y, z + 2], [x, y, z + 24], 3.3, 8.4, 28, 1.2)),
    [[40, 14], [58, 30], [66, 6]].map(([x, y]) => block(5, 40, 8, [x, y, z + 36], 2)), sleeve([64, 26, z + 28], [74, 44, z + 52], 11, 17, 40, 2),
    sleeve([-30, -28, z + 30], [-30, -28, z + 40], 11, 16, 40, 1.5), cylinder([-128, 126, z + 26], [-162, 150, z + 26], 13, 36, 2), sleeve([-160, 148, z + 26], [-172, 157, z + 26], 7, 15, 36, 1.5)
  ];
}

// ------------------------------------------------------------------ Carter d'huile
export const sumpPlan = [[56, -84], [56, 84], [-100, 84], [-128, 60], [-128, -60], [-100, -84]];
export const sumpEars = [[64, -76], [64, -26], [64, 26], [64, 76], [16, 92], [-36, 92], [-88, 92], [-134, 46], [-134, -46], [-88, -92], [-36, -92], [16, -92]];
export function sump() {
  const y = -104;
  return [
    stack(sumpPlan, [[y - 58, 0.62, 0.6, -34, 0], [y - 52, 0.7, 0.68, -30, 0], [y - 26, 0.86, 0.88, -10, 0], [y - 7, 0.95], [y - 6, 1.01], [y, 1.01], [y, 0.95], [y - 8, 0.91], [y - 26, 0.8, 0.82, -10, 0], [y - 50, 0.64, 0.62, -30, 0]], { r: 10 }),
    sumpEars.map(([x, z]) => sleeve([x, y - 16, z], [x, y, z], 3.3, 8, 24, 1)),
    [-60, -20, 20].map((x) => block(3, 34, 118, [x, y - 28, 0], 1)), [-30, 30].map((z) => block(150, 30, 3, [-32, y - 28, z], 1)),
    [-50, -20, 20, 50].map((z) => block(4, 32, 4, [52, y - 26, z], 1.4)), sleeve([-2, y - 46, 40], [18, y - 46, 40], 7, 14, 36, 1.5)
  ];
}

// ------------------------------------------------------------------ Filtre à huile
export const filterAxis = [1, 0, 0];
export function oilFilter(x0 = 0) {
  return [cylinder([x0, 0, 0], [x0 + 62, 0, 0], 33, 56, 5), cylinder([x0 - 4, 0, 0], [x0 + 3, 0, 0], 34.5, 56, 1), evenly(14).map((a) => block(15, 4, 7, [x0 + 52, 32, 0], 1.5).rotateX(a))];
}
