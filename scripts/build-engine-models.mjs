// Attelage mobile et culasse, dessins 248082 et 248081. Usage : node scripts/build-engine-models.mjs
//
// Ce qui vient du manuel d'atelier : alésage de 69 mm, segments de 0,8 mm, axe de piston de 17 mm, coussinets de 1,5 mm
// dans un logement de 41 mm, vilebrequin de 269,5 mm (p. 24, 25, 289, 301), soupapes de 25 et 22 mm à queue de 4 mm,
// ressorts de 38,8 et 41,6 mm (p. 24, 282), ordre de dépose (p. 276, 277, 288). La course de 66,8 mm découle de la
// cylindrée. Les autres dimensions sont relevées sur les dessins ; la fonderie de la culasse est simplifiée.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Path, Shape, Vector2 } from 'three';
import {
  aim, around, circle, coil, degrees, evenly, extrude, extrudeAcross, finishes, flangedNut, merge, of, polar, polygon, revolve, ring, route,
  sector, socketScrew, TAU, toothed, writeAssembly
} from './model-kit.mjs';

const model = (name) => path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models', name);
const hole = (radius, y, z) => new Path().absarc(y, z, radius, 0, TAU, true);
const outline = (points, Type = Shape) => new Type(points.map(([y, z]) => new Vector2(y, z)));
const cylinders = [-38, 38];

// ================================================================== Attelage mobile, 248082
// X = axe du vilebrequin, du côté alternateur vers le côté embrayage ; Y = axe des cylindres.
const crankStages = 4;
const move = (moves) => route(crankStages, moves);
const throwY = 33.4;
const pistonY = throwY + 123;
const balancer = { y: -14, z: 74.7 };

function crankshaft() {
  // Contour d'une joue, en points [y, z] : maneton en haut, contrepoids en bas.
  const web = new Shape().moveTo(throwY + 20, 0).absarc(throwY, 0, 20, 0, 1.75, false).lineTo(6, 33)
    .absarc(0, 0, 48, 1.9, TAU - 1.9, false).lineTo(6, -33).absarc(throwY, 0, 20, -1.75, 0, false);
  const webs = cylinders.flatMap((x) => [extrude(web, x - 24.5, x - 11.5, 1.6, 28), extrude(web, x + 11.5, x + 24.5, 1.6, 28)]);
  const thread = (from, to, radius) => Array.from({ length: Math.floor(to - from) }, (_, index) => [[from + index, radius], [from + index + 0.5, radius - 0.6]]).flat();
  const spline = toothed(24, [[0.05, 14.6], [0.45, 14.6], [0.55, 13.2], [0.95, 13.2]]);
  return of(
    'acier', webs,
    cylinders.map((x) => ring(x - 12, x + 12, 0.01, 15, 0.2, 48).translate(0, throwY, 0)),
    ring(-14, 14, 0.01, 19, 0.3, 56), ring(-88, -62, 0.01, 19, 0.3, 56), ring(62, 88, 0.01, 19, 0.3, 56),
    revolve([[-88, 0.01], [-137.5, 0.01], [-137.5, 5.4], ...thread(-136, -122, 6), [-121, 8.6], [-94, 12.5], [-88, 15]], 40),
    extrude(spline, 87.5, 118, 0.4), revolve([[117.5, 0.01], [117.5, 11.6], ...thread(118, 131, 11.6), [132, 11], [132, 0.01]], 40)
  );
}

/** Roue dentée droite de module 2. */
function gear(teeth, x0, x1, bore, dish, start = 0) {
  const r = teeth;
  const shape = toothed(teeth, [[0.03, r - 2.4], [0.22, r - 2.2], [0.38, r + 1.8], [0.62, r + 1.8], [0.78, r - 2.2], [0.97, r - 2.4]]);
  shape.holes.push(circle(r - 7));
  const web = new Shape().absarc(0, 0, r - 6.5, 0, TAU, false);
  web.holes.push(circle(bore));
  const middle = (x0 + x1) / 2;
  return merge(
    extrude(shape, x0, x1, 0.5, 40), extrude(web, middle - dish / 2, middle + dish / 2, 0.3, 40), ring(x0, x1, bore, bore + 5, 0.6, 48)
  ).rotateX(start);
}

/** Demi-bague : `up` pour la moitié haute. */
const halfRing = (x0, x1, inner, outer, up) =>
  extrude(sector(inner, outer, up ? -Math.PI / 2 : Math.PI / 2, up ? Math.PI / 2 : 1.5 * Math.PI), x0, x1, 0.15, 32);

