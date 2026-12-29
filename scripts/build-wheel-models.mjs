// Roues et transmission, dessins 248093, 248094 et 248118. Usage : node scripts/build-wheel-models.mjs
//
// Ce qui vient des sources : disques de 320 x 4 mm et 260 x 5 mm (manuel d'atelier, p. 28), pneus 110/80-R19 et
// 150/70-R17, couronne de 44 dents, chaîne 525 de 116 maillons (catalogue), ordre de dépose (p. 99 à 114).
// Le pas de la chaîne et les diamètres des couronnes découlent de la norme 525. Le pignon de 14 dents vient du rapport
// donné p. 26. Moyeux, rayons, entretoises et longueurs d'axe sont estimés d'après les dessins.
//
// X = axe de roue, orienté vers la gauche de la moto ; Y monte ; Z va vers l'avant.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Matrix4, Path, Shape, Vector2 } from 'three';
import { carve } from './sculta.mjs';
import {
  aim, around, circle, evenly, extrude, finishes, flangedNut, merge, of, polar, polygon, revolve, ring, rod, route, sector, socketScrew, TAU,
  toothed, writeAssembly
} from './model-kit.mjs';

const model = (name) => path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public/models', name);
const stages = 3;
/** Part à l'étape donnée, le long de l'axe. */
const slide = (stage, x) => [{ path: route(stages, { [stage]: [x, 0, 0] }) }];
/** Vis ou écrous répartis sur un cercle ; `way` : sens de la tête. */
const bolts = (count, radius, x, way, stage, travel, start = 0) =>
  evenly(count, start).map((angle) => ({
    at: [x, radius * Math.cos(angle), radius * Math.sin(angle)], toward: [way, 0, 0], path: route(stages, { [stage]: [travel, 0, 0] })
  }));

// ------------------------------------------------------------------ Pneus et jantes
const mirrored = (half) => [...half, ...half.slice(0, half.at(-1)[0] === 0 ? -1 : undefined).reverse().map(([x, r]) => [-x, r])];

const outlined = (points) => new Shape(points.map(([a, b]) => new Vector2(a, b)));
/** Symétrie par rapport au plan de la roue. */
const flipped = (geometry) => geometry.applyMatrix4(new Matrix4().makeRotationY(Math.PI));

function tyre(width, bead, beadRadius, radius) {
  const w = width / 2;
  const h = radius - beadRadius;
  const at = (x, share) => [-x, beadRadius + share * h];
  const groove = (x, share, depth) => [at(x + 2, share), at(x + 1.5, share - depth), at(x - 1.5, share - depth), at(x - 2, share)];
  const outer = mirrored([
    at(bead, 0), at(bead + 3, 0.02), at(w * 0.82, 0.18), at(w * 0.95, 0.38), at(w, 0.57), at(w * 0.96, 0.74), at(w * 0.85, 0.85),
    ...groove(w * 0.6, 0.935, 0.05), ...groove(w * 0.22, 0.99, 0.06), at(0, 1)
  ]);
  const inner = mirrored([at(bead - 9, 0), at(bead - 7, 0.1), at(w * 0.8, 0.45), at(w * 0.79, 0.66), at(w * 0.6, 0.8), at(0, 0.89)]);
  const carcass = revolve([...outer, ...inner.reverse()], 128);
  // Sculpture mixte route et piste : entailles obliques des épaules, décalées d'un flanc à l'autre, et entailles courtes au centre.
  const [low, high] = [beadRadius + h * 0.8, beadRadius + h];
  const pitches = Math.round((TAU * radius) / 66);
  const slot = (from, to, wide, deep, angle, skew) => {
    const [dx, dr] = [to[0] - from[0], to[1] - from[1]];
    const long = Math.hypot(dx, dr);
    return extrude(outlined([[-deep, -wide / 2], [26, -wide * 0.62], [26, wide * 0.62], [-deep, wide / 2]]), 0, long, 0).applyMatrix4(new Matrix4().makeRotationY(skew))
      .applyMatrix4(new Matrix4().makeRotationZ(Math.atan2(dr, dx))).translate(from[0], from[1], 0).rotateX(angle);
  };
  const cuts = evenly(pitches).flatMap((angle) => [1, -1].flatMap((s) => {
    const turn = angle + (s > 0 ? 0 : TAU / pitches / 2);
    const cut = [slot([w * 0.3, high - 1.5], [w * 1.02, low + 1], 9, 7, 0, -0.42), slot([w * 0.02, high - 0.5], [w * 0.24, high - 1], 5, 5, 0.1, 0.5)];
    return cut.map((geometry) => (s > 0 ? geometry : flipped(geometry)).rotateX(turn));
  }));
  return of('caoutchouc', carve(carcass, merge(cuts)));
}

