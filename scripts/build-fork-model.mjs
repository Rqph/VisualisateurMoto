// Fourche et direction, dessin 248092. Usage : node scripts/build-fork-model.mjs
//
// Ce qui vient du manuel d'atelier : tubes plongeurs de 50 mm, débattement de 150 mm, ressort de 295 mm et entretoise
// de 137 mm (p. 29), ordre de démontage et d'empilage (p. 141 à 149, 157 à 159). Le catalogue donne le joint 50x63x11
// et les filetages. Les autres dimensions sont relevées sur les dessins, à l'échelle de ces cotes ; l'entraxe des
// tubes, le déport de la colonne et les volumes du pied de fourche sont estimés.
//
// X monte (0 = haut des tubes), Y va vers la droite de la moto, Z vers l'avant.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Path, Shape, Vector2 } from 'three';
import {
  aim, around, circle, coil, degrees, evenly, extrude, extrudeAcross, finishes, hose, merge, of, polar, polygon, revolve, ring, sector, socketScrew, TAU,
  toothed, writeAssembly
} from './model-kit.mjs';

const target = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models/fourche-248092.glb');


const legY = 103;
const stemZ = -35;
const barY = 42;
const footTop = -681;
const footBottom = -864;
const sleeveBottom = -516;
const axle = { x: -830, z: 8 };
const sides = [1, -1];

const onStem = (geometry) => geometry.translate(0, 0, stemZ);
/** Profil vu de dessus, en points [y, z]. */
const outline = (points) => new Shape().setFromPoints(points.map(([y, z]) => new Vector2(y, z)));
const smooth = (points) => {
  const [first, ...rest] = points.map(([y, z]) => new Vector2(y, z));
  return new Shape().moveTo(first.x, first.y).splineThru([...rest, first]);
};
const hole = (radius, y, z) => new Path().absarc(y, z, radius, 0, TAU, true);
const box = (y0, y1, z0, z1) => outline([[y0, z0], [y1, z0], [y1, z1], [y0, z1]]);

// ------------------------------------------------------------------ Direction
const clampScrew = 1 / Math.SQRT2;

function upperYoke() {
  const plate = smooth([
    [-78, 15], [-50, 4], [-25, 8], [0, 10], [25, 8], [50, 4], [78, 15], [80, -20], [60, -50], [25, -62], [0, -63], [-25, -62], [-60, -50], [-80, -20]
  ]);
  plate.holes.push(hole(17.7, 0, stemZ), hole(12.2, barY, stemZ), hole(12.2, -barY, stemZ));
  const lock = box(-25, 25, 0, 36);
  lock.holes.push(hole(12, 0, 20));
  return of(
    'laqué noir',
    extrude(plate, -26, -3, 2.2, 14),
    extrude(lock, -44, -14, 1.5),
    sides.flatMap((side) => [
      ring(-27, -1, 29.3, 37, 1.5, 64).translate(0, side * legY, 0),
      ring(-30, 14, 12.2, 17, 0.8, 40).translate(0, side * barY, stemZ),
      ring(-60, -43, 0.01, 6, 0.6, 24).translate(0, side * 15, 24),
      aim(ring(-9, 9, 0.01, 9, 1, 28), [0, side, -1], [-14, side * (legY - 30), -30])
    ])
  );
}

function lowerYoke() {
  const beam = smooth([
    [-84, 18], [-50, 0], [0, -8], [50, 0], [84, 18], [86, -20], [50, -50], [0, -64], [-50, -50], [-86, -20]
  ]);
  beam.holes.push(hole(17, 0, stemZ));
  const stem = revolve([[-275, 14.7], [-275, 17.5], [-34, 17.5], [-33.5, 17], [-9, 17], [-8, 16], [-8, 14.7]], 64);
  const lugs = sides.flatMap((side) => {
    const [inner, outer] = [side * (legY + 32), side * (legY + 49)].sort((a, b) => a - b);
    return [extrude(box(inner, outer, 1.5, 15), -288, -222, 1.8), extrude(box(inner, outer, -15, -1.5), -288, -222, 1.8)];
  });
  return [
    { material: 'laqué noir', geometry: merge(
      extrude(beam, -284, -250, 4, 14), onStem(ring(-284, -246, 17, 27, 1.2, 56)),
      sides.map((side) => ring(-290, -220, 29.3, 36, 1.5, 64).translate(0, side * legY, 0)), lugs
    ) },
    { material: 'acier', geometry: onStem(stem) }
  ];
}

