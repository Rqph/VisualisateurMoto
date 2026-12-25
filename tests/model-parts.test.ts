import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { modelPartRecords, modelParts, unlistedParts } from '../src/model-parts.ts';
import { workshopRecords } from '../src/workshop-data.ts';

type Point = [number, number, number];
type Extras = { part: string; step: number; spread: Point; path: Point[] };
const { views } = JSON.parse(readFileSync(new URL('../public/data/parts.json', import.meta.url), 'utf8'));

function modelNodes(file: string): Extras[] {
  const glb = readFileSync(new URL(`../public/models/${file}`, import.meta.url));
  const json = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
  return json.nodes.flatMap((node: { extras?: Extras }) => (node.extras?.part ? [node.extras] : []));
}
const clutch = modelNodes('embrayage-248088.glb');
const fork = modelNodes('fourche-248092.glb');
const countIn = (nodes: Extras[]) => (part: string) => nodes.filter((node) => node.part === part).length;
const count = countIn(clutch);

test('chaque repère du catalogue est décrit, et ses valeurs existent', () => {
  for (const [diagramId, parts] of Object.entries(modelParts)) {
    const view = views.find((candidate: { diagramId: string }) => candidate.diagramId === diagramId);
    // Un même repère peut avoir plusieurs références : pastilles, coussinets.
    const numbers = [...new Set<string>(view.parts.map((part: { number: string }) => part.number))];
    for (const number of unlistedParts(diagramId)) assert.ok(!numbers.includes(number), `n° ${number} est au catalogue`);
    assert.deepEqual(Object.keys(parts).sort(), [...numbers, ...unlistedParts(diagramId)].sort());
    for (const part of Object.values(parts)) {
      for (const label of part.records ?? []) {
        assert.ok(workshopRecords.some((record) => record.label === label && record.diagramIds.includes(diagramId)), label);
      }
      for (const member of part.members ?? []) assert.ok(parts[member], member);
      if (part.thread) assert.ok(modelPartRecords(part).some(({ value }) => /N·m/.test(value)), part.name);
    }
  }
});

test('le modèle de l’embrayage contient toutes les pièces du dessin', () => {
  const single = Object.entries(modelParts['248088']).filter(([, part]) => !part.members).map(([number]) => number);
  assert.deepEqual([...new Set(clutch.map(({ part }) => part))].sort(), single.sort());
  assert.deepEqual([count('9') + count('16'), count('10'), count('12'), count('13')], [7, 6, 4, 4]);
});

test('l’embrayage s’écarte dans l’ordre de montage', () => {
  const steps = [...clutch].sort((a, b) => a.step - b.step);
  const order = steps.map(({ part }) => part).filter((part, index, all) => part !== all[index - 1]);
  assert.deepEqual(order.slice(0, 12), ['4', '5', '3', '1', '2', '6', '11', '20', '19', '17', '15', '16']);
  assert.deepEqual(order.slice(-5), ['8', '12', '18', '13', '7']);
  // Un déplacement toujours croissant : aucune pièce n'en double une autre en s'écartant.
  for (let index = 1; index < steps.length; index += 1) {
    const [before, after] = [steps[index - 1], steps[index]];
    if (before.step === after.step) assert.equal(before.spread[0], after.spread[0]);
    else assert.ok(after.spread[0] > before.spread[0], `n° ${before.part} puis n° ${after.part}`);
  }
});

test('le modèle de la fourche contient toutes les pièces du dessin', () => {
  assert.deepEqual([...new Set(fork.map(({ part }) => part))].sort(), Object.keys(modelParts['248092']).sort());
  const quantity = countIn(fork);
  const expected = { '3': 4, '5': 2, '6': 2, '7': 4, '9': 2, '14': 2, '15': 2, '18': 2, '20': 5, '21': 6, '23': 4, '24': 2, '25': 2, '33': 2 };
  assert.deepEqual(Object.fromEntries(Object.keys(expected).map((part) => [part, quantity(part)])), expected);
});

test('la fourche se démonte dans l’ordre du manuel', () => {
  const steps = [...fork].sort((a, b) => a.step - b.step);
  const order = steps.map(({ part }) => part).filter((part, index, all) => part !== all[index - 1]);
  const after = (...parts: string[]) => assert.deepEqual(order.filter((part) => parts.includes(part)), parts);
  // Colonne, p. 157 à 159 ; joints enfilés sur le tube, p. 146 ; bridage en dernier, p. 149.
  after('16', '17', '13', '12', '11', '4');
  after('29', '31', '39', '28', '36', '35');
  after('27', '30', '32', '33', '21', '18');

  const travel = (part: string, stage: number) => fork.find((node) => node.part === part)!.path[stage];
  // Les tubes ne descendent qu'une fois les vis des tés sorties, et ne s'écartent qu'une fois sortis des tés.
  assert.ok(travel('21', 0)[2] > 20 && travel('18', 0)[2] < 0);
  for (const leg of ['1', '2']) {
    assert.ok(travel(leg, 0)[0] < -290 && travel(leg, 0)[1] === 0, 'tube sorti des tés avant de s’écarter');
    assert.notEqual(travel(leg, 1)[1], 0);
  }
  // Les pièces internes sortent toutes au-dessus du fourreau avant de passer sur le côté.
  for (const part of ['27', '30', '32', '33', '34', '37', '38']) {
    assert.equal(travel(part, 2)[1], travel('1', 2)[1], part);
    assert.ok(travel(part, 2)[0] > travel('1', 2)[0], part);
    assert.notEqual(travel(part, 3)[1], travel('1', 3)[1], part);
  }
});

