export type MaintenanceAction = 'Contrôler' | 'Remplacer' | 'Régler' | 'Lubrifier' | 'Serrer';

export type MaintenanceItem = {
  id: string;
  title: string;
  category: string;
  action: MaintenanceAction;
  details: string;
  /** Intervalle entre deux passages, en kilomètres. */
  intervalKm?: number;
  /** Premier passage lorsqu'il diffère de `intervalKm`. */
  scheduleOffsetKm?: number;
  /** Première échéance ; une fois dépassée sans trace, l'application demande de la renseigner.
   *  Avec `intervalKm`, l'opération se répète ensuite ; sinon le passage est unique. */
  fixedKm?: number;
  intervalMonths?: number;
  /** Prévu à tous les coupons : noter un coupon vaut pour cette opération. */
  includedInCoupon?: boolean;
  condition?: string;
  professional?: boolean;
  criticality: 'safety' | 'important' | 'routine';
  /** Ce que le manuel d'atelier ajoute ou indique autrement, avec les pages de son PDF. */
  workshop?: { note: string; pages: number[] };
  /** Pages du PDF français, page principale en premier. Vide si seul le manuel d'atelier fait foi. */
  pages: number[];
  diagramIds: string[];
};

export type MaintenanceAdvice = {
  id: string;
  category: string;
  title: string;
  body: string;
  frequency: string;
  warning?: string;
  pages: number[];
};

export const preRideChecks = [
  { id: 'tires', label: 'Pneus', detail: 'À froid : 220 kPa avant, 250 kPa arrière' },
  { id: 'chain', label: 'Chaîne', detail: 'Jeu 10–15 mm, lubrification' },
  { id: 'fluids', label: 'Niveaux', detail: 'Huile, frein, refroidissement' },
  { id: 'lights', label: 'Éclairage', detail: 'Feux, clignotants, stop, klaxon' }
] as const;

