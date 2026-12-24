import { normalize } from './text.ts';

export type Part = { number: string; name: string; url: string };

export type PartView = {
  index: number;
  diagramId: string;
  title: string;
  system: string;
  sourceUrl: string;
  imagePath: string;
  parts: Part[];
};

// Le catalogue mêle français et anglais. Le titre d'origine reste cherchable.
const frenchTitles: Record<string, string> = {
  '248079': 'Moteur complet',
  '248080': 'Arbre à cames et distribution',
  '248082': 'Vilebrequin et équilibrage',
  '248083': 'Allumage, démarreur et stator',
  '248084': 'Demi-carters moteur',
  '248085': 'Couvercle moteur gauche',
  '248086': 'Couvercles moteur droits',
  '248089': 'Boîte de vitesses',
  '248093': 'Roue avant',
  '248094': 'Roue arrière',
  '248095': 'Échappement',
  '248097': 'Réservoir de carburant',
  '248098': 'Face avant et rétroviseurs',
  '248099': 'Carénages principaux',
  '248102': 'Freins avant et arrière',
  '248103': 'Radiateur et circuit de refroidissement',
  '248105': 'Repose-pieds avant',
  '248106': 'Repose-pieds arrière (passager)',
  '248108': 'Guidon et commandes',
  '248109': 'Carénage de phare',
  '248110': 'Carénage arrière',
  '248111': 'Éclairage de plaque',
  '248112': 'Phare et instruments',
  '248113': 'Garde-boue',
  '248114': 'Système électrique',
  '248115': 'Supports de valises latérales',
  '248116': 'Outils d’atelier',
  '248117': 'Kit entretien',
  '248118': 'Kit chaîne'
};

export function viewTitle(view: Pick<PartView, 'diagramId' | 'title'>) {
  return frenchTitles[view.diagramId] ?? view.title;
}

// Terme français courant → termes anglais du catalogue.
const partTranslations: [RegExp, string][] = [
  [/hand guard/, 'protege main'],
  [/foot ?peg|footrest/, 'repose pied cale'],
  [/\brear\b/, 'arriere passager'],
  [/\bfront\b/, 'avant'],
  [/\bl\.?h\.?|\bleft\b/, 'gauche'],
  [/\br\.?h\.?|\bright\b/, 'droit'],
  [/mudguard/, 'garde boue'],
  [/fairing/, 'carenage'],
  [/windshield|windscreen/, 'pare brise bulle'],
  [/headlight|head-light/, 'phare'],
  [/turn|indicator|winker/, 'clignotant'],
  [/mirror/, 'retroviseur'],
  [/stand\b/, 'bequille'],
  [/screw|bolt/, 'vis'],
  [/\bnut\b/, 'ecrou'],
  [/washer/, 'rondelle'],
  [/gasket|seal/, 'joint'],
  [/bearing/, 'roulement'],
  [/spring/, 'ressort'],
  [/brake/, 'frein'],
  [/clutch/, 'embrayage'],
  [/lever/, 'levier'],
  [/cable|wiring/, 'cable faisceau'],
  [/hose|pipe/, 'durite'],
  [/pump/, 'pompe'],
  [/fuel/, 'essence carburant'],
  [/tank/, 'reservoir'],
  [/\boil\b/, 'huile'],
  [/chain/, 'chaine'],
  [/horn/, 'klaxon'],
  [/battery/, 'batterie'],
  [/fuse/, 'fusible'],
  [/relay/, 'relais'],
  [/switch/, 'contacteur interrupteur'],
  [/seat/, 'selle'],
  [/handlebar/, 'guidon'],
  [/grip/, 'poignee'],
  [/wheel|\brim\b/, 'roue jante'],
  [/spoke/, 'rayon'],
  [/shock/, 'amortisseur'],
  [/\bcover\b/, 'couvercle cache'],
  [/protection|protector/, 'protection'],
  [/spark plug/, 'bougie'],
  [/thermostat/, 'thermostat'],
  [/engine/, 'moteur']
];

/** Nom de pièce complété de ses équivalents français, pour la recherche seulement. */
export function searchableName(name: string) {
  const plain = normalize(name);
  const translated = partTranslations.filter(([pattern]) => pattern.test(plain)).map(([, words]) => words);
  return [plain, ...translated].join(' ');
}

export function searchParts(view: PartView, query: string) {
  const words = normalize(query).split(/[^a-z0-9]+/).filter(Boolean);
  if (!words.length) return [];
  return view.parts.filter((part) => {
    const name = searchableName(part.name);
    return words.every((word) => name.includes(word) || (word.length > 3 && name.includes(word.replace(/[sx]$/, ''))));
  });
}

export function matchesView(view: PartView, query: string) {
  const plain = normalize(query).trim();
  if (!plain) return true;
  const titles = normalize(`${view.diagramId} ${viewTitle(view)} ${view.title}`);
  return titles.includes(plain) || searchParts(view, plain).length > 0;
}

const modelNames: Record<string, string> = {
  '248079': 'complete-engine-248079',
  '248080': 'camshaft-timing-248080',
  '248081': 'cylinder-head-248081',
  '248082': 'crank-gear-248082',
  '248083': 'allumage-demarreur-stator-248083',
  '248084': 'half-crankcases-248084',
  '248085': 'lh-engine-cover-248085',
  '248086': 'rh-engine-covers-248086',
  '248087': 'pompe-eau-248087',
  '248088': 'embrayage-248088',
  '248089': 'gear-box-248089',
  '248090': 'corps-de-papillon-248090',
  '248091': 'lubrification-248091',
  '248092': 'fourche-248092',
  '248093': 'roue-avant-jante-248093',
  '248094': 'roue-arriere-jante-248094',
  '248095': 'echappement-248095',
  '248096': 'filtre-a-air-248096',
  '248097': 'reservoir-carburant-radiateur-248097',
  '248098': 'face-avant-retroviseur-248098',
  '248099': 'main-fairings-248099',
  '248100': 'carenage-lateral-248100',
  '248101': 'bras-oscillant-248101',
  '248102': 'front-rear-brake-248102',
  '248103': 'radiateur-pompe-eau-248103',
  '248104': 'chassis-248104',
  '248105': 'front-footpeg-248105',
  '248106': 'rear-footpeg-248106',
  '248107': 'bequille-centrale-248107',
  '248108': 'handlebar-ctrl-248108',
  '248109': 'headlight-fairing-248109',
  '248110': 'tail-guard-248110',
  '248111': 'plate-lighting-248111',
  '248112': 'headlights-instr-248112',
  '248113': 'front-mudguard-248113',
  '248114': 'electric-system-248114',
  '248115': 'side-bags-bracket-248115',
  '248116': 'workshop-tools-248116',
  '248117': 'maintenance-kit-248117',
  '248118': 'chain-kit-248118'
};

export function modelPath(diagramId: string) {
  return modelNames[diagramId] ? `models/${modelNames[diagramId]}.glb` : null;
}
