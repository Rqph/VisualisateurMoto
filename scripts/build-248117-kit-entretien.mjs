// Kit d'entretien, planche 248117 : photos de cinq articles, sans numéro ni montage. Usage : node scripts/build-248117-kit-entretien.mjs
//
// Proportions relevées sur les photos ; dimensions estimées.
import { evenly, extrude, polygon, revolve, ring } from './model-kit.mjs';
import { assembly, block, cylinder, oRing, paint, sheet, side } from './model-shapes.mjs';

const m = assembly({ file: 'maintenance-kit-248117', name: 'kit-entretien', stages: 1, scale: 1, depth: 1, anchor: { px: [395, 190], at: [0, 0, 0] } });
const { at, turn } = sheet([395, 190], 1);
// Au repos, les articles sont regroupés ; écartés, ils prennent la place des photos.
const put = (part, bodies, rest, px, rotation) => m.add(part, 1, bodies, [at(...rest), px, rotation]);

const frame = [[-72, -46], [52, -46], [72, -28], [60, 46], [-66, 52]];
put(3, paint('caoutchouc', side(frame, -13, 13, { r: 10, bevel: 5, holes: [frame.map(([x, y]) => [x * 0.86, y * 0.82])] }), 'papier', evenly(44).map((_, i) => block(1.3, 76, 18, [-58 + i * 2.72, 1, 0], 0.3)), 'plastique gris', [-22, 20].map((y) => block(118, 1.4, 1.4, [0, y, 10.2], 0.3))), [262, 180], [100, 138], turn(5, 20));
put(4, paint('papier', ring(-24, 24, 7, 15, 0.6, 40), evenly(30).map((a) => block(46, 2.4, 1.1, [0, 15.6, 0], 0.3).rotateX(a)), 'plastique clair', ring(-28, -23, 6, 18.5, 1.2, 44), ring(23, 28, 6, 18.5, 1.2, 44), 'plastique gris', ring(-34, -27, 5, 8, 0.8, 32)), [430, 128], [300, 135], turn(35, 14));
put(2, paint('laqué noir', revolve([[-58, 22], [-58, 46], [-54, 50], [36, 50], [46, 48], [54, 42], [58, 34], [58, 0.01]], 72), evenly(14).map((a) => block(16, 5, 11, [46, 45, 0], 2).rotateX(a)), 'caoutchouc', ring(-61, -57, 40, 46, 1, 60), 'acier', ring(-59, -56, 11, 45, 0.5, 60), 'plastique clair', ring(-20, 14, 49.6, 50.4, 0.1, 72)), [430, 220], [490, 138], turn(-18, 28));
put(6, paint('caoutchouc', oRing(33, 1.8)), [510, 130], [690, 130], turn(90, 58));
put(5, paint('acier', ring(-34, -14, 0.01, 5, 0.6, 28), evenly(12).map((_, i) => ring(-33 + i * 1.6, -32 + i * 1.6, 4.4, 5.5, 0.3, 24)), extrude(polygon(6, 17.5), -6, 6, 1), ring(-14, -6, 0.01, 8.4, 0.8, 36), cylinder([-38, 0, 0], [-34, 0, 0], 1.3, 16, 0.3), block(1.4, 6, 2, [-38.4, 2.6, 0], 0.4), block(5, 1.4, 2, [-36, 5, 0], 0.4), 'plastique clair', revolve([[6, 0.01], [6, 6.4], [12, 5.4], [18, 5.4], [18.6, 5], [19.2, 5.4], [22, 5.4], [22.6, 5], [23.2, 5.4], [40, 4.8], [41, 0.01]], 32), 'acier', cylinder([41, 0, 0], [52, 0, 0], 3, 24, 0.8), ring(45, 47, 0.01, 3.8, 0.4, 24)), [525, 225], [690, 295], turn(45, 10));
await m.write();
