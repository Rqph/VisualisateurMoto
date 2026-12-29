// Guidon, commandes, câbles et rétroviseurs, dessin 248108. Usage : node scripts/build-248108-guidon.mjs
//
// Cintre et commandes relevés sur le dessin ; recul et hauteur du cintre recalés sur la vue de profil. Les protège-mains et rétroviseurs sont des coques approchées. Le parcours des câbles,
// montrés posés, est indicatif. Les n° 36 à 40, listés au catalogue, ne sont pas sur le dessin.
import { evenly } from './model-kit.mjs';
import { assembly, bent, block, clipNut, cylinder, flexible, hexScrew, loft, nut, paint, panScrew, pose, shell, side, sleeve, socketScrew, washer } from './model-shapes.mjs';
import { shade } from './sculta.mjs';

const m = assembly({ file: 'handlebar-ctrl-248108', name: 'guidon', stages: 5, scale: 2.3, depth: 0.2, yaw: -72, anchor: { px: [280, 212], at: [1115, 1150, 0] } });
const right = [0, 0, 1];
const left = [0, 0, -1];
const up = [0, 1, 0];

// ------------------------------------------------------------------ Cintre. Demi-guidon droit : z positif.
/** Recul et relevage gagnés à mesure qu'on s'éloigne des pontets ; tout ce que porte le cintre les suit. */
const back = ([x, y, z]) => {
  const far = Math.max(0, Math.abs(z) - 110);
  const ease = far < 90 ? (far * far) / 180 : far - 45;
  return [x - ease * 0.33, y + Math.min(26, ease * 0.4) + ease * 0.08, z];
};
const swept = (geometry) => {
  const result = geometry.clone();
  const { position } = result.attributes;
  for (let i = 0; i < position.count; i += 1) position.setXYZ(i, ...back([position.getX(i), position.getY(i), position.getZ(i)]));
  return shade(result.attributes.position.array, 38);
};
const all = (bodies) => bodies.map(({ material, geometry }) => ({ material, geometry: swept(geometry) }));
const tip = (z, s) => { const t = (z - 200) / 200; return back([1106 - 44 * t, 1186 - 14 * t, s * z]); };
const grip = (s) => [-0.473, 0.01, s * 0.881];
m.add(7, 5, paint('laqué noir', bent([tip(400, 1), tip(210, 1), tip(150, 1).map((v, i) => (i === 0 ? 1124 : i === 1 ? 1172 : v)), [1130, 1128, 76], [1130, 1128, -76], tip(150, -1).map((v, i) => (i === 0 ? 1124 : i === 1 ? 1172 : v)), tip(210, -1), tip(400, -1)], 11.2, { bend: 60, sides: 22, inner: 9 }), cylinder([1130, 1128, -70], [1130, 1128, 70], 14.2, 40, 2), 'acier sombre', [-1, 1].flatMap((s) => [36, 44, 52, 60].map((z) => sleeve([1130, 1128, s * z - 1], [1130, 1128, s * z + 1], 13.8, 14.7, 36, 0.2)))), []);
for (const [s, gripPart, px] of [
  [1, 2, { grip: [96, 92], cone: [79, 74], bar: [69, 65], cap: [58, 56], screw: [48, 44], inner: [120, 109] }], [-1, 9, { grip: [512, 219], cone: [543, 219], bar: [562, 218], cap: [584, 218], screw: [600, 217], inner: [466, 219] }]
]) {
  const axis = grip(s);
  m.add(gripPart, 4, paint('caoutchouc', sleeve([-58, 0, 0], [58, 0, 0], 11.4, 15.4, 40, 1.5), Array.from({ length: 14 }, (_, i) => sleeve([-48 + i * 7, 0, 0], [-44.4 + i * 7, 0, 0], 15, 16.8, 36, 0.8)), sleeve([-63, 0, 0], [-56, 0, 0], 11.4, 22, 44, 2), ...(s > 0 ? ['plastique noir', sleeve([-80, 0, 0], [-62, 0, 0], 11.6, 15, 40, 1), sleeve([-79, 0, 0], [-72, 0, 0], 14, 19, 44, 1)] : [])), [tip(334, s), px.grip, axis]);
  m.add(6, 4, paint('caoutchouc', cylinder([-26, 0, 0], [20, 0, 0], 8.6, 32, 1.5), [-20, -10, 0, 10].map((x) => sleeve([x, 0, 0], [x + 5, 0, 0], 8, 9, 28, 0.4)), 'acier', cylinder([18, 0, 0], [30, 0, 0], 7, 28, 0.8)), [tip(384, s), px.inner, axis]);
  m.add(19, 3, paint('acier sombre', sleeve([-8, 0, 0], [6, 0, 0], 4, 12, 36, 2), sleeve([-3, 0, 0], [1, 0, 0], 4, 15, 40, 1)), [tip(400, s), px.cone, axis]);
  m.add(20, 2, paint('acier sombre', sleeve([-15, 0, 0], [15, 0, 0], 4, 17, 44, 3)), [tip(421, s), px.bar, axis]);
  m.add(17, 2, paint('acier sombre', sleeve([-3, 0, 0], [8, 0, 0], 3.4, 15, 40, 3), sleeve([-8, 0, 0], [-2, 0, 0], 3.4, 9, 32, 1)), [tip(440, s), px.cap, axis]);
  m.add(16, 1, paint('acier', socketScrew(6, 40)), [tip(446, s), px.screw, axis]);
}

