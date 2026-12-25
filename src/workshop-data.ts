// Valeurs relevées dans le manuel d'atelier TRK 502 / TRK 502 X (EN V4, 408 pages), chacune relue
// sur l'image de sa page. Le document n'est pas distribué avec l'application : seules des valeurs
// reformulées sont reprises, avec leur page. En cas de doute ou de désaccord avec le manuel
// utilisateur, `caution` le dit ; aucune valeur n'est corrigée ni choisie en silence.

export type WorkshopKind = 'torque' | 'limit' | 'tool';

export type WorkshopRecord = {
  kind: WorkshopKind;
  label: string;
  value: string;
  caution?: string;
  /** Pages du PDF d'atelier. */
  pages: number[];
  diagramIds: string[];
};

/** Première page PDF de chaque chapitre, avec sa numérotation imprimée ; le dernier porte « ELE. ». */
const chapterStarts: [string, number][] = [['ELE', 345], ['5', 254], ['4', 95], ['3', 37], ['2', 19], ['1', 6]];

export function workshopPage(pdfPage: number) {
  const [chapter, start] = chapterStarts.find(([, first]) => pdfPage >= first) ?? ['1', 6];
  return `${chapter}-${pdfPage - start + 1}`;
}

export function workshopSourceLabel(pages: readonly number[]) {
  const sorted = [...pages].sort((a, b) => a - b);
  return `Atelier ${sorted.map(workshopPage).join(', ')} · PDF p. ${sorted.join(', ')}`;
}

const list =
  (kind: WorkshopKind) =>
  (label: string, value: string, pages: number[], diagramIds: string[], caution?: string): WorkshopRecord => ({
    kind, label, value, pages, diagramIds, ...(caution ? { caution } : {})
  });
const torque = list('torque');
const limit = list('limit');
const tool = list('tool');

const threadlock = 'avec frein-filet moyen';