// Synthèse du tableau constructeur (src/periodic-checklist.ts, PDF 245 à 250).
// Coupons à 1 000, 7 000, 13 000, 19 000 et 25 000 km, puis même pas de 6 000 km.
// tests/maintenance.test.ts vérifie que cette synthèse ne contredit pas le tableau.
// Le manuel d'atelier (PDF 41 à 44) complète ce plan. S'il diverge, l'échéance la plus courte est
// retenue et l'autre est citée dans `workshop`. Il demande aussi de reprendre, après 25 000 km,
// les coupons à partir de celui des 13 000 km, soit un cycle de 18 000 km.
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
    pages: [244, 245, 250],
    diagramIds: ['248117']
  },
  {
    id: 'engine-oil',
    title: 'Huile moteur',
    category: 'Moteur',
    action: 'Remplacer',
    details: 'Vidanger à chaque coupon, et au moins une fois par an. Contrôler le niveau tous les 500 km et avant chaque départ.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    criticality: 'important',
    pages: [245, 253, 254],
    diagramIds: ['248091', '248117']
  },
  {
    id: 'oil-filter',
    workshop: { note: 'Couple indiqué : 22 N·m, contre 18 N·m dans le manuel utilisateur.', pages: [42, 55] },
    title: 'Filtre à huile',
    category: 'Moteur',
    action: 'Remplacer',
    details: 'Remplacer la cartouche à chaque coupon, avec la vidange, et au moins une fois par an.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    criticality: 'important',
    pages: [245, 253],
    diagramIds: ['248091', '248117']
  },
  {
    id: 'chain-care',
    title: 'Chaîne de transmission',
    category: 'Transmission',
    action: 'Lubrifier',
    details: 'Contrôler le jeu (10 à 15 mm), l’alignement et l’état. Nettoyer et lubrifier.',
    intervalKm: 500,
    condition: 'Également après chaque lavage, pluie ou roulage sur chaussée mouillée.',
    includedInCoupon: true,
    criticality: 'safety',
    pages: [245, 264, 265, 266],
    diagramIds: ['248118', '248101']
  },
  {
    id: 'brake-fluid',
    title: 'Liquide de frein et d’embrayage',
    category: 'Freinage',
    action: 'Remplacer',
    details: 'Remplacer tous les 2 ans dans tous les cas, et au coupon des 25 000 km. Contrôler régulièrement le niveau et l’absence de fuite.',
    intervalKm: 25000,
    intervalMonths: 24,
    professional: true,
    criticality: 'safety',
    pages: [246, 244, 263, 264],
    diagramIds: ['248102']
  },
  {
    id: 'brake-hoses',
    workshop: { note: 'Même périodicité dans le manuel d’atelier.', pages: [41] },
    title: 'Durites de frein',
    category: 'Freinage',
    action: 'Remplacer',
    details: 'Remplacer tous les 4 ans, et immédiatement si elles sont craquelées ou endommagées.',
    intervalMonths: 48,
    professional: true,
    criticality: 'safety',
    pages: [244],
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
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [246, 262],
    diagramIds: ['248102']
  },
  {
    id: 'coolant',
    workshop: { note: 'Le manuel d’atelier indique 25 000 km ou 3 ans.', pages: [44] },
    title: 'Liquide de refroidissement',
    category: 'Refroidissement',
    action: 'Remplacer',
    details: 'Contrôler le niveau et les fuites. Remplacer au premier terme atteint.',
    intervalKm: 13000,
    intervalMonths: 24,
    professional: true,
    criticality: 'important',
    pages: [245, 255, 256],
    diagramIds: ['248103', '248087']
  },
  {
    id: 'air-filter',
    workshop: { note: 'Le manuel d’atelier ne le remplace qu’aux coupons des 13 000 et 25 000 km.', pages: [42] },
    title: 'Filtre à air',
    category: 'Admission',
    action: 'Remplacer',
    details: 'Remplacer l’élément à chaque coupon à partir de 7 000 km.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    condition: 'Plus souvent en environnement poussiéreux ou humide.',
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [245, 257],
    diagramIds: ['248096']
  },
  {
    id: 'fuel-filter',
    title: 'Filtre à essence',
    category: 'Carburant',
    action: 'Contrôler',
    details: 'Contrôler à chaque coupon à partir de 7 000 km.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    includedInCoupon: true,
    professional: true,
    criticality: 'routine',
    pages: [245],
    diagramIds: ['248097']
  },
  {
    id: 'fuel-filter-replace',
    workshop: { note: 'Remplacement à répéter tous les 18 000 km.', pages: [42] },
    title: 'Filtre à essence · remplacement',
    category: 'Carburant',
    action: 'Remplacer',
    details: 'Remplacement prévu au 4e coupon.',
    fixedKm: 19000,
    intervalKm: 18000,
    professional: true,
    criticality: 'important',
    pages: [245],
    diagramIds: ['248097']
  },
  {
    id: 'spark-plugs',
    title: 'Bougies',
    category: 'Allumage',
    action: 'Contrôler',
    details: 'Contrôler l’état, nettoyer et régler l’écartement à 0,7–0,8 mm.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'routine',
    pages: [245, 251],
    diagramIds: ['248083']
  },
  {
    id: 'spark-plugs-replace',
    workshop: { note: 'Reprise du cycle après 25 000 km. Autres valeurs indiquées : 12 N·m et 0,6 à 0,7 mm.', pages: [23, 41, 42, 59] },
    title: 'Bougies · remplacement',
    category: 'Allumage',
    action: 'Remplacer',
    details: 'Remplacement prévu au 4e coupon. Bougie spécifiée : NGK CR8E, serrée à 15 N·m.',
    fixedKm: 19000,
    intervalKm: 18000,
    professional: true,
    criticality: 'important',
    pages: [245, 251],
    diagramIds: ['248083']
  },
  {
    id: 'valve-clearance',
    workshop: { note: 'Le manuel d’atelier reprend le cycle à 13 000 km : le deuxième contrôle tombe à 43 000 km, et non à 50 000 km. Jeux à froid : 0,13 à 0,19 mm à l’admission, 0,19 à 0,25 mm à l’échappement.', pages: [24, 41, 42] },
    title: 'Jeu aux soupapes',
    category: 'Moteur',
    action: 'Régler',
    details: 'Contrôler le jeu à froid et le régler par pastilles.',
    intervalKm: 18000,
    scheduleOffsetKm: 25000,
    professional: true,
    criticality: 'important',
    pages: [247, 258],
    diagramIds: ['248080', '248081']
  },
  {
    id: 'timing-chain',
    workshop: { note: 'Le manuel d’atelier prévoit un remplacement complet tous les 48 000 km.', pages: [42] },
    title: 'Chaîne, patins et tendeur de distribution',
    category: 'Moteur',
    action: 'Contrôler',
    details: 'Contrôler la chaîne et les patins, remplacer le tendeur.',
    intervalKm: 25000,
    professional: true,
    criticality: 'important',
    pages: [247],
    diagramIds: ['248080']
  },
  {
    id: 'fuel-hoses',
    workshop: { note: 'Le manuel d’atelier indique 4 ans.', pages: [42] },
    title: 'Durites du circuit carburant',
    category: 'Carburant',
    action: 'Remplacer',
    details: 'Remplacer tous les 3 ans dans tous les cas, et au coupon des 25 000 km. Contrôler défauts et fuites aux coupons.',
    intervalKm: 25000,
    intervalMonths: 36,
    professional: true,
    criticality: 'safety',
    pages: [246],
    diagramIds: ['248097']
  },
  {
    id: 'wheel-bearings',
    title: 'Roulements de roues',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le jeu et la rotation des roues aux coupons des 13 000 et 25 000 km.',
    intervalKm: 12000,
    scheduleOffsetKm: 13000,
    professional: true,
    criticality: 'safety',
    pages: [247, 270],
    diagramIds: ['248093', '248094']
  },
  {
    id: 'wheel-bearings-replace',
    title: 'Roulements de roues · remplacement',
    category: 'Partie-cycle',
    action: 'Remplacer',
    details: 'Remplacer les roulements avant et arrière.',
    intervalKm: 40000,
    professional: true,
    criticality: 'safety',
    pages: [247],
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
    pages: [247],
    diagramIds: ['248092']
  },
  {
    id: 'fork-oil',
    title: 'Huile de fourche',
    category: 'Partie-cycle',
    action: 'Remplacer',
    details: 'Remplacement prévu au 3e coupon, contrôle au 4e.',
    fixedKm: 13000,
    professional: true,
    criticality: 'important',
    pages: [248],
    diagramIds: ['248092']
  },
  {
    id: 'steering',
    title: 'Serrage de la direction',
    category: 'Partie-cycle',
    action: 'Serrer',
    details: 'Contrôler le jeu et serrer au couple prescrit.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [247, 269, 270],
    diagramIds: ['248092', '248104']
  },
  {
    id: 'steering-bearings',
    workshop: { note: 'Le manuel d’atelier les contrôle à chaque coupon dès 7 000 km ; le manuel utilisateur, tous les 19 000 km.', pages: [43] },
    title: 'Roulements de direction',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler que les roulements n’ont ni jeu ni dommage. Lubrifier, et remplacer si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [247, 269],
    diagramIds: ['248092', '248104']
  },
  {
    id: 'suspensions',
    title: 'Suspensions avant et arrière',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le fonctionnement et l’absence de fuites aux coupons, et avant utilisation pour l’arrière.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [248, 269],
    diagramIds: ['248092', '248101']
  },
  {
    id: 'tires-wheels',
    title: 'Pneus et roues',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler pression, usure (1,6 mm minimum), dommages et voile.',
    condition: 'Avant chaque utilisation et tout long trajet ; mesurer la pression à froid.',
    criticality: 'safety',
    pages: [248, 258, 259],
    diagramIds: ['248093', '248094']
  },
  {
    id: 'spokes',
    title: 'Rayons de roues',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler la tension des rayons, un coupon sur deux.',
    intervalKm: 12000,
    scheduleOffsetKm: 1000,
    professional: true,
    criticality: 'safety',
    pages: [250],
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
    intervalMonths: 12,
    condition: 'Contrôle fonctionnel avant chaque départ.',
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [246, 258, 260, 266, 267],
    diagramIds: ['248108', '248105', '248106']
  },
  {
    id: 'stands',
    title: 'Béquilles et contacteur de béquille',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le fonctionnement et lubrifier les articulations si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [248, 268],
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
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [249],
    diagramIds: ['248114', '248111', '248112']
  },
  {
    id: 'fasteners',
    title: 'Serrage de la partie-cycle',
    category: 'Partie-cycle',
    action: 'Serrer',
    details: 'Contrôler que tous les écrous, boulons et vis sont correctement serrés.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [250],
    diagramIds: ['248104']
  },
  {
    id: 'timing-chain-replace',
    title: 'Chaîne, patins et tendeur de distribution · remplacement',
    category: 'Moteur',
    action: 'Remplacer',
    details: 'Remplacer la chaîne de distribution, avec ses patins et son tendeur.',
    intervalKm: 48000,
    professional: true,
    criticality: 'important',
    pages: [],
    diagramIds: ['248080'],
    workshop: { note: 'Seul le manuel d’atelier fixe cette échéance.', pages: [42] }
  },
  {
    id: 'oil-strainer',
    title: 'Crépine d’huile',
    category: 'Moteur',
    action: 'Contrôler',
    details: 'Contrôler et nettoyer le filtre d’aspiration d’huile. Le remplacer si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [250],
    diagramIds: ['248091'],
    workshop: { note: 'Le manuel d’atelier ne la prévoit qu’au coupon des 25 000 km.', pages: [42] }
  },
  {
    id: 'engine-cover-screws',
    title: 'Vis des couvercles moteur',
    category: 'Moteur',
    action: 'Serrer',
    details: 'Contrôler le couple des vis de couvercles, côté embrayage et côté alternateur.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [250],
    diagramIds: ['248086','248085'],
    workshop: { note: 'Couple indiqué pour les deux couvercles : 12 N·m.', pages: [43, 309, 335] }
  },
  {
    id: 'throttle-body',
    title: 'Corps de papillon',
    category: 'Admission',
    action: 'Contrôler',
    details: 'Contrôler, nettoyer et régler la synchronisation.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    includedInCoupon: true,
    professional: true,
    criticality: 'routine',
    pages: [247],
    diagramIds: ['248090'],
    workshop: { note: 'Le manuel d’atelier ne le prévoit qu’au coupon des 13 000 km.', pages: [42] }
  },
  {
    id: 'injection-diagnosis',
    title: 'Injection électronique',
    category: 'Admission',
    action: 'Contrôler',
    details: 'Contrôler le ralenti, puis lire les paramètres et la mémoire des défauts avec l’outil de diagnostic.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    intervalMonths: 12,
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [249],
    diagramIds: ['248090','248114'],
    workshop: { note: 'La lecture de la mémoire des défauts est prévue à chaque coupon.', pages: [44] }
  },
  {
    id: 'brake-seals',
    title: 'Pièces internes des freins',
    category: 'Freinage',
    action: 'Remplacer',
    details: 'Remplacer les pièces internes des maîtres-cylindres et des étriers, en même temps que le liquide.',
    intervalMonths: 24,
    professional: true,
    criticality: 'safety',
    pages: [],
    diagramIds: ['248102'],
    workshop: { note: 'Seul le manuel d’atelier fixe cette échéance.', pages: [41] }
  },
  {
    id: 'chain-sliders',
    title: 'Patins de chaîne et de bras oscillant',
    category: 'Transmission',
    action: 'Contrôler',
    details: 'Contrôler l’usure des patins de glissement et de guidage. Les remplacer à la limite.',
    intervalKm: 6000,
    scheduleOffsetKm: 1000,
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [246],
    diagramIds: ['248101'],
    workshop: { note: 'Le manuel d’atelier commence ce contrôle à 7 000 km.', pages: [43] }
  },
  {
    id: 'sprocket-dampers',
    title: 'Amortisseurs de couronne',
    category: 'Transmission',
    action: 'Contrôler',
    details: 'Contrôler les silentblocs entre la roue arrière et la couronne. Les remplacer s’ils sont usés.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    includedInCoupon: true,
    professional: true,
    criticality: 'important',
    pages: [],
    diagramIds: ['248094'],
    workshop: { note: 'Seul le manuel d’atelier prévoit ce contrôle.', pages: [44] }
  },
  {
    id: 'swingarm-bearings',
    title: 'Bras oscillant et ses roulements',
    category: 'Partie-cycle',
    action: 'Contrôler',
    details: 'Contrôler le jeu et le serrage de l’axe. Lubrifier, et remplacer les roulements si nécessaire.',
    intervalKm: 6000,
    scheduleOffsetKm: 7000,
    includedInCoupon: true,
    professional: true,
    criticality: 'safety',
    pages: [247],
    diagramIds: ['248101'],
    workshop: { note: 'Même périodicité dans le manuel d’atelier.', pages: [43] }
  }
];

