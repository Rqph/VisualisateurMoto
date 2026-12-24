// Recherche locale dans les données de l'application. Aucun texte n'est généré :
// chaque réponse reprend une entrée existante, avec la page du manuel dont elle vient.
import { searchableName, viewTitle, type Part, type PartView } from './catalog.ts';
import type { MaintenanceAdvice } from './maintenance.ts';
import { formatDue, formatInterval, isPriority, type ComputedMaintenance } from './schedule.ts';
import { normalize } from './text.ts';
import { manualDivergences, workshopPage, type WorkshopKind, type WorkshopRecord } from './workshop-data.ts';

export type AssistantAction =
  | { kind: 'diagram'; label: string; diagramId: string }
  | { kind: 'screen'; label: string; screen: string }
  | { kind: 'service'; label: string; maintenanceId: string };

export type AssistantAnswer = {
  found: boolean;
  title: string;
  text: string;
  warning?: string;
  /** Origine de l'information : manuels, catalogue ou carnet. */
  origin: 'manual' | 'catalog' | 'garage' | null;
  /** Pages du manuel utilisateur. */
  pages: number[];
  /** Pages du manuel d'atelier. */
  workshopPages?: number[];
  actions: AssistantAction[];
  /** Pièces du catalogue correspondant aux mots de la question. */
  parts?: Part[];
  related: string[];
};

export type AssistantSpec = { group: string; label: string; value: string; pages: number[] };

export type AssistantKnowledge = {
  schedule: ComputedMaintenance[];
  advice: MaintenanceAdvice[];
  specs: AssistantSpec[];
  workshop: WorkshopRecord[];
  views: PartView[];
};

type Kind = 'schedule' | 'advice' | 'spec' | 'view';
type Entry = { kind: Kind; workshop?: boolean; title: string; strong: string[]; weak: string[]; answer: (words: string[]) => Omit<AssistantAnswer, 'found' | 'related'> };

const stopWords = new Set(
  ('a au aux avec ce ces cette comment combien dans de des dois doit du elle en est et etre faire fait faut il j je l la le les leur ' +
    'ma me mes moi mon moto n ne nous on ou par pas peut peux plus pour pourquoi puis qu quand que quel quelle quelles quels qui quoi ' +
    's sa se ses si son sont sur ta te tes ton tous tout toute toutes trk un une vous y c d t benelli 502 trouve trouver situe ' +
    'montre montrer voir savoir veux est-ce km mettre utiliser as ai avoir changer voudrais ici bonjour merci').split(' ')
);

// Vocabulaire courant → termes du manuel et du catalogue.
const synonyms: Record<string, string[]> = {
  vidange: ['huile'],
  vidanger: ['vidange', 'huile'],
  gonfler: ['pression', 'pneu'],
  gonflage: ['pression', 'pneu'],
  bar: ['pression'],
  roue: ['pneu'],
  serrer: ['serrage', 'couple'],
  couple: ['serrage'],
  ampoule: ['phare'],
  feu: ['phare', 'eclairage'],
  lumiere: ['phare', 'eclairage'],
  tendre: ['tension'],
  detendue: ['tension'],
  jeu: ['tension'],
  graisser: ['lubrifier'],
  graissage: ['lubrifier'],
  antigel: ['refroidissement'],
  surchauffe: ['refroidissement'],
  radiateur: ['refroidissement'],
  essence: ['carburant'],
  hiver: ['immobilisation', 'stockage'],
  hivernage: ['immobilisation', 'stockage'],
  hiverner: ['immobilisation', 'stockage'],
  laver: ['nettoyage'],
  mou: ['mollesse'],
  usee: ['usure'],
  use: ['usure'],
  voyant: ['temoin'],
  chauffe: ['surchauffe'],
  chaud: ['surchauffe'],
  demarre: ['demarrage'],
  demarrer: ['demarrage'],
  panne: ['demarrage'],
  repose: ['pied'],
  bulle: ['brise'],
  retro: ['retroviseur'],
  pot: ['echappement'],
  kit: ['chaine'],
  litre: ['quantite'],
  contenance: ['quantite']
};

const intentBoost: [RegExp, Kind][] = [
  [/\b(ou est|ou se|ou sont|localiser|piece|pieces|reference|schema|dessin)\b/, 'view'],
  [/\b(quand|frequence|intervalle|echeance|prochaine?|dernier|derniere)\b/, 'schedule'],
  [/\b(comment|pourquoi|procedure|etapes?)\b/, 'advice'],
  [/\b(combien|quel|quelle|quels|quelles|quantite|valeur|couple|capacite|taille|pression|limite|epaisseur|usure|resistance|outils?)\b/, 'spec']
];

const planQuestion = /\b(entretenir|entretien|a faire|priorite|priorites|urgent|urgence|retard|bientot|prochaine?s?|echeances?|planning|plan)\b/;