export const workshopRecords: WorkshopRecord[] = [
  // ------------------------------------------------------------ Lubrification
  torque('Bouchon magnétique de vidange', '22 N·m, joint cuivre neuf', [54], ['248091'], 'La page 312 donne 25 N·m après dépose du carter. Le manuel utilisateur indique aussi 22 N·m.'),
  torque('Cartouche du filtre à huile', '22 N·m, joint huilé', [55], ['248091', '248117'], 'Le manuel utilisateur indique 18 N·m.'),
  limit('Quantité d’huile à la vidange', '3 L sans filtre ; 3,2 L avec filtre', [22, 54], ['248091', '248117'], 'Le manuel utilisateur indique 2,9 L et 3,0 L. Le niveau au hublot tranche.'),
  torque('Vis du carter d’huile', 'Valeur à confirmer', [312], ['248086', '248091'], 'Le manuel imprime 0,6 N·m, ce qui paraît trop faible pour ces vis. Demander la valeur à un concessionnaire.'),
  torque('Pompe à huile, vis de fixation', '12 N·m', [317], ['248091']),
  torque('Pompe à huile, vis du pignon', '7 N·m', [317], ['248091']),
  limit('Pompe à huile, jeu entre rotors', '0,15 mm ; maximum 0,25 mm', [22, 316], ['248091']),
  limit('Pompe à huile, jeu du rotor extérieur dans le corps', '0,06 à 0,09 mm ; maximum 0,2 mm', [22, 316], ['248091']),
  torque('Échangeur eau-huile, vis spéciale', '60 N·m', [355], ['248084']),
  torque('Échangeur eau-huile, couvercle', '25 N·m', [355], ['248084']),
  tool('Clé à cartouche de filtre à huile', 'Outil courant', [16], ['248091']),

  // ------------------------------------------------------------ Allumage, culasse, distribution
  torque('Bougies', '12 N·m, filets à la graisse cuivre', [59, 259], ['248083', '248081', '248080'], 'Le manuel utilisateur indique 15 N·m.'),
  limit('Écartement des électrodes de bougie', '0,6 à 0,7 mm', [23], ['248083', '248081', '248080'], 'Le manuel utilisateur indique 0,7 à 0,8 mm.'),
  torque('Support de bobine', '10 N·m', [59, 259], ['248080', '248083']),
  torque('Cache d’arbres à cames (couvre-culasse)', '12 N·m, embouts caoutchouc à renouveler', [261], ['248080']),
  torque('Tendeur de chaîne de distribution, fixation', '10 N·m', [263], ['248080']),
  torque('Tendeur de chaîne de distribution, vis centrale', '8 N·m', [263], ['248080']),
  torque('Paliers d’arbre à cames, échappement', '13 N·m, vis à la graisse cuivre', [266], ['248080', '248081']),
  torque('Paliers d’arbre à cames, admission', '10 à 13 N·m, vis à la graisse cuivre', [267], ['248080', '248081']),
  limit('Jeu aux soupapes à froid', 'Admission 0,13 à 0,19 mm ; échappement 0,19 à 0,25 mm', [24, 272], ['248080', '248081']),
  limit('Hauteur de came', 'Admission 32,2 mm ; échappement 31,9 mm', [23, 265], ['248080']),
  limit('Faux-rond d’arbre à cames', '0,05 mm maximum', [265], ['248080'], 'La page 23 indique 0,04 mm.'),
  torque('Vis de culasse', 'Six vis principales : 12,5, puis 25, puis 55 N·m, en croix, à la graisse cuivre', [285], ['248081']),
  torque('Vis latérales de culasse', '12 N·m, après les vis principales', [285], ['248081']),
  limit('Planéité de culasse', '0,03 mm maximum', [23], ['248081']),
  limit('Largeur des sièges de soupape', 'Admission 1,0 à 1,1 mm ; échappement 0,9 à 1,1 mm', [280], ['248081']),
  limit('Longueur libre des ressorts de soupape', 'Admission 38,8 à 37,3 mm ; échappement 41,6 à 40,1 mm', [282], ['248081']),
  limit('Jeu soupape-guide', 'Admission 0,05 à 0,075 mm ; échappement 0,04 à 0,065 mm', [24], ['248081']),
  tool('Comparateur de calage au point mort haut', 'Code R180197022000', [16, 266, 267], ['248080']),
  tool('Blocage du tendeur de distribution', 'Code 0320097046001', [16, 263], ['248080']),
  tool('Compresseur de ressorts de soupape', 'Code 0320097050000', [16], ['248081']),
  tool('Pose des joints de queue de soupape', 'Code R180197025000', [15], ['248081']),

  // ------------------------------------------------------------ Bas moteur
  torque('Bielles', '25 N·m, vis neuves à chaque montage', [298, 303], ['248082']),
  limit('Jeu latéral des têtes de bielle', '0,10 à 0,25 mm', [303], ['248082']),
  limit('Alésage des cylindres', '69,00 à 69,01 mm ; limite 69,02 mm', [24], ['248082', '248084']),
  limit('Jeu latéral des segments', 'Feu 0,04 à 0,08 mm ; second 0,05 à 0,09 mm', [290], ['248082']),
  limit('Alésage d’axe de piston', '17,000 à 17,006 mm', [289], ['248082']),
  torque('Demi-carters, vis M10', '12, puis 24, puis 45 N·m, frein-filet fort', [328], ['248084']),
  torque('Demi-carters, vis M8', '12, puis 30 N·m, frein-filet fort', [328], ['248084']),
  torque('Demi-carters, vis M6', '10, puis 12 N·m, frein-filet fort', [328], ['248084']),

  // ------------------------------------------------------------ Embrayage et boîte
  torque('Écrou central d’embrayage', '105 N·m, puis rabattre l’écrou', [309], ['248088'], 'Le texte attribue cette valeur aux vis des ressorts, mais la figure montre l’écrou central. Ne pas l’appliquer aux vis des ressorts.'),
  torque('Couvercle d’embrayage', '12 N·m', [309], ['248086', '248088']),
  limit('Épaisseur des disques garnis', '2,7 mm ± 0,05', [307], ['248088'], 'La page 26 donne 2,8 mm et 3 mm pour les disques neufs.'),
  limit('Voile des disques lisses', '0,1 mm maximum', [308], ['248088'], 'La page 26 indique 0,05 mm.'),
  limit('Longueur libre des ressorts d’embrayage', '40 mm', [26], ['248088']),
  limit('Garde au levier d’embrayage', '20 à 25 mm', [51], ['248108', '248088'], 'Le manuel utilisateur indique 10 mm, et la page 26 du manuel d’atelier 2 à 3 mm.'),
  tool('Blocage de la noix d’embrayage', 'Code 0320097047000', [15], ['248088']),
  tool('Douille à créneaux pour l’écrou d’embrayage', 'Code 03200097052000', [16, 309], ['248088']),
  tool('Clé dentée pour cloche d’embrayage, vilebrequin et arbre d’équilibrage', 'Code 03200097053000', [17, 309, 328], ['248088', '248082']),
  torque('Écrou du pignon d’arbre d’équilibrage', '90 à 100 N·m, repères de calage alignés', [327, 328], ['248082']),
  torque('Écrou du pignon de vilebrequin', '115 à 125 N·m, repères de calage alignés', [327, 328], ['248082']),
  torque('Barillet de sélection, vis et plaque', '12 N·m, frein-filet 243 sur la vis centrale', [323, 324], ['248089']),
  limit('Épaisseur des fourchettes de boîte', '5,85 mm ± 0,05', [325], ['248089']),
  tool('Montage du barillet de sélection', 'Code 0320097051000', [15, 323], ['248089']),
  torque('Capteur de point mort', 'Valeur à confirmer, frein-filet 243', [319], ['248084'], 'Le manuel imprime 0,6 N·m, ce qui paraît trop faible. Demander la valeur à un concessionnaire.'),
  torque('Levier de sélecteur', '10 N·m, articulation graissée', [196], ['248105', '248089']),

  // ------------------------------------------------------------ Démarrage, alternateur
  torque('Écrou de volant moteur', '90 N·m', [335], ['248083', '248082']),
  torque('Couvercle d’alternateur', '12 N·m, joint neuf s’il est abîmé', [335], ['248085']),
  torque('Roue libre de démarreur', '35 N·m, frein-filet 243', [334], ['248083']),
  torque('Démarreur', '12 N·m, frein-filet 243', [331], ['248083']),
  torque('Capteur de phase', '12 N·m', [340], ['248085']),
  limit('Résistance du capteur de phase', '550 Ω ± 50 à 20 °C', [365], ['248085', '248114']),
  limit('Résistance du stator', '0,18 Ω ± 0,01 à 25 °C entre deux fils noirs', [390], ['248083', '248114']),
  limit('Balais de démarreur', '10 mm neufs ; 5 mm minimum', [398], ['248083']),
  tool('Extracteur de volant et de son couvercle', 'Code 0320097045000', [15, 16], ['248083', '248085']),
  tool('Maintien du volant pendant le serrage', 'Code 0320097044000', [17], ['248083']),
  tool('Clé du bouchon de couvercle d’alternateur', 'Code 0320097043000', [17], ['248085']),

  // ------------------------------------------------------------ Refroidissement, carburant, échappement
  torque('Pompe à eau', '12 N·m, frein-filet 242', [349], ['248087']),
  torque('Boîtier de thermostat', '12 N·m, frein-filet 242', [351], ['248081']),
  torque('Collecteur d’eau', '12 N·m, frein-filet 242', [353], ['248103', '248087']),
  torque('Radiateur', '10 N·m, colliers neufs', [359], ['248103']),
  limit('Thermostat', 'S’ouvre à 75 °C ; ouverture de 7 mm à 90 °C', [350], ['248081', '248103']),
  torque('Réservoir de carburant', '10 N·m', [227], ['248097']),
  torque('Pompe à carburant', `10 N·m, ${threadlock}`, [232], ['248097']),
  torque('Jauge de carburant', `10 N·m, ${threadlock}`, [234], ['248097']),
  limit('Pression de carburant', '3,5 bar', [396], ['248097', '248090'], 'La page 26 indique 250 kPa, soit 2,5 bar.'),
  limit('Jeu de la poignée des gaz', '2 à 3 mm', [49], ['248090', '248108'], 'Le manuel utilisateur indique 3 à 5 mm.'),
  torque('Écrous d’échappement sur la culasse', '22 N·m, à la graisse cuivre', [200], ['248095', '248081']),
  torque('Vis de fixation de l’échappement', '12 N·m', [200], ['248095']),

  // ------------------------------------------------------------ Roues et transmission
  torque('Axe de roue avant', '60 N·m, axe graissé', [105], ['248093', '248092']),
  torque('Vis de blocage de l’axe avant', '10 N·m', [105], ['248093', '248092']),
  torque('Disque de frein avant', `22 N·m, en croix et en plusieurs passes, ${threadlock}`, [101], ['248093', '248102']),
  torque('Axe de roue arrière', '80 N·m, axe graissé', [68, 114], ['248094', '248101', '248118'], 'Le manuel utilisateur indique 100 N·m.'),
  torque('Écrous de couronne', '45 N·m, en croix et en plusieurs passes', [112], ['248094', '248118']),
  torque('Disque de frein arrière', `10 N·m, en croix, ${threadlock}`, [113], ['248094', '248102']),
  torque('Cache-pignon', '8 N·m', [253], ['248085', '248118']),
  limit('Tension de chaîne', '10 à 15 mm au point le plus tendu', [68], ['248118', '248101', '248094']),
  limit('Usure de la couronne', 'À remplacer si une dent a perdu plus du quart', [112], ['248094', '248118']),
  limit('Voile de roue avant', '0,50 mm maximum, radial et latéral', [103], ['248093']),
  limit('Voile de roue arrière', '0,50 mm maximum, radial et latéral', [110], ['248094']),
  limit('Faux-rond d’axe de roue', '0,1 mm ; limite 0,2 mm', [103], ['248093', '248094']),
  limit('Distance du capteur ABS', '0,50 à 1,00 mm, non réglable', [126], ['248093', '248094', '248102']),

  // ------------------------------------------------------------ Freinage
  torque('Étriers avant', '50 N·m', [105, 136], ['248102', '248093', '248092']),
  torque('Étrier arrière', '22 N·m', [64, 114, 116, 137], ['248102', '248094']),
  torque('Raccord de durite, étrier avant', '18 N·m', [136], ['248102'], 'La page 67 donne 25 N·m pour les raccords de durite, sans distinguer l’avant de l’arrière.'),
  torque('Raccord de durite, étrier arrière', '15 N·m', [138], ['248102'], 'La page 67 donne 25 N·m pour ce raccord.'),
  torque('Maître-cylindre avant, bride', '8 à 10 N·m, vis du haut en premier', [122, 155], ['248102', '248108'], 'La page 122 indique 10 N·m et la page 155, 8 N·m.'),
  torque('Maître-cylindre avant, raccord de durite', '26 N·m', [122], ['248102']),
  torque('Levier de frein avant', '7 N·m', [122], ['248102', '248108']),
  torque('Contacteur de frein avant', '1,5 N·m', [122], ['248102', '248108']),
  torque('Maître-cylindre arrière', '12 N·m, fixation et contacteur', [123], ['248102']),
  torque('Bloc ABS, fixation', '10 N·m', [131], ['248102']),
  torque('Bloc ABS, raccords de tubes', '18 N·m', [131], ['248102']),
  limit('Garniture des plaquettes', '1 mm minimum, avant et arrière', [66, 116], ['248102']),
  limit('Épaisseur du disque avant', '4 mm neuf ; minimum 4,0 mm', [28], ['248093', '248102'], 'Le manuel donne la même cote pour le neuf et la limite. Se fier à la valeur gravée sur le disque.'),
  limit('Épaisseur du disque arrière', '5 mm neuf ; minimum 4,5 mm', [28], ['248094', '248102']),
  limit('Voile de disque', '0,35 mm maximum', [102], ['248093', '248094', '248102'], 'La page 28 est plus stricte : 0,10 mm à l’avant et 0,15 mm à l’arrière.'),

  // ------------------------------------------------------------ Direction et suspensions
  torque('Écrou à créneaux de direction', '15 à 16 N·m', [71, 159], ['248092', '248104'], 'La page 72 donne 60 N·m puis 15 N·m, dans un autre ordre. La direction doit tourner sans jeu ni point dur.'),
  torque('Bouchon de colonne de direction', '60 N·m', [159], ['248092', '248104']),
  torque('Té supérieur de fourche', '22 N·m', [149, 159], ['248092']),
  torque('Té inférieur de fourche', '10 N·m, en trois passes', [149], ['248092']),
  torque('Fourche, vis de la cartouche', '50 N·m, clé Allen de 8 mm', [147], ['248092']),
  torque('Fourche, bouchon et écrou de tige', '20 N·m', [148], ['248092']),
  limit('Huile de fourche', 'SAE 7,5 ; 770 cm³ par tube ; niveau à 95 mm, tube comprimé et sans ressort', [29], ['248092']),
  limit('Longueur des ressorts de fourche', '295 mm', [29, 145], ['248092']),
  torque('Amortisseur arrière, haut et bas', '80 N·m, axes graissés', [164], ['248101']),
  limit('Précharge de l’amortisseur', '0 à 10 mm', [30, 74], ['248101']),
  tool('Douille à créneaux pour l’écrou de direction', 'Code R180297129000', [18, 71, 72, 159], ['248092']),
  tool('Extracteur de roulements de bras oscillant', 'Outil courant', [18], ['248101']),

  // ------------------------------------------------------------ Partie-cycle et habillage
  torque('Pontets de guidon', '22 N·m', [155], ['248108', '248092']),
  torque('Commande d’embrayage au guidon', '10 N·m', [155], ['248108']),
  torque('Protections moteur', 'M10 : 45 N·m ; M8 : 22 N·m ; M6 : 10 N·m', [170], ['248104']),
  torque('Boucle arrière du cadre', '25 N·m', [177], ['248104']),
  torque('Béquille latérale', `45 N·m, ${threadlock}`, [186], ['248107']),
  torque('Supports de repose-pieds avant', `25 N·m, ${threadlock}`, [192, 194], ['248105']),
  torque('Tringle de pédale de frein', `12 N·m, ${threadlock}`, [192], ['248105']),
  torque('Supports de repose-pieds arrière', `25 N·m, ${threadlock}`, [188], ['248106', '248115']),
  torque('Garde-boue arrière', '10 N·m', [206], ['248101']),
  torque('Carter de chaîne supérieur', `10 N·m, ${threadlock}`, [208], ['248101']),
  torque('Selles', '10 N·m', [210], ['248110']),
  torque('Poignées arrière', '10 N·m', [247], ['248110']),
  torque('Phare', '10 N·m', [89], ['248112', '248109'])
];

