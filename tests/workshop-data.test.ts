import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { manualSpecs } from '../src/manual.ts';
import { generalTorques, manualDivergences, workshopPage, workshopRecords, workshopSourceLabel } from '../src/workshop-data.ts';

const { views } = JSON.parse(readFileSync(new URL('../public/data/parts.json', import.meta.url), 'utf8'));
const diagrams = new Set(views.map((view: { diagramId: string }) => view.diagramId));

test('chaque valeur d’atelier a une source et un dessin existants', () => {
  for (const record of workshopRecords) {
    assert.ok(record.pages.length && record.diagramIds.length, record.label);
    for (const page of record.pages) assert.ok(page >= 15 && page <= 408, `${record.label} p. ${page}`);
    for (const id of record.diagramIds) assert.ok(diagrams.has(id), `${record.label} ${id}`);
  }
  assert.equal(new Set(workshopRecords.map(({ label }) => label)).size, workshopRecords.length, 'libellé en double');
});

test('un couple porte une unité, ou une mise en garde', () => {
  for (const record of workshopRecords.filter(({ kind }) => kind === 'torque')) {
    assert.ok(/\d N·m/.test(record.value) || record.caution, record.label);
  }
  for (const [, value] of generalTorques) assert.match(value, /N·m$/);
});

test('les divergences visent des valeurs qui existent dans le manuel utilisateur', () => {
  const labels = new Set(manualSpecs.map(({ label }) => label));
  for (const label of Object.keys(manualDivergences)) assert.ok(labels.has(label), label);
});

test('la pagination imprimée du manuel d’atelier est respectée', () => {
  // Couples vérifiés sur les pages : PDF 42 = 3-6, 101 = 4-7, 285 = 5-32, 365 = ELE. 21.
  assert.deepEqual([42, 101, 285, 365].map(workshopPage), ['3-6', '4-7', '5-32', 'ELE-21']);
  assert.equal(workshopSourceLabel([114, 68]), 'Atelier 3-32, 4-20 · PDF p. 68, 114');
});
