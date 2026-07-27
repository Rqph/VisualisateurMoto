export type MaintenanceAction = 'Contrôler' | 'Remplacer' | 'Régler' | 'Lubrifier' | 'Serrer';

export type MaintenanceItem = {
  id: string;
  title: string;
  category: string;
  action: MaintenanceAction;
  details: string;
  intervalKm?: number;
  intervalMonths?: number;
  scheduleOffsetKm?: number;
  condition?: string;
  professional?: boolean;
  criticality: 'safety' | 'important' | 'routine';
  sourcePages: string;
  diagramIds: string[];
};

export type MaintenanceAdvice = {
  id: string;
  category: string;
  title: string;
  body: string;
  frequency: string;
  warning?: string;
  sourcePages: string;
};

export type PeriodicChecklistRow = {
  number: number;
  component: string;
  operation: string;
  cadence: string;
  professional: boolean;
  sourcePages: string;
};

export const preRideChecks = [
  { id: 'tires', label: 'Pneus', detail: 'Pression, état, profondeur' },
  { id: 'chain', label: 'Chaîne', detail: 'Jeu 10–15 mm, lubrification' },
  { id: 'fluids', label: 'Niveaux', detail: 'Huile, frein, refroidissement' },
  { id: 'lights', label: 'Éclairage', detail: 'Feux, clignotants, stop, klaxon' }
] as const;