function piston() {
  const barrel = [];
  for (const [y, height] of [[10, 0.9], [15, 0.9], [20, 2.1]]) barrel.push([y, y + height]);
  // Volume construit le long de X, puis dressé : le haut du piston est à +26.
  const wall = revolve([
    [26, 0.01], [25.4, 22], [24.4, 24], [24.6, 33], [26, 33.6], [26, 34.2], [25.5, 34.4], [20.9, 34.4], [20.9, 31.8], [20, 31.8], [20, 34.3],
    [15.9, 34.3], [15.9, 31.8], [15, 31.8], [15, 34.3], [11.6, 34.3], [11.6, 31.4], [9.4, 31.4], [9.4, 34.3], [7, 34.4], [7, 30], [19, 28], [20, 0.01]
  ], 96);
  // Jupe : deux arcs, dégagés au droit de l'axe.
  const skirts = [Math.PI / 2, -Math.PI / 2].map((middle) => extrude(sector(31.6, 34.4, middle - 0.85, middle + 0.85), -15, 8, 0.4, 32));
  const upright = (geometry) => geometry.rotateZ(Math.PI / 2);
  const bosses = [-1, 1].map((side) => {
    const shape = new Shape().absarc(0, 0, 12.5, Math.PI / 2, Math.PI * 1.5, false).lineTo(19.5, -12.5).lineTo(19.5, 12.5).closePath();
    shape.holes.push(circle(8.5));
    return extrude(shape, side > 0 ? 13 : -30, side > 0 ? 30 : -13, 0.6, 28);
  });
  return of('aluminium', upright(wall), skirts.map(upright), bosses);
}

function pistonRing(y, height, inner) {
  return extrude(sector(inner, 34.5, 0.03, TAU - 0.03), y, y + height, 0.1, 72).rotateZ(Math.PI / 2);
}

function connectingRod() {
  const eye = (radius, bore) => {
    const shape = new Shape().absarc(0, 0, radius, 0, TAU, false);
    shape.holes.push(circle(bore));
    return shape;
  };
  const beam = outline([[19, 9.5], [104, 6], [114, 9], [114, -9], [104, -6], [19, -9.5]]);
  const rib = (side) => outline([[17, side * 6], [104, side * 3.6], [112, side * 6], [112, side * 9.5], [104, side * 6.2], [17, side * 9.5]]);
  // Demi-tête : épaulements des vis de part et d'autre du maneton.
  const head = new Shape().moveTo(0, 16.4).lineTo(0, 27.5).lineTo(13, 27.5).quadraticCurveTo(18, 20, 26, 9.5).lineTo(26, -9.5)
    .quadraticCurveTo(18, -20, 13, -27.5).lineTo(0, -27.5).lineTo(0, -16.4).absarc(0, 0, 16.4, -Math.PI / 2, Math.PI / 2, false);
  return of(
    'acier', extrude(head, -11, 11, 0.8, 28), extrude(beam, -2.2, 2.2, 0.4), [1, -1].map((side) => extrude(rib(side), -6.5, 6.5, 0.5)),
    extrude(eye(13, 8.6), -10, 10, 0.8, 40).translate(0, 123, 0)
  );
}

function rodCap() {
  const shape = new Shape().moveTo(0, -16.4).lineTo(0, -27.5).lineTo(-9, -27.5).quadraticCurveTo(-21, -21, -22.5, -8).lineTo(-22.5, 8)
    .quadraticCurveTo(-21, 21, -9, 27.5).lineTo(0, 27.5).lineTo(0, 16.4).absarc(0, 0, 16.4, Math.PI / 2, Math.PI * 1.5, false);
  return of('acier', extrude(shape, -11, 11, 0.8, 28));
}

function balanceShaft() {
  const weight = new Shape().moveTo(0, 12).absarc(0, 0, 25, Math.PI * 0.6, Math.PI * 1.4, false).lineTo(0, -12).absarc(0, 0, 12, -Math.PI / 2, Math.PI / 2, false);
  return of(
    'acier', revolve([[-95, 0.01], [-95, 9.5], [-94, 10], [-80, 10], [-80, 13.5], [-72, 13.5], [-72, 11], [66, 11], [66, 14], [72, 14], [72, 12.5], [89, 12.5], [89, 10], [117, 10], [117, 8], [131, 8], [131, 0.01]], 48),
    cylinders.map((x) => extrude(weight, x - 14, x + 14, 1.2, 32))
  );
}