/** Roulement à billes de direction ; `up` : le collet de la bague intérieure est tourné vers le haut. */
function headBearing(x, up) {
  const s = up ? 1 : -1;
  const place = (from, to, inner, outer) => ring(...[x + s * from, x + s * to].sort((a, b) => a - b), inner, outer, 0.5);
  const profile = Array.from({ length: 9 }, (_, index) => [x + 2.6 * -Math.cos((index * Math.PI) / 8), Math.max(0.01, 2.6 * Math.sin((index * Math.PI) / 8))]);
  return [
    { material: 'acier', geometry: onStem(merge(place(-4, 6, 17.6, 20.6), place(-6, 3.5, 23, 26.5), around(revolve(profile, 12).translate(0, 21.8, 0), evenly(20)))) },
    { material: 'bronze', geometry: onStem(place(-1, 1, 20.8, 22.8)) }
  ];
}

const dustRing = (x, up) =>
  of('caoutchouc', onStem(revolve(up ? [[x, 17.8], [x, 27], [x + 1.5, 27], [x + 3, 23], [x + 3, 17.8]] : [[x + 3, 17.8], [x + 3, 27], [x + 1.5, 27], [x, 23], [x, 17.8]], 64)));

function steeringNut() {
  const disc = new Shape().absarc(0, 0, 30, 0, TAU, false);
  disc.holes.push(circle(17.6));
  for (const angle of evenly(8)) disc.holes.push(sector(23.8, 27.8, angle - 0.15, angle + 0.15, Path));
  return of('acier', onStem(merge(extrude(disc, -47, -43.5, 0.5, 40), ring(-44, -39.2, 17.6, 22.5, 0.5))));
}

function steeringLockNut() {
  const shape = toothed(6, [[0.08, 24], [0.3, 24], [0.5, 24], [0.7, 24], [0.92, 24], [0.93, 21], [1.07, 21]]);
  shape.holes.push(circle(17.6));
  return of('acier sombre', onStem(extrude(shape, -39, -32.5, 0.5, 40)));
}

function stemCap() {
  const head = new Shape().absarc(0, 0, 19.5, 0, TAU, false);
  head.holes.push(toothed(12, [[0, 11.5], [0.45, 11.5], [0.5, 9.8], [0.95, 9.8]], Path));
  return of('aluminium', onStem(merge(extrude(head, -2.8, 4.5, 0.9, 40), ring(-28, -2.5, 9.8, 14.5, 0.8))));
}

const openRing = (x, inner, outer, thickness, gap) =>
  extrude(sector(inner, outer, degrees(gap / 2), TAU - degrees(gap / 2)), x, x + thickness, 0.2, 64);

const bushing = (up) => {
  const profile = [[14, 6.2], [19, 6.2], [19, 15], [18, 16], [15, 16], [14, 15], [14, 12], [-5, 9.6], [-5, 6.2]];
  return of('caoutchouc', revolve(up ? profile : profile.map(([x, r]) => [-16 - x, r]), 40));
};

function handlebarClamp(top) {
  // Profil vu de côté, en points [z, x] ; le guidon passe au centre, à x = 52.
  const shape = new Shape();
  if (top) {
    shape.moveTo(-22, 52.6).lineTo(-11.2, 52.6).absarc(0, 52, 11.2, Math.PI, 0, true).lineTo(22, 52.6).lineTo(22, 62)
      .quadraticCurveTo(21, 68, 10, 68).lineTo(-10, 68).quadraticCurveTo(-21, 68, -22, 62).closePath();
    return of('aluminium', extrudeAcross(shape, -13, 13, 1, 14));
  }
  shape.moveTo(-22, 51.4).lineTo(-22, 38).quadraticCurveTo(-20, 27, -12, 24).lineTo(12, 24).quadraticCurveTo(20, 27, 22, 38).lineTo(22, 51.4)
    .lineTo(11.2, 51.4).absarc(0, 52, 11.2, 0, Math.PI, true).closePath();
  return of('aluminium', extrudeAcross(shape, -13, 13, 1, 14), ring(19.2, 26, 6.2, 13, 0.6, 40));
}