// Le plan constructeur suit les coupons 1 000, 7 000, 13 000, 19 000 et
// 25 000 km, puis reprend le même pas de 6 000 km.
export const maintenanceSchedule: MaintenanceItem[] = [
  {
    id: 'periodic-service',
    title: 'Coupon d’entretien périodique',
    category: 'Révision',
    action: 'Contrôler',
    details: 'Effectuer les contrôles, réglages, serrages et remplacements prévus au coupon.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    professional: true,
    criticality: 'important',
    sourcePages: 'PDF 244–250 · Manuel 6-2 à 6-8',
    diagramIds: ['248117']
  },
  {
    id: 'engine-oil',
    title: 'Huile moteur',
    category: 'Moteur',
    action: 'Remplacer',
    details: 'Contrôler le niveau tous les 500 km et avant chaque départ. Vidanger aux coupons.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    criticality: 'important',
    sourcePages: 'PDF 244–245, 252–255 · Manuel 6-2/6-3, 6-10 à 6-13',
    diagramIds: ['248091', '248117']
  },
  {
    id: 'oil-filter',
    title: 'Filtre à huile',
    category: 'Moteur',
    action: 'Remplacer',
    details: 'Remplacer la cartouche selon le tableau périodique, avec huile et joint adaptés.',
    intervalKm: 12000,
    scheduleOffsetKm: 1000,
    criticality: 'routine',
    sourcePages: 'PDF 244–245, 252–255 · Manuel 6-2/6-3, 6-10 à 6-13',
    diagramIds: ['248091', '248117']
  },
  {
    id: 'chain-care',
    title: 'Chaîne de transmission',
    category: 'Transmission',
    action: 'Lubrifier',
    details: 'Contrôler le jeu, l’alignement et l’état. Nettoyer et lubrifier.',
    intervalKm: 500,
    condition: 'Également après chaque lavage, pluie ou roulage sur chaussée mouillée.',
    criticality: 'safety',
    sourcePages: 'PDF 244–245, 264–266 · Manuel 6-2/6-3, 6-22 à 6-24',
    diagramIds: ['248101', '248118']
  },
  {
    id: 'brake-fluid',
    title: 'Liquide de frein et d’embrayage',
    category: 'Freinage',
    action: 'Remplacer',
    details: 'Contrôler régulièrement le niveau et l’absence de fuite. Remplacer le liquide.',
    intervalMonths: 24,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 244–247, 262–264 · Manuel 6-2 à 6-5, 6-20 à 6-22',
    diagramIds: ['248102']
  },
  {
    id: 'brake-hoses',
    title: 'Durites de frein',
    category: 'Freinage',
    action: 'Remplacer',
    details: 'Remplacer aussi immédiatement si elles sont craquelées ou endommagées.',
    intervalMonths: 48,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 244–245 · Manuel 6-2/6-3',
    diagramIds: ['248102']
  },
  {
    id: 'brake-pads',
    title: 'Plaquettes de frein',
    category: 'Freinage',
    action: 'Contrôler',
    details: 'Contrôler les indicateurs et rainures d’usure. Remplacer la paire à la limite.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    condition: 'Remplacement selon l’usure.',
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 246–247, 262–263 · Manuel 6-4/6-5, 6-20/6-21',
    diagramIds: ['248102']
  },
  {
    id: 'coolant',
    title: 'Liquide de refroidissement',
    category: 'Refroidissement',
    action: 'Remplacer',
    details: 'Contrôler le niveau et les fuites. Remplacer au premier terme atteint.',
    intervalKm: 13000,
    intervalMonths: 24,
    professional: true,
    criticality: 'important',
    sourcePages: 'PDF 244–245, 255–257 · Manuel 6-2/6-3, 6-13 à 6-15',
    diagramIds: ['248087', '248103']
  },
  {
    id: 'air-filter',
    title: 'Filtre à air',
    category: 'Admission',
    action: 'Contrôler',
    details: 'Contrôler et remplacer selon le tableau.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    condition: 'Raccourcir l’intervalle en environnement poussiéreux ou humide.',
    professional: true,
    criticality: 'routine',
    sourcePages: 'PDF 244–245, 257–258 · Manuel 6-2/6-3, 6-15/6-16',
    diagramIds: ['248096']
  },
  {
    id: 'spark-plugs',
    title: 'Bougies',
    category: 'Allumage',
    action: 'Contrôler',
    details: 'Contrôler l’état, nettoyer et régler l’écartement 0,7–0,8 mm. Remplacer si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    professional: true,
    criticality: 'routine',
    sourcePages: 'PDF 244–245, 250–252 · Manuel 6-2/6-3, 6-8 à 6-10',
    diagramIds: ['248083']
  },
  {
    id: 'valve-clearance',
    title: 'Jeu aux soupapes',
    category: 'Moteur',
    action: 'Régler',
    details: 'Contrôler le fonctionnement et régler le jeu.',
    intervalKm: 25000,
    professional: true,
    criticality: 'important',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248080', '248081']
  },
  {
    id: 'timing-chain',
    title: 'Chaîne, patins et tendeur de distribution',
    category: 'Moteur',
    action: 'Contrôler',
    details: 'Contrôler chaîne et patins ; remplacer le tendeur selon le tableau.',
    intervalKm: 25000,
    professional: true,
    criticality: 'important',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248080']
  },
  {
    id: 'fuel-hoses',
    title: 'Durites du circuit carburant',
    category: 'Carburant',
    action: 'Remplacer',
    details: 'Contrôler défauts et fuites aux coupons. Remplacer dans tous les cas.',
    intervalMonths: 36,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248097']
  },
  {
    id: 'wheel-bearings',
    title: 'Roulements de roues',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler selon le tableau ; remplacement constructeur à 40 000 km.',
    intervalKm: 19000,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248093', '248094']
  },
  {
    id: 'fork-bearings',
    title: 'Coussinets de fourche',
    category: 'Partie-cycle',
    action: 'Remplacer',
    details: 'Contrôler aux coupons et remplacer à l’intervalle indiqué.',
    intervalKm: 25000,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248092']
  },
  {
    id: 'steering',
    title: 'Direction et roulements de direction',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler, régler et serrer au couple prescrit.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 246–247 · Manuel 6-4/6-5',
    diagramIds: ['248092', '248104']
  },
  {
    id: 'suspensions',
    title: 'Suspensions avant et arrière',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le fonctionnement et l’absence de fuites avant utilisation et aux coupons.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    criticality: 'safety',
    sourcePages: 'PDF 248–249 · Manuel 6-6/6-7',
    diagramIds: ['248092', '248101']
  },
  {
    id: 'tires-wheels',
    title: 'Pneus et roues',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler pression, usure, dommages, voile et état des rayons avant chaque utilisation.',
    condition: 'Avant chaque utilisation et tout long trajet ; mesurer la pression à froid.',
    criticality: 'safety',
    sourcePages: 'PDF 248–250, 259–261 · Manuel 6-6 à 6-8, 6-17 à 6-19',
    diagramIds: ['248093', '248094']
  },
  {
    id: 'controls-cables',
    title: 'Commandes, leviers, pédales et câbles',
    category: 'Commandes',
    action: 'Lubrifier',
    details: 'Contrôler fonctionnement et état ; régler les jeux et lubrifier les articulations.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    condition: 'Contrôle fonctionnel avant chaque départ.',
    criticality: 'safety',
    sourcePages: 'PDF 246–247, 266–269 · Manuel 6-4/6-5, 6-24 à 6-27',
    diagramIds: ['248105', '248106', '248108']
  },
  {
    id: 'stands',
    title: 'Béquilles et contacteur de béquille',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le fonctionnement et lubrifier les articulations si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    criticality: 'safety',
    sourcePages: 'PDF 248–249, 268–269 · Manuel 6-6/6-7, 6-26/6-27',
    diagramIds: ['248107']
  },
  {
    id: 'electrical',
    title: 'Feux, instruments, batterie et faisceau',
    category: 'Électricité',
    action: 'Contrôler',
    details: 'Contrôler feux, signaux, klaxon, interrupteurs, connexions batterie et faisceau.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    criticality: 'safety',
    sourcePages: 'PDF 248–249 · Manuel 6-6/6-7',
    diagramIds: ['248111', '248112', '248114']
  },
  {
    id: 'fasteners',
    title: 'Serrage de la partie-cycle',
    category: 'Partie-cycle',
    action: 'Serrer',
    details: 'Contrôler que tous les écrous, boulons et vis sont correctement serrés.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    professional: true,
    criticality: 'safety',
    sourcePages: 'PDF 250 · Manuel 6-8',
    diagramIds: ['248104']
  }
];

