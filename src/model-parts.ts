// Pièces identifiables des modèles 3D construits par script (scripts/build-*.mjs).
// Les clés sont les repères du catalogue ; chaque pièce du GLB porte le sien.
import { drawnParts } from './drawn-parts.ts';
import { generalTorques, workshopRecords, type WorkshopRecord } from './workshop-data.ts';

export type ModelPart = {
  name: string;
  /** Rôle, place dans l'empilage ou écart entre les sources. */
  note?: string;
  /** Libellés de `workshopRecords` propres à cette pièce. */
  records?: string[];
  /** Filetage : donne le couple général quand le manuel n'en fixe pas. */
  thread?: string;
  /** Ensemble vendu complet : repères qui le composent. */
  members?: string[];
  /** Repère visible sur le dessin mais absent de la liste de pièces du catalogue. */
  unlisted?: true;
  /** Repère de la liste absent du dessin : aucune forme dans le modèle. */
  undrawn?: true;
};

export const modelParts: Record<string, Record<string, ModelPart>> = {
  ...drawnParts,
  '248088': {
    '1': { name: 'Bague de guidage', note: 'Se glisse dans le roulement à aiguilles et porte la cloche.' },
    '2': {
      name: 'Cloche d’embrayage',
      note: '82 dents, entraînées par les 44 dents du vilebrequin.',
      records: ['Clé dentée pour cloche d’embrayage, vilebrequin et arbre d’équilibrage']
    },
    '3': { name: 'Roulement à aiguilles', note: 'Logé dans le moyeu de la cloche.' },
    '4': { name: 'Entretoise', note: 'Première sur l’arbre, collerette côté moteur.' },
    '5': { name: 'Pignon de pompe à huile', note: 'Se monte avec sa chaîne ; ses ergots s’engagent derrière la cloche.' },
    '6': { name: 'Rondelle de cloche', note: 'Entre la cloche et la noix.' },
    '7': { name: 'Roulement de butée', note: 'Dernière pièce posée avant le couvercle.' },
    '8': { name: 'Plateau de pression', note: 'Serre les disques contre la noix.' },
    '9': { name: 'Disque garni', note: 'Languettes dans la cloche. Sept disques garnis en comptant le n° 16.', records: ['Épaisseur des disques garnis'] },
    '10': {
      name: 'Disque lisse',
      note: '1,6 mm d’épaisseur. Le tableau du manuel (p. 26) en annonce 7, son dessin (p. 304) en montre 6, comme ici. Comptez-les au démontage.',
      records: ['Voile des disques lisses']
    },
    '11': { name: 'Noix d’embrayage', note: 'Cannelée sur l’arbre de boîte ; reçoit les disques lisses. Orientée comme sur le dessin ; les photos du manuel (p. 305 et 308) la montrent retournée, collerette vers le couvercle.', records: ['Blocage de la noix d’embrayage'] },
    '12': { name: 'Ressort d’embrayage', note: 'Représenté comprimé.', records: ['Longueur libre des ressorts d’embrayage'] },
    '13': { name: 'Vis de ressort M6x25', thread: 'M6', note: 'Le texte du manuel (p. 309) place les 105 N·m de l’écrou central à côté de ces vis : ne pas les y appliquer.' },
    '14': { name: 'Embrayage complet', members: ['2', '6', '7', '8', '9', '10', '11', '12', '13', '15', '16', '17', '18', '19', '20'] },
    '15': { name: 'Rondelle Belleville', note: 'Après la bague d’appui n° 17, à l’intérieur du disque n° 16.' },
    '16': { name: 'Disque garni étroit', note: 'Premier disque posé. Plus étroit, il laisse la place à la rondelle Belleville.', records: ['Épaisseur des disques garnis'] },
    '17': { name: 'Bague d’appui', note: 'Première pièce posée sur la noix, sous la rondelle Belleville.' },
    '18': { name: 'Bride des ressorts', note: 'Tenue par les quatre vis M6x25.' },
    '19': {
      name: 'Écrou crénelé central',
      note: 'Placé ici comme sur le dessin, avant les disques. Le texte du manuel (p. 309) le pose après le plateau de pression.',
      records: ['Écrou central d’embrayage', 'Douille à créneaux pour l’écrou d’embrayage']
    },
    '20': { name: 'Rondelle d’écrou', note: 'Sous l’écrou crénelé.' }
  },
  '248092': {
    '1': {
      name: 'Tube de fourche gauche',
      note: 'Plongeur de 50 mm, pied et fourreau. Ses pièces internes (n° 27 à 39) sont montrées de ce côté seulement ; le tube droit reçoit les mêmes. La cartouche hydraulique, sans repère au catalogue, n’est pas représentée.',
      records: ['Huile de fourche', 'Fourche, vis de la cartouche']
    },
    '2': { name: 'Tube de fourche droit', note: 'Montré assemblé. Il porte le bridage de l’axe de roue.', records: ['Huile de fourche', 'Fourche, vis de la cartouche'] },
    '3': { name: 'Vis de pontet M8x25', note: 'Deux par pontet.', records: ['Pontets de guidon'] },
    '4': {
      name: 'Bouchon de colonne',
      note: 'Bride le té supérieur sur la colonne. Desserrer d’abord les vis n° 18.',
      records: ['Bouchon de colonne de direction']
    },
    '5': { name: 'Demi-pontet supérieur', unlisted: true },
    '6': { name: 'Demi-pontet inférieur', note: 'Reçoit le guidon ; se fixe sur le goujon n° 9.' },
    '7': { name: 'Silentbloc de pontet', note: 'Deux par pontet, un sur chaque face du té supérieur.' },
    '8': { name: 'Rondelle de goujon', note: 'Entre le silentbloc bas et l’écrou.' },
    '9': { name: 'Goujon de pontet', note: 'Traverse le té supérieur et ses deux silentblocs.' },
    '10': { name: 'Écrou de goujon M10', note: 'Le manuel ne donne pas de couple propre à cet écrou.' },
    '11': { name: 'Té supérieur', note: 'Se retire après le bouchon n° 4.', records: ['Té supérieur de fourche'] },
    '12': { name: 'Contre-écrou de colonne', note: 'Se pose après le réglage de l’écrou à créneaux.' },
    '13': {
      name: 'Écrou à créneaux de direction',
      note: 'Règle le jeu des roulements de direction.',
      records: ['Écrou à créneaux de direction', 'Douille à créneaux pour l’écrou de direction']
    },
    '14': { name: 'Cache-poussière de direction', note: 'Un par roulement, à graisser.' },
    '15': { name: 'Roulement de direction', note: 'À billes. Les roulements et leurs pistes se remplacent toujours ensemble.' },
    '16': { name: 'Té inférieur et colonne', note: 'La colonne est montrée emmanchée ; le dessin la sépare.', records: ['Té inférieur de fourche'] },
    '17': { name: 'Circlip de colonne', note: 'Au pied de la colonne.' },
    '18': { name: 'Vis du té supérieur M8x25', note: 'Une par tube. Soutenir la fourche avant de les desserrer.', records: ['Té supérieur de fourche'] },
    '19': { name: 'Capteur ABS et son câble', note: 'Le catalogue le nomme « roue arrière », mais le dessin le place sur le tube avant gauche. Parcours du câble indicatif.' },
    '20': { name: 'Vis M6x8', note: 'Cinq sur le té inférieur. Leur emplacement à l’arrière est approché.' },
    '21': { name: 'Vis du té inférieur M6x20', note: 'Trois par tube. Soutenir la fourche avant de les desserrer.', records: ['Té inférieur de fourche'] },
    '22': { name: 'Vis du capteur ABS M6x12', note: 'Le manuel ne donne pas de couple propre à cette vis.' },
    '23': { name: 'Vis d’étrier avant', note: 'Deux par étrier. Dimensions non précisées, sens de montage repris du manuel.', records: ['Étriers avant'], unlisted: true },
    '24': { name: 'Vis de blocage d’axe M6x30', note: 'Deux, au pied du tube droit.', records: ['Vis de blocage de l’axe avant'] },
    '25': { name: 'Vis du cache M6x20', note: 'Serrage modéré : elles ne tiennent qu’un habillage.' },
    '26': { name: 'Cache du té supérieur' },
    '27': { name: 'Guide de ressort', note: 'Sous le ressort. Longueur reprise de l’entretoise du manuel : 137 mm (p. 29).' },
    '28': { name: 'Rondelle d’appui du joint', note: 'Entre la bague basse et le joint spi.' },
    '29': { name: 'Cache-poussière de fourche', note: 'Première pièce enfilée sur le tube. Neuf à chaque remontage.' },
    '30': { name: 'Ressort de fourche', note: 'La partie la plus étroite se place vers le haut.', records: ['Longueur des ressorts de fourche'] },
    '31': { name: 'Jonc d’arrêt du joint', note: 'Se retire au petit tournevis, sans rayer le tube.' },
    '32': { name: 'Embout de ressort', note: 'Entre le bouchon et le ressort.' },
    '33': { name: 'Bouchon de fourche', note: 'Attention : le ressort est comprimé en dessous.', records: ['Fourche, bouchon et écrou de tige'] },
    '34': { name: 'Joint torique du bouchon', note: 'À remplacer s’il est abîmé.' },
    '35': { name: 'Bague de guidage supérieure', note: 'Fendue, logée en haut du tube plongeur.' },
    '36': { name: 'Bague de guidage inférieure', note: 'Accompagne la rondelle et le joint dans le bas du fourreau.' },
    '37': { name: 'Clapet inférieur', note: 'Au fond du tube. Le manuel ne détaille pas sa dépose : sa sortie par le haut est supposée.' },
    '38': { name: 'Joint torique du clapet' },
    '39': { name: 'Joint spi 50x63x11', note: 'Neuf à chaque remontage, partie creuse vers la rondelle d’appui.' }
  },
  '248093': {
    '1': { name: 'Vis de disque M8x20', note: 'Six par disque.', records: ['Disque de frein avant'] },
    '2': { name: 'Disque de frein avant', note: 'Flottant, 320 mm. Un de chaque côté.', records: ['Épaisseur du disque avant', 'Voile de disque', 'Disque de frein avant'] },
    '3': { name: 'Entretoise gauche', note: 'Entre le moyeu et le pied de fourche gauche.' },
    '4': { name: 'Fond de jante', note: 'Protège la chambre à air des têtes de rayons.' },
    '5': { name: 'Jante avant et moyeu', note: 'À rayons. Le manuel d’atelier montre une jante à bâtons, différente de celle du catalogue de la 502 X.', records: ['Voile de roue avant'] },
    '6': {
      name: 'Axe de roue avant',
      note: 'Entre par la droite. Desserrer d’abord les deux vis de blocage au pied de fourche. Un axe tordu se remplace, il ne se redresse pas.',
      records: ['Axe de roue avant', 'Vis de blocage de l’axe avant', 'Faux-rond d’axe de roue']
    },
    '7': { name: 'Couronne ABS avant', note: 'Tenue par les vis du disque gauche. Le catalogue l’appelle « capteur, roue arrière », mais le dessin la place à l’avant.', records: ['Distance du capteur ABS'] },
    '8': { name: 'Entretoise droite', note: 'Entre le moyeu et le pied de fourche droit.' },
    '9': { name: 'Pneu et chambre avant', members: ['10', '11'], unlisted: true },
    '10': { name: 'Chambre à air avant' },
    '11': { name: 'Pneu avant 110/80-R19', note: 'Sculpture simplifiée.' }
  },
  '248094': {
    '1': { name: 'Axe de roue arrière', note: 'Entre par la gauche.', records: ['Axe de roue arrière', 'Faux-rond d’axe de roue'] },
    '2': { name: 'Entretoise droite', note: 'Entre le moyeu et le support d’étrier.' },
    '3': { name: 'Vis de disque M6x20', records: ['Disque de frein arrière'] },
    '4': { name: 'Disque de frein arrière', note: '260 mm. La couronne ABS est montrée avec lui.', records: ['Épaisseur du disque arrière', 'Voile de disque', 'Distance du capteur ABS'] },
    '5': { name: 'Écrou d’axe arrière', records: ['Axe de roue arrière'] },
    '6': { name: 'Jante arrière et moyeu', note: 'À rayons, comme au catalogue.', records: ['Voile de roue arrière'] },
    '7': { name: 'Fond de jante', note: 'Protège la chambre à air des têtes de rayons.' },
    '8': { name: 'Vis de couronne M10x30', note: 'Tête côté roue, écrou côté couronne.', records: ['Écrous de couronne'] },
    '9': { name: 'Porte-couronne', note: 'S’emboîte dans le moyeu. Vérifier l’absence de fissure. Les accouplements souples n’ont pas de repère ici.' },
    '10': { name: 'Couronne de 44 dents', note: 'Le manuel d’atelier cite 42 dents (p. 106) et 46 dents (p. 26). Comptez les vôtres avant de commander.', records: ['Écrous de couronne', 'Usure de la couronne'] },
    '11': { name: 'Écrou de couronne M10', records: ['Écrous de couronne'] },
    '12': { name: 'Entretoise gauche', note: 'Entre le porte-couronne et le bras oscillant.' },
    '13': { name: 'Chaîne 525, 116 maillons', note: 'Montrée en partie ; elle est entière dans le dessin « Kit chaîne ».', records: ['Tension de chaîne'] },
    '14': { name: 'Pneu et chambre arrière', members: ['17', '18'] },
    '15': { name: 'Support d’étrier', note: 'Se place avant la roue, avec les tendeurs de chaîne.' },
    '16': { name: 'Vis d’étrier M8x25', records: ['Étrier arrière'] },
    '17': { name: 'Chambre à air arrière' },
    '18': { name: 'Pneu arrière 150/70-R17', note: 'Sculpture simplifiée.', unlisted: true }
  },
  '248118': {
    '1': { name: 'Kit chaîne complet', note: 'Chaîne, pignon et couronne se remplacent ensemble.', members: ['2', '3', '4', '5'] },
    '2': { name: 'Pignon de sortie de boîte', note: 'Représenté avec 14 dents, d’après le rapport donné par le manuel (p. 26).', records: ['Cache-pignon'] },
    '3': { name: 'Couronne de 44 dents', note: 'Le manuel d’atelier cite 42 dents (p. 106) et 46 dents (p. 26). Comptez les vôtres avant de commander.', records: ['Écrous de couronne', 'Usure de la couronne'] },
    '4': { name: 'Chaîne 525, 116 maillons', records: ['Tension de chaîne', 'Axe de roue arrière'] },
    '5': { name: 'Rondelle de pignon', note: 'Retient le pignon sur l’arbre de sortie. Forme et place approchées : elle n’est pas dessinée au catalogue.' }
  },
  '248082': {
    '1': { name: 'Écrou de volant M12x1,25', note: 'Côté alternateur ; tient le volant.', records: ['Écrou de volant moteur'] },
    '2': { name: 'Rondelle de volant', note: 'Sous l’écrou M12.' },
    '3': { name: 'Vilebrequin', note: 'Deux manetons alignés : les pistons montent ensemble. Longueur 269,5 mm.' },
    '4': { name: 'Clavette de vilebrequin', note: 'Cale les pignons n° 5 et 6.' },
    '5': { name: 'Pignon primaire', note: 'Représenté avec 44 dents, d’après le rapport primaire 44/82 du manuel (p. 26).' },
    '6': { name: 'Pignon de vilebrequin', note: 'Entraîne l’arbre d’équilibrage. Aligner les repères de calage. Nombre de dents approché.', records: ['Clé dentée pour cloche d’embrayage, vilebrequin et arbre d’équilibrage'] },
    '7': { name: 'Rondelle de vilebrequin', note: 'Sous l’écrou n° 9.' },
    '8': { name: 'Demi-coussinet de vilebrequin', note: 'La couleur indique la classe d’épaisseur : verte A, bleue B. Remettre chacun à sa place d’origine.' },
    '9': { name: 'Écrou du vilebrequin', note: 'Côté embrayage.', records: ['Écrou du pignon de vilebrequin'] },
    '10': { name: 'Écrou de l’arbre d’équilibrage', records: ['Écrou du pignon d’arbre d’équilibrage'] },
    '11': { name: 'Moyeu du pignon d’équilibrage', note: 'Porte le pignon n° 12.' },
    '12': { name: 'Pignon d’équilibrage', note: 'Aligner les repères de calage avec le pignon de vilebrequin. Nombre de dents approché.', records: ['Clé dentée pour cloche d’embrayage, vilebrequin et arbre d’équilibrage'] },
    '13': { name: 'Demi-jonc du roulement', note: 'Bloque le roulement n° 14 dans le carter.' },
    '14': { name: 'Roulement droit d’équilibrage', note: 'Rainuré pour le demi-jonc.' },
    '15': { name: 'Clavette d’équilibrage', note: 'Cale le moyeu n° 11.' },
    '16': { name: 'Arbre d’équilibrage' },
    '17': { name: 'Roulement gauche d’équilibrage' },
    '18': { name: 'Jonc d’axe de piston', note: 'Deux par piston. Au remontage : jonc intérieur, axe, puis jonc extérieur.' },
    '19': { name: 'Piston', note: 'Remettre chaque piston dans son cylindre, repère côté admission. Piston et cylindre doivent être de la même classe.', records: ['Alésage des cylindres', 'Alésage d’axe de piston'] },
    '20': { name: 'Jeu de segments', note: 'Poser le racleur, puis le second, puis le segment de feu, lettres vers le haut.', records: ['Jeu latéral des segments'] },
    '21': { name: 'Axe de piston', note: 'Se pousse sans marteau. Représenté en 17 mm (p. 289) ; la page 25 indique 16 mm.', records: ['Alésage d’axe de piston'] },
    '22': { name: 'Vis de bielle M8', note: 'Deux par bielle.', records: ['Bielles'] },
    '23': { name: 'Bielle et son chapeau', note: 'Ne pas échanger les chapeaux ni les bielles.', records: ['Bielles', 'Jeu latéral des têtes de bielle'] },
    '24': { name: 'Douille de centrage', note: 'Deux par bielle, entre la bielle et son chapeau.' },
    '25': { name: 'Clavette demi-lune', note: 'Cale le volant sur le vilebrequin.' }
  },
  '248081': {
    '1': { name: 'Bouchon M20', note: 'Au centre de la culasse.' },
    '2': { name: 'Vis de culasse', note: 'Six. Serrer en partant des deux vis centrales, puis en croix. Au démontage, les desserrer d’un demi-tour chacune avant de les retirer.', records: ['Vis de culasse'] },
    '3': { name: 'Goupille 6x14', note: 'Emplacement approché.' },
    '4': { name: 'Rondelle du bouchon' },
    '5': { name: 'Joint de queue de soupape', note: 'Un par soupape, neuf à chaque dépose. Le catalogue le nomme « tampon caoutchouc ».', records: ['Pose des joints de queue de soupape'] },
    '6': { name: 'Culasse', note: 'Fonderie simplifiée : conduits et chambres ne sont pas détaillés.', records: ['Planéité de culasse', 'Largeur des sièges de soupape', 'Paliers d’arbre à cames, admission', 'Paliers d’arbre à cames, échappement'] },
    '7': { name: 'Goujon d’échappement', records: ['Écrous d’échappement sur la culasse'] },
    '8': { name: 'Vis du boîtier M6x20', records: ['Boîtier de thermostat'] },
    '9': { name: 'Boîtier de thermostat', note: 'Le catalogue le nomme « Thermostat Belleville ».', records: ['Boîtier de thermostat'] },
    '10': { name: 'Thermostat', records: ['Thermostat'] },
    '11': { name: 'Douille de centrage', note: 'Deux. Vérifier qu’elles sont en place avant de poser la culasse.' },
    '12': { name: 'Joint de culasse', note: 'Neuf à chaque dépose.' },
    '13': { name: 'Sonde de température d’eau' },
    '14': { name: 'Insert', note: 'Emplacement approché.' },
    '15': { name: 'Rondelle d’arrêt', note: 'Sous la vis n° 16.' },
    '16': { name: 'Vis M6x12', thread: 'M6' },
    '17': { name: 'Joint torique d’admission', note: 'Un par conduit.' },
    '18': { name: 'Pipe d’admission', note: 'Une par cylindre, vers le corps de papillon.' },
    '19': { name: 'Ressort d’admission', note: 'Représenté comprimé.', records: ['Longueur libre des ressorts de soupape', 'Compresseur de ressorts de soupape'] },
    '20': { name: 'Vis de pipe M6x20', thread: 'M6' },
    '21': { name: 'Collier de pipe' },
    '22': { name: 'Vis latérale M6x50', note: 'Deux, côté chaîne de distribution.', records: ['Vis latérales de culasse'] },
    '23': { name: 'Obturateur', note: 'Emplacement approché.' },
    '24': { name: 'Raccord de durite' },
    '25': { name: 'Poussoir', note: 'Un par soupape. Remettre chacun à sa place, graissé.' },
    '26': { name: 'Pastille de réglage', note: 'Son épaisseur règle le jeu de la soupape. Remettre chacune à sa place.', records: ['Jeu aux soupapes à froid'] },
    '27': { name: 'Demi-clavettes', note: 'Deux par soupape : utiliser un aimant pour ne pas les perdre. Le catalogue les nomme « tampon caoutchouc ».', records: ['Compresseur de ressorts de soupape'] },
    '28': { name: 'Coupelle supérieure' },
    '29': { name: 'Ressort d’échappement', note: 'Représenté comprimé.', records: ['Longueur libre des ressorts de soupape', 'Compresseur de ressorts de soupape'] },
    '30': { name: 'Coupelle inférieure', note: 'Posée avant le joint de queue.' },
    '31': { name: 'Soupape d’échappement', note: '22 mm de tête. Quatre, côté goujons d’échappement.', records: ['Jeu aux soupapes à froid', 'Jeu soupape-guide', 'Largeur des sièges de soupape'] },
    '32': { name: 'Soupape d’admission', note: '25 mm de tête. Quatre, côté pipes d’admission.', records: ['Jeu aux soupapes à froid', 'Jeu soupape-guide', 'Largeur des sièges de soupape'] }
  }
};

/** Repères du dessin que la liste du catalogue ne contient pas. */
export function unlistedParts(diagramId: string) {
  return Object.keys(modelParts[diagramId] ?? {}).filter((number) => modelParts[diagramId][number].unlisted);
}

export function modelPart(diagramId: string, number: string): ModelPart | undefined {
  return modelParts[diagramId]?.[number];
}

/** Valeurs d'atelier propres à une pièce, couple général compris. */
export function modelPartRecords(part: ModelPart): WorkshopRecord[] {
  const records = (part.records ?? []).flatMap((label) => workshopRecords.filter((record) => record.label === label));
  const general = generalTorques.find(([thread]) => thread === part.thread);
  if (!general) return records;
  return [...records, { kind: 'torque', label: `Couple général ${general[0]}, faute de valeur propre`, value: general[1], pages: [35], diagramIds: [] }];
}
