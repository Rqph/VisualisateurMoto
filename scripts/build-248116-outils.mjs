// Outillage d'atelier, dessin 248116. Usage : node scripts/build-248116-outils.mjs
//
// Planche d'outils, sans montage : chaque outil est posé comme sur le dessin. L'échelle est estimée.
import { degrees, evenly, polygon, extrude, revolve, ring, sector } from './model-kit.mjs';
import { assembly, block, cylinder, nut, paint, pose, sheet, side, sleeve, top } from './model-shapes.mjs';

const S = 2;
const m = assembly({ file: 'workshop-tools-248116', name: 'outils', stages: 1, scale: S, depth: 1, anchor: { px: [320, 220], at: [0, 0, 0] } });
const { at, turn } = sheet([320, 220], S);
const put = (part, bodies, x, y, rotation) => m.add(part, 1, bodies, [at(x, y), undefined, rotation]);
const both = (make) => [-1, 1].map(make);
const hex = (size, x0, x1) => extrude(polygon(6, size), x0, x1, 1.2);

// 1 : extracteur du couvercle de volant, vis de poussée dans son corps fileté.
put(1, paint('acier sombre', ring(-62, -24, 9, 31, 2, 56), ring(-24, 10, 9, 38, 2, 56), hex(44, 10, 28), 'acier', cylinder([-78, 0, 0], [54, 0, 0], 13, 36, 2), cylinder([-86, 0, 0], [-78, 0, 0], 7, 28, 2), hex(44, 46, 100)), 50, 104, turn(72, -14));
// 2 : clé en T, demi-douille au bout de la tige.
put(2, paint('acier', cylinder([0, -114, 0], [0, 114, 0], 17, 40, 1.5), cylinder([-118, 0, 0], [0, 0, 0], 17, 40, 1), 'acier sombre', extrude(sector(17, 44, degrees(170), degrees(370)), -158, -112, 1, 40), ring(-19, -12, 16, 23, 3, 40)), 97, 243, turn(35, -10));
// 3 : outil de maintien du volant, sangle passée autour de la tige.
const strap = [[-6, 0], [-14, 60], [-24, 100], [-30, 150], [-20, 205], [14, 238], [56, 242], [92, 222], [108, 180], [98, 130], [66, 78], [28, 34], [14, 0]];
const band = (offset) => strap.map(([x, y], i) => { const [a, b] = [strap[Math.max(0, i - 1)], strap[Math.min(strap.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * offset, y + ((b[0] - a[0]) / l) * offset]; });
put(3, paint('acier', cylinder([-124, 0, 0], [76, 0, 0], 11, 36, 1.5), 'caoutchouc', cylinder([-160, 0, 0], [-122, 0, 0], 28, 48, 5), ring(-122, -110, 10, 16, 2, 36), 'acier sombre', side([[70, -34], [92, -34], [104, -30], [98, 0], [104, 30], [92, 34], [70, 34], [56, 12], [56, -12]], -16, 16, { r: 4, bevel: 2 }), sleeve([-14, 0, 0], [6, 0, 0], 11, 19, 32, 2), both((s) => cylinder([-4, s * 16, 0], [-4, s * 30, 0], 6, 20)),
  'acier', side([...band(1.4), ...band(-1.4).reverse()].map(([x, y]) => [y - 6, -x + 6]), -9, 9, { smooth: true, bevel: 0.3 })), 443, 165, turn(82));
// 4 : extracteur de volant magnétique.
put(4, paint('acier sombre', ring(-62, 36, 12, 36, 3, 60), ring(-70, -58, 28, 33, 1, 56), ring(-8, -5, 35, 36.8, 0.4, 60), 'acier', cylinder([-58, 0, 0], [78, 0, 0], 12, 36, 1), ring(34, 44, 10, 20, 1, 40), hex(42, 74, 98)), 183, 362, turn(63, -32));
// 5 : outil de blocage du tendeur de chaîne.
put(5, paint('acier sombre', cylinder([-34, 0, 0], [34, 0, 0], 48, 56, 2), 'acier', cylinder([-100, 0, 0], [92, 0, 0], 12, 36, 1), block(36, 26, 8, [-86, 0, 0], 2), cylinder([72, 0, 0], [100, 0, 0], 36, 48, 2), 'laqué noir', cylinder([0, -14, 44], [0, -14, 49], 7, 24), cylinder([86, 20, 28], [86, 20, 33], 5, 20)), 304, 263, turn(52, 8));
// 6 : clé d'embrayage, plateau à six doigts réglables. Plateau horizontal : la vue est celle du dessin.
const slots = evenly(6).map((a) => a + 0.3);
const lever = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
put(6, paint('acier sombre', top(evenly(72).map((a) => lever(a, 108)), -9, 9, { bevel: 2, holes: [[0, 0, 42], ...slots.map((a) => { const [c, s] = [Math.cos(a), Math.sin(a)]; return [[56, -6], [92, -6], [92, 6], [56, 6]].map(([u, w]) => [u * c - w * s, u * s + w * c]); })] }),
  'acier', slots.map((a) => { const [x, z] = lever(a, 74); return [cylinder([x, -56, z], [x, -9, z], 13, 32, 1.5), cylinder([x, -9, z], [x, 30, z], 6, 24), pose(nut(12, 11, 15), [0, 1, 0], [1, 0, 0], [x, 10, z])]; }), pose(hex(28, 0, 46), [0, 1, 0], [1, 0, 0], [62, 12, -66])), 425, 355);
// 7 : serre-joint en C, vis à barre en haut, pointe d'appui en bas.
const jaw = [[14, 78], [60, 78], [82, 74], [88, 60], [88, -60], [76, -78], [50, -84], [-14, -84], [-14, -68], [44, -68], [62, -60], [70, -46], [70, 50], [64, 60], [14, 62]];
put(7, paint('acier sombre', side(jaw.map(([x, y]) => [x + 4, y]), -8, 8, { r: 7, bevel: 2 }), sleeve([6, 50, 0], [6, 92, 0], 5, 11, 32, 1), sleeve([6, -100, 0], [6, -62, 0], 5, 11, 32, 1), 'acier', cylinder([6, 6, 0], [6, 132, 0], 5, 24), cylinder([-34, 132, 0], [48, 132, 0], 5, 24, 1.5), cylinder([6, -146, 0], [6, -40, 0], 5, 24), cylinder([6, -42, 0], [6, -18, 0], 9, 28, 1.5), ring(-12, 14, 6, 12, 1, 32).rotateZ(Math.PI / 2).translate(6, 2, 0), cylinder([6, -30, 0], [6, -8, 0], 6, 24, 1)), 193, 118, turn(-16));
// 8 : clé à barre en T, tenon au bout.
put(8, paint('acier', cylinder([-142, 0, 0], [152, 0, 0], 20, 44, 1.5), cylinder([128, -92, 0], [128, 92, 0], 8, 28, 2), 'acier sombre', block(20, 9, 26, [-150, 10, 0], 2)), 310, 118, turn(68));
// 9 : douille à ergots.
put(9, paint('acier sombre', ring(-10, 72, 17, 34, 2, 56), ring(-48, -10, 28, 41, 3, 60), 'acier', evenly(4).map((a) => cylinder([-66, 34, 0], [-46, 34, 0], 5.5, 20).rotateX(a + 0.4)), 'laqué noir', ring(10, 71, 14, 17.4, 0.4, 12)), 580, 86, turn(63, 26));
// 10 : secteur denté de blocage, tige et poignée.
const rack = [[0, 0], ...evenly(9).slice(0, 8).flatMap((_, i) => { const a = degrees(180 + 8 + i * 9.5); return [lever(a, 60), lever(a + degrees(5), 52)]; }), [0, -62]];
put(10, paint('acier', cylinder([0, -66, 0], [0, 100, 0], 9, 32, 1.5), pose(cylinder([0, 0, 0], [150, 0, 0], 21, 44, 2), [0.88, 0.47, 0], [-0.47, 0.88, 0], [6, 84, 0]), 'acier sombre', side(rack.map(([x, y]) => [x + 9, y - 62]), -7, 7, { bevel: 1 })), 527, 236, turn(0));
await m.write();