export const maintenanceAdvice: MaintenanceAdvice[] = [
  {
    id: 'adapt-frequency',
    category: 'Planification',
    title: 'Raccourcir les intervalles si l’usage est sévère',
    body: 'Les fréquences du tableau correspondent à une conduite normale. Le climat, le terrain, la poussière, l’humidité et l’usage peuvent imposer des contrôles plus rapprochés.',
    frequency: 'Selon l’usage',
    sourcePages: 'PDF 243 · Manuel 6-1'
  },
  {
    id: 'engine-off',
    category: 'Sécurité',
    title: 'Couper le moteur avant l’entretien',
    body: 'Sauf indication contraire, arrêter le moteur. Les pièces mobiles, éléments électriques, surfaces chaudes et gaz d’échappement peuvent causer des blessures graves.',
    frequency: 'À chaque intervention',
    warning: 'Laisser refroidir freins, moteur et échappement avant de les toucher.',
    sourcePages: 'PDF 243 · Manuel 6-1'
  },
  {
    id: 'oil-level',
    category: 'Moteur',
    title: 'Vérifier l’huile sur sol plat, moto droite',
    body: 'Faire chauffer quelques minutes, couper le moteur, attendre la stabilisation puis lire le hublot. Le niveau doit rester entre minimum et maximum.',
    frequency: 'Avant chaque départ · niveau tous les 500 km',
    warning: 'Si le témoin d’huile ne s’éteint pas malgré un niveau correct, couper immédiatement le moteur.',
    sourcePages: 'PDF 252–255 · Manuel 6-10 à 6-13'
  },
  {
    id: 'oil-quality',
    category: 'Moteur',
    title: 'Utiliser l’huile prescrite sans additif',
    body: 'Employer SAE 10W-50, API SJ / JASO MA2. Ne pas ajouter d’additif, ne pas utiliser d’huile diesel CD ni “Energy Conserving II”.',
    frequency: 'À chaque appoint ou vidange',
    sourcePages: 'PDF 253–255 · Manuel 6-11 à 6-13'
  },
  {
    id: 'coolant-cold',
    category: 'Refroidissement',
    title: 'Contrôler le liquide moteur froid',
    body: 'Lire le vase d’expansion moto droite. En dépannage seulement, utiliser de l’eau distillée ou douce puis rétablir rapidement le mélange antigel.',
    frequency: 'Avant départ et aux coupons',
    warning: 'Ne jamais retirer le bouchon du radiateur quand le moteur est chaud.',
    sourcePages: 'PDF 255–257 · Manuel 6-13 à 6-15'
  },
  {
    id: 'chain-clean',
    category: 'Transmission',
    title: 'Nettoyer la chaîne sans haute pression',
    body: 'Utiliser le produit indiqué par le manuel (« pétrole ») et une brosse douce, essuyer puis appliquer un lubrifiant spécial chaîne à joints toriques.',
    frequency: 'Tous les 500 km, après lavage ou pluie',
    warning: 'Pas de vapeur, jet haute pression ni solvant agressif : les joints toriques seraient endommagés.',
    sourcePages: 'PDF 264–266 · Manuel 6-22 à 6-24'
  },
  {
    id: 'chain-stop',
    category: 'Transmission',
    title: 'Arrêter la moto si la chaîne semble anormale',
    body: 'Bruits suspects, détente excessive ou fonctionnement irrégulier nécessitent un contrôle immédiat par un garage agréé.',
    frequency: 'Avant chaque départ',
    warning: 'Une chaîne en mauvais état ou mal réglée peut provoquer un accident.',
    sourcePages: 'PDF 264–265 · Manuel 6-22/6-23'
  },
  {
    id: 'brakes',
    category: 'Freinage',
    title: 'Surveiller niveau, fuites et usure',
    body: 'Contrôler le niveau des réservoirs à l’horizontale et les témoins d’usure des plaquettes. Une baisse progressive peut signaler une fuite ou l’usure.',
    frequency: 'Avant chaque départ et aux coupons',
    warning: 'Le liquide peut abîmer peinture et plastiques. Faire remplacer les plaquettes par paire.',
    sourcePages: 'PDF 261–264 · Manuel 6-19 à 6-22'
  },
  {
    id: 'tires-cold',
    category: 'Pneus',
    title: 'Mesurer la pression à froid',
    body: 'TRK 502 X : 220 kPa / 32 psi à l’avant et 250 kPa / 36 psi à l’arrière. Adapter la charge sans dépasser les limites du véhicule.',
    frequency: 'Avant chaque départ et long trajet',
    sourcePages: 'PDF 259–261, 465–468 · Manuel 6-17 à 6-19, 8-1 à 8-4'
  },
  {
    id: 'battery',
    category: 'Électricité',
    title: 'Protéger et recharger la batterie en stockage',
    body: 'La batterie est scellée. Garder les bornes propres et serrées. En immobilisation prolongée, la déposer, la charger et la conserver au frais et au sec.',
    frequency: 'Contrôle périodique et avant stockage',
    warning: 'Électrolyte corrosif et gaz explosifs : éloigner étincelles et flammes.',
    sourcePages: 'PDF 272–275 · Manuel 6-30 à 6-33'
  },
  {
    id: 'washing',
    category: 'Nettoyage',
    title: 'Laver sans attaquer joints et roulements',
    body: 'Éviter produits acides, solvants agressifs, éponges abrasives et jet haute pression sur roulements, joints, chaîne, instruments et connectique.',
    frequency: 'À chaque nettoyage',
    sourcePages: 'PDF 287–291 · Manuel 7-1 à 7-5'
  },
  {
    id: 'storage',
    category: 'Stockage',
    title: 'Préparer une immobilisation longue',
    body: 'Nettoyer la moto, traiter le carburant, lubrifier, protéger les cylindres, ajuster les pneus, isoler les roues du sol et couvrir avec une housse respirante.',
    frequency: 'Avant plusieurs semaines d’arrêt',
    sourcePages: 'PDF 291–293 · Manuel 7-5 à 7-7'
  }
];