function flangeNut() {
  const hexagon = polygon(6, 15);
  hexagon.holes.push(circle(4.6));
  return of('acier', extrude(hexagon, -47, -39, 0.4), ring(-40, -37.6, 4.6, 10.5, 0.4, 32));
}

function dashCover() {
  const shape = smooth([
    [-82, 2], [-60, 24], [-30, 36], [0, 39], [30, 36], [60, 24], [82, 2], [66, -9], [44, -13], [24, -11], [0, -10], [-24, -11], [-44, -13], [-66, -9]
  ]);
  for (const side of sides) shape.holes.push(hole(3.2, side * 26, 2));
  return of('laqué noir', extrude(shape, 0, 5, 1.8, 12), extrude(smooth([[-56, 22], [0, 42], [56, 22], [30, 20], [0, 22], [-30, 20]]), -9, 1, 1.2, 12));
}

// ------------------------------------------------------------------ Tubes
const sleeve = () => of('aluminium', revolve([
  [sleeveBottom, 31.7], [sleeveBottom, 34], [sleeveBottom + 0.8, 34.6], [-490, 34.6], [-484, 31.2], [-468, 31.2], [-462, 29.2], [-205, 29.2],
  [-204, 28.8], [-195, 28.8], [-194, 29.2], [-100, 29.2], [-99, 28.8], [-91, 28.8], [-90, 29.1], [-0.8, 29.1], [0, 28.4], [0, 27.2],
  [-34, 27.2], [-34, 27.7], [-494, 27.7], [-494, 31.7]
], 80));

/** Tube plongeur et son pied ; les pattes d'étrier sont tournées vers l'arrière et vers la roue. */
function lowerLeg(side) {
  const tube = ring(footTop - 8, -46, 22, 25, 0.8, 72);
  const body = revolve([[footTop, 25.2], [footTop, 31], [footTop - 6, 35], [-795, 35], [-812, 27], [-812, 0.01], [footTop - 6, 0.01], [footTop - 6, 25.2]], 64);
  // Vu de côté, en points [z, x].
  const block = new Shape().moveTo(-27, -790).lineTo(-29, footBottom + 6).quadraticCurveTo(-28, footBottom, -22, footBottom).lineTo(28, footBottom)
    .quadraticCurveTo(35, footBottom, 36, footBottom + 8).lineTo(34, -800).quadraticCurveTo(33, -782, 24, -778).lineTo(-20, -778).closePath();
  block.holes.push(new Path().absarc(axle.z, axle.x, 13, 0, TAU, true));
  const web = new Shape([[-22, -694], [-58, -699], [-70, -712], [-94, -816], [-96, -842], [-78, -845], [-22, -848]].map(([z, x]) => new Vector2(z, x)));
  web.holes.push(new Path([[-36, -722], [-52, -722], [-72, -808], [-36, -812]].map(([z, x]) => new Vector2(z, x))));
  const inside = -side * 13;
  const boss = (x, z) => aim(ring(-13, 13, 5.2, 11, 0.8, 32), [0, 0, 1], [x, inside, z]);
  return [
    { material: 'chrome', geometry: tube },
    { material: 'laqué noir', geometry: merge(
      body, extrudeAcross(block, -29, 29, 2.2, 24), aim(ring(-31.5, 31.5, 13, 18, 1, 48), [0, 1, 0], [axle.x, 0, axle.z]),
      extrudeAcross(web, inside - 8, inside + 8, 2.5), boss(-708, -68), boss(-832, -92),
      extrude(box(-side * 30 - 5, -side * 30 + 5, 14, 34), -725, -690, 1)
    ) }
  ];
}

function forkCap() {
  const top = new Shape().absarc(0, 0, 29, 0, TAU, false);
  top.holes.push(circle(10));
  for (const angle of evenly(8)) top.holes.push(sector(17, 25, angle - 0.17, angle + 0.17, Path));
  const thread = Array.from({ length: 11 }, (_, index) => [[-29 + index * 2, 25.6], [-28 + index * 2, 26.7]]).flat();
  return of('acier sombre', extrude(top, 0.2, 5.5, 0.6, 40), ring(-1.5, 1, 10, 28, 0.3), revolve([[-30, 12], [-30, 25], ...thread, [-6, 25.4], [-1, 25.4], [-1, 12]], 56));
}