const wheelsAndEngine: Record<string, { file: string; quantities: Record<string, number> }> = {
  '248093': { file: 'roue-avant-jante-248093.glb', quantities: { '1': 12, '2': 2, '6': 1 } },
  '248094': { file: 'roue-arriere-jante-248094.glb', quantities: { '3': 6, '8': 6, '11': 6, '16': 2 } },
  '248118': { file: 'chain-kit-248118.glb', quantities: { '2': 1, '3': 1, '4': 116, '5': 1 } },
  // Deux nœuds par bielle : la bielle et son chapeau. Trois segments par piston.
  '248082': { file: 'crank-gear-248082.glb', quantities: { '8': 6, '18': 4, '19': 2, '20': 6, '21': 2, '22': 4, '23': 4, '24': 4 } },
  '248081': { file: 'cylinder-head-248081.glb', quantities: { '2': 6, '5': 8, '7': 4, '19': 4, '22': 2, '25': 8, '26': 8, '27': 8, '28': 8, '29': 4, '30': 8, '31': 4, '32': 4 } }
};

for (const [diagramId, { file, quantities }] of Object.entries(wheelsAndEngine)) {
  test(`le modèle ${diagramId} contient toutes les pièces du dessin`, () => {
    const nodes = modelNodes(file);
    const single = Object.entries(modelParts[diagramId]).filter(([, part]) => !part.members).map(([number]) => number);
    assert.deepEqual([...new Set(nodes.map(({ part }) => part))].sort(), single.sort());
    const quantity = countIn(nodes);
    assert.deepEqual(Object.fromEntries(Object.keys(quantities).map((part) => [part, quantity(part)])), quantities);
  });
}

/** Première étape où la pièce bouge. */
const firstMove = (nodes: Extras[], part: string) => nodes.find((node) => node.part === part)!.path.findIndex((point) => point.some(Boolean));
const removed = (diagramId: string, ...parts: string[]) => {
  const nodes = modelNodes(wheelsAndEngine[diagramId].file);
  const stages = parts.map((part) => firstMove(nodes, part));
  assert.ok(stages.every((stage) => stage >= 0));
  assert.deepEqual(stages, [...stages].sort((a, b) => a - b), `${diagramId} : ${parts.join(', ')}`);
  assert.ok(stages.at(-1)! > stages[0]);
};

test('les roues et le moteur se démontent dans l’ordre du manuel', () => {
  removed('248093', '6', '2', '11'); // axe, disques, pneu : p. 99 à 101
  removed('248094', '1', '10', '18'); // axe, couronne, pneu : p. 108 et 109
  removed('248118', '5', '4', '3');
  removed('248082', '22', '23'); // vis de bielle, puis bielles : p. 298
  removed('248081', '18', '2', '25'); // pipes, vis de culasse, puis soupapes : p. 276 et 277

  // De la soupape au poussoir, l'ordre d'empilage de la page 283 est respecté.
  const head = modelNodes('cylinder-head-248081.glb');
  const height = (part: string) => head.find((node) => node.part === part)!.path.at(-1)![0];
  const stack = ['32', '30', '5', '19', '28', '27', '26', '25'].map(height);
  assert.deepEqual(stack, [...stack].sort((a, b) => a - b));
});