export const periodicChecklist: PeriodicChecklistRow[] = [
  { number: 1, component: 'Huile moteur', operation: 'Niveau / vidange', cadence: 'Niveau tous les 500 km ; vidange aux coupons', professional: false, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 2, component: 'Filtre à huile', operation: 'Remplacement', cadence: 'Selon les coupons constructeur', professional: false, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 3, component: 'Filtre à essence', operation: 'Contrôle / remplacement', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 4, component: 'Filtre à air', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; plus souvent en zone poussiéreuse ou humide', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 5, component: 'Liquide de refroidissement', operation: 'Niveau / remplacement', cadence: 'Tous les 2 ans ou 13 000 km', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 6, component: 'Circuit de refroidissement', operation: 'Niveau et recherche de fuites', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 7, component: 'Bougies', operation: 'Contrôle, nettoyage, écartement / remplacement', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 8, component: 'Chaîne de transmission', operation: 'Tension, alignement, nettoyage et lubrification', cadence: 'Tous les 500 km, après lavage ou pluie', professional: false, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 9, component: 'Couronne', operation: 'Contrôle / lubrification', cadence: 'Aux coupons ; remplacer avec la chaîne', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 10, component: 'Pignon et rondelle d’arrêt', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; remplacer avec la chaîne', professional: true, sourcePages: 'PDF 244–245 · Manuel 6-2/6-3' },
  { number: 11, component: 'Durites de carburant', operation: 'Contrôle des défauts et fuites / remplacement', cadence: 'Aux coupons ; remplacement tous les 3 ans', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 12, component: 'Liquide de frein / embrayage', operation: 'Niveau / remplacement', cadence: 'Contrôle aux coupons ; remplacement tous les 2 ans', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 13, component: 'Freins avant et arrière', operation: 'Fonctionnement, niveau et fuites', cadence: 'Avant départ et selon les coupons constructeur', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 14, component: 'Plaquettes de frein', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; remplacer à la limite d’usure', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 15, component: 'Patin de glissement de chaîne', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; remplacer à la limite d’usure', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 16, component: 'Patin de guidage de chaîne', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; remplacer à la limite d’usure', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 17, component: 'Poignée et câble d’accélérateur', operation: 'Fonctionnement, jeu et lubrification', cadence: 'Avant départ et selon les coupons constructeur', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 18, component: 'Commande d’embrayage', operation: 'Contrôle / réglage', cadence: 'Avant départ et selon les coupons constructeur', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 19, component: 'Corps de papillon', operation: 'Contrôle / réglage', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 20, component: 'Jeu aux soupapes', operation: 'Contrôle / réglage', cadence: 'Tous les 25 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 21, component: 'Chaîne de distribution', operation: 'Contrôle / remplacement', cadence: 'Tous les 25 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 22, component: 'Patins de chaîne de distribution', operation: 'Contrôle / remplacement', cadence: 'Avec la chaîne et au plus tard tous les 25 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 23, component: 'Tendeur de chaîne de distribution', operation: 'Contrôle / remplacement', cadence: 'Avec la chaîne et au plus tard tous les 25 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 24, component: 'Frette et canot de direction', operation: 'Contrôle / réglage / serrage', cadence: 'Selon les coupons constructeur et contrôle annuel', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 25, component: 'Roulements de direction', operation: 'Contrôle', cadence: 'Tous les 19 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 26, component: 'Roulements de roues', operation: 'Contrôle / remplacement', cadence: 'Contrôle aux coupons ; remplacement à 40 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 27, component: 'Coussinets de fourche', operation: 'Contrôle / remplacement', cadence: 'Tous les 25 000 km', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 28, component: 'Bras oscillant', operation: 'Fonctionnement et jeu', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 246–247 · Manuel 6-4/6-5' },
  { number: 29, component: 'Suspension avant', operation: 'Fonctionnement et absence de fuites', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 30, component: 'Huile de suspension avant', operation: 'Contrôle / remplacement', cadence: 'Selon le tableau constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 31, component: 'Suspension arrière', operation: 'Fonctionnement et absence de fuites', cadence: 'Avant chaque utilisation et aux coupons', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 32, component: 'Roues', operation: 'Voile et dommages', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 33, component: 'Pneus', operation: 'Usure, dommages et pression', cadence: 'Avant chaque utilisation et aux coupons ; remplacer à la limite', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 34, component: 'Béquilles latérale et centrale', operation: 'Fonctionnement / lubrification', cadence: 'Selon les coupons constructeur', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 35, component: 'Contacteur de béquille latérale', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 36, component: 'Feux, signaux et interrupteurs', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur et contrôle annuel', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 37, component: 'Phare avant', operation: 'Fonctionnement / réglage', cadence: 'Aux coupons ; réglage à chaque changement d’assiette', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 38, component: 'Klaxon', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 39, component: 'Instruments', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 40, component: 'Branchements de batterie', operation: 'Contrôle fonctionnel et serrage', cadence: 'Selon les coupons constructeur', professional: false, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 41, component: 'Installation électrique', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 42, component: 'Interrupteur de démarrage', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 43, component: 'Électroventilateur', operation: 'Contrôle fonctionnel', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 44, component: 'Injection électronique', operation: 'Ralenti et synchronisation', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 45, component: 'Carburation / CO', operation: 'Contrôle / réglage', cadence: 'Tous les 13 000 km', professional: true, sourcePages: 'PDF 248–249 · Manuel 6-6/6-7' },
  { number: 46, component: 'Fixations de la partie-cycle', operation: 'Contrôle du serrage', cadence: 'À chaque coupon et contrôle annuel', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 47, component: 'Vis coupe-huile', operation: 'Contrôle du couple', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 48, component: 'Vis de couvercle d’embrayage', operation: 'Contrôle du couple', cadence: 'Selon les coupons constructeur', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 49, component: 'Catalyseur', operation: 'Défauts et fuites', cadence: 'Aux coupons ; remplacer seulement en cas de dysfonctionnement', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 50, component: 'Canister', operation: 'Défauts et fuites', cadence: 'Aux coupons ; remplacer seulement en cas de dysfonctionnement', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 51, component: 'Circuit frein / embrayage', operation: 'Défauts et fuites', cadence: 'Selon les coupons constructeur et contrôle annuel', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 52, component: 'Parties et câbles mobiles', operation: 'Contrôle / remplacement', cadence: 'Aux coupons ; remplacer si endommagé', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 53, component: 'Filtre d’aspiration d’huile', operation: 'Contrôle / remplacement', cadence: 'Selon le tableau constructeur', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' },
  { number: 54, component: 'Rayons de roues avant / arrière', operation: 'Contrôle et tension', cadence: 'Selon le tableau constructeur', professional: true, sourcePages: 'PDF 250 · Manuel 6-8' }
];