function innerTube(beadRadius, half, height) {
  const middle = beadRadius + height * 1.02;
  const section = Array.from({ length: 20 }, (_, index) => [half * Math.cos((index * TAU) / 20), middle + height * 0.86 * Math.sin((index * TAU) / 20)]);
  return [
    { material: 'caoutchouc', geometry: revolve(section, 112) },
    { material: 'acier', geometry: rod([0, 0, -middle + height * 0.8], [0, 0, -middle + height * 0.8 + 34], 4, 14) }
  ];
}

/** Jante à rayons croisés et son moyeu ; `half` : demi-largeur au talon. */
function spokedRim(half, beadRadius, spokes, hub) {
  const well = beadRadius - 13;
  const outer = mirrored([[-half - 6, beadRadius + 11], [-half - 4, beadRadius + 14], [-half - 1, beadRadius + 13], [-half, beadRadius], [-half * 0.62, beadRadius - 2], [-half * 0.42, well], [0, well]]);
  const inner = mirrored([[-half - 4, beadRadius + 8], [-half - 3, beadRadius - 5], [-half * 0.7, beadRadius - 7], [-half * 0.5, well - 5], [0, well - 5]]);
  const wires = Array.from({ length: spokes }, (_, index) => {
    const side = index % 2 ? 1 : -1;
    const lead = (index >> 1) % 2 ? 1 : -1;
    const angle = (index * TAU) / spokes;
    const from = polar(hub.flange - 4, angle + lead * 0.95);
    const to = polar(well - 4, angle);
    const start = [side * hub.reach, from.x, from.y];
    const end = [side * 5, to.x, to.y];
    const near = start.map((value, axis) => value + (end[axis] - value) * 0.93);
    return [rod(start, end, 1.9, 7), rod(near, end, 3.4, 8)];
  }).flat();
  return [
    { material: 'laqué noir', geometry: revolve([...outer, ...inner.reverse()], 128) },
    { material: 'acier', geometry: merge(wires, ring(hub.left - 9, hub.left - 1, 10.6, 13, 0.4, 40), ring(hub.right + 1, hub.right + 9, 10.6, 13, 0.4, 40)) },
    { material: 'aluminium', geometry: revolve(hub.profile, 72) },
    { material: 'caoutchouc', geometry: merge(ring(hub.left - 6, hub.left - 1.5, 13, 22, 0.5, 48), ring(hub.right + 1.5, hub.right + 6, 13, 22, 0.5, 48)) }
  ];
}

const flap = (beadRadius, half) => of('caoutchouc', ring(-half * 0.4, half * 0.4, beadRadius - 13, beadRadius - 11.5, 0.3, 112));

// ------------------------------------------------------------------ Disques
/** Contour en pétales, arrondis vers l'extérieur. */
function petals(radius, count, depth, Type = Shape) {
  const points = Array.from({ length: count * 14 }, (_, index) => {
    const angle = (index * TAU) / (count * 14);
    return polar(radius - depth * (1 - Math.abs(Math.sin((count * angle) / 2)) ** 0.55), angle);
  });
  return new Type(Type === Path ? points.reverse() : points);
}

