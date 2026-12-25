// Embrayage, dessin 248088. Usage : node scripts/build-clutch-model.mjs
//
// Ce qui vient du manuel d'atelier (p. 26, 304 à 309) : 82 dents à la cloche, disques garnis de 2,8 mm,
// disques lisses de 1,6 mm, 7 disques garnis, 4 ressorts, vis M6x25, ordre de montage.
// Ce qui est relevé sur le dessin : les rapports de diamètres, 12 languettes et 6 disques lisses.
// L'échelle d'ensemble est estimée (le dessin n'en donne pas) et les profondeurs cachées sont supposées.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Path, Shape, Vector2 } from 'three';
import {
  around, circle, coil, degrees, evenly, extrude, merge, polar, polygon, revolve, ring, sector, TAU, toothed, writeAssembly
} from './model-kit.mjs';

const target = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models/embrayage-248088.glb');

const materials = {
  aluminium: { color: [0.37, 0.385, 0.395], metalness: 0.7, roughness: 0.46 },
  acier: { color: [0.3, 0.32, 0.345], metalness: 0.9, roughness: 0.32 },
  'acier sombre': { color: [0.075, 0.08, 0.09], metalness: 0.8, roughness: 0.42 },
  garniture: { color: [0.095, 0.05, 0.022], metalness: 0, roughness: 0.92 },
  bronze: { color: [0.55, 0.36, 0.14], metalness: 0.85, roughness: 0.38 }
};

const lined = 2.8;
const plain = 1.6;
const linedCount = 7;
const packStart = 8;
const packEnd = packStart + linedCount * lined + (linedCount - 1) * plain;
const quarter = evenly(4, degrees(45));
const boltCircle = 36;

function housing() {
  const gear = toothed(82, [[0.02, 81.8], [0.3, 86], [0.5, 86], [0.78, 81.8]]);
  gear.holes.push(circle(44));
  const floor = new Shape().absarc(0, 0, 74, 0, TAU, false);
  floor.holes.push(circle(26));
  const dampers = evenly(6, degrees(30));
  for (const angle of dampers) floor.holes.push(sector(38, 50, angle - degrees(15), angle + degrees(15), Path));
  // Douze doigts, entre lesquels coulissent les languettes des disques garnis.
  const fingers = evenly(12, degrees(15)).flatMap((angle) => [
    extrude(sector(68, 74, angle - degrees(9.7), angle + degrees(9.7)), -1, 25, 0.4),
    extrude(sector(68, 74, angle - degrees(9.7), angle - degrees(5)), 24, 38, 0.4),
    extrude(sector(68, 74, angle + degrees(5), angle + degrees(9.7)), 24, 38, 0.4)
  ]);
  const spring = coil(-10.5, 10.5, 4.3, 1.1, 5, 6).rotateZ(Math.PI / 2).translate(-5, 0, 0);
  return [
    { material: 'aluminium', geometry: merge(extrude(floor, -4, 0, 0.3, 48), ring(-18, 0, 21, 27), fingers) },
    { material: 'acier sombre', geometry: merge(
      extrude(gear, -14, -4, 0.4, 48),
      around(spring.translate(0, 0, 44), dampers.map((angle) => angle - Math.PI / 2)),
      around(ring(0, 1.2, 0.01, 4.5, 0.3, 24).translate(0, 32, 0), evenly(3))
    ) }
  ];
}

function drum() {
  const splines = toothed(24, [[0.06, 50], [0.12, 53], [0.6, 53], [0.66, 50]]);
  splines.holes.push(circle(47));
  const web = new Shape().absarc(0, 0, 48, 0, TAU, false);
  // Alésage cannelé, entraîné par l'arbre primaire.
  web.holes.push(toothed(18, [[0, 12.9], [0.45, 12.9], [0.5, 11.8], [0.95, 11.8]], Path));
  const post = ring(9, 54, 2.6, 5, 0.4, 28).translate(0, boltCircle, 0);
  const rib = extrude(new Shape([new Vector2(19, -2), new Vector2(47.5, -2), new Vector2(47.5, 2), new Vector2(19, 2)]), 9, 15, 0.3);
  return [{ material: 'aluminium', geometry: merge(
    ring(5, packStart, 46, 66.4, 0.4, 96), extrude(splines, 6, packEnd - 1, 0.35, 48), extrude(web, 2, 10, 0.4, 48),
    ring(9, 16, 13, 20), around(post, quarter), around(rib, quarter)
  ) }];
}