function ballBearing(x0, x1, inner, outer, groove) {
  const middle = (x0 + x1) / 2;
  const span = outer - inner;
  const pitchLine = (inner + outer) / 2;
  const radius = span * 0.27;
  const ball = revolve(Array.from({ length: 9 }, (_, index) => [middle - radius * Math.cos((index * Math.PI) / 8), Math.max(0.01, radius * Math.sin((index * Math.PI) / 8))]), 12);
  const shell = groove
    ? revolve([[x0, outer - span * 0.25], [x0, outer], [x1 - 4, outer], [x1 - 4, outer - 1.4], [x1 - 2.4, outer - 1.4], [x1 - 2.4, outer], [x1, outer], [x1, outer - span * 0.25]], 64)
    : ring(x0, x1, outer - span * 0.25, outer, 0.6, 64);
  return of('acier', ring(x0, x1, inner, inner + span * 0.25, 0.6, 56), shell, around(ball.translate(0, pitchLine, 0), evenly(9)));
}

const washer = (x0, x1, bore, radius) => of('acier', ring(x0, x1, bore, radius, 0.4, 48));
const both = (build) => cylinders.flatMap((x) => build(x, Math.sign(x)));
/** Écart latéral pris par chaque cylindre, pour dégager les joncs intérieurs. */
const apart = 32;
const lifted = (x, side, y, shift = 0) => ({ 3: [side * apart, 62, 0], 4: [side * apart + shift, 62 + y, 0] });
const alongBalancer = (x, y = 0) => ({ at: [0, balancer.y, balancer.z], path: move({ 1: [x, y, 0], 2: [x, y - 45, 95] }) });

const crankGear = [
  { part: '3', shape: 'vilebrequin', bodies: crankshaft(), places: [{ path: move({}) }] },
  { part: '8', shape: 'demi-coussinet haut', bodies: of('bronze', halfRing(-10, 10, 19.05, 20.5, true)), places: [-75, 0, 75].map((x) => ({ at: [x, 0, 0], path: move({ 2: [0, 100, 0] }) })) },
  { part: '8', shape: 'demi-coussinet bas', bodies: of('bronze', halfRing(-10, 10, 19.05, 20.5, false)), places: [-75, 0, 75].map((x) => ({ at: [x, 0, 0], path: move({ 2: [0, -75, 0] }) })) },
  { part: '23', shape: 'bielle', bodies: connectingRod(), places: both((x, side) => [{ at: [x, throwY, 0], path: move(lifted(x, side, 0)) }]) },
  { part: '24', shape: 'douille de centrage', bodies: of('acier sombre', ring(-4, 4, 4.4, 5.6, 0.3, 20).rotateZ(Math.PI / 2)), places: both((x, side) =>
    [-22, 22].map((z) => ({ at: [x, throwY, z], path: move({ 2: [0, -112, 0], 3: [side * apart, -112, 0] }) }))) },
  { part: '23', shape: 'chapeau de bielle', bodies: rodCap(), places: both((x, side) => [{ at: [x, throwY, 0], path: move({ 2: [0, -138, 0], 3: [side * apart, -138, 0] }) }]) },
  { part: '22', shape: 'vis de bielle M8', bodies: of('acier sombre', socketScrew(8, 34)), places: both((x, side) =>
    [-22, 22].map((z) => ({ at: [x, throwY + 13, z], toward: [0, 1, 0], path: move({ 1: [0, 62, 0], 3: [side * apart, 122, 0] }) }))) },
  { part: '19', shape: 'piston', bodies: piston(), places: both((x, side) => [{ at: [x, pistonY, 0], path: move(lifted(x, side, 52)) }]) },
  { part: '21', shape: 'axe de piston', bodies: of('chrome', ring(-26, 26, 5.5, 8.5, 0.8, 48)), places: both((x, side) => [{ at: [x, pistonY, 0], path: move(lifted(x, side, 52, side * 82)) }]) },
  { part: '18', shape: 'jonc d’axe de piston', bodies: of('acier', extrude(sector(8, 9.4, 0.35, TAU - 0.35), -0.6, 0.6, 0.2, 40)), places: both((x, side) =>
    [27.2, -27.2].map((offset) => ({ at: [x + side * offset, pistonY, 0], path: move(lifted(x, side, 52, offset > 0 ? side * 22 : side * -24)) }))) },
  ...[['racleur', 9.6, 1.93, 32], ['second', 15.05, 0.8, 32.2], ['de feu', 20.05, 0.8, 32.2]].map(([name, y, height, inside], index) => ({
    part: '20', shape: `segment ${name}`, bodies: of('acier sombre', pistonRing(y, height, inside)),
    places: both((x, side) => [{ at: [x, pistonY, 0], path: move(lifted(x, side, 78 + index * 15)) }])
  })),
  { part: '25', shape: 'clavette demi-lune', bodies: of('acier', extrude(new Shape().absarc(0, 0, 7, Math.PI / 2, Math.PI * 1.5, false).closePath(), -2, 2, 0.2, 24).rotateY(Math.PI / 2)), places: [{ at: [-106, 13.5, 0], path: move({ 1: [0, 32, 0] }) }] },
  { part: '2', shape: 'rondelle de volant', bodies: washer(-124.5, -121.5, 6.2, 14), places: [{ path: move({ 1: [-38, 0, 0] }) }] },
  { part: '1', shape: 'écrou M12', bodies: of('acier', flangedNut(-9, 0, 5.8, 18, 11.5)), places: [{ at: [-133.5, 0, 0], toward: [-1, 0, 0], path: move({ 1: [-70, 0, 0] }) }] },
  { part: '4', shape: 'clavette de vilebrequin', bodies: of('acier', extrude(outline([[-2.5, -2.5], [2.5, -2.5], [2.5, 2.5], [-2.5, 2.5]]), -13, 13, 0.6)), places: [{ at: [103, 14.8, 0], path: move({ 1: [0, 42, 0] }) }] },
  { part: '5', shape: 'pignon primaire', bodies: of('acier', gear(44, 90, 102, 15, 6)), places: [{ path: move({ 1: [55, 0, 0] }) }] },
  { part: '6', shape: 'pignon de vilebrequin', bodies: of('acier sombre', gear(38, 104, 118, 15, 8)), places: [{ path: move({ 1: [95, 0, 0] }) }] },
  { part: '7', shape: 'rondelle de vilebrequin', bodies: washer(118.2, 121, 12, 21), places: [{ path: move({ 1: [130, 0, 0] }) }] },
  { part: '9', shape: 'écrou de vilebrequin', bodies: (() => {
    const hexagon = polygon(6, 32);
    hexagon.holes.push(circle(11.2));
    return of('acier', extrude(hexagon, 121.2, 131.5, 0.8));
  })(), places: [{ path: move({ 1: [160, 0, 0] }) }] },
  { part: '16', shape: 'arbre d’équilibrage', bodies: balanceShaft(), places: [alongBalancer(0)] },
  { part: '17', shape: 'roulement gauche', bodies: ballBearing(-95, -81, 10.05, 24), places: [alongBalancer(-42)] },
  { part: '14', shape: 'roulement droit', bodies: ballBearing(73, 88, 12.55, 27, true), places: [alongBalancer(52)] },
  { part: '13', shape: 'demi-jonc du roulement', bodies: of('acier sombre', extrude(sector(25.7, 28.6, Math.PI / 2, Math.PI * 1.5), 84.2, 85.5, 0.2, 48)), places: [alongBalancer(52, -26)] },
  { part: '15', shape: 'clavette d’équilibrage', bodies: of('acier', ring(-6, 6, 0.01, 2, 0.4, 16)), places: [{ ...alongBalancer(0, 24), at: [103, balancer.y + 10, balancer.z] }] },
  { part: '11', shape: 'moyeu d’équilibrage', bodies: of('acier', ring(89.5, 103.5, 10.1, 18, 0.8, 48), extrude(toothed(20, [[0.05, 16], [0.45, 16], [0.55, 14.2], [0.95, 14.2]], Shape), 103, 117.5, 0.4)), places: [alongBalancer(82)] },
  { part: '12', shape: 'pignon d’équilibrage', bodies: of('acier sombre', gear(38, 104, 117.5, 16.1, 8, TAU / 76)), places: [alongBalancer(122)] },
  { part: '10', shape: 'écrou d’équilibrage', bodies: of('acier', flangedNut(118, 129, 7.7, 22, 15)), places: [alongBalancer(158)] }
];

