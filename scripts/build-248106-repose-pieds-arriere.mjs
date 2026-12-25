// Repose-pieds passager, dessin 248106. Usage : node scripts/build-248106-repose-pieds-arriere.mjs
//
// Formes de fonderie relevées sur le dessin : le manuel n'en donne aucune cote. Chaque côté reprend le même empilage de l'axe.
import { assembly, bent, block, circlip, cylinder, flexible, oRing, paint, side, sleeve, socketScrew, spring, top, washer } from './model-shapes.mjs';

const m = assembly({ file: 'rear-footpeg-248106', name: 'repose-pieds-passager', stages: 6, scale: 1.4, depth: 0.12, yaw: -75, anchor: { px: [250, 265], at: [330, 480, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];
const down = [0, -1, 0];
const hinge = (s, y = 0) => [330, 430 + y, s * 176];

// ------------------------------------------------------------------ Supports
const boss = (x, y, z0, z1, r = 15) => sleeve([x, y, z0], [x, y, z1], 5, r, 36, 1.5);
const clevis = (s) => [21, -30].map((y) => side([[306, 430 + y], [352, 430 + y], [352, 439 + y], [306, 439 + y]], s * 148, s * 194, { r: 3, bevel: 1.5 }));
m.add(6, 6, paint(
  'aluminium', side([[420, 640], [440, 640], [430, 590], [390, 560], [386, 520], [404, 480], [400, 440], [372, 410], [352, 330], [330, 250], [318, 262], [312, 350], [300, 430], [310, 500], [360, 540], [370, 590], [396, 610]], 136, 146, { r: 14, bevel: 2.5, holes: [[[330, 420], [360, 420], [340, 320], [326, 330]], [356, 480, 14]] }),
  bent([[424, 628, 150], [386, 578, 156], [352, 540, 156], [324, 440, 152]], 7, { bend: 30 }), bent([[396, 470, 150], [380, 410, 156], [334, 262, 150]], 6, { bend: 30 }), boss(424, 630, 130, 158), boss(384, 512, 130, 160), sleeve([350, 480, 134], [350, 480, 158], 14, 24, 44, 2), clevis(1)
), [[], [100, 198]]);
m.add(11, 6, paint(
  'aluminium', bent([[470, 640, -146], [400, 540, -150], [330, 440, -150]], 11, { bend: 40, sides: 18 }), bent([[500, 480, -146], [420, 456, -150], [330, 430, -150]], 11, { bend: 40, sides: 18 }),
  side([[476, 646], [456, 654], [316, 446], [340, 430]], -146, -140, { r: 8, bevel: 1.5 }), side([[508, 492], [508, 468], [330, 414], [320, 440]], -146, -140, { r: 8, bevel: 1.5 }), boss(470, 640, -160, -132, 18), boss(500, 480, -160, -132, 18),
  side([[300, 402], [360, 402], [366, 450], [340, 470], [300, 464]], -156, -138, { r: 10, bevel: 3 }), clevis(-1)
), [[], [322, 184]]);
m.add(12, 1, paint('acier', socketScrew(8, 16)), [[424, 630, 160], [44, 104], right], [[384, 512, 162], [20, 188], right], [[470, 640, -162], [357, 125], left], [[500, 480, -162], [288, 237], left]);

// ------------------------------------------------------------------ Repose-pied, caoutchouc et verrouillage à bille
const px = {
  '1': { pin: [144, 241], pad: [190, 228], peg: [185, 279], hook: [172, 312], screw: [161, 339], stack: [[240, 306], [259, 318], [271, 326], [290, 337], [305, 348], [319, 357], [335, 371]] },
  '-1': { pin: [317, 174], pad: [492, 206], peg: [470, 256], hook: [467, 292], screw: [466, 318], stack: [[495, 294], [514, 303], [526, 311], [546, 326], [561, 342], [580, 353], [597, 368]] }
};
for (const [s, pegPart, padPart, hookPart] of [[1, 5, 4, 3], [-1, 14, 8, 9]]) {
  const p = px[s];
  const flat = (points) => points.map(([x, z]) => [x, s * z]);
  const body = flat([[-16, 14], [15, 14], [17, 34], [15, 112], [0, 126], [-15, 112], [-17, 34]]);
  m.add(pegPart, 5, paint('laqué noir', top(body, -8, 9, { r: 9, bevel: 2.5 }), Array.from({ length: 8 }, (_, i) => block(24, 3, 4, [0, 10, s * (40 + i * 9)], 1.2)), sleeve([0, -20, 0], [0, 20, 0], 4.3, 12, 36, 1.5), side([[-12, -14], [12, -14], [12, 14], [-12, 14]], s * 4, s * 24, { r: 5, bevel: 2 })), [hinge(s), p.peg]);
  m.add(padPart, 4, paint('caoutchouc', top(flat([[-15, 32], [15, 32], [16, 100], [0, 122], [-16, 100]]), 11, 17, { r: 8, bevel: 2 }), top(flat([[-12, 38], [12, 38], [12, 92], [-12, 92]]), 16, 19, { r: 5, bevel: 1 }), side([[-13, 11], [13, 11], [9, 2], [-9, 2]], s * 54, s * 96, { r: 2 })), [hinge(s), p.pad]);
  m.add(hookPart, 3, paint('caoutchouc', side([[-14, 0], [14, 0], [10, -11], [-10, -11]], s * -13, s * 13, { r: 3, bevel: 1.5 }), 'acier', sleeve([0, -12, 0], [0, -9, 0], 2.2, 5, 24, 0.4)), [hinge(s, -8).map((v, i) => (i === 2 ? v + s * 74 : v)), p.hook]);
  m.add(10, 2, paint('acier', socketScrew(4, 14)), [hinge(s, -20).map((v, i) => (i === 2 ? v + s * 74 : v)), p.screw, down]);
  m.add(13, 3, paint('acier', cylinder([-66, 0, 0], [0, 0, 0], 4, 28, 0.8), cylinder([0, 0, 0], [4, 0, 0], 6.6, 32, 1.2)), [hinge(s, 31), p.pin, up]);
  const at = (y, x = 0, z = 0) => [330 + x, 430 + y, s * (176 + z)];
  m.add(15, 5, paint('acier sombre', spring([0, -5, 0], [0, 6, 0], 9, 1.4, 3.5), flexible([[9, -5, 0], [16, -6, 6], [22, -6, 14]], 1.4, { sides: 8 }), flexible([[-9, 6, 0], [-16, 6, 6], [-20, 6, 12]], 1.4, { sides: 8 })), [at(-14), p.stack[0]]);
  m.add(16, 5, paint('acier', spring([0, -7, 0], [0, 7, 0], 3.2, 0.8, 5)), [at(-12, 10, 12), p.stack[1]]);
  m.add(17, 4, paint('acier', cylinder([-3.6, 0, 0], [3.6, 0, 0], 3.6, 24, 3.2)), [at(-21, 10, 12), p.stack[2], up]);
  m.add(18, 3, paint('acier', top([[-17, s * -12], [10, s * -14], [18, s * 2], [14, s * 22], [0, s * 28], [-10, s * 12]], -1.2, 1.2, { r: 6, bevel: 0.4, holes: [[0, 0, 4.3], [10, s * 12, 2.6], [-3, s * 17, 2.6]] })), [at(-34), p.stack[3]]);
  m.add(7, 2, paint('acier', circlip(3.8, 1.1, 2.4)), [at(-35.6), p.stack[4], up]);
  m.add(2, 1, paint('acier', washer(4.2, 8.6, 1.4)), [at(-34.2, 0, 0), p.stack[5], up]);
  m.add(1, 1, paint('acier', [-1.1, 1.1].map((k) => cylinder([-13, 0, k], [10, 0, k], 0.9, 10, 0.2)), oRing(2.2, 0.9).rotateY(Math.PI / 2).translate(12, 0, 0)), [at(-33), p.stack[6]]);
}

await m.write();