const torus = (x, radius, thickness) =>
  of('caoutchouc', revolve(Array.from({ length: 10 }, (_, index) => [x + thickness * Math.sin((index * TAU) / 10), radius + thickness * Math.cos((index * TAU) / 10)]), 72));

const springTip = () => of('acier', revolve([[-46, 9], [-46, 15], [-39, 15.5], [-39, 20], [-36, 20], [-32, 16.5], [-32, 9]], 48));
const springGuide = () => of('aluminium',
  extrude(toothed(8, [[0.05, 12], [0.2, 16], [0.8, 16], [0.95, 12]]), -466, -353, 1.2),
  ring(-478, -465, 4, 9, 0.8, 32), ring(-354, -341, 4, 9, 0.8, 32));
const footValve = () => of('acier',
  ring(-704, -699, 6, 18, 0.6), ring(-699, -695, 6, 16, 0.2), ring(-695, -686, 6, 18, 0.8), ring(-686, -672, 6, 10.5, 0.6, 40), ring(-672, -662, 6, 8, 1.2, 32));

function splitBush(x0, x1, outer) {
  return of('bronze', extrude(sector(25.1, outer, degrees(3), TAU - degrees(3)), x0, x1, 0.3, 64));
}

function wheelSensor() {
  const y = -legY - 34;
  return [
    { material: 'laqué noir', geometry: merge(
      aim(ring(-16, 12, 0.01, 7, 0.8, 28), [0, -1, 0], [-790, y, 22]),
      extrude(box(y - 10, y - 4, 14, 44), -797, -783, 0.8),
      aim(ring(-20, 20, 0.01, 9, 1.2, 8), [1, -0.2, 0], [-520, y - 34, 74])
    ) },
    { material: 'caoutchouc', geometry: hose([[-790, y - 10, 22], [-776, y - 28, 34], [-720, y - 44, 58], [-650, y - 50, 78], [-590, y - 44, 82], [-538, y - 36, 75]], 2.7) }
  ];
}

// ------------------------------------------------------------------ Démontage, étape par étape
// 1. les vis de bridage sortent et les tubes glissent vers le bas ; 2. les tubes s'écartent et la colonne s'ouvre ;
// 3. l'intérieur du tube gauche sort par le haut ; 4. il se range à côté ; 5. le fourreau remonte et découvre les joints.
const still = [0, 0, 0];
const drop = -310;
const aside = 130;
const asideRight = 200;
const shelf = 250;

const steering = (...final) => [still, final, final, final, final];
/** Pièce solidaire d'un tube : `extra` est son écart propre une fois le tube sorti. */
const withLeg = (side, extra = still) => {
  const last = side > 0 ? 60 : -100;
  const away = side > 0 ? asideRight : -aside;
  const add = (x, y) => [x + extra[0], y + extra[1], extra[2]];
  return [[drop, 0, 0], add(drop, away), add(drop, away), add(drop, away), add(last, away)];
};
/** Pièce interne du tube gauche : hauteur en sortie de tube, puis sur l'étagère. */
const inner = (out, shelved) => [
  [drop, 0, 0], [drop, -aside, 0], [out, -aside, 0], [shelved, -shelf, 0], [shelved, -shelf, 0]
];
/** Pièce enfilée sur le tube plongeur gauche, découverte par le fourreau. */
const strung = (final) => [[drop, 0, 0], [drop, -aside, 0], [drop, -aside, 0], [drop, -aside, 0], [final, -aside, 0]];

const left = [0, -legY, 0];
const right = [0, legY, 0];
const both = (list) => sides.map((side) => ({ at: [0, side * barY, stemZ], path: steering(...list) }));