// ================================================================== Culasse, 248081
// X monte (0 = plan de joint), Y = axe des arbres à cames, Z = admission. Les cylindres sont à Y = ±38.
const headStages = 3;
const step = (moves) => route(headStages, moves);
const tilt = degrees(12);
const intakeWay = [0.35, 0, 1];
const tunnel = { from: 92, to: 117 };

function valveAxis(side) {
  const direction = [Math.cos(tilt), 0, side * Math.sin(tilt)];
  const along = (distance) => direction.map((value) => value * distance);
  return { direction, along };
}
/** Les quatre soupapes d'un côté : `side` 1 pour l'admission, -1 pour l'échappement. */
const valveRow = (side, distance) =>
  cylinders.flatMap((y) => [-14, 14].map((offset) => {
    const { direction, along } = valveAxis(side);
    return { at: [7, y + offset, side * 17], toward: direction, path: step({ 3: along(distance) }) };
  }));
const allValves = (distance) => [...valveRow(1, distance), ...valveRow(-1, distance)];

const headBolts = [-78, 0, 78].flatMap((y) => [[y, 53], [y, -53]]);
const towers = [-78, 0, 78];
const camZ = 38;

function headOutline() {
  return new Shape().moveTo(-96, -54).quadraticCurveTo(-96, -68, -82, -68).lineTo(112, -68).quadraticCurveTo(124, -68, 124, -56).lineTo(124, 56)
    .quadraticCurveTo(124, 68, 112, 68).lineTo(-82, 68).quadraticCurveTo(-96, 68, -96, 54).closePath();
}
const tunnelHole = () => outline([[tunnel.to, 42], [tunnel.from, 42], [tunnel.from, -42], [tunnel.to, -42]].reverse(), Path);

