import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { GarageState } from '../src/garage-state.ts';
import { maintenanceSchedule } from '../src/maintenance.ts';
import { addMonths, computeItem, computeSchedule, daysBetween, formatDue, formatInterval, isActionable } from '../src/schedule.ts';

const today = '2026-12-24';
const item = (id: string) => maintenanceSchedule.find((candidate) => candidate.id === id)!;
const garage = (odometer: number, events: [string, string, number][] = []): GarageState => ({
  odometer,
  odometerConfirmed: true,
  events: events.map(([maintenanceId, date, km], index) => ({ id: `${index}`, maintenanceId, date, odometer: km, note: '' }))
});

test('sans historique, l’échéance suit les coupons et se déclare théorique', () => {
  const oil = computeItem(item('engine-oil'), garage(23480), today);
  assert.equal(oil.nextKm, 25000);
  assert.equal(oil.theoretical, true);
  assert.equal(computeItem(item('engine-oil'), garage(400), today).theoretical, false);
});

test('une moto neuve n’a rien à faire à 0 km', () => {
  for (const computed of computeSchedule(maintenanceSchedule, garage(0), today)) {
    assert.notEqual(computed.nextKm, 0, computed.id);
    assert.ok(!['overdue', 'due'].includes(computed.status), computed.id);
  }
});

test('le retard en kilomètres est détecté', () => {
  const oil = computeItem(item('engine-oil'), garage(23480, [['engine-oil', '2026-11-01', 13000]]), today);
  assert.equal(oil.status, 'overdue');
  assert.equal(formatDue(oil).replace(/\s/g, ' '), 'En retard de 4 480 km');
});

test('une échéance calendaire dépassée passe en tête du plan', () => {
  const state = garage(23480, [['brake-fluid', '2024-01-10', 20000], ['chain-care', '2026-12-20', 23400]]);
  const [first] = computeSchedule(maintenanceSchedule, state, today);
  assert.equal(first.id, 'brake-fluid');
  assert.equal(first.drivenBy, 'days');
  assert.equal(first.status, 'overdue');
  assert.match(formatDue(first), /jours$/);
  assert.ok(isActionable(first));
});

test('une durée sans historique est à renseigner, pas silencieuse', () => {
  const hoses = computeItem(item('brake-hoses'), garage(23480), today);
  assert.equal(hoses.status, 'unknown');
  assert.ok(isActionable(hoses));
});

test('noter un coupon vaut pour les opérations qu’il comprend, pas pour les autres', () => {
  const state = garage(23480, [['periodic-service', '2026-12-01', 23000]]);
  assert.equal(computeItem(item('oil-filter'), state, today).nextKm, 29000);
  assert.equal(computeItem(item('valve-clearance'), state, today).nextKm, 25000);
  assert.equal(computeItem(item('brake-hoses'), state, today).status, 'unknown');
});

test('un passage unique est à venir, puis à renseigner, puis fait', () => {
  const fork = item('fork-oil');
  assert.equal(computeItem(fork, garage(12000), today).nextKm, 13000);
  assert.equal(computeItem(fork, garage(23480), today).status, 'unknown');
  assert.equal(computeItem(fork, garage(23480, [['fork-oil', '2025-01-01', 13100]]), today).status, 'done');
});

test('après 25 000 km, le cycle reprend au coupon des 13 000 km', () => {
  const plugs = item('spark-plugs-replace');
  assert.equal(computeItem(plugs, garage(12000), today).nextKm, 19000);
  assert.equal(computeItem(plugs, garage(23480), today).status, 'unknown');
  assert.equal(computeItem(plugs, garage(23480, [['spark-plugs-replace', '2026-01-01', 19000]]), today).nextKm, 37000);
  assert.equal(computeItem(item('valve-clearance'), garage(25500), today).nextKm, 43000);
  assert.equal(computeItem(item('timing-chain-replace'), garage(23480), today).nextKm, 48000);
});

test('la chaîne n’est pas prioritaire juste après son graissage', () => {
  assert.equal(computeItem(item('chain-care'), garage(23480, [['chain-care', today, 23480]]), today).status, 'upcoming');
});

test('les dates restent justes en fin de mois', () => {
  assert.equal(addMonths('2024-02-29', 12), '2025-02-28');
  assert.equal(addMonths('2026-10-31', 4), '2027-02-28');
  assert.equal(daysBetween('2026-03-28', '2026-03-30'), 2);
});

test('les intervalles se lisent en clair', () => {
  const plain = (id: string) => formatInterval(item(id)).replace(/\s/g, ' ');
  assert.equal(plain('oil-filter'), 'à 1 000 km puis tous les 6 000 km ou tous les ans');
  assert.equal(plain('fork-oil'), 'à 13 000 km');
  assert.equal(plain('fuel-filter-replace'), 'à 19 000 km puis tous les 18 000 km');
  assert.equal(plain('brake-hoses'), 'tous les 4 ans');
  assert.equal(plain('tires-wheels'), 'avant chaque utilisation');
});