// ------------------------------------------------------------------ Commodos et boîtier des gaz
const pod = (s) => paint('plastique noir', sleeve([-17, 0, 0], [17, 0, 0], 11.6, 23, 40, 4), block(30, 40, 30, [0, -9, -16], 9, 4), block(28, 22, 22, [0, 16, -12], 6, 3), block(20, 8, 16, [0, -28, 2], 3), 'acier sombre', sleeve([-0.4, 0, 0], [0.4, 0, 0], 22, 23.4, 40, 0.1),
  ...(s > 0 ? ['rouge', block(16, 11, 4, [-2, 17, 2], 2.5), 'plastique gris', cylinder([0, -14, 1], [0, -14, 5], 6.4, 24, 1)] : ['plastique gris', block(17, 8, 5, [0, 17, 2], 2.5), block(9, 9, 6, [-6, 0, 2], 3), 'orange', block(9, 9, 5, [6, -14, 2], 3)]));
m.add(5, 4, pod(1), [tip(232, 1), [163, 149], grip(1)]);
m.add(8, 4, pod(-1), [tip(252, -1), [433, 220], grip(-1)]);
m.add(1, 4, paint('plastique noir', sleeve([-9, 0, 0], [9, 0, 0], 15, 21, 44, 2), block(18, 26, 22, [0, -20, 8], 5, 3), 'acier', [-1, 1].map((k) => cylinder([k * 4, -30, 14], [k * 4, -52, 22], 3.6, 20, 0.6)), [-1, 1].map((k) => cylinder([k * 4, -38, 17], [k * 4, -43, 19], 5, 6, 0.4))), [tip(262, 1), [138, 131], grip(1)]);
m.add(3, 3, paint('plastique noir', block(18, 28, 26, [0, 0, 0], 8, 3), sleeve([-5, 0, -20], [5, 0, -20], 11.6, 16, 36, 1.5), block(10, 40, 9, [-1, 0, -17], 3), flexible([[-6, -10, 4], [-16, -18, 10], [-34, -10, 12]], 3), block(22, 12, 14, [-42, -8, 12], 3), 'plastique gris', cylinder([0, 0, 12], [0, 0, 16], 9, 32, 1.5)), [tip(200, -1), [510, 286], grip(-1)]);
const screw25 = paint('acier', socketScrew(6, 25));
m.add(22, 1, screw25, [back([1140, 1212, -196]), [537, 281], [0.3, 0.6, -0.7]], [back([1140, 1170, -198]), [530, 296], [0.3, -0.6, -0.7]]);