// Ordre de montage : la colonne, puis chaque tube, puis le bridage dans les tés.
const groups = [
  { part: '16', shape: 'té inférieur et colonne', bodies: lowerYoke(), places: [{ path: steering(0, 0, 0) }] },
  { part: '20', shape: 'vis M6x8', bodies: of('acier', socketScrew(6, 8)), places: [
    { at: [-267, 0, -7], toward: [0, 0, 1], path: steering(0, 0, 45) },
    ...sides.flatMap((side) => [30, 52].map((y) => ({ at: [-267, side * y, y === 30 ? -59 : -49], toward: [0, 0, -1], path: steering(0, 0, -45) })))
  ] },
  { part: '17', shape: 'circlip', bodies: of('acier', onStem(openRing(-245.8, 17.6, 20.5, 1.4, 34))), places: [{ path: steering(14, 0, 0) }] },
  { part: '14', shape: 'cache-poussière bas', bodies: dustRing(-244, false), places: [{ path: steering(40, 0, 0) }] },
  { part: '15', shape: 'roulement bas', bodies: headBearing(-234, false), places: [{ path: steering(66, 0, 0) }] },
  { part: '15', shape: 'roulement haut', bodies: headBearing(-57, true), places: [{ path: steering(84, 0, 0) }] },
  { part: '14', shape: 'cache-poussière haut', bodies: dustRing(-50.5, true), places: [{ path: steering(106, 0, 0) }] },
  { part: '13', shape: 'écrou à créneaux', bodies: steeringNut(), places: [{ path: steering(126, 0, 0) }] },
  { part: '12', shape: 'contre-écrou', bodies: steeringLockNut(), places: [{ path: steering(146, 0, 0) }] },
  { part: '11', shape: 'té supérieur', bodies: upperYoke(), places: [{ path: steering(220, 0, 0) }] },
  { part: '4', shape: 'bouchon de colonne', bodies: stemCap(), places: [{ path: steering(290, 0, 0) }] },
  { part: '7', shape: 'silentbloc haut', bodies: bushing(true), places: both([250, 0, 0]) },
  { part: '7', shape: 'silentbloc bas', bodies: bushing(false), places: both([196, 0, 0]) },
  { part: '9', shape: 'goujon', bodies: of('acier', ring(-34, 42, 0.01, 6, 0.8, 32), ring(-52, -33, 0.01, 4.9, 0.8, 28)), places: both([328, 0, 0]) },
  { part: '8', shape: 'rondelle', bodies: of('acier', ring(-37.5, -35.2, 5.2, 13, 0.3, 40)), places: both([184, 0, 0]) },
  { part: '10', shape: 'écrou M10', bodies: flangeNut(), places: both([172, 0, 0]) },
  { part: '6', shape: 'demi-pontet bas', bodies: handlebarClamp(false), places: both([362, 0, 0]) },
  { part: '5', shape: 'demi-pontet haut', bodies: handlebarClamp(true), places: both([384, 0, 0]) },
  { part: '3', shape: 'vis M8x25', bodies: of('acier sombre', socketScrew(8, 25)), places: sides.flatMap((side) =>
    [-16.5, 16.5].map((z) => ({ at: [68, side * barY, stemZ + z], path: steering(420, 0, 0) }))) },
  { part: '26', shape: 'cache', bodies: dashCover(), places: [{ path: steering(258, 0, 60) }] },
  { part: '25', shape: 'vis M6x20', bodies: of('acier sombre', socketScrew(6, 20)), places: sides.map((side) => ({ at: [5, side * 26, 2], path: steering(290, 0, 60) })) },
  { part: '1', shape: 'plongeur gauche', bodies: lowerLeg(-1), places: [{ at: left, path: withLeg(-1) }] },
  { part: '2', shape: 'plongeur droit', bodies: lowerLeg(1), places: [{ at: right, path: withLeg(1) }] },
  { part: '29', shape: 'cache-poussière de fourche', bodies: of('caoutchouc', revolve([[-524, 25.4], [-524, 30], [-521, 35], [-516.5, 35], [-516, 31.2], [-510, 31], [-510, 25.4]], 72)), places: [{ at: left, path: strung(-226) }] },
  { part: '31', shape: 'jonc', bodies: of('acier', openRing(-509.5, 29.8, 32, 1.6, 40)), places: [{ at: left, path: strung(-180) }] },
  { part: '39', shape: 'joint spi 50x63x11', bodies: [
    { material: 'caoutchouc', geometry: merge(ring(-507.5, -496.5, 25.1, 28.4, 1.2, 80), ring(-507.5, -505, 28, 31.5, 0.4, 80)) },
    { material: 'acier sombre', geometry: ring(-505, -496.5, 28.2, 31.5, 0.5, 80) }
  ], places: [{ at: left, path: strung(-136) }] },
  { part: '28', shape: 'rondelle d’appui', bodies: of('acier', ring(-496, -494.2, 25.2, 31, 0.3, 80)), places: [{ at: left, path: strung(-94) }] },
  { part: '36', shape: 'bague de guidage basse', bodies: splitBush(-493, -473, 27.6), places: [{ at: left, path: strung(-50) }] },
  { part: '35', shape: 'bague de guidage haute', bodies: splitBush(-72, -56, 27.6), places: [{ at: left, path: strung(-150) }] },
  { part: '1', shape: 'fourreau gauche', bodies: sleeve(), places: [{ at: left, path: strung(400) }] },
  { part: '2', shape: 'fourreau droit', bodies: sleeve(), places: [{ at: right, path: withLeg(1) }] },
  { part: '37', shape: 'clapet de pied', bodies: footValve(), places: [{ at: left, path: inner(425, 58) }] },
  { part: '38', shape: 'joint torique du clapet', bodies: torus(-697, 17, 1.4), places: [{ at: left, path: inner(408, 32) }] },
  { part: '27', shape: 'guide de ressort', bodies: springGuide(), places: [{ at: left, path: inner(250, -118) }] },
  { part: '30', shape: 'ressort', bodies: of('acier', coil(-341, -46, 18, 2.3, 21, 10)), places: [{ at: left, path: inner(272, -92) }] },
  { part: '32', shape: 'embout de ressort', bodies: springTip(), places: [{ at: left, path: inner(292, -70) }] },
  { part: '34', shape: 'joint torique du bouchon', bodies: torus(-3.6, 26.4, 1.3), places: [{ at: left, path: inner(280, -76) }, { at: right, path: withLeg(1) }] },
  { part: '33', shape: 'bouchon de fourche', bodies: forkCap(), places: [{ at: left, path: inner(330, -20) }, { at: right, path: withLeg(1) }] },
  { part: '21', shape: 'vis M6x20 du té', bodies: of('acier', socketScrew(6, 20)), places: sides.flatMap((side) =>
    [-233, -255, -277].map((x) => ({ at: [x, side * (legY + 41), 15], toward: [0, 0, 1], path: [[0, 0, 60], [0, 0, 60], [0, 0, 60], [0, 0, 60], [0, 0, 60]] }))) },
  { part: '18', shape: 'vis M8x25 du té', bodies: of('acier sombre', socketScrew(8, 25)), places: sides.map((side) => {
    const out = 60 * clampScrew;
    const raised = [220, side * out, -out];
    return { at: [-14, side * (legY - 30 + 9 * clampScrew), -30 - 9 * clampScrew], toward: [0, side, -1], path: [[0, side * out, -out], raised, raised, raised, raised] };
  }) },
  { part: '23', shape: 'vis d’étrier', bodies: of('acier', socketScrew(10, 38)), places: sides.flatMap((side) =>
    [[-708, -81], [-832, -105]].map(([x, z]) => ({ at: [x, side * (legY - 13), z], toward: [0, 0, -1], path: withLeg(side, [0, 0, -65]) }))) },
  { part: '24', shape: 'vis M6x30', bodies: of('acier', socketScrew(6, 30)), places: [-12, 12].map((y) => ({ at: [-855, legY + y, 35.6], toward: [0, 0, 1], path: withLeg(1, [0, 0, 55]) })) },
  { part: '19', shape: 'capteur ABS', bodies: wheelSensor(), places: [{ path: withLeg(-1, [0, -200, 30]) }] },
  { part: '22', shape: 'vis M6x12', bodies: of('acier sombre', socketScrew(6, 12)), places: [{ at: [-790, -legY - 44, 38], toward: [0, -1, 0], path: withLeg(-1, [0, -245, 30]) }] }
];

await writeAssembly(target, 'fourche', finishes, groups, { upright: true });