/** Perçages en lignes inclinées, répétés autour de la piste. */
function drill(shape, count, from, to, rows, radius) {
  for (const start of evenly(count)) {
    for (let row = 0; row < rows; row += 1) {
      const share = row / (rows - 1);
      shape.holes.push(circle(radius, from + (to - from) * share, start + (row % 2 ? 0.17 : 0) + share * 0.12));
    }
  }
}

/** Disque avant flottant ; la face extérieure est du côté `way`. */
function frontDisc(way) {
  const track = petals(160, 12, 5);
  track.holes.push(petals(121, 10, -3, Path));
  drill(track, 12, 129, 152, 5, 3);
  const carrier = new Shape();
  const lobes = Array.from({ length: 200 }, (_, index) => {
    const angle = (index * TAU) / 200;
    return polar(108 + 11 * Math.max(0, Math.cos(10 * angle)) ** 1.5, angle);
  });
  carrier.setFromPoints(lobes);
  carrier.holes.push(circle(30));
  for (const angle of evenly(6)) carrier.holes.push(circle(4.3, 40, angle));
  for (const angle of evenly(10, TAU / 20)) carrier.holes.push(sector(53, 99, angle - 0.22, angle + 0.22, Path));
  const [a, b] = way > 0 ? [57, 61] : [-61, -57];
  const middle = (a + b) / 2;
  return [
    { material: 'acier', geometry: extrude(track, a, b, 0.3, 10) },
    { material: 'laqué noir', geometry: extrude(carrier, middle - 2.6, middle + 2.6, 0.5, 8) },
    { material: 'acier sombre', geometry: merge(evenly(10).map((angle) => ring(middle - 4, middle + 4, 2.5, 8, 0.8, 20).translate(0, ...polar(118, angle).toArray()))) }
  ];
}

function rearDisc() {
  const track = petals(130, 10, 5);
  track.holes.push(circle(37));
  for (const angle of evenly(6)) track.holes.push(circle(3.3, 46, angle));
  for (const angle of evenly(5, TAU / 10)) track.holes.push(sector(60, 82, angle - 0.36, angle + 0.36, Path));
  drill(track, 10, 95, 121, 5, 3);
  const tone = toothed(46, [[0, 40.5], [0.5, 40.5], [0.55, 37.8], [0.95, 37.8]]);
  tone.holes.push(circle(33));
  return [
    { material: 'acier', geometry: extrude(track, -60, -55, 0.3, 10) },
    { material: 'acier sombre', geometry: extrude(tone, -64, -60.2, 0.3, 8) }
  ];
}

function toneRing() {
  const shape = new Shape().absarc(0, 0, 60, 0, TAU, false);
  const inside = Array.from({ length: 180 }, (_, index) => polar(47 - 13 * Math.max(0, Math.cos((6 * index * TAU) / 180)) ** 2, (index * TAU) / 180));
  shape.holes.push(new Path(inside.reverse()));
  for (const angle of evenly(6)) shape.holes.push(circle(4.3, 40, angle));
  for (const angle of evenly(48)) shape.holes.push(sector(51.5, 57.5, angle - 0.034, angle + 0.034, Path));
  return of('acier sombre', extrude(shape, 61.8, 64, 0.2, 40));
}

// ------------------------------------------------------------------ Transmission par chaîne 525
const pitch = 15.875;
const pitchRadius = (teeth) => pitch / 2 / Math.sin(Math.PI / teeth);

/** Denture : creux au rayon du rouleau, centrés sur les multiples du pas angulaire à partir de `phase`. */
function sprocket(teeth, phase = 0) {
  const radius = pitchRadius(teeth);
  const points = [];
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const angle = phase + (tooth * TAU) / teeth;
    const center = polar(radius, angle);
    for (let step = -5; step <= 5; step += 1) points.push(center.clone().add(polar(5.25, angle + Math.PI + step * -0.25)));
    const tip = angle + Math.PI / teeth;
    points.push(polar(radius + 4.3, tip - 1.3 / radius), polar(radius + 4.3, tip + 1.3 / radius));
  }
  return new Shape(points);
}

