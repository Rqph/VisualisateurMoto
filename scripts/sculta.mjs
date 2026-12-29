// Passage des volumes dans Sculta (paquet sculta-3d, moteur de modélisation solide en WebAssembly).
//
// Sculta fait ici ce que three ne sait pas faire : unir, couper et recouper des volumes exactement, arrondir un contour,
// et dire si le résultat est un solide fermé. Les coordonnées passent telles quelles, en millimètres, dans le repère des modèles.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MessageChannel, receiveMessageOnPort, Worker } from 'node:worker_threads';
import { BufferGeometry, Float32BufferAttribute } from 'three';

const encoder = new TextEncoder();
const cacheFolder = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/.cache/sculta');
mkdirSync(cacheFolder, { recursive: true });
const version = 'sculta-0.5.1/1';

// ------------------------------------------------------------------ Passage d'un format à l'autre
/** Maillage soudé : { points: [[x, y, z]], faces: [[a, b, c]] }. Les facettes nulles disparaissent. */
export function weldMesh(geometry, digits = 3) {
  const { array } = geometry.attributes.position;
  const index = geometry.index?.array;
  const seen = new Map();
  const points = [];
  const corner = (i) => {
    const p = [array[i * 3], array[i * 3 + 1], array[i * 3 + 2]].map((value) => Number(value.toFixed(digits)) + 0);
    const key = p.join();
    if (!seen.has(key)) seen.set(key, points.push(p) - 1);
    return seen.get(key);
  };
  const faces = [];
  const count = index?.length ?? array.length / 3;
  for (let i = 0; i < count; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => corner(index ? index[i + k] : i + k));
    if (a !== b && b !== c && a !== c) faces.push([a, b, c]);
  }
  return { points, faces };
}
const toObj = ({ points, faces }) => encoder.encode(`# up: Z\n${points.map((p) => `v ${p.join(' ')}`).join('\n')}\n${faces.map((f) => `f ${f.map((i) => i + 1).join(' ')}`).join('\n')}\n`);

/** Normales lissées sous l'angle donné, pondérées par l'ouverture des facettes : les longues facettes issues des coupes ne marquent pas. */
export function shade(positions, angle = 32) {
  const limit = Math.cos((angle * Math.PI) / 180);
  const count = positions.length / 9;
  const flat = new Float32Array(count * 3);
  const opening = new Float32Array(count * 3);
  const around = new Map();
  const names = new Array(count * 3);
  for (let f = 0; f < count; f += 1) {
    const p = [0, 1, 2].map((k) => positions.slice(f * 9 + k * 3, f * 9 + k * 3 + 3));
    const [u, w] = [1, 2].map((k) => [0, 1, 2].map((d) => p[k][d] - p[0][d]));
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const size = Math.hypot(...n) || 1;
    for (let d = 0; d < 3; d += 1) flat[f * 3 + d] = n[d] / size;
    for (let k = 0; k < 3; k += 1) {
      const [a, b] = [1, 2].map((s) => [0, 1, 2].map((d) => p[(k + s) % 3][d] - p[k][d]));
      const cosine = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (Math.hypot(...a) * Math.hypot(...b) || 1);
      opening[f * 3 + k] = Math.acos(Math.max(-1, Math.min(1, cosine)));
      const key = `${Math.round(p[k][0] * 500)},${Math.round(p[k][1] * 500)},${Math.round(p[k][2] * 500)}`;
      names[f * 3 + k] = key;
      if (!around.has(key)) around.set(key, []);
      around.get(key).push(f * 3 + k);
    }
  }
  const normals = new Float32Array(positions.length);
  for (let i = 0; i < names.length; i += 1) {
    const f = Math.floor(i / 3) * 3;
    const sum = [0, 0, 0];
    for (const j of around.get(names[i])) {
      const g = Math.floor(j / 3) * 3;
      if (flat[f] * flat[g] + flat[f + 1] * flat[g + 1] + flat[f + 2] * flat[g + 2] < limit) continue;
      for (let d = 0; d < 3; d += 1) sum[d] += flat[g + d] * opening[j];
    }
    const size = Math.hypot(...sum) || 1;
    for (let d = 0; d < 3; d += 1) normals[i * 3 + d] = sum[d] / size;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  return geometry;
}
const fromStl = (bytes) => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = view.getUint32(80, true);
  const positions = new Float32Array(count * 9);
  for (let f = 0; f < count; f += 1) for (let k = 0; k < 9; k += 1) positions[f * 9 + k] = view.getFloat32(84 + f * 50 + 12 + k * 4, true);
  return positions;
};