function gasketShape() {
  const shape = headOutline();
  shape.holes.push(tunnelHole(), ...cylinders.map((y) => hole(35.2, y, 0)), ...headBolts.map(([y, z]) => hole(6, y, z)));
  for (const y of cylinders) for (const angle of [0.9, 1.25, 1.9, 2.25]) for (const side of [1, -1]) shape.holes.push(hole(2.6, y + 43 * Math.cos(angle), side * 43 * Math.sin(angle)));
  return shape;
}

function cylinderHead() {
  const plugs = cylinders.map((y) => [y, 0]);
  const deck = headOutline();
  deck.holes.push(tunnelHole(), ...cylinders.map((y) => hole(33.5, y, 0)), ...headBolts.map(([y, z]) => hole(5.6, y, z)));
  const core = headOutline();
  core.holes.push(tunnelHole(), ...plugs.map(([y, z]) => hole(8, y, z)), ...headBolts.map(([y, z]) => hole(5.6, y, z)));
  const wall = headOutline();
  wall.holes.push(outline([[-90, -62], [119, -62], [119, 62], [-90, 62]].reverse(), Path));
  const rim = headOutline();
  rim.holes.push(outline([[-88, -60], [116, -60], [116, 60], [-88, 60]].reverse(), Path));
  const partition = outline([[87, -62], [91, -62], [91, 62], [87, 62]]);

  // Paliers d'arbre à cames, vus de côté en points [z, x].
  const bearing = (side) => {
    const z = side * camZ;
    const shape = outline([[z - 17, 100], [z - 8, 96], [z - 8, 52], [z + 8, 52], [z + 8, 96], [z + 17, 100], [z + 17, 126], [z + 10, 132], [z - 10, 132], [z - 17, 126]]);
    shape.holes.push(new Path().absarc(z, 116, 11.5, 0, TAU, true));
    return towers.map((y) => extrudeAcross(shape, y - 8, y + 8, 0.8, 32));
  };
  const capScrews = [1, -1].flatMap((side) => towers.flatMap((y) => [-13, 13].map((offset) => extrude(polygon(6, 7), 127, 133, 0.4).translate(0, y, side * camZ + offset))));
  const bores = [1, -1].flatMap((side) => cylinders.flatMap((y) => [-14, 14].map((offset) =>
    aim(ring(48, 84, 13.05, 14.6, 0.4, 40), valveAxis(side).direction, [7, y + offset, side * 17]))));
  const guides = [1, -1].flatMap((side) => cylinders.flatMap((y) => [-14, 14].map((offset) =>
    aim(ring(20, 52, 2.05, 5, 0.6, 20), valveAxis(side).direction, [7, y + offset, side * 17]))));
  const intake = cylinders.map((y) => aim(merge(ring(-22, 4, 20, 27, 1, 56), ring(-22, 4, 3.4, 7, 0.8, 20).translate(0, 0, 30), ring(-22, 4, 3.4, 7, 0.8, 20).translate(0, 0, -30)), intakeWay, [34, y, 74]));
  const exhaust = cylinders.map((y) => aim(ring(-6, 9, 15.5, 22, 1, 48), [0, 0, -1], [30, y, -66]));
  const outletFlange = new Shape();
  outletFlange.setFromPoints([[-31, 0], [-26, 8], [-14, 18], [0, 23], [14, 18], [26, 8], [31, 0], [26, -8], [14, -18], [0, -23], [-14, -18], [-26, -8]].map(([y, z]) => new Vector2(y, z)));
  outletFlange.holes.push(circle(17.5), hole(2.7, 25, 0), hole(2.7, -25, 0));
  // Nervures de fonderie autour du corps, colonnes des vis et rebord du plan de joint.
  const grown = (k) => outline([[-96 - k, -68 - k], [124 + k, -68 - k], [124 + k, 68 + k], [-96 - k, 68 + k]]);
  const rib = (x0, x1, k) => { const shape = grown(k); shape.holes.push(outline([[-93, -65], [121, -65], [121, 65], [-93, 65]].reverse(), Path)); return extrude(shape, x0, x1, 0.6, 12); };
  const cast = [rib(20, 23, 4), rib(33, 36, 4), rib(46, 49, 4), rib(90, 100.5, 3.6), ...[-60, -20, 20, 60].flatMap((y) => [1, -1].map((side) => ring(3, 92, 0.01, 6, 1, 20).translate(0, y, side * 65))), ...[1, -1].map((side) => ring(3, 92, 0.01, 6, 1, 20).translate(0, -93, side * 34))];
  return [
    { material: 'aluminium', geometry: merge(
      cast, extrude(deck, 0, 9, 0.8, 36), extrude(core, 8.6, 50, 0.4, 20), extrude(wall, 49, 96, 0.4, 16), extrude(rim, 95, 101, 0.8, 16), extrude(partition, 49, 96, 0.4),
      plugs.map(([y, z]) => ring(48, 98, 11, 14, 0.8, 40).translate(0, y, z)), ring(48, 74, 10.2, 15, 0.8, 40), bores, [1, -1].map(bearing), intake, exhaust,
      aim(extrude(outletFlange, -4, 10, 0.8, 32), [0, -1, 0], [36, -94, 14])
    ) },
    { material: 'acier', geometry: merge(capScrews) },
    { material: 'bronze', geometry: merge(guides) }
  ];
}