// Modèles construits d'après un dessin. Les quantités, posées d'après ce dessin, protègent d'une perte à la reconstruction.
const drawnModels: Record<string, { file: string; quantities?: Record<string, number> }> = {
  '248079': { file: 'complete-engine-248079.glb' },
  '248080': { file: 'camshaft-timing-248080.glb', quantities: { '1': 2, '24': 2 } },
  '248083': { file: 'allumage-demarreur-stator-248083.glb', quantities: { '10': 2 } },
  '248084': { file: 'half-crankcases-248084.glb', quantities: { '27': 3, '36': 1, '34': 1, '38': 2 } },
  '248085': { file: 'lh-engine-cover-248085.glb', quantities: { '8': 10, '14': 3, '15': 4 } },
  '248086': { file: 'rh-engine-covers-248086.glb', quantities: { '1': 13, '18': 12 } },
  '248087': { file: 'pompe-eau-248087.glb', quantities: { '6': 2, '9': 3 } },
  '248089': { file: 'gear-box-248089.glb', quantities: { '21': 2, '32': 2 } },
  '248090': { file: 'corps-de-papillon-248090.glb', quantities: { '8': 2, '18': 2, '25': 2 } },
  '248091': { file: 'lubrification-248091.glb', quantities: { '9': 3, '15': 3 } },
  '248095': { file: 'echappement-248095.glb', quantities: { '1': 2, '2': 4, '6': 2 } },
  '248096': { file: 'filtre-a-air-248096.glb', quantities: { '16': 4 } },
  '248097': { file: 'reservoir-carburant-radiateur-248097.glb', quantities: { '13': 5, '16': 4 } },
  '248098': { file: 'face-avant-retroviseur-248098.glb', quantities: { '2': 4, '6': 20 } },
  '248099': { file: 'main-fairings-248099.glb', quantities: { '5': 3, '6': 20, '7': 15, '17': 2 } },
  '248100': { file: 'carenage-lateral-248100.glb', quantities: { '3': 20, '8': 4, '18': 16 } },
  '248101': { file: 'bras-oscillant-248101.glb', quantities: { '15': 3, '18': 2, '25': 2 } },
  '248102': { file: 'front-rear-brake-248102.glb', quantities: { '7': 2, '9': 18, '18': 4, '21': 4 } },
  '248103': { file: 'radiateur-pompe-eau-248103.glb', quantities: { '7': 4, '23': 6 } },
  '248104': { file: 'chassis-248104.glb', quantities: { '5': 2, '24': 4 } },
  '248105': { file: 'front-footpeg-248105.glb', quantities: { '8': 4, '19': 2 } },
  '248106': { file: 'rear-footpeg-248106.glb', quantities: { '12': 4 } },
  '248107': { file: 'bequille-centrale-248107.glb', quantities: { '17': 2, '19': 2 } },
  '248108': { file: 'handlebar-ctrl-248108.glb', quantities: { '4': 3, '33': 4 } },
  '248109': { file: 'headlight-fairing-248109.glb', quantities: { '2': 10, '3': 10, '4': 10, '6': 4, '11': 5 } },
  '248110': { file: 'tail-guard-248110.glb', quantities: { '4': 16, '8': 4, '31': 4, '35': 4 } },
  '248111': { file: 'plate-lighting-248111.glb', quantities: { '13': 4, '14': 5, '16': 3 } },
  '248112': { file: 'headlights-instr-248112.glb', quantities: { '2': 8, '6': 9, '11': 2 } },
  '248113': { file: 'front-mudguard-248113.glb', quantities: { '6': 1, '18': 6 } },
  '248114': { file: 'electric-system-248114.glb', quantities: { '2': 3, '24': 8 } },
  '248115': { file: 'side-bags-bracket-248115.glb', quantities: { '2': 2, '9': 2 } },
  '248116': { file: 'workshop-tools-248116.glb' },
  '248117': { file: 'maintenance-kit-248117.glb' },
};

for (const [diagramId, { file, quantities = {} }] of Object.entries(drawnModels)) {
  test(`le modèle ${diagramId} contient les pièces de son dessin`, () => {
    const nodes = modelNodes(file);
    // Un ensemble complet peut avoir sa propre forme ou n'être que la somme de ses pièces.
    const present = new Set(nodes.map(({ part }) => part));
    for (const [number, part] of Object.entries(modelParts[diagramId])) {
      if (part.undrawn) assert.ok(!present.has(number), `n° ${number} n'est pas dessiné`);
      else assert.ok(present.has(number) || part.members, `n° ${number} manque`);
    }
    for (const number of present) assert.ok(modelParts[diagramId][number], `n° ${number} sans fiche`);
    const quantity = countIn(nodes);
    assert.deepEqual(Object.fromEntries(Object.keys(quantities).map((part) => [part, quantity(part)])), quantities);
    for (const { path } of nodes) assert.ok(path.flat().every(Number.isFinite));
  });
}

test('chaque assemblage du catalogue a son modèle identifiable', () => {
  assert.deepEqual(Object.keys(drawnModels).length, 33);
  for (const { diagramId } of views) assert.ok(modelParts[diagramId], diagramId);
});

test('les nouveaux modèles se démontent des fixations vers le corps', () => {
  const removedFrom = (diagramId: string, ...parts: string[]) => {
    const nodes = modelNodes(drawnModels[diagramId].file);
    const stages = parts.map((part) => {
      const stage = firstMove(nodes, part);
      return stage < 0 ? Infinity : stage; // La pièce de base ne bouge pas.
    });
    assert.deepEqual(stages, [...stages].sort((a, b) => a - b), `${diagramId} : ${parts.join(', ')}`);
    assert.ok(stages.at(-1)! > stages[0], diagramId);
  };
  removedFrom('248080', '4', '20');
  removedFrom('248083', '3', '1');
  removedFrom('248084', '34', '1');
  removedFrom('248085', '8', '9');
  removedFrom('248086', '1', '4');
  removedFrom('248087', '9', '14');
  removedFrom('248089', '26', '28');
  removedFrom('248091', '3', '5');
  removedFrom('248095', '2', '3');
  removedFrom('248101', '24', '23');
  removedFrom('248102', '21', '14');
  removedFrom('248103', '1', '4');
  removedFrom('248109', '2', '1');
  removedFrom('248110', '23', '21');
  removedFrom('248112', '10', '8');
  removedFrom('248114', '5', '4');
});