// ------------------------------------------------------------------ Évaluation
/** Au-delà, l'opération est abandonnée : quelques recoupements de volumes presque confondus ne finissent jamais. */
const patience = 15000;
let thread;
/** Envoie un script au fil de Sculta et attend sa réponse. */
function ask(code, files) {
  if (!thread) {
    const { port1, port2 } = new MessageChannel();
    const signal = new SharedArrayBuffer(4);
    const worker = new Worker(new URL('./sculta-worker.mjs', import.meta.url), { workerData: { port: port2, signal }, transferList: [port2], execArgv: [] });
    worker.unref();
    port1.unref();
    thread = { worker, port: port1, flag: new Int32Array(signal) };
  }
  const { worker, port, flag } = thread;
  Atomics.store(flag, 0, 0);
  port.postMessage({ code, files });
  if (Atomics.wait(flag, 0, 0, patience) === 'timed-out') {
    worker.terminate();
    thread = null;
    return { info: { closed: false, volume: 0, faces: 0, components: 0, late: true } };
  }
  return receiveMessageOnPort(port).message;
}
/**
 * Évalue un script Sculta-Pipe et rend la pièce `out`. `assets` : volumes three disponibles par `load("nom.obj")`.
 * Le résultat est gardé dans node_modules/.cache tant que ni le script ni les volumes ne changent.
 * `strict` (par défaut) refuse un résultat ouvert ou non manifold.
 */
export function sculpt(code, assets = {}, { strict = true, crease = 32 } = {}) {
  const files = Object.entries(assets).map(([name, item]) => [`${name}.obj`, toObj(item.points ? item : weldMesh(item))]);
  const hash = createHash('sha256').update(version).update(code);
  for (const [name, bytes] of files) hash.update(name).update(bytes);
  const saved = path.join(cacheFolder, `${hash.digest('hex').slice(0, 32)}.bin`);
  let result;
  if (existsSync(saved)) {
    const raw = readFileSync(saved);
    const head = raw.readUInt32LE(0);
    const info = JSON.parse(raw.subarray(4, 4 + head).toString());
    result = { info, positions: new Float32Array(new Uint8Array(raw.subarray(4 + head)).buffer) };
  } else {
    const reply = ask(code, files);
    if (reply.error) throw new Error(`Sculta : ${reply.error}`);
    result = { info: reply.info, positions: reply.bytes ? fromStl(reply.bytes) : new Float32Array() };
    const head = Buffer.from(JSON.stringify(result.info));
    const size = Buffer.alloc(4);
    size.writeUInt32LE(head.length);
    writeFileSync(saved, Buffer.concat([size, head, Buffer.from(result.positions.buffer)]));
  }
  if (strict && !result.info.closed) throw new Error(`Sculta rend un volume ouvert ou non manifold : ${code.slice(0, 200)}`);
  const geometry = shade(result.positions, crease);
  geometry.userData.sculta = result.info;
  return geometry;
}

const n = (value) => String(Math.round(value * 1000) / 1000);
/** Liste de points au format de Sculta. */
export const list = (points) => `[${points.map((p) => `(${p.map(n).join(',')})`).join(',')}]`;

const chain = (verb) => (base, ...tools) => {
  const flat = tools.flat(Infinity).filter(Boolean);
  if (!flat.length) return base;
  const assets = Object.fromEntries([base, ...flat].map((geometry, i) => [`v${i}`, geometry]));
  return sculpt(`out = load("v0.obj")${flat.map((_, i) => ` | ${verb}(load("v${i + 1}.obj"))`).join('')}`, assets);
};
/** Opérations entre volumes fermés. */
export const unite = chain('add');
export const carve = chain('cut');
export const common = chain('intersect');

