// Transcription ligne à ligne du tableau constructeur (PDF 245 à 250, manuel 6-3 à 6-8).
// `codes` suit l'ordre des colonnes de `couponColumns` :
// I = inspecter / régler / nettoyer / lubrifier, R = remplacer, T = serrer au couple, - = rien.
// Le manuel réserve au concessionnaire toutes les lignes sauf l'huile et le filtre à huile.

export type PeriodicChecklistRow = {
  number: number;
  component: string;
  operation: string;
  codes: string;
  note: string;
  professional: boolean;
  page: number;
};

export const couponColumns = ['Livraison', '1 000', '7 000', '13 000', '19 000', '25 000', 'Annuel'] as const;

export const periodicChecklist: PeriodicChecklistRow[] = [
  { number: 1, component: 'Huile moteur', operation: 'Niveau / vidange', codes: 'IRRRRRR', note: 'Contrôle du niveau tous les 500 km', professional: false, page: 245 },
  { number: 2, component: 'Filtre à huile', operation: 'Remplacement', codes: 'IRRRRRR', note: '', professional: false, page: 245 },
  { number: 3, component: 'Filtre à essence', operation: 'Contrôle / remplacement', codes: '--IIRI-', note: '', professional: true, page: 245 },
  { number: 4, component: 'Filtre à air', operation: 'Contrôle / remplacement', codes: '--RRRR-', note: 'Plus souvent en zone poussiéreuse ou humide', professional: true, page: 245 },
  { number: 5, component: 'Liquide de refroidissement', operation: 'Niveau / remplacement', codes: 'IIIRIII', note: 'Remplacer tous les 2 ans ou 13 000 km', professional: true, page: 245 },
  { number: 6, component: 'Circuit de refroidissement', operation: 'Niveau et recherche de fuites', codes: 'IIIIIII', note: '', professional: true, page: 245 },
  { number: 7, component: 'Bougies', operation: 'Contrôle, nettoyage, écartement / remplacement', codes: '--IIRII', note: 'Contrôler l’état, nettoyer et rétablir l’écartement', professional: true, page: 245 },
  { number: 8, component: 'Chaîne de transmission', operation: 'Tension, alignement, nettoyage et lubrification', codes: '-IIIIII', note: 'Tous les 500 km, après lavage ou pluie', professional: true, page: 245 },
  { number: 9, component: 'Couronne', operation: 'Contrôle / lubrification', codes: '-IIIIII', note: 'Remplacer à chaque changement de chaîne', professional: true, page: 245 },
  { number: 10, component: 'Pignon et rondelle d’arrêt', operation: 'Contrôle / remplacement', codes: '-IIIIII', note: 'Remplacer à chaque changement de chaîne', professional: true, page: 245 },
  { number: 11, component: 'Durites de carburant', operation: 'Contrôle des défauts et fuites / remplacement', codes: '--IIIR-', note: 'Remplacer dans tous les cas tous les 3 ans', professional: true, page: 246 },
  { number: 12, component: 'Liquide de frein / embrayage', operation: 'Niveau / remplacement', codes: 'IIIIIRI', note: 'Remplacer dans tous les cas tous les 2 ans', professional: true, page: 246 },
  { number: 13, component: 'Freins avant et arrière', operation: 'Fonctionnement, niveau et fuites', codes: 'IIIIIII', note: '', professional: true, page: 246 },
  { number: 14, component: 'Plaquettes de frein', operation: 'Contrôle / remplacement', codes: '-IIIII-', note: 'Remplacer à la limite d’usure', professional: true, page: 246 },
  { number: 15, component: 'Patin de glissement de chaîne', operation: 'Contrôle / remplacement', codes: '-IIIII-', note: 'Remplacer à la limite d’usure', professional: true, page: 246 },
  { number: 16, component: 'Patin de guidage de chaîne', operation: 'Contrôle / remplacement', codes: '-IIIII-', note: 'Remplacer à la limite d’usure', professional: true, page: 246 },
  { number: 17, component: 'Poignée et câble d’accélérateur', operation: 'Fonctionnement, jeu et lubrification', codes: 'IIIIIII', note: '', professional: true, page: 246 },
  { number: 18, component: 'Commande d’embrayage', operation: 'Contrôle / réglage', codes: 'IIIIIII', note: '', professional: true, page: 246 },
  { number: 19, component: 'Corps de papillon', operation: 'Contrôle / réglage', codes: '-IIIII-', note: '', professional: true, page: 247 },
  { number: 20, component: 'Jeu aux soupapes', operation: 'Contrôle / réglage', codes: '-----I-', note: 'Tous les 25 000 km', professional: true, page: 247 },
  { number: 21, component: 'Chaîne de distribution', operation: 'Contrôle / remplacement', codes: '-----I-', note: 'Tous les 25 000 km', professional: true, page: 247 },
  { number: 22, component: 'Patins de chaîne de distribution', operation: 'Contrôle / remplacement', codes: '-----I-', note: 'À chaque remplacement de la chaîne et tous les 25 000 km', professional: true, page: 247 },
  { number: 23, component: 'Tendeur de chaîne de distribution', operation: 'Contrôle / remplacement', codes: '-----R-', note: 'À chaque remplacement de la chaîne et tous les 25 000 km', professional: true, page: 247 },
  { number: 24, component: 'Écrou et té de direction', operation: 'Contrôle / réglage / serrage', codes: 'TTTTTTT', note: '', professional: true, page: 247 },
  { number: 25, component: 'Roulements de direction', operation: 'Contrôle', codes: '---III-', note: 'Tous les 19 000 km', professional: true, page: 247 },
  { number: 26, component: 'Roulements de roues', operation: 'Contrôle / remplacement', codes: '---I-I-', note: 'Remplacer tous les 40 000 km', professional: true, page: 247 },
  { number: 27, component: 'Coussinets de fourche', operation: 'Contrôle / remplacement', codes: '--IIIR-', note: 'Tous les 25 000 km', professional: true, page: 247 },
  { number: 28, component: 'Bras oscillant', operation: 'Fonctionnement et jeu', codes: '--IIII-', note: '', professional: true, page: 247 },
  { number: 29, component: 'Suspension avant', operation: 'Fonctionnement et absence de fuites', codes: '-IIIIII', note: '', professional: true, page: 248 },
  { number: 30, component: 'Huile de suspension avant', operation: 'Contrôle / remplacement', codes: '---RI--', note: '', professional: true, page: 248 },
  { number: 31, component: 'Suspension arrière', operation: 'Fonctionnement et absence de fuites', codes: '--IIII-', note: 'Avant chaque utilisation', professional: true, page: 248 },
  { number: 32, component: 'Roues', operation: 'Voile et dommages', codes: 'IIIIII-', note: '', professional: true, page: 248 },
  { number: 33, component: 'Pneus', operation: 'Usure, dommages et pression', codes: 'IIIIIII', note: 'Remplacer à la limite d’usure', professional: true, page: 248 },
  { number: 34, component: 'Béquilles latérale et centrale', operation: 'Fonctionnement / lubrification', codes: 'IIIIIII', note: '', professional: true, page: 248 },
  { number: 35, component: 'Contacteur de béquille latérale', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 248 },
  { number: 36, component: 'Instruments, feux, signaux et interrupteurs', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 37, component: 'Phare avant', operation: 'Fonctionnement / réglage', codes: 'IIIIII-', note: 'Régler à chaque variation d’assiette', professional: true, page: 249 },
  { number: 38, component: 'Klaxon', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 39, component: 'Instruments', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 40, component: 'Branchements de batterie', operation: 'Contrôle fonctionnel et serrage', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 41, component: 'Installation électrique', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 42, component: 'Interrupteur de démarrage', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 43, component: 'Électroventilateur', operation: 'Contrôle fonctionnel', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 44, component: 'Injection électronique', operation: 'Ralenti et synchronisation', codes: 'IIIIIII', note: '', professional: true, page: 249 },
  { number: 45, component: 'Carburation / CO', operation: 'Contrôle / réglage', codes: '---I-II', note: 'Tous les 13 000 km', professional: true, page: 249 },
  { number: 46, component: 'Fixations de la partie-cycle', operation: 'Contrôle du serrage', codes: 'TTTTTTT', note: '', professional: true, page: 250 },
  { number: 47, component: 'Vis coupe-huile', operation: 'Contrôle du couple', codes: '-TTTTT-', note: '', professional: true, page: 250 },
  { number: 48, component: 'Vis de couvercle d’embrayage', operation: 'Contrôle du couple', codes: '-TTTTT-', note: '', professional: true, page: 250 },
  { number: 49, component: 'Catalyseur', operation: 'Défauts et fuites', codes: '-IIIII-', note: 'Remplacer en cas de mauvais fonctionnement', professional: true, page: 250 },
  { number: 50, component: 'Canister', operation: 'Défauts et fuites', codes: '-IIIII-', note: 'Remplacer en cas de mauvais fonctionnement', professional: true, page: 250 },
  { number: 51, component: 'Circuit frein / embrayage', operation: 'Défauts et fuites', codes: 'IIIIIII', note: '', professional: true, page: 250 },
  { number: 52, component: 'Parties et câbles mobiles', operation: 'Contrôle / remplacement', codes: 'IIIIIII', note: 'Remplacer si endommagé', professional: true, page: 250 },
  { number: 53, component: 'Filtre d’aspiration d’huile', operation: 'Contrôle / remplacement', codes: '--IIII-', note: '', professional: true, page: 250 },
  { number: 54, component: 'Rayons de roues avant / arrière', operation: 'Contrôle et tension', codes: '-I-I-I-', note: '', professional: true, page: 250 }
];