function linedDisc(inner) {
  const core = [];
  const outline = new Shape();
  for (const angle of evenly(12)) {
    core.push(polar(66.5, angle - degrees(5.4)), polar(73.4, angle - degrees(4.6)), polar(73.8, angle), polar(73.4, angle + degrees(4.6)), polar(66.5, angle + degrees(5.4)));
    for (const step of [10, 15, 20]) core.push(polar(66.5, angle + degrees(step)));
  }
  outline.setFromPoints(core);
  outline.holes.push(circle(inner));
  // Garnitures collées en segments inclinés : les intervalles laissent circuler l'huile.
  const pads = 36;
  const segment = (index) => {
    const from = (index * TAU) / pads;
    const width = TAU / pads - 0.022;
    const lean = 0.03;
    const steps = [0, 0.5, 1];
    return new Shape([
      ...steps.map((step) => polar(inner + 0.3, from + step * width)),
      ...steps.map((step) => polar(66.8, from + lean + (1 - step) * width))
    ]);
  };
  const facing = Array.from({ length: pads }, (_, index) => segment(index));
  const skin = 0.65;
  return [
    { material: 'aluminium', geometry: extrude(outline, skin, lined - skin, 0.15, 48) },
    { material: 'garniture', geometry: merge(
      facing.map((shape) => extrude(shape, 0, skin, 0, 1)), facing.map((shape) => extrude(shape, lined - skin, lined, 0, 1))
    ) }
  ];
}

function plainDisc() {
  const shape = new Shape().absarc(0, 0, 67, 0, TAU, false);
  // Dents intérieures logées entre les cannelures de la noix.
  shape.holes.push(toothed(24, [[0.05, 53.6], [0.67, 53.6], [0.74, 50.7], [0.98, 50.7]], Path));
  return [{ material: 'acier', geometry: extrude(shape, 0, plain, 0.2, 60) }];
}

function pressurePlate() {
  const face = packEnd;
  const web = new Shape().absarc(0, 0, 59.5, 0, TAU, false);
  web.holes.push(circle(6.5));
  for (const angle of evenly(8, degrees(45))) web.holes.push(circle(8.8, boltCircle, angle));
  const cup = revolve([[28, 5.8], [28, 10.4], [face + 1, 10.4], [face + 1, 8.8], [29.5, 8.8], [29.5, 5.8]], 40).translate(0, boltCircle, 0);
  const rib = extrude(new Shape([new Vector2(20.5, -1.2), new Vector2(57, -1.2), new Vector2(57, 1.2), new Vector2(20.5, 1.2)]), face + 3, face + 6, 0.3);
  const stud = ring(face + 3, face + 6, 0.01, 2.6, 0.3, 20).translate(0, 50, 0);
  const between = evenly(8, degrees(22.5));
  return [{ material: 'aluminium', geometry: merge(
    extrude(web, face, face + 3.8, 0.3, 40),
    revolve([[face, 54], [face, 66.6], [face + 0.4, 67], [face + 2.5, 67], [face + 3, 66.4], [face + 3, 62.8], [face + 5.5, 62], [face + 5.5, 58.8], [face + 3, 58.3], [face + 3, 54]], 96),
    ring(26.5, face + 1, 6.5, 11.2), ring(face + 3, face + 9, 18.7, 21.2),
    around(cup, quarter), around(rib, between), around(stud, between)
  ) }];
}

function flange() {
  const shape = new Shape();
  const arms = quarter.map((angle) => ({ angle, center: polar(boltCircle, angle) }));
  arms.forEach(({ angle, center }, index) => {
    const next = arms[(index + 1) % arms.length];
    const start = polar(8.5, angle - degrees(80)).add(center);
    if (!index) shape.moveTo(start.x, start.y);
    shape.absarc(center.x, center.y, 8.5, angle - degrees(80), angle + degrees(80), false);
    const valley = polar(24.5, angle + degrees(45));
    const end = polar(8.5, next.angle - degrees(80)).add(next.center);
    shape.quadraticCurveTo(valley.x, valley.y, end.x, end.y);
  });
  shape.holes.push(circle(22));
  for (const angle of quarter) shape.holes.push(circle(3.3, boltCircle, angle));
  return [{ material: 'aluminium', geometry: merge(extrude(shape, 54, 62, 0.9, 24)) }];
}

function screw() {
  const head = polygon(6, 10);
  head.holes.push(polygon(6, 5, new Vector2(), Path));
  const thread = Array.from({ length: 17 }, (_, index) => [[38 + index, 2.55], [38.5 + index, 3]]).flat();
  return [{ material: 'acier sombre', geometry: merge(
    extrude(head, 63.2, 68, 0.35), ring(62, 64.5, 0.01, 6, 0.4, 32),
    revolve([[37, 0.01], [37, 2.2], ...thread, [55, 3], [62.2, 3], [62.2, 0.01]], 24)
  ).translate(0, boltCircle, 0) }];
}