export const maintenanceAdvice: MaintenanceAdvice[] = [
  {
    id: 'adapt-frequency',
    category: 'Planification',
    title: 'Raccourcir les intervalles si l’usage est sévère',
    body: 'Les fréquences du tableau correspondent à une conduite normale. Le climat, le terrain, la poussière, l’humidité et l’usage peuvent imposer des contrôles plus rapprochés.',
    frequency: 'Selon l’usage',
    pages: [243]
  },
  {
    id: 'engine-off',
    category: 'Sécurité',
    title: 'Couper le moteur avant l’entretien',
    body: 'Sauf indication contraire, arrêter le moteur. Les pièces mobiles, éléments électriques, surfaces chaudes et gaz d’échappement peuvent causer des blessures graves.',
    frequency: 'À chaque intervention',
    warning: 'Laisser refroidir freins, moteur et échappement avant de les toucher.',
    pages: [243]
  },
  {
    id: 'oil-level',
    category: 'Moteur',
    title: 'Vérifier l’huile sur sol plat, moto droite',
    body: 'Faire chauffer quelques minutes, couper le moteur, attendre la stabilisation puis lire le hublot. Le niveau doit rester entre minimum et maximum.',
    frequency: 'Avant chaque départ · niveau tous les 500 km',
    warning: 'Si le témoin d’huile ne s’éteint pas malgré un niveau correct, couper immédiatement le moteur.',
    pages: [252,254]
  },
  {
    id: 'oil-quality',
    category: 'Moteur',
    title: 'Utiliser l’huile prescrite sans additif',
    body: 'Employer SAE 10W-50, API SJ / JASO MA2. Ne pas ajouter d’additif, ne pas utiliser d’huile diesel CD ni “Energy Conserving II”.',
    frequency: 'À chaque appoint ou vidange',
    pages: [254]
  },
  {
    id: 'coolant-cold',
    category: 'Refroidissement',
    title: 'Contrôler le liquide moteur froid',
    body: 'Lire le vase d’expansion moto droite. En dépannage seulement, utiliser de l’eau distillée ou douce puis rétablir rapidement le mélange antigel.',
    frequency: 'Avant départ et aux coupons',
    warning: 'Ne jamais retirer le bouchon du radiateur quand le moteur est chaud.',
    pages: [255]
  },
  {
    id: 'chain-clean',
    category: 'Transmission',
    title: 'Nettoyer la chaîne sans haute pression',
    body: 'Utiliser le produit indiqué par le manuel (« pétrole ») et une brosse douce, essuyer puis appliquer un lubrifiant spécial chaîne à joints toriques.',
    frequency: 'Tous les 500 km, après lavage ou pluie',
    warning: 'Pas de vapeur, jet haute pression ni solvant agressif : les joints toriques seraient endommagés.',
    pages: [265,266]
  },
  {
    id: 'chain-stop',
    category: 'Transmission',
    title: 'Arrêter la moto si la chaîne semble anormale',
    body: 'Bruits suspects, détente excessive ou fonctionnement irrégulier nécessitent un contrôle immédiat par un garage agréé.',
    frequency: 'Avant chaque départ',
    warning: 'Une chaîne en mauvais état ou mal réglée peut provoquer un accident.',
    pages: [264]
  },
  {
    id: 'brakes',
    category: 'Freinage',
    title: 'Surveiller niveau, fuites et usure',
    body: 'Contrôler le niveau des réservoirs à l’horizontale et les témoins d’usure des plaquettes. Une baisse progressive peut signaler une fuite ou l’usure.',
    frequency: 'Avant chaque départ et aux coupons',
    warning: 'Le liquide peut abîmer peinture et plastiques. Faire remplacer les plaquettes par paire.',
    pages: [262,263]
  },
  {
    id: 'tires-cold',
    category: 'Pneus',
    title: 'Mesurer la pression à froid',
    body: 'TRK 502 X : 220 kPa / 32 psi à l’avant et 250 kPa / 36 psi à l’arrière. Adapter la charge sans dépasser les limites du véhicule.',
    frequency: 'Avant chaque départ et long trajet',
    pages: [258,259]
  },
  {
    id: 'battery',
    category: 'Électricité',
    title: 'Protéger et recharger la batterie en stockage',
    body: 'La batterie est scellée. Garder les bornes propres et serrées. En immobilisation prolongée, la déposer, la charger et la conserver au frais et au sec.',
    frequency: 'Contrôle périodique et avant stockage',
    warning: 'Électrolyte corrosif et gaz explosifs : éloigner étincelles et flammes.',
    pages: [270,271]
  },
  {
    id: 'washing',
    category: 'Nettoyage',
    title: 'Laver sans attaquer joints et roulements',
    body: 'Éviter produits acides, solvants agressifs, éponges abrasives et jet haute pression sur roulements, joints, chaîne, instruments et connectique.',
    frequency: 'À chaque nettoyage',
    pages: [277,278]
  },
  {
    id: 'storage',
    category: 'Stockage',
    title: 'Préparer une immobilisation longue',
    body: 'Nettoyer la moto, traiter le carburant, lubrifier, protéger les cylindres, ajuster les pneus, isoler les roues du sol et couvrir avec une housse respirante.',
    frequency: 'Avant plusieurs semaines d’arrêt',
    pages: [279,280]
  },
  {
    id: 'chain-tension',
    category: 'Transmission',
    title: 'Mesurer puis régler la tension de la chaîne',
    body: 'Moteur arrêté, moto sur la béquille arrière et au point mort : la flèche doit être de 10 à 15 mm. Pour régler, desserrer l’écrou d’axe et les contre-écrous, tourner les deux vis d’autant de chaque côté, puis resserrer l’axe à 100 N·m et les contre-écrous à 20 N·m.',
    frequency: 'Avant chaque départ',
    warning: 'Une chaîne trop tendue ou trop lâche peut patiner ou rompre. La distance doit être identique à gauche et à droite.',
    pages: [264, 265]
  },
  {
    id: 'oil-change',
    category: 'Moteur',
    title: 'Vidanger l’huile et changer la cartouche',
    body: 'Moteur chauffé quelques minutes puis coupé, moto droite : retirer le bouchon de remplissage, la vis de vidange et son joint. Huiler le joint torique de la cartouche neuve et la serrer à 18 N·m. Remettre la vis avec un joint neuf à 22 N·m. Verser 2,9 L, ou 3,0 L avec changement du filtre, puis contrôler les fuites et le niveau.',
    frequency: 'À chaque coupon et une fois par an',
    warning: 'L’huile vidangée est chaude. Aucun objet ni saleté ne doit entrer dans le carter.',
    pages: [253, 254]
  },
  {
    id: 'brake-feel',
    category: 'Freinage',
    title: 'Ne pas rouler avec un levier de frein mou',
    body: 'La garde à l’extrémité du levier de frein doit être nulle. Une sensation de mollesse peut signaler de l’air dans le circuit.',
    frequency: 'Avant chaque départ',
    warning: 'Dans ce cas, faire purger le circuit par un concessionnaire avant d’utiliser la moto.',
    pages: [261]
  },
  {
    id: 'fuses',
    category: 'Électricité',
    title: 'Remplacer un fusible grillé',
    body: 'Les fusibles sont sous la selle du pilote. Couper le contact, poser un fusible neuf de même calibre, puis remettre le contact pour vérifier.',
    frequency: 'En cas de panne électrique',
    warning: 'Jamais de calibre supérieur : risque d’incendie. Si le fusible neuf grille aussitôt, faire contrôler l’installation.',
    pages: [272]
  },
  {
    id: 'no-start',
    category: 'Panne',
    title: 'Problème de démarrage du moteur',
    body: 'Suivre l’ordre du manuel. 1. Carburant : vérifier le niveau. 2. Batterie : si le démarreur tourne lentement, contrôler les câbles et la faire recharger. 3. Allumage : déposer les bougies ; humides, les essuyer et régler l’écartement ou les remplacer ; sèches, faire contrôler la moto. 4. Compression : sans compression, faire contrôler la moto.',
    frequency: 'En cas de panne',
    warning: 'Pas de flamme ni d’étincelle près du circuit de carburant.',
    pages: [274, 275]
  },
  {
    id: 'overheating',
    category: 'Panne',
    title: 'Surchauffe du moteur',
    body: 'Attendre que le moteur ait refroidi, puis contrôler le niveau du vase d’expansion et du radiateur. Niveau bas : chercher une fuite, puis faire l’appoint. Niveau correct : redémarrer, et faire contrôler le circuit si le moteur surchauffe encore.',
    frequency: 'En cas de surchauffe',
    warning: 'Ne jamais ouvrir le bouchon du radiateur à chaud : le liquide sous pression provoque de graves brûlures.',
    pages: [276]
  }
];