// ------------------------------------------------------------------ Fusion d'un corps fait de volumes emboîtés
const volumeOf = ({ points, faces }) => faces.reduce((sum, [a, b, c]) => {
  const [p, q, r] = [points[a], points[b], points[c]];
  return sum + (p[0] * (q[1] * r[2] - q[2] * r[1]) + p[1] * (q[2] * r[0] - q[0] * r[2]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
}, 0);
/** Chaque arête sert-elle à deux facettes de sens opposés ? */
function closed({ faces }) {
  const edges = new Map();
  for (const f of faces) for (let k = 0; k < 3; k += 1) {
    const [a, b] = [f[k], f[(k + 1) % 3]];
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    const [count, turn] = edges.get(key) ?? [0, 0];
    edges.set(key, [count + 1, turn + (a < b ? 1 : -1)]);
  }
  for (const [count, turn] of edges.values()) if (count !== 2 || turn) return false;
  return true;
}
function components(welded) {
  const parent = welded.points.map((_, i) => i);
  const find = (i) => { while (parent[i] !== i) i = parent[i] = parent[parent[i]]; return i; };
  for (const [a, b, c] of welded.faces) { parent[find(a)] = find(b); parent[find(b)] = find(c); }
  const lots = new Map();
  for (const face of welded.faces) {
    const key = find(face[0]);
    if (!lots.has(key)) lots.set(key, []);
    lots.get(key).push(face);
  }
  return [...lots.values()].map((faces) => {
    const ids = new Map();
    const points = [];
    const own = faces.map((face) => face.map((i) => { if (!ids.has(i)) ids.set(i, points.push(welded.points[i]) - 1); return ids.get(i); }));
    const box = [0, 1, 2].map((d) => [Math.min(...points.map((p) => p[d])), Math.max(...points.map((p) => p[d]))]);
    return { points, faces: own, box };
  });
}
/** Décale un volume de quelques centièmes de millimètre : deux faces exactement confondues ne savent pas s'unir. */
const nudged = (piece, i) => (i ? { ...piece, points: piece.points.map((p) => p.map((value, d) => value + 0.03 * Math.sin(i * 7.3 + d * 2.1))) } : piece);
const touching = (a, b) => a.box.every(([low, high], d) => low <= b.box[d][1] + 1e-3 && b.box[d][0] <= high + 1e-3);
function clusters(pieces) {
  const group = pieces.map((_, i) => i);
  const find = (i) => { while (group[i] !== i) i = group[i] = group[group[i]]; return i; };
  pieces.forEach((a, i) => { for (let j = 0; j < i; j += 1) if (touching(a, pieces[j])) group[find(i)] = find(j); });
  const lots = new Map();
  pieces.forEach((piece, i) => { const key = find(i); lots.set(key, [...(lots.get(key) ?? []), piece]); });
  return [...lots.values()];
}

/** Bilan du passage, affiché avec chaque modèle. */
export const newTally = () => ({ bodies: 0, solid: 0, open: [] });

/**
 * Remplace les volumes emboîtés d'un corps par un seul solide, sans facettes cachées à l'intérieur.
 * Un volume que Sculta ne sait pas unir proprement reste tel quel, à côté des autres ; `tally` le compte.
 */
export function fuse(geometry, label = '', { crease = 38, budget = 60000, tally = newTally() } = {}) {
  tally.bodies += 1;
  const welded = weldMesh(geometry);
  const pieces = components(welded);
  const spare = (why) => { tally.open.push(`${label} (${why})`); return geometry; };
  if (pieces.length === 1) {
    if (!closed(pieces[0])) return spare('ouvert');
    tally.solid += 1;
    return geometry;
  }
  if (welded.faces.length > budget) return spare('trop de facettes');
  const kept = [];
  let failed = 0;
  const attempt = (code, parts, low) => {
    try {
      const made = sculpt(code, Object.fromEntries(parts.map((part, i) => [`v${i}`, part])), { strict: false, crease });
      const { closed: ok, volume } = made.userData.sculta;
      const most = parts.reduce((sum, part) => sum + Math.abs(volumeOf(part)), 0);
      return ok && volume > low * 0.98 && volume < most * 1.02 ? made : null;
    } catch { return null; }
  };
  for (const cluster of clusters(pieces)) {
    if (cluster.length === 1) {
      if (!closed(cluster[0])) failed += 1;
      kept.push(cluster[0]);
      continue;
    }
    const inner = cluster.filter((piece) => volumeOf(piece) < 0);
    const solids = cluster.filter((piece) => closed(piece) && volumeOf(piece) > 0).sort((a, b) => volumeOf(b) - volumeOf(a));
    if (inner.length || solids.length < cluster.length) { failed += cluster.length - solids.length; kept.push(...cluster); continue; }
    const biggest = volumeOf(solids[0]);
    const together = (list) => attempt('out = load("v0.obj", union=true)', [{
      points: list.flatMap(({ points }) => points),
      faces: list.flatMap(({ faces }, k) => { const start = list.slice(0, k).reduce((sum, { points }) => sum + points.length, 0); return faces.map((f) => f.map((i) => i + start)); })
    }], biggest);
    const whole = together(solids) ?? together(solids.map((piece, i) => nudged(piece, i)));
    if (whole) { kept.push(whole); continue; }
    if (solids.length > 24) { failed += solids.length; kept.push(...solids); continue; }
    let base = solids[0];
    let made = null;
    for (const [i, piece] of solids.slice(1).entries()) {
      const join = (other) => attempt('out = load("v0.obj") | add(load("v1.obj"))', [base, other], volumeOf(base));
      const next = join(piece) ?? join(nudged(piece, i + 1)) ?? join(nudged(piece, i + 9));
      if (next) { made = next; base = weldMesh(next, 4); } else { failed += 1; kept.push(piece); }
    }
    kept.push(made ?? base);
  }
  const positions = [];
  for (const piece of kept) {
    if (piece.attributes) { for (const value of piece.attributes.position.array) positions.push(value); continue; }
    for (const face of piece.faces) for (const i of face) positions.push(...piece.points[i]);
  }
  if (failed) tally.open.push(`${label} (${failed} volume${failed > 1 ? 's' : ''} sur ${pieces.length})`);
  else tally.solid += 1;
  return shade(new Float32Array(positions), crease);
}