// ------------------------------------------------------------------ Câbles et colliers
const throttle = (dy, dz) => [back([1090, 1134, 270 + dz]), [1130, 1040 + dy, 262 + dz], [1200, 990 + dy, 170], [1170, 930 + dy, 40], [1040, 860 + dy, -40 - dz], [900, 826 + dy, -60 - dz]];
const ends = (points) => {
  const [a, b] = [points[0], points.at(-1)];
  const [a2, b2] = [points[1], points.at(-2)];
  const toward = (p, q, d) => { const l = Math.hypot(...p.map((v, i) => q[i] - v)); return p.map((v, i) => v + ((q[i] - v) * d) / l); };
  return [cylinder(toward(a, a2, -14), toward(a, a2, 16), 4.4, 20, 0.8), cylinder(toward(b, b2, -10), toward(b, b2, 22), 4.4, 20, 0.8), cylinder(toward(b, b2, -30), toward(b, b2, -10), 1.2, 8, 0.2), cylinder(toward(b, b2, -36), toward(b, b2, -30), 3.4, 16, 0.6)];
};
const cable = (points) => paint('caoutchouc', flexible(points, 3.2, { step: 9, sides: 10 }), 'acier', ends(points));
m.add(12, 3, cable(throttle(0, 0)), [[], [206, 246]]);
m.add(13, 3, cable(throttle(22, 9)), [[], [222, 236]]);
m.add(11, 3, cable([back([1120, 1184, -214]), [1190, 1180, -120], [1230, 1080, -20], [1210, 940, 60], [1080, 800, 110], [860, 740, 130], [700, 690, 130]]), [[], [300, 352]]);
const tie = (l, w) => paint('caoutchouc', side([[-w, -l / 2], [w, -l / 2], [w, l / 2], [-w, l / 2]], -1.4, 1.4, { r: w, bevel: 0.4, holes: [[[-w * 0.45, -l * 0.4], [w * 0.45, -l * 0.4], [w * 0.45, l * 0.36], [-w * 0.45, l * 0.36]]] }), block(w * 2.4, 8, 6, [0, l / 2 - 5, 0], 2));
m.add(18, 2, tie(92, 7), [[1150, 1080, 110], [84, 275]], [[1150, 1080, 150], [98, 274]]);
m.add(4, 2, tie(56, 4.6), [[1230, 1050, 60], [122, 305]], [[1226, 1010, 80], [130, 304]], [[1190, 960, 60], [137, 303]]);

// ------------------------------------------------------------------ Levier d'embrayage
const clamp = tip(210, -1);
const lever = (x, y, z) => [clamp[0] + x - z * 0.33, clamp[1] + y + z * 0.08, clamp[2] - z];
m.add(29, 4, paint('laqué noir', pose(sleeve([-9, 0, 0], [9, 0, 0], 11.6, 18, 44, 2), grip(-1), up, clamp), side([[8, -8], [46, -14], [58, 0], [44, 12], [10, 10]], clamp[2] - 14, clamp[2] + 6, { r: 7, bevel: 2 }).translate(clamp[0], clamp[1], 0), cylinder(lever(44, -15, 4), lever(44, 13, 4), 10, 32, 1.5), cylinder(lever(28, 0, -2), lever(56, 0, -34), 7, 28, 1)), [[], [376, 317]]);
m.add(21, 3, paint('aluminium', cylinder(lever(44, -8, 4), lever(44, 7, 4), 11, 32, 1.5), bent([lever(44, 0, 4), lever(58, 0, 50), lever(38, -4, 130), lever(26, -8, 196)], 5.6, { bend: 50, sides: 16 }), cylinder(lever(27, -8, 190), lever(25, -8, 202), 8, 28, 4)), [[], [406, 333]]);
m.add(23, 2, paint('acier', cylinder([-28, 0, 0], [0, 0, 0], 3.8, 24, 0.6), hexScrew(6, 6, 7)), [lever(44, 16, 4), [379, 294], up]);
m.add(25, 2, paint('acier', nut(6, 5)), [lever(44, -18, 4), [385, 343], [0, -1, 0]]);
m.add(28, 2, paint('laiton', sleeve([-10, 0, 0], [22, 0, 0], 2, 4, 24, 0.5), sleeve([-10, 0, 0], [0, 0, 0], 2, 9, 24, 1.5), evenly(12).map((a) => block(8, 2, 2, [-5, 9, 0], 0.6).rotateX(a))), [lever(66, 0, -46), [327, 321], [-0.66, 0, -0.75]]);
m.add(27, 2, paint('laiton', nut(8, 5, 9)), [lever(56, 0, -34), [343, 321], [-0.66, 0, -0.75]]);
m.add(24, 3, paint('plastique noir', block(18, 12, 12, [0, 0, 0], 3), cylinder([8, 0, 0], [14, 0, 0], 2, 12, 0.6), flexible([[-8, 0, 0], [-24, 4, 6], [-36, -4, 18], [-44, -26, 24]], 3)), [lever(30, -16, 20), [360, 305]]);
m.add(22, 1, screw25, [lever(-6, 20, 0), [400, 271], up], [lever(-6, -20, 0), [401, 283], [0, -1, 0]]);

