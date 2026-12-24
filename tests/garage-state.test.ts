import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadGarageState, parseBackup, saveGarageState, serializeBackup, toLocalIsoDate, type GarageState } from '../src/garage-state.ts';

const storage = (value: string | null) => ({ getItem: () => value });
const event = { id: 'a', maintenanceId: 'engine-oil', date: '2026-05-01', odometer: 20000, note: 'Filtre neuf' };
const state: GarageState = { odometer: 21000, odometerConfirmed: true, events: [event], lastPreRide: undefined };

test('sans carnet, le kilométrage de départ reste à confirmer', () => {
  assert.equal(loadGarageState(storage(null)).odometerConfirmed, false);
});

test('un carnet déjà enregistré par l’ancienne version est conservé', () => {
  const loaded = loadGarageState(storage(JSON.stringify({ odometer: 21000, events: [event] })));
  assert.deepEqual(loaded, state);
});

test('un carnet illisible ne bloque pas le démarrage', () => {
  for (const broken of ['{', 'null', '[]', '{"odometer":"x","events":[]}']) {
    assert.equal(loadGarageState(storage(broken)).events.length, 0);
  }
});

test('la sauvegarde se relit à l’identique', () => {
  assert.deepEqual(parseBackup(serializeBackup(state, new Date())), { state, rejected: 0 });
});

test('l’import écarte les entrées invalides et les compte', () => {
  const events = [event, { ...event, date: '2026-02-31' }, { ...event, odometer: -4 }, null];
  const result = parseBackup(JSON.stringify({ format: 'fil-rouge-502', garage: { odometer: 21000, events } }));
  assert.equal(result?.state.events.length, 1);
  assert.equal(result?.rejected, 3);
});

test('l’import refuse un fichier étranger', () => {
  assert.equal(parseBackup('{"odometer":1,"events":[]}'), null);
  assert.equal(parseBackup('bonjour'), null);
  assert.equal(parseBackup('null'), null);
});

test('un stockage refusé est signalé sans erreur', () => {
  assert.equal(saveGarageState({ setItem: () => { throw new Error('quota'); } }, state), false);
});

test('la date du jour est locale', () => {
  assert.equal(toLocalIsoDate(new Date(2026, 0, 2, 0, 30)), '2026-01-02');
});
