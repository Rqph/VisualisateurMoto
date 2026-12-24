export const manualSummary = {
  dimensions: [
    ['Longueur hors tout', '2 220 mm'],
    ['Largeur hors tout', '915 mm'],
    ['Hauteur hors tout', '1 480 mm'],
    ['Empattement', '1 505 mm'],
    ['Hauteur de selle', '840 mm (manuel français) ; 860 mm (manuel anglais)'],
    ['Poids à vide TRK 502 X', '238 kg']
  ],
  engine: [
    ['Cycle', '4 temps'],
    ['Refroidissement', 'Liquide'],
    ['Distribution', 'Double arbre à cames en tête'],
    ['Architecture', 'Bicylindre en ligne'],
    ['Cylindrée', '500 cm³'],
    ['Alésage × course', '69 × 66,8 mm'],
    ['Compression', '11,5:1'],
    ['Lubrification', 'Carter humide'],
    ['Huile', 'SAE 10W-50, API SJ / JASO MA2'],
    ['Quantité d’huile', '2,9 L à la vidange ; 3,0 L avec filtre'],
    ['Bougies', 'NGK CR8E, écartement 0,7–0,8 mm'],
    ['Régime de ralenti', '1 400–1 600 tr/min']
  ],
  chassis: [
    ['Cadre', 'Treillis tubulaire avec plaques en acier'],
    ['Pneu avant TRK 502 X', '110/80 ZR19 M/C 59W'],
    ['Pneu arrière TRK 502 X', '150/70 ZR17 M/C 69W'],
    ['Type de pneus', 'Avec chambre à air (tube-type)'],
    ['Sculptures minimum', '1,6 mm'],
    ['Charge maximale', '217 kg, pilote, passager et bagages compris'],
    ['Roue avant TRK 502 X', 'Jante à rayons, 19 × 3,00'],
    ['Roue arrière TRK 502 X', 'Jante à rayons, 17 × 4,25'],
    ['Frein avant', 'Double disque semi-flottant, 320 mm, DOT 4'],
    ['Frein arrière', 'Disque simple, 260 mm, DOT 4'],
    ['Suspension avant', 'Fourche inversée, tubes de 50 mm, débattement 140 mm'],
    ['Suspension arrière TRK 502 X', 'Bras oscillant, mono-amortisseur central, débattement 50 mm']
  ],
  fluids: [
    ['Carburant', 'Super sans plomb, E10 accepté'],
    ['Réservoir', '20 L ± 0,5 L'],
    ['Réserve', '3 L'],
    ['Consommation TRK 502 X', '3,8 L / 100 km'],
    ['Liquide de refroidissement', 'Antigel éthylène glycol et eau, 1:1'],
    ['Vase d’expansion', '0,3 L'],
    ['Radiateur et durites', '2,4 L'],
    ['Pression des pneus à froid', 'Avant 220 kPa / 32 psi ; arrière 250 kPa / 36 psi']
  ],
  electrical: [
    ['Tension du système', '12 V'],
    ['Allumage', 'ECU – TLI'],
    ['Système de charge', 'Magnéto CA'],
    ['Batterie', 'YTX9-BS, 12 V, 8 Ah'],
    ['Phare', 'H7 55 W'],
    ['Éclairage et témoins', 'LED pour stop/position, clignotants, compteur et témoins']
  ],
  torques: [
    ['Écrou d’axe de roue arrière', '100 N·m'],
    ['Contre-écrou de tension de chaîne', '20 N·m'],
    ['Vis de vidange d’huile', '22 N·m'],
    ['Cartouche du filtre à huile', '18 N·m'],
    ['Serrage des bougies', '15 N·m'],
    ['Vis de vidange du liquide de refroidissement', '11 N·m']
  ],
  settings: [
    ['Tension de chaîne', '10–15 mm'],
    ['Garde du levier d’embrayage', '10 mm'],
    ['Garde du levier de frein', 'Aucune'],
    ['Garde de la poignée des gaz', '3–5 mm']
  ],
  fuses: [
    ['Pompe à carburant', '15 A'],
    ['Ventilateur', '15 A'],
    ['Phares', '15 A'],
    ['Bobine d’allumage', '10 A'],
    ['ECU', '15 A'],
    ['Services', '15 A'],
    ['Moteur ABS', '40 A']
  ]
} as const;

export const systemLabels: Record<string, string> = {
  engine: 'Moteur',
  chassis: 'Châssis',
  wheels: 'Roues et freinage',
  bodywork: 'Habillage',
  electrical: 'Électrique',
  service: 'Service',
  misc: 'Divers'
};

export const systemColors: Record<string, string> = {
  engine: '#c92a2a',
  chassis: '#495057',
  wheels: '#1864ab',
  bodywork: '#2f9e44',
  electrical: '#f08c00',
  service: '#7048e8',
  misc: '#5c677d'
};

export const manualPdfPath = 'Benelli%20TRK%20502%20X%20Parts/TRK502%20TRK502X%20Owners%20Manual%20-%20FR.pdf';

/** Pagination imprimée du manuel français (chapitres 6 à 8) pour une page du PDF. */
export function manualPage(pdfPage: number) {
  if (pdfPage >= 281) return `8-${pdfPage - 280}`;
  if (pdfPage >= 277) return `7-${pdfPage - 276}`;
  return `6-${pdfPage - 242}`;
}

export function sourceLabel(pages: readonly number[]) {
  const sorted = [...pages].sort((a, b) => a - b);
  return `Manuel ${sorted.map(manualPage).join(', ')} · PDF p. ${sorted.join(', ')}`;
}

const specGroups: { title: string; rows: readonly (readonly [string, string])[]; pages: number[] }[] = [
  { title: 'Réglages', rows: manualSummary.settings, pages: [258, 260, 261, 264] },
  { title: 'Couples de serrage', rows: manualSummary.torques, pages: [251, 253, 254, 256, 265] },
  { title: 'Fluides & pressions', rows: manualSummary.fluids, pages: [259, 281] },
  { title: 'Moteur & huile', rows: manualSummary.engine, pages: [254, 281, 282] },
  { title: 'Châssis', rows: manualSummary.chassis, pages: [282, 283] },
  { title: 'Dimensions', rows: manualSummary.dimensions, pages: [281] }
];
const electricalGroups: typeof specGroups = [
  { title: 'Électricité', rows: manualSummary.electrical, pages: [283] },
  { title: 'Fusibles', rows: manualSummary.fuses, pages: [272, 283] }
];

export { electricalGroups, specGroups };

/** Une ligne par valeur, pour la recherche de l'assistant. */
export const manualSpecs = [...specGroups, ...electricalGroups].flatMap(({ title, rows, pages }) =>
  rows.map(([label, value]) => ({ group: title, label, value, pages }))
);
