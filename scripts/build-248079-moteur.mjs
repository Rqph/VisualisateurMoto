// Moteur complet, dessin 248079. Usage : node scripts/build-248079-moteur.mjs
//
// Le catalogue ne connaît qu'un repère, l'ensemble : le modèle est donc d'un seul tenant. Silhouette et positions relevées
// sur la vue de gauche du dessin ; les corps détaillés sont dans les modèles 248080 à 248091.
import { aim, circle, evenly, extrude, socketScrew, toothed } from './model-kit.mjs';
import {
  alternatorCover, alternatorEars, clutchCover, clutchEars, deck, half, lowerCase, mainShaft, oilFilter, outputShaft, raise, sump, sumpEars, tilted, upperCase
} from './engine-parts.mjs';
import { assembly, block, cylinder, flexible, hexScrew, move, paint, pose, sleeve, stack } from './model-shapes.mjs';

const m = assembly({ file: 'complete-engine-248079', name: 'moteur', stages: 1, scale: 1.05, yaw: 215, anchor: { px: [320, 220], at: [0, 0, 0] } });
const left = [0, 0, -1];
const right = [0, 0, 1];
const small = hexScrew(6, 8, 8);
const v = (y) => deck + y;
const headPlan = [[-58, -96], [58, -96], [58, 96], [-58, 96]];
const pipe = (z) => raise(cylinder([-52, v(46), z], [-104, v(76), z], 27, 44, 2));
const sprocket = toothed(14, [[0.02, 30], [0.2, 31.5], [0.36, 37], [0.5, 39], [0.64, 37], [0.8, 31.5], [0.98, 30]]);
sprocket.holes.push(circle(9), ...evenly(6).map((a) => circle(3.6, 21, a)));
const pump = [-56, -64];

m.add(1, 1, paint(
  'aluminium', upperCase(), lowerCase(),
  raise(stack(headPlan, [[v(2), 0.96], [v(3), 1], [v(18), 1], [v(20), 0.95], ...[24, 33, 42, 51].flatMap((h) => [[v(h), 0.95], [v(h + 0.6), 1.005], [v(h + 3.4), 1.005], [v(h + 4), 0.95]]), [v(62), 0.95], [v(64), 1.02], [v(90), 1.02], [v(90), 0.9]], { r: 14 })),
  [-30, 0, 30].map((z) => raise(block(122, 40, 5, [0, v(40), z * 2.4], 1.5))),
  'laqué noir', alternatorCover(), clutchCover(), sump(),
  raise(stack(headPlan, [[v(92), 0.98], [v(92), 1.04], [v(98), 1.04], [v(100), 1], [v(118), 0.96, 0.96], [v(130), 0.72, 0.86], [v(133), 0.6, 0.8]], { r: 16 })),
  [-1, 1].flatMap((s) => [-60, 0, 60].map((z) => raise(cylinder([s * 58, v(104), z], [s * 63, v(104), z], 11, 32, 1.5)))),
  oilFilter().flat().map((g) => move(g, 100, -48, 22)),
  'caoutchouc', raise(stack(headPlan, [[v(90), 1.01], [v(92), 1.01], [v(92), 0.9]], { r: 14 })), [-39, 39].map((z) => pipe(z)),
  [-39, 39].map((z) => raise(cylinder([0, v(126), z], [0, v(150), z], 14, 36, 2))),
  'fonte', [-39, 39].map((z) => [
    raise(sleeve([-98, v(72), z], [-146, v(100), z], 21, 28, 48, 1.5)), raise(cylinder([-122, v(84), z], [-128, v(114), z], 8, 24, 1)), raise(block(26, 24, 34, [-112, v(60), z], 4, 2))
  ]), raise(cylinder([-122, v(86), -76], [-122, v(86), 76], 7, 24, 1)), raise(cylinder([-122, v(86), -74], [-122, v(86), -84], 21, 40, 2)),
  'plastique noir', [-39, 39].map((z) => [
    raise(block(20, 18, 24, [4, v(156), z], 4, 2)), raise(flexible([[14, v(158), z], [50, v(162), z - 12], [84, v(160), z - 20]], 4)), raise(block(30, 13, 16, [98, v(160), z - 22], 3)),
    raise(cylinder([-128, v(110), z], [-136, v(142), z], 9, 24, 1.5)), raise(block(26, 14, 14, [-146, v(136), z], 3))
  ]), raise(block(22, 24, 120, [-150, v(126), 0], 4, 2)),
  'acier', pose(extrude(sprocket, -3.6, 3.6, 1.1, 14), right, [0, 1, 0], [...outputShaft, -half - 12]), cylinder([...outputShaft, -half - 24], [...outputShaft, -half], 14, 6, 1),
  cylinder([...outputShaft, -half - 30], [...outputShaft, -half], 9, 28, 1),
  alternatorEars.map(([x, y]) => aim(small, left, [x, y, -half - 22])), clutchEars.map(([x, y]) => aim(small, right, [x, y, half + 24])), sumpEars.map(([x, z]) => aim(small, [0, -1, 0], [x, -120, z])),
  [-70, 0, 70].map((z) => raise(aim(socketScrew(8, 8), [0, 1, 0], [30, v(133), z]))),
  cylinder([0, 0, -half - 54], [0, 0, -half - 57], 17, 40, 1), cylinder([-34, 40, -half - 55], [-34, 40, -half - 58], 9, 24, 0.8), cylinder([...mainShaft, half + 53], [...mainShaft, half + 55], 60, 56, 1),
  // Pompe à eau, démarreur et sa durite.
  'aluminium', cylinder([...pump, -half - 34], [...pump, -half + 4], 36, 48, 4), cylinder([...pump, -half - 48], [...pump, -half - 33], 17, 40, 2), cylinder([pump[0], pump[1] - 26, -half - 14], [pump[0] + 46, pump[1] - 40, -half - 14], 14, 36, 2),
  'laqué noir', cylinder([-50, 128, -60], [-50, 128, 40], 27, 48, 4), 'caoutchouc', flexible([[...tilted(-54, deck + 20), -70], [-40, 158, -84], [-60, 150, -92], [-84, 128, -90]], 10),

), []);

await m.write();
