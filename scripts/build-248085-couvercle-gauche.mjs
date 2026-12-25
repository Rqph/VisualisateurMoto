// Couvercle d'alternateur et cache-pignon, dessin 248085. Usage : node scripts/build-248085-couvercle-gauche.mjs
//
// Repère du moteur (voir engine-parts.mjs) ; la vue est tournée pour présenter le côté gauche. Contours relevés sur les
// dessins 248079 et 248085, ordre de dépose du manuel d'atelier, p. 329 à 335 et 339. Le galbe du couvercle est simplifié.
import { Path } from 'three';
import { evenly, extrude, polygon, ring, revolve } from './model-kit.mjs';
import { alternatorCover, alternatorEars, alternatorPlan, half, scaled, sprocketCover, sprocketEars } from './engine-parts.mjs';
import { assembly, block, cylinder, flexible, hexScrew, oRing, paint, side, sleeve } from './model-shapes.mjs';

const m = assembly({ file: 'lh-engine-cover-248085', name: 'couvercle-gauche', stages: 4, scale: 1.12, depth: 0.2, yaw: 180, anchor: { px: [182, 305], at: [0, 0, -half - 25] } });
const left = [0, 0, -1];
const z = -half;

m.add(9, 3, paint('laqué noir', alternatorCover()), []);
const gasket = scaled(alternatorPlan, 1.055);
m.add(13, 4, paint('acier sombre', side(gasket, z - 0.6, z + 0.6, { r: 18, bevel: 0.1, holes: [scaled(alternatorPlan, 0.93)] }), alternatorEars.map(([x, y]) => sleeve([x, y, z - 0.6], [x, y, z + 0.6], 3.4, 8, 20, 0.1))), [[], [431, 212]]);
m.add(10, 2, paint('plastique noir', sprocketCover()), [[], [334, 326]]);
m.add(1, 4, paint('acier', ring(-6, 6, 3.4, 5, 0.6, 28)), [[...alternatorEars[1], z], [370, 227], left], [[...alternatorEars[6], z], [381, 272], left]);
const m25 = paint('acier', hexScrew(6, 25, 8.5));
const spots = [[67, 283], [32, 317], [20, 349], [14, 359], [27, 374], [45, 388], [109, 378], [106, 392], [153, 369], [70, 295]];
m.add(8, 1, m25, ...alternatorEars.slice(0, 10).map(([x, y], i) => [[x, y, z - 22], spots[[1, 0, 9, 2, 3, 4, 5, 7, 6, 8][i]], left]));
m.add(15, 1, paint('acier', hexScrew(6, 30, 8.5)), ...sprocketEars.map(([x, y], i) => [[x, y, z - 27], [[267, 287], [244, 299], [249, 332], [274, 376]][i], left]));
m.add(14, 3, paint('acier', hexScrew(6, 32, 8.5)), [[-34, 74, z - 14], [345, 230], left], [[-112, 60, z - 4], [358, 254], left], [[-100, -46, z - 4], [385, 247], left]);
m.add(11, 2, paint('acier sombre', side([[-20, -8], [18, -8], [18, 8], [2, 10], [-6, 18], [-14, 16], [-20, 6]], 0, 2, { r: 3, holes: [[-8, 11, 3.3]] }), block(36, 2, 14, [0, -8, 7], 0.8)), [[-52, 96, z - 6], [340, 203]]);
m.add(12, 1, paint('acier', hexScrew(6, 12, 8)), [[-60, 107, z - 6], [360, 188], left]);

// ------------------------------------------------------------------ Bouchons de visite et capteur de phase
const socket = polygon(6, 10, undefined, Path);
const cap = (r, depth, slot) => {
  const disc = polygon(48, r * 2);
  if (!slot) disc.holes.push(socket);
  return [extrude(disc, 1, 6, 0.8, 4), ring(0, 1.4, 0.01, r, 0.2, 48), revolve([[-depth, 0.01], [-depth, r * 0.7], ...Array.from({ length: 5 }, (_, i) => [[-depth + 0.8 + i * 1.4, r * 0.72], [-depth + 1.5 + i * 1.4, r * 0.77]]).flat(), [0, r * 0.76], [0, 0.01]], 48),
    slot ? [block(1.4, 4, r * 1.5, [6.6, 0, 0], 0.6), ring(5.6, 7, r * 0.55, r * 0.7, 0.3, 48)] : []];
};
m.add(5, 2, paint('caoutchouc', oRing(17.4, 1.5)), [[0, 0, z - 56], [95, 342], left]);
m.add(4, 1, paint('aluminium', cap(22, 9, true)), [[0, 0, z - 57], [66, 352], left]);
m.add(2, 2, paint('caoutchouc', oRing(9.6, 1.3)), [[-34, 40, z - 57], [121, 316], left]);
m.add(3, 1, paint('aluminium', cap(13, 8, false)), [[-34, 40, z - 58], [105, 321], left]);
m.add(7, 2, paint('plastique noir', cylinder([-20, 0, 0], [6, 0, 0], 8), block(9, 34, 18, [5, 8, 0], 5, 2), cylinder([8, 0, 0], [20, 10, 0], 7, 24, 1.5), flexible([[14, 6, 0], [24, 20, 0], [24, 34, 4]], 6), block(20, 16, 18, [24, 40, 5], 3), 'caoutchouc', ring(-6, -3, 7, 9.4, 0.8, 28)), [[6, 72, z - 40], [242, 230], [-0.3, 0.6, -0.8]]);
m.add(6, 1, paint('acier', hexScrew(6, 12, 8)), [[6, 90, z - 46], [255, 232], [-0.3, 0.6, -0.8]]);

await m.write();