// ------------------------------------------------------------------ Rétroviseurs et protège-mains
const mirror = (s) => {
  const z = (v) => s * v;
  const housing = pose(loft([[-88, 0, 0, 6, 14, 2.4], [-70, 4, 0, 26, 30, 2.4], [-10, 6, 0, 38, 32, 2.6], [50, 2, 0, 32, 26, 2.6], [88, -4, 0, 8, 10, 2.4]], { around: 36 }), [0, 0.12, s], [0, 1, -s * 0.12], [1066, 1386, z(400)]);
  return all(paint('plastique noir', housing, bent([[1110, 1212, z(236)], [1104, 1276, z(250)], [1080, 1340, z(320)], [1070, 1376, z(346)]], 6.4, { bend: 40 }), [0, 1, 2].map((i) => cylinder([1110, 1222 + i * 9, z(236.6 + i)], [1110, 1228 + i * 9, z(237.2 + i)], 9.6, 6, 1)),
    'verre', pose(side([[-78, -8], [-60, 28], [40, 32], [78, 4], [50, -22], [-50, -24]], -1.5, 1.5, { r: 22, bevel: 0.6 }), [0, 0.12, s], [0, 1, -s * 0.12], [1035, 1388, z(400)])));
};
m.add(15, 2, mirror(1), [[], [222, 90]]);
m.add(14, 2, mirror(-1), [[], [343, 158]]);
const guard = (s) => {
  const rows = [[200, 1178, 60, 26, 40], [250, 1204, 74, 46, 52], [320, 1206, 74, 58, 60], [390, 1176, 60, 58, 58], [440, 1120, 40, 44, 46], [456, 1070, 16, 28, 30]];
  const grid = rows.map(([z, x, , above, below]) => [-1, -0.4, 0.3, 1].map((t) => [x - 16 * t * t, 1172 + (t < 0 ? t * below : t * above), s * z]));
  // La face extérieure regarde vers l'avant (X positif) : hauteur puis latéral vers la droite.
  return all(paint('plastique noir', shell(s > 0 ? grid : [...grid].reverse(), 3, { steps: 4 }), 'aluminium', bent([[1150, 1178, s * 215], [1176, 1184, s * 262], [1176, 1186, s * 330]], 5, { bend: 24 }), 'plastique noir', sleeve([1192, 1206, s * 256], [1216, 1206, s * 256], 4, 12, 32, 2)));
};
m.add(34, 3, guard(1), [[], [416, 72]]);
m.add(30, 3, guard(-1), [[], [515, 122]]);
m.add(26, 1, paint('acier', panScrew(5, 16)), [back([1218, 1206, 256]), [374, 84], [1, 0, 0]], [back([1218, 1206, -256]), [457, 132], [1, 0, 0]]);
const bracket = (s) => all(paint('laqué noir', bent([[1150, 1150, s * 232], [1120, 1140, s * 230], [1112, 1160, s * 440], [1064, 1168, s * 452]].slice(0, 2).concat([[1096, 1150, s * 226]]), 6, { bend: 14 }), sleeve([1096, 1141, s * 226], [1096, 1159, s * 226], 6.4, 12, 32, 1.5), block(30, 16, 10, [1150, 1152, s * 238], 4), sleeve([1160, 1144, s * 238], [1160, 1160, s * 238], 3, 7, 24, 0.8)));
m.add(35, 3, bracket(1), [[], [470, 61]]);
m.add(31, 3, bracket(-1), [[], [577, 107]]);
m.add(32, 2, paint('caoutchouc', washer(4, 10, 4)), [back([1096, 1162, 226]), [484, 35], up], [back([1096, 1162, -226]), [574, 78], up]);
m.add(33, 2, paint('acier', clipNut(5, 14, 11)), [back([1160, 1168, 240]), [446, 78]], [back([1144, 1168, 240]), [460, 76]], [back([1160, 1168, -240]), [585, 122]], [back([1144, 1168, -240]), [598, 122]]);

await m.write();