function crown(x, phase = 0) {
  const shape = sprocket(44, phase);
  shape.holes.push(circle(59));
  for (const angle of evenly(6)) shape.holes.push(circle(5.2, 68, angle));
  for (const angle of evenly(6, TAU / 12)) shape.holes.push(sector(85, 101, angle - 0.36, angle + 0.36, Path));
  return of('acier', extrude(shape, x, x + 7, 0.7, 24));
}

function gearboxSprocket(x, phase) {
  const spline = (Type) => toothed(13, [[0.05, 14.2], [0.45, 14.2], [0.55, 12], [0.95, 12]], Type);
  const teeth = sprocket(14, phase);
  teeth.holes.push(spline(Path));
  const hub = new Shape().absarc(0, 0, 21, 0, TAU, false);
  hub.holes.push(spline(Path));
  return of('acier sombre', extrude(teeth, x, x + 7, 0.7, 20), extrude(hub, x - 7, x + 0.5, 0.6, 32));
}

/** Maillon d'axe Z entre deux axes de la chaîne, centré à l'origine. */
function chainLink(outer) {
  const half = pitch / 2;
  const plate = new Shape()
    .absarc(half, 0, 7.2, -2.1, 2.1, false)
    .quadraticCurveTo(0, 4.4, -half + 7.2 * Math.cos(Math.PI - 2.1), 7.2 * Math.sin(2.1))
    .absarc(-half, 0, 7.2, Math.PI - 2.1, Math.PI + 2.1, false)
    .quadraticCurveTo(0, -4.4, half + 7.2 * Math.cos(2.1), -7.2 * Math.sin(2.1));
  const [near, far] = outer ? [6.9, 8.9] : [4.3, 6.3];
  const plates = [extrude(plate, near, far, 0.25, 8), extrude(plate, -far, -near, 0.25, 8)];
  const ends = [half, -half].map((y) => (outer ? ring(-10.2, 10.2, 0.01, 2.6, 0.4, 12) : ring(-4.4, 4.4, 2.7, 5.05, 0.3, 16)).translate(0, y, 0));
  return [{ material: outer ? 'acier' : 'acier sombre', geometry: merge(plates, ends) }];
}

/** Parcours tendu autour des deux dentures : longueur, puis point [y, z] à l'abscisse demandée. */
function loop(distance) {
  const [big, small] = [pitchRadius(44), pitchRadius(14)];
  const lean = Math.asin((big - small) / distance);
  const strand = distance * Math.cos(lean);
  const bigArc = big * (Math.PI + 2 * lean);
  const smallArc = small * (Math.PI - 2 * lean);
  const length = 2 * strand + bigArc + smallArc;
  // Angles comptés de l'avant (Z) vers le haut (Y) ; la grande couronne est à l'origine, le pignon devant.
  const on = (radius, angle, z) => new Vector2(radius * Math.sin(angle), radius * Math.cos(angle) + z);
  const top = Math.PI / 2 - lean;
  const at = (distanceAlong) => {
    let s = ((distanceAlong % length) + length) % length;
    if (s < bigArc) return on(big, top + s / big, 0);
    s -= bigArc;
    if (s < strand) return on(big, -top, 0).lerp(on(small, -top, distance), s / strand);
    s -= strand;
    if (s < smallArc) return on(small, -top + s / small, distance);
    return on(small, top, distance).lerp(on(big, top, 0), (s - smallArc) / strand);
  };
  return { length, at, bigArc, strand };
}