/** Repli par diamètre quand aucun couple particulier n'est donné, filets propres et secs (page 35). */
export const generalTorques: readonly (readonly [string, string])[] = [
  ['M4', '2,3 N·m'], ['M5', '4,5 N·m'], ['M6', '10 N·m'], ['M8', '25 N·m'], ['M10', '45 N·m'],
  ['M12', '80 N·m'], ['M14', '130 N·m'], ['M16', '200 N·m'], ['M18', '240 N·m']
];
export const generalTorquePages = [35];

export function workshopRecordsFor(diagramId: string) {
  return workshopRecords.filter((record) => record.diagramIds.includes(diagramId));
}

/** Valeurs du manuel utilisateur (libellés de `manualSummary`) que le manuel d'atelier contredit. */
export const manualDivergences: Record<string, { value: string; pages: number[] }> = {
  'Écrou d’axe de roue arrière': { value: '80 N·m', pages: [68, 114] },
  'Cartouche du filtre à huile': { value: '22 N·m', pages: [55] },
  'Serrage des bougies': { value: '12 N·m', pages: [59, 259] },
  Bougies: { value: 'écartement 0,6 à 0,7 mm', pages: [23] },
  'Quantité d’huile': { value: '3 L à la vidange, 3,2 L avec filtre', pages: [54] },
  'Garde du levier d’embrayage': { value: '20 à 25 mm', pages: [51] },
  'Garde de la poignée des gaz': { value: '2 à 3 mm', pages: [49] }
};
