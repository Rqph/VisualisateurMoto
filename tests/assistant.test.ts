import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { answerQuestion, type AssistantKnowledge } from '../src/assistant.ts';
import { maintenanceAdvice, maintenanceSchedule } from '../src/maintenance.ts';
import { workshopRecords } from '../src/workshop-data.ts';
import { manualSpecs } from '../src/manual.ts';
import { computeSchedule } from '../src/schedule.ts';

const { views } = JSON.parse(readFileSync(new URL('../public/data/parts.json', import.meta.url), 'utf8'));
const schedule = computeSchedule(maintenanceSchedule, { odometer: 23480, odometerConfirmed: true, events: [] }, '2026-12-24');
const knowledge: AssistantKnowledge = { schedule, advice: maintenanceAdvice, specs: manualSpecs, workshop: workshopRecords, views };
const ask = (question: string) => answerQuestion(question, knowledge);

const expectations: [string, RegExp][] = [
  ['Quelle est la pression des pneus ?', /220 kPa/],
  ['Combien de litres d’huile ?', /2,9 L/],
  ['quelle quantité d’huile pour la vidange', /2,9 L/],
  ['Quel est le couple de serrage de la roue arrière ?', /100 N·m/],
  ['Quand changer le filtre à huile ?', /chaque coupon/],
  ['Quand remplacer le liquide de frein ?', /2 ans/],
  ['Quel jeu pour la chaîne ?', /10.15 mm/],
  ['Comment tendre la chaîne ?', /desserrer l’écrou d’axe/],
  ['Pourquoi tous les 500 km ?', /500/],
  ['Où se trouve le kit chaîne ?', /248118/],
  ['où est le rétroviseur', /248098/],
  ['Quand régler les soupapes ?', /25.000 km/],
  ['Quel fusible pour les phares ?', /15 A/],
  ['quelle batterie', /YTX9/],
  ['comment préparer la moto pour l’hiver ?', /housse/],
  ['mon levier de frein est mou', /air dans le circuit/],
  ['quelles bougies', /CR8E/],
  ['couple de serrage des bougies', /15 N·m/],
  ['capacité du réservoir', /20 L/],
  ['repose-pied passager', /248106/],
  ['Où sont les protège-mains ?', /248108/],
  ['la moto ne démarre pas', /démarreur/],
  ['moteur qui chauffe', /refroidi/],
  ['plaquettes usées', /plaquettes/i],
  ['quand changer les pneus', /usure/],
  ['voyant huile allumé', /témoin d’huile/],
  ['quelle huile mettre', /10W-50/],
  ['couple de serrage de la culasse', /12,5, puis 25, puis 55 N·m/],
  ['couple des étriers avant', /50 N·m/],
  ['épaisseur minimale du disque arrière', /4,5 mm/],
  ['quel jeu aux soupapes', /0,13 à 0,19 mm/],
  ['quel outil pour le volant moteur', /0320097045000|0320097044000|Extracteur de volant|Maintien du volant/],
  ['limite d’usure des plaquettes', /1 mm/],
  ['couple de l’amortisseur arrière', /80 N·m/],
  ['quand remplacer la chaîne de distribution', /48.000 km/],
  ['combien d’huile dans la fourche', /770/],
  ['résistance du stator', /0,18/],
  ['couple vis du carter d’huile', /0,6 N·m, ce qui paraît trop faible/]
];

for (const [question, expected] of expectations) {
  test(`« ${question} »`, () => {
    const answer = ask(question);
    assert.ok(answer.found);
    assert.match(`${answer.title} ${answer.text} ${answer.warning ?? ""}`, expected);
    assert.ok(answer.origin === 'catalog' || answer.pages.length > 0 || answer.workshopPages?.length, 'réponse sans source');
  });
}

test('un désaccord entre les deux manuels est toujours signalé', () => {
  const axle = ask('Quel est le couple de serrage de la roue arrière ?');
  const answer = `${axle.text} ${axle.warning}`;
  assert.match(answer, /100 N·m/);
  assert.match(answer, /80 N·m/);
  const plug = ask('couple de serrage des bougies');
  assert.match(`${plug.text} ${plug.warning}`, /15 N·m.*12 N·m|12 N·m.*15 N·m/);
});

test('la question ouverte renvoie au plan', () => {
  assert.equal(ask('Que dois-je entretenir bientôt ?').origin, 'garage');
  assert.equal(ask('Quelles sont mes priorités ?').origin, 'garage');
});

test('hors sujet, l’assistant le dit au lieu d’inventer', () => {
  for (const question of ['Quelle est la capitale du Pérou ?', 'recette de crêpes', '???', '']) {
    assert.equal(ask(question).found, false, question);
  }
});