/** Abscisse du prochain axe, à un pas en ligne droite. */
function nextPin(at, s) {
  let [low, high] = [s + pitch * 0.98, s + pitch * 1.06];
  const from = at(s);
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (at(middle).distanceTo(from) < pitch) low = middle;
    else high = middle;
  }
  return low;
}

/** Position des axes d'une chaîne fermée de `links` maillons ; l'entraxe est celui qui la referme. */
function closedChain(links) {
  const walk = (distance) => {
    const { at, length } = loop(distance);
    let s = 0;
    const pins = [at(0)];
    for (let index = 0; index < links; index += 1) pins.push(at((s = nextPin(at, s))));
    return { gap: s - length, pins };
  };
  let [low, high] = [500, 900];
  for (let step = 0; step < 40; step += 1) {
    const middle = (low + high) / 2;
    if (walk(middle).gap > 0) low = middle;
    else high = middle;
  }
  return { distance: low, pins: walk(low).pins };
}

const linkPlaces = (pins, parity, x, path) =>
  pins.slice(1).flatMap((pin, index) => {
    if (index % 2 !== parity) return [];
    const from = pins[index];
    const middle = pin.clone().add(from).divideScalar(2);
    return [{ at: [x, middle.x, middle.y], angle: Math.atan2(pin.y - from.y, pin.x - from.x), path }];
  });
const phaseOf = (pin, z = 0) => Math.atan2(pin.y - z, pin.x);

// ------------------------------------------------------------------ Roue avant, 248093
const frontHub = {
  left: 56, right: -56, reach: 33, flange: 46,
  profile: [[-56, 22.5], [-56, 47], [-48, 47], [-45, 34], [-37, 34], [-36, 46], [-30, 46], [-27, 25], [27, 25], [30, 46], [36, 46], [37, 34], [45, 34], [48, 47], [56, 47], [56, 22.5]]
};
const spindle = (x0, x1, headFrom, headTo, radius, headRadius) => {
  const lip = new Shape().absarc(0, 0, headRadius, 0, TAU, false);
  lip.holes.push(polygon(6, headRadius * 1.15, new Vector2(), Path));
  const [a, b] = [headFrom, headTo].sort((left, right) => left - right);
  return merge(extrude(lip, a, b, 0.6, 32), ring(x0, x1, 0.01, radius, 1, 40));
};

const front = [
  { part: '5', shape: 'jante avant', bodies: spokedRim(32, 241.3, 36, frontHub), places: slide(1, 0) },
  { part: '4', shape: 'fond de jante', bodies: flap(241.3, 32), places: slide(3, -110) },
  { part: '10', shape: 'chambre à air', bodies: innerTube(241.3, 36, 36), places: slide(3, -430) },
  { part: '11', shape: 'pneu avant', bodies: tyre(110, 32, 241.3, 329.3), places: slide(3, -260) },
  { part: '2', shape: 'disque gauche', bodies: frontDisc(1), places: slide(2, 170) },
  { part: '7', shape: 'couronne ABS', bodies: toneRing(), places: slide(2, 260) },
  { part: '2', shape: 'disque droit', bodies: frontDisc(-1), places: slide(2, -640) },
  { part: '1', shape: 'vis M8x20', bodies: of('acier sombre', socketScrew(8, 20)), places: [...bolts(6, 40, 64.2, 1, 2, 320), ...bolts(6, 40, -61.8, -1, 2, -700)] },
  { part: '8', shape: 'entretoise droite', bodies: of('acier', ring(-74, -51, 10.2, 14, 0.8, 40)), places: slide(1, -760) },
  { part: '3', shape: 'entretoise gauche', bodies: of('acier', ring(51, 74, 10.2, 14, 0.8, 40), ring(66, 74, 10.2, 18, 0.8, 40)), places: slide(1, 385) },
  { part: '6', shape: 'axe avant', bodies: of('acier', spindle(-100, 132, -138, -76, 10, 13)), places: slide(1, -910) }
];

