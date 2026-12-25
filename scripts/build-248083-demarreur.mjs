// Démarreur, roue libre et alternateur, dessin 248083. Usage : node scripts/build-248083-demarreur.mjs
//
// X suit le vilebrequin vers la gauche de la moto, Y monte, Z va vers l'avant. Ordre de dépose : manuel d'atelier, p. 329 à 335.
// Dimensions relevées sur le dessin, à l'échelle de la visserie ; nombres de dents, d'aimants et de galets estimés.
import { Shape } from 'three';
import { circle, evenly, extrude, polar, ring, revolve, TAU, socketScrew } from './model-kit.mjs';
import { assembly, block, cylinder, flexible, gear, hexScrew, oRing, paint, sleeve } from './model-shapes.mjs';

const m = assembly({ file: 'allumage-demarreur-stator-248083', name: 'demarreur', stages: 5, scale: 1.12, anchor: { px: [106, 264], at: [0, 0, 0] } });
const up = [0, 1, 0];

// ------------------------------------------------------------------ Couronne de lancement et roue libre
m.add(6, 4, paint('acier', gear(74, 62, 58.6, -4, 4, 15, { web: 5, holes: 6 }), ring(3, 22, 15, 23, 0.8, 56), ring(-4.4, 0, 15, 26, 0.5, 48)), []);
const flange = new Shape().absarc(0, 0, 43, 0, TAU, false);
flange.holes.push(circle(29), ...evenly(6).map((a) => circle(4.2, 36, a)));
m.add(10, 4, paint('acier', extrude(flange, 8, 13, 0.5, 56)), [[], [171, 290]]);
m.add(10, 4, paint('acier sombre', ring(8, 21, 27, 28.8, 0.4, 56), ring(8, 10, 23.6, 28, 0.3, 56), ring(19, 21, 23.6, 28, 0.3, 56), 'acier', evenly(24).map((a) => cylinder([10, 25.6, 0], [19, 25.6, 0], 2.2, 12, 0.3).rotateX(a)), revolve(evenly(6).map((a) => [14.5 + 1.1 * Math.sin(a), 29.2 + 1.1 * Math.cos(a)]), 56)), [[], [232, 306]]);

// ------------------------------------------------------------------ Rotor et stator
const back = new Shape().absarc(0, 0, 60, 0, TAU, false);
back.holes.push(circle(9), ...evenly(6).map((a) => circle(4.2, 36, a)), ...evenly(3, 0.5).map((a) => circle(5, 47, a)));
m.add(7, 3, paint(
  'acier sombre', extrude(back, 22, 28, 0.8, 56), ring(27, 66, 57, 62, 1, 72), evenly(28).filter((_, i) => i < 26).map((a) => block(14, 2.4, 7, [50, 62.6, 0], 0.6).rotateX(a)),
  'acier', revolve([[27, 9], [27, 24], [32, 23], [34, 18], [56, 16.5], [57, 15.5], [57, 9]], 56),
  'fonte', evenly(12).map((a) => extrude(arcShape(53.6, 57.2, -0.23, 0.23), 31, 64, 0.5, 6).rotateX(a))
), [[], [320, 334]]);
function arcShape(inner, outer, from, to) { const s = new Shape(); s.absarc(0, 0, outer, from, to, false); s.absarc(0, 0, inner, to, from, true); s.closePath(); return s; }
m.add(8, 2, paint('acier', socketScrew(8, 16)), ...evenly(6).map((a, i) => { const q = polar(36, a); return [[28, q.x, q.y], [[423, 333], [398, 344], [440, 352], [391, 371], [410, 388], [434, 378]][i], [1, 0, 0]]; }));
const teeth = 18;
const iron = new Shape(evenly(teeth).flatMap((a) => [[-0.055, 31], [-0.055, 47], [-0.13, 48], [-0.13, 52.4], [0.13, 52.4], [0.13, 48], [0.055, 47], [0.055, 31]].map(([d, r]) => polar(r, a + d))));
iron.holes.push(circle(20), ...evenly(3).map((a) => circle(3.4, 25, a)));
m.add(9, 1, paint(
  'acier sombre', extrude(iron, 36, 60, 0.4, 8), 'cuivre', evenly(teeth).map((a) => [Array.from({ length: 6 }, (_, k) => block(29 + (k % 2), 2, 9.4, [48, 33.8 + k * 2.2, 0], 1.6).rotateX(a))]),
  'plastique noir', ring(34, 36, 24, 31, 0.4, 56), flexible([[60, 30, 8], [66, 36, 16], [66, 52, 26], [64, 70, 32]], 4)
), [[], [506, 388]]);

// ------------------------------------------------------------------ Démarreur et pignon double
const motor = [-48, 88, 34];
const by = (x, y, z) => [motor[0] + x, motor[1] + y, motor[2] + z];
m.add(1, 5, paint(
  'laqué noir', cylinder(by(-42, 0, 0), by(24, 0, 0), 27, 56, 2), 'aluminium', cylinder(by(-54, 0, 0), by(-41, 0, 0), 27.6, 56, 4), cylinder(by(23, 0, 0), by(34, 0, 0), 28, 56, 2), cylinder(by(33, 0, 0), by(46, 0, 0), 17, 44, 2),
  [[0, 31], [0, -31]].map(([z, y]) => [sleeve(by(24, y, z), by(34, y, z), 3.3, 8, 24, 1)]), [-48, -8].map((x) => [sleeve(by(x, -8, 34), by(x, 30, 34), 3.3, 8, 24, 1), block(12, 12, 14, by(x, 0, 24), 2)]),
  'acier', cylinder(by(45, 0, 0), by(60, 0, 0), 5, 24, 0.6), gear(11, 8.4, 5.8, 50, 66, 2).translate(...motor), [[20, 18], [-20, -18]].map(([y, z]) => cylinder(by(34, y, z), by(37, y, z), 4, 6, 0.5)),
  'caoutchouc', cylinder(by(-18, 25, 0), by(-18, 40, 0), 9, 28, 2), flexible([by(-18, 38, 0), by(-22, 46, 4), by(-34, 48, 12)], 6)
), [[], [115, 137]]);
m.add(3, 1, paint('acier', hexScrew(6, 40, 8)), [by(-48, 30, 34), [76, 37], up], [by(-8, 30, 34), [99, 35], up]);
m.add(2, 4, paint('caoutchouc', oRing(17.4, 1.6)), [by(40, 0, 0), [165, 164]]);
m.add(5, 4, paint('acier', gear(38, 24.6, 21.8, 0, 7, 6.2, { web: 4 }), gear(13, 12, 9, 6.5, 22, 6.2)), [by(51, -26, -18), [207, 178]]);
m.add(4, 4, paint('acier', sleeve([-16, 0, 0], [16, 0, 0], 2.6, 6, 32, 1)), [by(62, -26, -18), [258, 194]]);

await m.write();