export function tokenize(value: string) {
  return normalize(value)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !stopWords.has(word))
    .map((word) => (word.length > 3 && !/\d/.test(word) ? word.replace(/[sx]$/, '') : word));
}

function sameWord(a: string, b: string) {
  if (a === b) return true;
  const [short, long] = a.length < b.length ? [a, b] : [b, a];
  return short.length >= 4 && long.length - short.length <= 3 && long.startsWith(short);
}

const workshopWords: Record<WorkshopKind, string> = {
  torque: 'couple serrage serrer visser',
  limit: 'limite usure jeu réglage cote valeur',
  tool: 'outil outillage extracteur clé'
};

function describeSchedule(item: ComputedMaintenance) {
  const due = formatDue(item).toLocaleLowerCase('fr-FR');
  const history = item.lastEvent
    ? ` Dernière intervention notée : ${new Date(`${item.lastEvent.date}T12:00:00`).toLocaleDateString('fr-FR')}.`
    : item.theoretical
      ? ' Aucune intervention notée : cette échéance suppose que les précédentes ont été faites.'
      : '';
  const workshop = item.workshop ? ` ${item.workshop.note}` : '';
  return `${item.details} Périodicité : ${formatInterval(item)}.${workshop} Pour votre moto : ${due}.${history}`;
}

function buildEntries({ schedule, advice, specs, workshop, views }: AssistantKnowledge): Entry[] {
  return [
    ...schedule.map((item): Entry => ({
      kind: 'schedule',
      title: item.title,
      strong: tokenize(`${item.title} ${item.category}`),
      weak: tokenize(`${item.action} ${item.details} ${item.condition ?? ''} ${formatInterval(item)}`),
      answer: () => ({
        title: item.title,
        text: describeSchedule(item),
        warning: item.professional ? 'Le manuel confie cette opération à un concessionnaire.' : undefined,
        origin: 'manual',
        pages: item.pages,
        workshopPages: item.workshop?.pages,
        actions: [
          ...(item.diagramIds[0] ? [{ kind: 'diagram', label: 'Voir le dessin', diagramId: item.diagramIds[0] } as const] : []),
          { kind: 'service', label: 'Noter une intervention', maintenanceId: item.id }
        ]
      })
    })),
    ...advice.map((item): Entry => ({
      kind: 'advice',
      title: item.title,
      strong: tokenize(`${item.title} ${item.category}`),
      weak: tokenize(`${item.body} ${item.warning ?? ''} ${item.frequency}`),
      answer: () => ({
        title: item.title,
        text: `${item.body} Fréquence : ${item.frequency.toLocaleLowerCase('fr-FR')}.`,
        warning: item.warning,
        origin: 'manual',
        pages: item.pages,
        actions: [{ kind: 'screen', label: 'Voir le dossier', screen: 'manual' }]
      })
    })),
    ...specs.map((spec): Entry => ({
      kind: 'spec',
      title: spec.label,
      strong: tokenize(spec.label),
      weak: tokenize(`${spec.group} ${spec.value}`),
      answer: () => {
        const other = manualDivergences[spec.label];
        return {
          title: spec.label,
          text: spec.value,
          warning: other && `Le manuel d’atelier indique une autre valeur : ${other.value} (page ${other.pages.map(workshopPage).join(', ')}).`,
          origin: 'manual',
          pages: spec.pages,
          workshopPages: other?.pages,
          actions: [{ kind: 'screen', label: 'Voir toutes les valeurs', screen: 'manual' }]
        };
      }
    })),
    ...workshop.map((record): Entry => ({
      kind: 'spec',
      workshop: true,
      title: record.label,
      strong: tokenize(record.kind === 'tool' ? `outil ${record.label}` : record.label),
      weak: tokenize(`${workshopWords[record.kind]} ${record.value}`),
      answer: () => ({
        title: record.label,
        text: record.value,
        warning: record.caution,
        origin: 'manual',
        pages: [],
        workshopPages: record.pages,
        actions: [{ kind: 'diagram', label: 'Voir le dessin', diagramId: record.diagramIds[0] }]
      })
    })),
    ...views.map((view): Entry => ({
      kind: 'view',
      title: viewTitle(view),
      strong: tokenize(`${viewTitle(view)} ${view.title}`),
      weak: tokenize(view.parts.map((part) => searchableName(part.name)).join(' ')),
      answer: (words) => {
        const scored = view.parts.map((part) => {
          const name = tokenize(searchableName(part.name));
          return { part, hits: words.filter((word) => name.some((candidate) => sameWord(candidate, word))).length };
        });
        const best = Math.max(...scored.map(({ hits }) => hits));
        const parts = best ? scored.filter(({ hits }) => hits === best).map(({ part }) => part).slice(0, 4) : [];
        return {
          title: viewTitle(view),
          text: `Dessin ${view.diagramId} du catalogue, ${view.parts.length} référence${view.parts.length > 1 ? 's' : ''}.`,
          origin: 'catalog',
          pages: [],
          parts,
          actions: [{ kind: 'diagram', label: 'Ouvrir le dessin', diagramId: view.diagramId }]
        };
      }
    }))
  ];
}