// ------------------------------------------------------------------ Roue arrière, 248094
const rearHub = {
  left: 44, right: -54, reach: 32, flange: 56,
  profile: [[-54, 22.5], [-54, 53], [-47, 53], [-44, 34], [-37, 34], [-36, 54], [-29, 54], [-26, 28], [16, 28], [20, 56], [44, 60], [44, 22.5]]
};

function crownCarrier() {
  const points = Array.from({ length: 240 }, (_, index) => {
    const angle = (index * TAU) / 240;
    return polar(47 + 31 * Math.min(1, 1.35 * Math.max(0, Math.cos(6 * angle)) ** 0.8), angle);
  });
  const star = new Shape(points);
  star.holes.push(circle(22));
  for (const angle of evenly(6)) star.holes.push(circle(5.2, 68, angle));
  const jaw = sector(30, 50, -0.2, 0.2);
  return [
    { material: 'aluminium', geometry: merge(extrude(star, 53, 62, 1, 8), ring(52, 69, 22, 31, 1), around(extrude(jaw, 45, 54, 0.8, 8), evenly(6, TAU / 12))) },
    { material: 'acier', geometry: ring(56, 68, 15, 22, 0.6, 48) }
  ];
}

function caliperPlate() {
  const outline = new Shape();
  outline.setFromPoints([[-26, 14], [-30, -4], [-22, -24], [10, -60], [48, -128], [62, -134], [74, -124], [72, -96], [96, -70], [136, -44], [146, -28], [140, -14], [122, -14], [70, -4], [30, 20], [6, 30], [-14, 26]].map(([y, z]) => new Vector2(y, z)));
  outline.holes.push(circle(10.4), new Path().setFromPoints([[34, -22], [62, -84], [74, -72], [92, -48], [60, -24]].map(([y, z]) => new Vector2(y, z))));
  for (const [y, z] of caliperScrews) outline.holes.push(new Path().absarc(y, z, 4.3, 0, TAU, true));
  return of('laqué noir', extrude(outline, -83, -76, 1, 16));
}
const caliperScrews = [[61, -120], [132, -29]];

// Portion de chaîne autour de la couronne ; la chaîne entière est dans le dessin 248118.
const rearChain = (() => {
  const { distance, pins } = closedChain(116);
  const near = (pin) => pin.y < 210;
  const start = pins.findIndex((pin, index) => near(pin) && !near(pins[(index + 115) % 116]));
  const part = Array.from({ length: 116 }, (_, index) => pins[(start + index) % 116]).filter(near);
  return { distance, all: pins, part };
})();
const chainOff = route(stages, { 1: [330, 0, 0] });