function ballBearing(x0, x1, inner, outer) {
  const middle = (inner + outer) / 2;
  const span = outer - inner;
  const ball = Array.from({ length: 9 }, (_, index) => [(x0 + x1) / 2 - span * 0.17 * Math.cos((index * Math.PI) / 8), Math.max(0.01, span * 0.17 * Math.sin((index * Math.PI) / 8))]);
  return [
    { material: 'acier', geometry: merge(ring(x0, x1, inner, inner + span * 0.3, 0.5), ring(x0, x1, outer - span * 0.3, outer, 0.5), around(revolve(ball, 14).translate(0, middle, 0), evenly(11))) },
    { material: 'bronze', geometry: ring(x0 + 2.6, x1 - 2.6, middle - span * 0.09, middle + span * 0.09, 0.2) }
  ];
}

function needleBearing() {
  const needles = around(ring(-16.5, -1.5, 0.01, 1.1, 0.3, 10).translate(0, 17.2, 0), evenly(34));
  return [
    { material: 'acier', geometry: merge(ring(-18, 0, 18.2, 21, 0.6), needles) },
    { material: 'bronze', geometry: merge(ring(-17.6, -16.3, 16.3, 18.3), ring(-1.7, -0.4, 16.3, 18.3)) }
  ];
}

function pumpSprocket() {
  const shape = toothed(26, [[0, 19.7], [0.22, 20], [0.42, 22.3], [0.58, 22.3], [0.78, 20]]);
  shape.holes.push(circle(16.1));
  const dog = extrude(new Shape().absarc(18.3, 0, 1.6, 0, TAU, false), -22.5, -18.6, 0.3, 12);
  return [{ material: 'acier sombre', geometry: merge(extrude(shape, -26, -22, 0.35, 32), around(dog, evenly(6))) }];
}

function crownNut() {
  const shape = toothed(6, [[0.09, 20.4], [0.3, 20.4], [0.5, 20.4], [0.7, 20.4], [0.91, 20.4], [0.92, 17], [1.08, 17]]);
  shape.holes.push(circle(12.2));
  return [{ material: 'acier sombre', geometry: merge(extrude(shape, 18, 25, 0.5, 40), ring(24.5, 26.5, 12.2, 14.5)) }];
}

const steel = (geometry) => [{ material: 'acier', geometry }];
const discs = [];
for (let index = 1; index < linedCount; index += 1) {
  const x = packStart + index * (lined + plain);
  discs.push({ part: '10', shape: 'disque lisse', bodies: plainDisc(), x: x - plain, gap: 9 });
  discs.push({ part: '9', shape: 'disque garni', bodies: linedDisc(54.5), x, gap: index === linedCount - 1 ? 16 : 9 });
}

// `gap` : vide laissé après la pièce, plus grand là où une petite pièce serait cachée derrière une grande.
// Ordre de montage, du moteur vers le couvercle. Le dessin place l'écrou 19 contre la noix, avant les disques ;
// le manuel (p. 308) pose la bague 17 puis la rondelle Belleville 15 avant le premier disque.
const groups = [
  { part: '4', shape: 'entretoise', bodies: steel(merge(ring(-34, -19, 12.2, 15.9), ring(-31, -27.5, 15, 18))) },
  { part: '5', shape: 'pignon de pompe', bodies: pumpSprocket() },
  { part: '3', shape: 'roulement à aiguilles', bodies: needleBearing() },
  { part: '1', shape: 'bague de guidage', bodies: steel(ring(-18.5, 0, 12.2, 16, 0.6)), gap: 42 },
  { part: '2', shape: 'cloche', bodies: housing() },
  { part: '6', shape: 'rondelle de cloche', bodies: steel(ring(0, 2, 12.4, 18)), gap: 38 },
  { part: '11', shape: 'noix', bodies: drum(), gap: 26 },
  { part: '20', shape: 'rondelle d’écrou', bodies: steel(ring(16, 18, 12.4, 17.2)) },
  { part: '19', shape: 'écrou crénelé', bodies: crownNut(), gap: 34 },
  { part: '17', shape: 'bague d’appui', bodies: steel(ring(8, 9, 53.7, 57.5, 0.2, 96)) },
  { part: '15', shape: 'rondelle Belleville', bodies: [{ material: 'acier sombre', geometry: revolve([[9, 57.5], [9.9, 57.5], [10.7, 53.7], [9.8, 53.7]], 96) }] },
  { part: '16', shape: 'disque garni étroit', bodies: linedDisc(58.5), x: packStart, gap: 9 },
  ...discs,
  { part: '8', shape: 'plateau de pression', bodies: pressurePlate() },
  { part: '12', shape: 'ressort', bodies: [{ material: 'acier sombre', geometry: coil(29.5, 54, 6.4, 1, 8).translate(0, boltCircle, 0) }], angles: quarter },
  { part: '18', shape: 'étoile', bodies: flange() },
  { part: '13', shape: 'vis M6x25', bodies: screw(), angles: quarter },
  { part: '7', shape: 'roulement', bodies: ballBearing(packEnd + 4, packEnd + 13, 10, 18.6) }
];

await writeAssembly(target, 'embrayage', materials, groups);