function valve(head, length) {
  const r = head / 2;
  return of('acier', revolve([[-1.6, 0.01], [-1.6, r - 0.8], [-0.4, r], [0.7, r], [2, r - 1.6], [4.5, r * 0.52], [8, r * 0.3], [13, 2.1], [18, 1.98], [length - 7, 1.98], [length - 6.5, 1.6], [length - 5, 1.6], [length - 4.5, 1.98], [length - 0.5, 1.98], [length, 1.5], [length, 0.01]], 48));
}

const bucket = () => of('acier', revolve([[70, 11.8], [70, 13], [94.4, 13], [95, 12.4], [95, 0.01], [92.6, 0.01], [92.6, 11], [91, 11.8]], 56));
const upperRetainer = () => of('acier', revolve([[79, 3.4], [79, 7.4], [81.5, 7.6], [81.5, 11], [83.6, 11], [84.4, 10.2], [84.4, 5]], 48));
const lowerRetainer = () => of('acier', revolve([[46.5, 5.4], [46.5, 11.4], [47.9, 11.4], [47.9, 8.4], [50, 8], [50, 5.4]], 48));
const stemSeal = () => of('caoutchouc', revolve([[47, 5.1], [47, 6.6], [55, 6.4], [57.5, 3.6], [59, 3.2], [59, 2.1], [54, 2.1], [54, 5.1]], 32));
const cotters = () => of('acier', [0, Math.PI].map((start) => extrude(sector(2, 3.9, start + 0.1, start + Math.PI - 0.1), 79, 85.5, 0.3, 16)));

/** Pipe d'admission : manchon souple d'axe X, évasée. */
function intakeDuct() {
  return [
    { material: 'caoutchouc', geometry: merge(
      revolve([[5, 19], [5, 27], [12, 27], [13, 23], [24, 25], [31, 32], [33, 35], [36, 35], [37, 33.4], [45, 33.4], [46, 35.4], [49, 35.4], [49, 28.5], [36, 28], [24, 20.5], [12, 19]], 72),
      [30, -30].map((z) => ring(5, 13, 3.3, 7, 0.8, 24).translate(0, 0, z))
    ) }
  ];
}
const clamp = () => of('acier', ring(37.2, 44.8, 33.6, 34.8, 0.2, 72), extrude(outline([[34, -9], [44, -9], [44, 9], [34, 9]]), 36.5, 45.5, 0.8),
  aim(ring(-13, 13, 0.01, 3.4, 0.6, 20), [0, 0, 1], [41, 39, 0]));

function thermostat() {
  return [
    { material: 'bronze', geometry: merge(ring(8, 11, 6, 17.4, 0.6, 48), ring(-16, 9, 6, 13, 1.4, 40)) },
    { material: 'caoutchouc', geometry: ring(6.6, 8, 13.4, 17.3, 0.3, 48) },
    { material: 'acier', geometry: merge(ring(9, 20, 0.01, 6.4, 1, 32), ring(11, 22, 9, 10.4, 0.4, 32)) }
  ];
}

/** Boîtier d'axe X, tourné ensuite vers la sortie d'eau. */
function outletHousing() {
  const flange = new Shape();
  flange.setFromPoints([[-31, 0], [-26, 8], [-14, 18], [0, 23], [14, 18], [26, 8], [31, 0], [26, -8], [14, -18], [0, -23], [-14, -18], [-26, -8]].map(([y, z]) => new Vector2(y, z)));
  flange.holes.push(circle(16), hole(3.2, 25, 0), hole(3.2, -25, 0));
  return of(
    'aluminium', extrude(flange, 11, 18, 0.8, 32), revolve([[17, 16], [17, 20.5], [30, 20], [40, 14], [43, 0.01], [40, 0.01], [36, 11], [28, 16]], 48),
    aim(merge(ring(8, 58, 9.5, 12, 0.8, 36), ring(54, 58, 9.5, 13, 0.8, 36)), [0.45, 0.9, 0], [28, 0, 0]),
    aim(ring(8, 26, 6.2, 9, 0.8, 32), unionWay, [30, 0, 0])
  );
}
const unionWay = [0.5, -0.75, 0.45];

