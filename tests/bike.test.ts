import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { bikeModel, bikeZone, engineAssemblies, offBike } from '../src/bike.ts';

type Extras = { part: string; path: [number, number, number][] };
const { views } = JSON.parse(readFileSync(new URL('../public/data/parts.json', import.meta.url), 'utf8'));
const diagrams: string[] = views.map((view: { diagramId: string }) => view.diagramId);
const glb = readFileSync(new URL(`../public/${bikeModel}`, import.meta.url));
const { nodes } = JSON.parse(glb.subarray(20, 20 + glb.readUInt32LE(12)).toString('utf8'));
const zones: Extras[] = nodes.flatMap((node: { extras?: Extras }) => (node.extras?.part ? [node.extras] : []));

test('chaque assemblage du catalogue a sa zone sur la moto, ou est signalé hors de la moto', () => {
  const shown = new Set(zones.map(({ part }) => part));
  for (const diagramId of diagrams) {
    const zone = bikeZone(diagramId);
    if (offBike.includes(diagramId)) assert.equal(zone, null);
    else assert.ok(zone && shown.has(zone), diagramId);
  }
  // Et aucune zone touchée ne mène à un dessin inconnu.
  const direct = diagrams.filter((diagramId) => !offBike.includes(diagramId) && !engineAssemblies.includes(diagramId));
  assert.deepEqual([...shown].sort(), direct.sort());
});

test('la moto s’ouvre par l’habillage ; le cadre ne bouge pas', () => {
  const start = (part: string) => {
    const stages = zones.filter((zone) => zone.part === part).map(({ path }) => path.findIndex((point) => point.some(Boolean)));
    return Math.min(...stages);
  };
  assert.equal(start('248104'), -1);
  for (const fairing of ['248098', '248099', '248100', '248109', '248110']) {
    for (const inner of ['248097', '248103', '248092', '248079']) assert.ok(start(fairing) < start(inner), `${fairing} avant ${inner}`);
  }
});

test('le modèle de la moto reste léger', () => {
  assert.ok(glb.length < 4_000_000, `${glb.length} octets`);
});