const rear = [
  { part: '6', shape: 'jante arrière', bodies: spokedRim(50, 215.9, 36, rearHub), places: slide(1, 0) },
  { part: '7', shape: 'fond de jante', bodies: flap(215.9, 50), places: slide(3, -120) },
  { part: '17', shape: 'chambre à air', bodies: innerTube(215.9, 52, 43), places: slide(3, -440) },
  { part: '18', shape: 'pneu arrière', bodies: tyre(150, 50, 215.9, 320.9), places: slide(3, -285) },
  { part: '8', shape: 'vis M10x30', bodies: of('acier', extrude(polygon(6, 14), 0, 6, 0.5), ring(-1.5, 0.5, 0.01, 10, 0.3, 28), ring(-30, 0, 0.01, 4.9, 0.6, 20)), places: bolts(6, 68, 52.8, -1, 2, 150) },
  { part: '9', shape: 'porte-couronne', bodies: crownCarrier(), places: slide(2, 200) },
  { part: '10', shape: 'couronne', bodies: crown(62.5, phaseOf(rearChain.all[0])), places: slide(2, 265) },
  { part: '11', shape: 'écrou M10', bodies: of('acier', flangedNut(0, 9, 4.6, 15, 10)), places: bolts(6, 68, 69.8, 1, 2, 325) },
  { part: '4', shape: 'disque arrière', bodies: rearDisc(), places: slide(2, -740) },
  { part: '3', shape: 'vis M6x20', bodies: of('acier sombre', socketScrew(6, 20)), places: bolts(6, 46, -60.2, -1, 2, -800) },
  { part: '13', shape: 'maillon intérieur', bodies: chainLink(false), places: linkPlaces(rearChain.part, 0, 66, chainOff) },
  { part: '13', shape: 'maillon extérieur', bodies: chainLink(true), places: linkPlaces(rearChain.part, 1, 66, chainOff) },
  { part: '15', shape: 'support d’étrier', bodies: caliperPlate(), places: slide(1, -965) },
  { part: '16', shape: 'vis M8x25', bodies: of('acier sombre', socketScrew(8, 25)), places: caliperScrews.map(([y, z]) => ({ at: [-83.2, y, z], toward: [-1, 0, 0], path: route(stages, { 1: [-1040, 0, 0] }) })) },
  { part: '2', shape: 'entretoise droite', bodies: of('acier', ring(-76, -48, 10.2, 13, 0.8, 40), ring(-76, -68, 10.2, 18, 0.8, 40)), places: slide(1, -885) },
  { part: '12', shape: 'entretoise gauche', bodies: of('acier', ring(63, 84, 10.2, 14.8, 0.8, 40), ring(84, 97, 10.2, 19, 1, 40)), places: slide(1, 440) },
  { part: '1', shape: 'axe arrière', bodies: of('acier', ring(-136, 122, 0.01, 10, 1, 40), ring(120, 124, 0.01, 17, 0.6, 48), extrude(polygon(6, 24), 124, 135, 0.8)), places: slide(1, 640) },
  { part: '5', shape: 'écrou d’axe', bodies: of('acier', flangedNut(0, 14, 9.6, 27, 18)), places: [{ at: [-118, 0, 0], toward: [-1, 0, 0], path: route(stages, { 1: [-1000, 0, 0] }) }] }
];

// ------------------------------------------------------------------ Kit chaîne, 248118
const { distance, pins } = closedChain(116);
const atGearbox = (group, x) => group.places.map((place) => ({ ...place, at: [0, 0, distance], path: route(stages, x) }));
const frontPin = pins.reduce((best, pin) => (pin.y > best.y ? pin : best));
const chainPath = route(stages, { 2: [70, 0, 0] });
const kit = [
  { part: '3', shape: 'couronne', bodies: crown(-3.5, phaseOf(pins[0])), places: [{ path: route(stages, { 3: [-110, 0, 0] }) }] },
  { part: '2', shape: 'pignon', bodies: gearboxSprocket(-3.5, phaseOf(frontPin, distance)), places: atGearbox({ places: [{}] }, { 2: [70, 0, 0], 3: [115, 0, 0] }) },
  { part: '4', shape: 'maillon intérieur', bodies: chainLink(false), places: linkPlaces(pins, 0, 0, chainPath) },
  { part: '4', shape: 'maillon extérieur', bodies: chainLink(true), places: linkPlaces(pins, 1, 0, chainPath) },
  { part: '5', shape: 'rondelle', bodies: of('acier', (() => {
    const washer = new Shape().absarc(0, 0, 19, 0, TAU, false);
    washer.holes.push(circle(8.2));
    return extrude(washer, 4, 6.5, 0.4, 32);
  })()), places: atGearbox({ places: [{}] }, { 1: [165, 0, 0] }) }
];

await Promise.all([
  writeAssembly(model('roue-avant-jante-248093.glb'), 'roue avant', finishes, front),
  writeAssembly(model('roue-arriere-jante-248094.glb'), 'roue arrière', finishes, rear),
  writeAssembly(model('chain-kit-248118.glb'), 'kit chaîne', finishes, kit)
]);
console.log(`Entraxe de la chaîne de 116 maillons : ${distance.toFixed(1)} mm`);