const outletAt = [36, -94, 14];
/** Direction locale du boîtier (axe X) exprimée dans le repère de la culasse, axe tourné vers -Y. */
const toOutlet = ([x, y, z]) => [y, -x, z];
const outlet = (distance, stage = 1) => ({ at: outletAt, toward: [0, -1, 0], path: step({ [stage]: [0, -distance, 0] }) });
const unit = (vector) => { const size = Math.hypot(...vector); return vector.map((value) => value / size); };
const alongIntake = (distance) => unit(intakeWay).map((value) => value * distance);
const ports = (distance) => cylinders.map((y) => ({ at: [34, y, 74], toward: intakeWay, path: step({ 1: alongIntake(distance) }) }));
const fromIntake = (y, offset) => {
  // Trous de bride à 30 mm de part et d'autre, dans la direction transversale horizontale.
  const seat = unit(intakeWay).map((value) => value * 13);
  return [34 + seat[0] - offset * unit(intakeWay)[2], y, 74 + seat[2] + offset * unit(intakeWay)[0]];
};

const lateral = (z, moves) => ({ toward: [0, 0, z], path: step(moves) });
const head = [
  { part: '6', shape: 'culasse', bodies: cylinderHead(), places: [{ path: step({}) }] },
  { part: '31', shape: 'soupape d’échappement', bodies: valve(22, 92), places: valveRow(-1, -118) },
  { part: '32', shape: 'soupape d’admission', bodies: valve(25, 92), places: valveRow(1, -118) },
  { part: '30', shape: 'coupelle inférieure', bodies: lowerRetainer(), places: allValves(92) },
  { part: '5', shape: 'joint de queue', bodies: stemSeal(), places: allValves(104) },
  { part: '19', shape: 'ressort d’admission', bodies: of('acier', coil(50, 81.4, 8.6, 1.35, 6.5, 9)), places: valveRow(1, 126) },
  { part: '29', shape: 'ressort d’échappement', bodies: of('acier', coil(50, 81.4, 8.6, 1.35, 7.5, 9)), places: valveRow(-1, 126) },
  { part: '28', shape: 'coupelle supérieure', bodies: upperRetainer(), places: allValves(140) },
  { part: '27', shape: 'demi-clavettes', bodies: cotters(), places: allValves(152) },
  { part: '26', shape: 'pastille', bodies: of('acier sombre', ring(88.2, 92.4, 0.01, 4.8, 0.3, 28)), places: allValves(162) },
  { part: '25', shape: 'poussoir', bodies: bucket(), places: allValves(188) },
  { part: '11', shape: 'douille de centrage', bodies: of('acier', ring(-8, 8, 6.2, 7.6, 0.6, 28)), places: [[-78, -53], [78, 53]].map(([y, z]) => ({ at: [0, y, z], path: step({ 2: [-62, 0, 0] }) })) },
  { part: '12', shape: 'joint de culasse', bodies: of('acier sombre', extrude(gasketShape(), -1.2, 0, 0.1, 36)), places: [{ path: step({ 2: [-62, 0, 0], 3: [-168, 0, 0] }) }] },
  { part: '2', shape: 'vis de culasse', bodies: of('acier sombre', extrude(polygon(12, 13), 1.8, 10, 0.6), ring(0, 2, 0.01, 8.6, 0.4, 32), ring(-108, 0.5, 0.01, 4.9, 0.8, 24)), places: headBolts.map(([y, z]) => ({ at: [50.4, y, z], path: step({ 2: [190, 0, 0] }) })) },
  { part: '22', shape: 'vis M6x50', bodies: of('acier sombre', socketScrew(6, 50)), places: [-52, 52].map((z) => ({ at: [50.4, 105, z], path: step({ 2: [130, 0, 0] }) })) },
  { part: '3', shape: 'goupille 6x14', bodies: of('acier', ring(-7, 7, 0.01, 3, 0.6, 20)), places: [1, -1].map((side) => ({ at: [126.5, -78, side * camZ], path: step({ 1: [45, 0, 0] }) })) },
  { part: '4', shape: 'rondelle du bouchon', bodies: of('acier', ring(74, 75.6, 10.3, 14, 0.3, 40)), places: [{ path: step({ 1: [150, 0, 0] }) }] },
  { part: '1', shape: 'bouchon M20', bodies: (() => {
    const cap = new Shape().absarc(0, 0, 14, 0, TAU, false);
    cap.holes.push(polygon(6, 10, new Vector2(), Path));
    return of('acier', extrude(cap, 75.8, 83, 1, 40), ring(75, 77, 0.01, 13.6, 0.3, 40), ring(56, 76, 6, 10, 0.8, 40));
  })(), places: [{ path: step({ 1: [172, 0, 0] }) }] },
  { part: '23', shape: 'obturateur', bodies: of('acier', ring(-6, 6, 0.01, 7, 1, 32)), places: [{ at: [104, 104, 56], path: step({ 1: [44, 0, 0] }) }] },
  { part: '17', shape: 'joint torique d’admission', bodies: of('caoutchouc', ring(4, 6.4, 22, 24.4, 0.8, 64)), places: ports(38) },
  { part: '18', shape: 'pipe d’admission', bodies: intakeDuct(), places: ports(64) },
  { part: '21', shape: 'collier', bodies: clamp(), places: ports(100) },
  { part: '20', shape: 'vis M6x20', bodies: of('acier sombre', socketScrew(6, 20)), places: cylinders.flatMap((y) => [30, -30].map((offset) => ({ at: fromIntake(y, offset), toward: intakeWay, path: step({ 1: alongIntake(136) }) }))) },
  { part: '7', shape: 'goujon d’échappement', bodies: of('acier', ring(-14, 24, 0.01, 3.9, 0.8, 24), ring(2, 8, 0.01, 3.3, 0.3, 24)), places: cylinders.flatMap((y) => [-27, 27].map((offset) => ({ at: [30, y + offset, -68], ...lateral(-1, { 1: [0, 0, -55] }) }))) },
  { part: '14', shape: 'insert', bodies: of('acier', ring(-12, 10, 0.01, 3, 0.6, 20), ring(4, 7, 0.01, 4, 0.4, 20)), places: [{ at: [34, 0, 68], ...lateral(1, { 1: [0, 0, 42] }) }] },
  { part: '13', shape: 'sonde de température', bodies: [
    { material: 'bronze', geometry: merge(ring(-20, 0, 0.01, 3.6, 1, 24), ring(-8, 0, 0.01, 6, 0.5, 28), extrude(polygon(6, 17), 0, 7, 0.6)) },
    { material: 'laqué noir', geometry: merge(ring(6, 16, 0.01, 7, 0.6, 28), extrude(outline([[-7, -10], [7, -10], [7, 10], [-7, 10]]), 15, 34, 1.2)) }
  ], places: [{ at: [16, 0, 68.4], ...lateral(1, { 1: [0, 0, 60] }) }] },
  { part: '15', shape: 'rondelle d’arrêt', bodies: of('acier', ring(0, 1.4, 3.2, 8, 0.3, 32)), places: [{ at: [62, 106, 68], ...lateral(1, { 1: [48, 0, 34] }) }] },
  { part: '16', shape: 'vis M6x12', bodies: of('acier', extrude(polygon(6, 8), 1, 6, 0.4), ring(0, 1.6, 0.01, 6.6, 0.3, 28), ring(-12, 0.3, 0.01, 2.9, 0.4, 18)), places: [{ at: [62, 106, 69.6], ...lateral(1, { 1: [48, 0, 58] }) }] },
  { part: '10', shape: 'thermostat', bodies: thermostat(), places: [outlet(48)] },
  { part: '9', shape: 'boîtier de thermostat', bodies: outletHousing(), places: [outlet(92)] },
  { part: '8', shape: 'vis M6x20 du boîtier', bodies: of('acier', extrude(polygon(6, 8), 1, 6, 0.4), ring(0, 1.6, 0.01, 6.6, 0.3, 28), ring(-20, 0.3, 0.01, 2.9, 0.4, 18)), places: [25, -25].map((offset) => ({ ...outlet(150), at: [36 + offset, -94 - 18.2, 14] })) },
  { part: '24', shape: 'raccord', bodies: of('acier', ring(12, 44, 4.4, 6.1, 0.5, 28), ring(40, 44, 4.4, 7, 0.5, 28), ring(26, 28, 4.4, 8.2, 0.4, 28)), places: [(() => {
    const way = unit(toOutlet(unionWay));
    return { at: [36, -94 - 30, 14], toward: way, path: step({ 1: [way[0] * 34, -92 + way[1] * 34, way[2] * 34] }) };
  })()] }
];

await Promise.all([
  writeAssembly(model('crank-gear-248082.glb'), 'attelage mobile', finishes, crankGear),
  writeAssembly(model('cylinder-head-248081.glb'), 'culasse', finishes, head, { upright: true })
]);