function planAnswer(schedule: ComputedMaintenance[]): AssistantAnswer {
  const priorities = schedule.filter(isPriority);
  const listed = (priorities.length ? priorities : schedule.filter((item) => item.drivenBy)).slice(0, 4);
  const unknown = schedule.filter((item) => item.status === 'unknown').length;
  return {
    found: true,
    title: priorities.length
      ? `${priorities.length} opération${priorities.length > 1 ? 's' : ''} à prévoir`
      : 'Aucune échéance proche',
    text:
      listed.map((item) => `${item.title} : ${formatDue(item).toLocaleLowerCase('fr-FR')}.`).join(' ') +
      (unknown ? ` Pour ${unknown} opération${unknown > 1 ? 's' : ''}, le dernier passage n’est pas renseigné.` : ''),
    origin: 'garage',
    pages: [],
    actions: [{ kind: 'screen', label: 'Ouvrir le plan', screen: 'maintenance' }],
    related: listed.slice(0, 3).map((item) => item.title)
  };
}

export function answerQuestion(question: string, knowledge: AssistantKnowledge): AssistantAnswer {
  const normalized = normalize(question);
  const words = tokenize(question);
  const topicWords = words.filter((word) => !planQuestion.test(word));
  if (planQuestion.test(normalized) && topicWords.length === 0) return planAnswer(knowledge.schedule);

  const entries = buildEntries(knowledge);
  const boosted = new Set(intentBoost.filter(([pattern]) => pattern.test(normalized)).map(([, kind]) => kind));
  const searched = topicWords.length ? topicWords : words;

  // Un mot rare (« soupapes ») compte plus qu'un mot omniprésent (« contrôler »).
  const weights = searched.map((word) => {
    const variants = [word, ...(synonyms[word] ?? [])];
    const matching = entries.filter((entry) =>
      [...entry.strong, ...entry.weak].some((candidate) => sameWord(candidate, word))
    ).length;
    return {
      variants,
      // Un mot absent partout ne doit pas faire échouer une question par ailleurs claire.
      weight: Math.log(1 + entries.length / (1 + matching)) * (matching ? 1 : 0.4)
    };
  });
  const totalWeight = weights.reduce((sum, { weight }) => sum + weight, 0);

  const ranked = entries
    .map((entry) => {
      let matched = 0;
      let score = 0;
      for (const { variants, weight } of weights) {
        const best = Math.max(
          ...variants.map((variant, index) => {
            const penalty = index ? 0.7 : 1;
            if (entry.strong.some((candidate) => sameWord(candidate, variant))) return penalty;
            return entry.weak.some((candidate) => sameWord(candidate, variant)) ? 0.45 * penalty : 0;
          })
        );
        if (best) matched += weight;
        score += best * weight;
      }
      const coverage = totalWeight ? matched / totalWeight : 0;
      // Sans intention claire, l'opération d'entretien est la réponse la plus utile.
      const kindFactor = boosted.size ? (boosted.has(entry.kind) ? 1.5 : 1) : entry.kind === 'schedule' ? 1.35 : 1;
      // Une valeur d'atelier s'efface devant le manuel utilisateur, et devant une panne ou un conseil
      // quand la question ne demande pas de valeur.
      const sourceFactor = entry.workshop ? (boosted.has('spec') ? 0.9 : 0.6) : 1;
      // Un titre court et exact l'emporte sur un titre qui contient le mot parmi d'autres.
      const focus = 1 + 0.25 / Math.max(1, entry.strong.length);
      return { entry, coverage, score: score * coverage * kindFactor * sourceFactor * focus };
    })
    .filter(({ coverage }) => coverage >= 0.45)
    .sort((a, b) => b.score - a.score);

  if (!searched.length || !ranked.length) {
    return {
      found: false,
      title: 'Je n’ai pas cette information',
      text: 'Ni le manuel, ni le catalogue, ni votre carnet ne répondent à cette question ici. Essayez un nom de pièce ou d’opération.',
      origin: null,
      pages: [],
      actions: [{ kind: 'screen', label: 'Parcourir le dossier', screen: 'manual' }],
      related: ['Pression des pneus', 'Vidange', 'Tension de la chaîne']
    };
  }

  const [best, ...others] = ranked;
  const related = [...new Set(others.map(({ entry }) => entry.title))].filter((title) => title !== best.entry.title).slice(0, 3);
  return { found: true, ...best.entry.answer(searched), related };
}
