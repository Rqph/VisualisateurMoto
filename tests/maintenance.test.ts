import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { maintenanceAdvice, maintenanceSchedule } from '../src/maintenance.ts';
import { couponColumns, periodicChecklist } from '../src/periodic-checklist.ts';

const catalog = JSON.parse(readFileSync(new URL('../public/data/parts.json', import.meta.url), 'utf8'));
const couponKm = [1000, 7000, 13000, 19000, 25000];

// Ligne du tableau constructeur qui justifie chaque opération du plan.
const rowByItem: Record<string, { row: number; code: string }> = {
  'engine-oil': { row: 1, code: 'R' },
  'oil-filter': { row: 2, code: 'R' },
  'air-filter': { row: 4, code: 'R' },
  'fuel-filter': { row: 3, code: 'IR' },
  'fuel-filter-replace': { row: 3, code: 'R' },
  'spark-plugs': { row: 7, code: 'IR' },
  'spark-plugs-replace': { row: 7, code: 'R' },
  'brake-pads': { row: 14, code: 'I' },
  'valve-clearance': { row: 20, code: 'I' },
  'timing-chain': { row: 23, code: 'R' },
  'fuel-hoses': { row: 11, code: 'R' },
  'brake-fluid': { row: 12, code: 'R' },
  'coolant': { row: 5, code: 'R' },
  'wheel-bearings': { row: 26, code: 'I' },
  'fork-bearings': { row: 27, code: 'R' },
  'fork-oil': { row: 30, code: 'R' },
  'steering': { row: 24, code: 'T' },
  'suspensions': { row: 29, code: 'I' },
  'spokes': { row: 54, code: 'I' },
  'controls-cables': { row: 17, code: 'I' },
  'stands': { row: 34, code: 'I' },
  'electrical': { row: 36, code: 'I' },
  'fasteners': { row: 46, code: 'T' },
  'oil-strainer': { row: 53, code: 'I' },
  'engine-cover-screws': { row: 48, code: 'T' },
  'throttle-body': { row: 19, code: 'I' },
  'injection-diagnosis': { row: 44, code: 'I' },
  'chain-sliders': { row: 15, code: 'I' },
  'swingarm-bearings': { row: 28, code: 'I' }
};

test('le tableau constructeur compte 54 lignes complètes', () => {
  assert.deepEqual(periodicChecklist.map((row) => row.number), Array.from({ length: 54 }, (_, index) => index + 1));
  for (const row of periodicChecklist) assert.match(row.codes, new RegExp(`^[IRT-]{${couponColumns.length}}$`), row.component);
});

test('chaque périodicité du plan tombe sur les coupons cochés dans le tableau', () => {
  for (const [id, { row, code }] of Object.entries(rowByItem)) {
    const item = maintenanceSchedule.find((candidate) => candidate.id === id);
    assert.ok(item, id);
    const codes = periodicChecklist[row - 1].codes;
    const expected = couponKm.filter((_, index) => code.includes(codes[index + 1]));
    const first = item.fixedKm ?? item.scheduleOffsetKm ?? item.intervalKm!;
    const planned = couponKm.filter((km) =>
      item.intervalKm ? km >= first && (km - first) % item.intervalKm === 0 : km === first
    );
    assert.deepEqual(planned, expected, id);
  }
});

test('les opérations annuelles du plan sont annuelles dans le tableau', () => {
  for (const item of maintenanceSchedule.filter((candidate) => candidate.intervalMonths === 12)) {
    const source = rowByItem[item.id];
    if (source) assert.notEqual(periodicChecklist[source.row - 1].codes[6], '-', item.id);
  }
});

test('identifiants uniques, pages dans les chapitres d’entretien, dessins existants', () => {
  const diagrams = new Set(catalog.views.map((view: { diagramId: string }) => view.diagramId));
  for (const list of [maintenanceSchedule, maintenanceAdvice]) {
    assert.equal(new Set(list.map((item) => item.id)).size, list.length);
    for (const item of list) {
      const workshopPages = 'workshop' in item ? (item.workshop?.pages ?? []) : [];
      assert.ok(item.pages.length + workshopPages.length > 0, item.id);
      for (const page of workshopPages) assert.ok(page >= 6 && page <= 408, `${item.id} atelier p. ${page}`);
      for (const page of item.pages) assert.ok(page >= 243 && page <= 284, `${item.id} p. ${page}`);
    }
  }
  for (const item of maintenanceSchedule) for (const id of item.diagramIds) assert.ok(diagrams.has(id), `${item.id} ${id}`);
});

test('chaque vue du catalogue a son image', () => {
  assert.equal(catalog.views.length, 40);
  for (const view of catalog.views) assert.ok(existsSync(new URL(`../public${view.imagePath}`, import.meta.url)), view.imagePath);
});
