// Pièces des modèles construits d'après les dessins du catalogue (scripts/build-248*.mjs).
//
// Une ligne par repère : « 12~ Nom | note ». Marques, dans cet ordre :
//   +  repère du dessin absent de la liste du catalogue ;
//   -  repère de la liste absent du dessin, donc sans forme dans le modèle ;
//   ~  forme estimée : la phrase `estimate` de l'assemblage s'ajoute à la note.
// Un filetage écrit dans le nom d'une vis ou d'un écrou donne le couple général, sauf si un couple propre est relié.
import type { ModelPart } from './model-parts.ts';
import { generalTorques, workshopRecords } from './workshop-data.ts';

type Links = Record<string, Pick<ModelPart, 'records' | 'members'>>;
const undrawn = 'Au catalogue, mais pas sur le dessin : sans forme dans le modèle.';

function parts(estimate: string, lines: string, links: Links = {}, { plastic = false } = {}): Record<string, ModelPart> {
  return Object.fromEntries(
    lines.trim().split('\n').map((line) => {
      const [, mark, number, estimated, name, note] = line.trim().match(/^([+-]?)(\d+)(~?) ([^|]+?)(?: \| (.+))?$/)!;
      const { records, members } = links[number] ?? {};
      const hasTorque = records?.some((label) => workshopRecords.some((record) => record.label === label && record.kind === 'torque'));
      const size = /^(Vis|Écrou|Goujon)/.test(name) ? name.match(/\b(M\d+)(?![\d,])/)?.[1] : undefined;
      // Les petites vis des carénages prennent dans une agrafe ou du plastique : le couple d'un filet acier n'a pas de sens.
      const thread = !hasTorque && !(plastic && size === 'M5') && generalTorques.some(([general]) => general === size) ? size : undefined;
      const text = [mark === '-' ? undrawn : note, estimated ? estimate : ''].filter(Boolean).join(' ');
      return [number, {
        name, ...(text ? { note: text } : {}), ...(records ? { records } : {}), ...(thread ? { thread } : {}), ...(members ? { members } : {}),
        ...(mark === '+' ? { unlisted: true as const } : {}), ...(mark === '-' ? { undrawn: true as const } : {})
      }];
    })
  );
}

const fairing = 'Forme approchée : profil relevé sur la vue de côté de Benelli, largeur et galbe estimés.';
const drawn = 'Forme et dimensions relevées à vue sur le dessin.';
const route = 'Trajet estimé d’après le dessin.';

export const drawnParts: Record<string, Record<string, ModelPart>> = {
  '248079': parts('Silhouette relevée sur la vue de gauche ; l’arrière et le dessous sont estimés.', `
    1~ Moteur complet | Le catalogue ne connaît que l’ensemble. Le détail est dans les dessins de la distribution, des carters, de la boîte et des autres organes.
  `),
  '248080': parts('Nombre de dents, calage des cames et longueur de chaîne approchés.', `
    1 Bobine crayon | Une par bougie, coiffe la bougie dans son puits.
    2 Joint de puits de bougie
    3 Joint torique | Autour du puits de bougie.
    4 Vis du cache d’arbres à cames
    5 Silentbloc de vis | Embout caoutchouc du cache, à renouveler.
    +6 Vis du support de bobines | Dessinée sans figurer dans la liste du catalogue.
    7 Rondelle élastique
    8 Support des bobines
    9~ Cache d’arbres à cames
    10 Joint du cache d’arbres à cames
    11~ Arbre à cames d’admission | Côté arrière du moteur.
    12 Pion 3x6 | Cale le pignon sur l’arbre à cames.
    13~ Pignon d’arbre à cames d’admission
    14 Vis M7 de pignon
    15~ Pignon d’arbre à cames d’échappement
    16~ Arbre à cames d’échappement | Côté avant du moteur.
    17 Vis M6x25 du tendeur
    18 Tendeur de chaîne de distribution | À bloquer avant la dépose.
    19 Patin de chaîne inférieur
    20~ Chaîne de distribution
    21 Patin de chaîne | Guide le brin tendu.
    22 Patin de chaîne supérieur
    23 Joint de tendeur
    24 Bougie NGK CR8EB
  `, {
    '4': { records: ['Cache d’arbres à cames (couvre-culasse)'] }, '6': { records: ['Support de bobine'] }, '8': { records: ['Support de bobine'] }, '9': { records: ['Cache d’arbres à cames (couvre-culasse)'] },
    '11': { records: ['Hauteur de came', 'Faux-rond d’arbre à cames', 'Paliers d’arbre à cames, admission', 'Jeu aux soupapes à froid'] },
    '16': { records: ['Hauteur de came', 'Faux-rond d’arbre à cames', 'Paliers d’arbre à cames, échappement', 'Jeu aux soupapes à froid'] },
    '17': { records: ['Tendeur de chaîne de distribution, fixation'] }, '18': { records: ['Tendeur de chaîne de distribution, vis centrale', 'Blocage du tendeur de distribution'] }, '24': { records: ['Bougies', 'Écartement des électrodes de bougie'] }
  }),
  '248083': parts('Nombre de dents, d’aimants ou de galets estimé.', `
    1~ Démarreur électrique
    2 Joint torique du démarreur
    3 Vis M6x40 du démarreur
    4 Axe du pignon double
    5~ Pignon double | Relie le démarreur à la couronne de lancement.
    6~ Couronne de lancement | Tourne avec la roue libre, derrière le rotor.
    7~ Rotor (volant magnétique) | Tenu par l’écrou de vilebrequin.
    8 Vis M8x16 de roue libre
    9~ Stator
    10~ Roue libre complète | Deux corps : la cage à galets et son moyeu.
  `, {
    '1': { records: ['Démarreur', 'Balais de démarreur'] }, '3': { records: ['Démarreur'] }, '7': { records: ['Écrou de volant moteur', 'Extracteur de volant et de son couvercle', 'Maintien du volant pendant le serrage'] },
    '8': { records: ['Roue libre de démarreur'] }, '9': { records: ['Résistance du stator'] }, '10': { records: ['Roue libre de démarreur'] }
  }),
  '248084': parts('Emplacement approché.', `
    1 Demi-carters | Vendus par paire. Contours et alésages relevés sur le dessin, intérieur simplifié.
    2 Joint torique
    3 Capteur de point mort
    4 Vis M5x16
    5~ Bouchon
    6 Joint à lèvre de l’axe de sélection
    7 Plaque
    8 Vis M6x12
    9 Vis M6x14
    10 Plaque
    11~ Pion
    12~ Vis spéciale
    13 Rondelle
    14~ Insert
    15 Joint torique
    16 Vis spéciale
    17 Patin caoutchouc
    18 Bague de centrage | Entre le bloc et la culasse.
    19~ Joint torique | Le catalogue le nomme « Bush » ; le dessin montre un anneau.
    20 Joint torique
    21 Raccord d’eau
    22 Vis M6x20
    23 Filtre à huile | Cartouche vissée à l’avant du carter.
    24 Raccord fileté du filtre
    25 Clapet de surpression d’huile
    26 Rondelle épaisse
    27 Demi-coussinet de vilebrequin
    28~ Échangeur eau-huile
    29 Vis M6x16
    30 Bride
    31 Joint
    32 Guide de chaîne
    33 Vis spéciale
    34 Vis M10x100
    35 Raccord
    36 Vis M8x115
    37 Rondelle
    38 Vis M8x75
    39 Vis M8x45
    40 Vis M6x40
    41 Vis M8x85
    42 Vis M10x60
    43~ Pion de centrage
    44~ Insert
    45~ Bague de centrage
    46 Joint torique
  `, {
    '1': { records: ['Alésage des cylindres'] }, '3': { records: ['Capteur de point mort'] }, '28': { records: ['Échangeur eau-huile, vis spéciale', 'Échangeur eau-huile, couvercle'] },
    '34': { records: ['Demi-carters, vis M10'] }, '42': { records: ['Demi-carters, vis M10'] },
    ...Object.fromEntries(['36', '38', '39', '41'].map((number) => [number, { records: ['Demi-carters, vis M8'] }])), '40': { records: ['Demi-carters, vis M6'] }
  }),
  '248085': parts('Contour relevé sur le dessin, galbe simplifié.', `
    1 Bague de centrage
    2 Joint torique
    3 Bouchon fileté
    4 Bouchon central | En face du vilebrequin. Le catalogue le nomme « Magnetic Cap ».
    5 Joint torique
    6 Vis M6x12
    7 Capteur de phase
    8 Vis M6x25 du couvercle
    9~ Couvercle d’alternateur
    10~ Cache-pignon
    11 Plaque
    12 Vis M6x12
    13 Joint du couvercle d’alternateur
    14 Vis M6x32
    15 Vis M6x30
  `, { '7': { records: ['Capteur de phase', 'Résistance du capteur de phase'] }, '8': { records: ['Couvercle d’alternateur'] },
    '9': { records: ['Couvercle d’alternateur', 'Extracteur de volant et de son couvercle', 'Clé du bouchon de couvercle d’alternateur'] }, '10': { records: ['Cache-pignon'] }
  }),
  '248086': parts('Contour relevé sur le dessin, galbe simplifié.', `
    1 Vis M6x25 du couvercle
    2 Hublot de niveau d’huile
    3 Plaque
    4~ Couvercle d’embrayage
    5 Bague de centrage
    6 Joint à lèvre
    7 Roulement à aiguilles
    8 Joint du couvercle d’embrayage
    9 Bague de guidage
    10 Rondelle
    11 Axe de commande d’embrayage
    12 Ressort de rappel
    13 Joint torique 18x3,5
    14 Bouchon de remplissage d’huile
    15 Vis M6x28
    16 Autocollant Benelli | Sans le dessin du logo.
    17~ Carter d’huile
    18 Vis M6x30 du carter d’huile
    19 Joint du carter d’huile
    20 Bouchon magnétique avec son joint | Regroupe les n° 23 et 24.
    21 Plaque
    22 Plaque
    23 Joint de bouchon de vidange
    24 Bouchon magnétique de vidange | À nettoyer à chaque vidange.
  `, { '1': { records: ['Couvercle d’embrayage'] }, '4': { records: ['Couvercle d’embrayage'] }, '17': { records: ['Vis du carter d’huile'] }, '18': { records: ['Vis du carter d’huile'] }, '20': { members: ['23', '24'] } }),
  '248087': parts(drawn, `
    1~ Turbine de pompe à eau
    2 Garniture mécanique | Sépare l’eau de l’arbre.
    3 Joint à lèvre | Sépare l’huile de l’arbre.
    4~ Couvercle de pompe à eau
    5 Joint torique du couvercle
    6 Roulement
    7 Circlip
    8 Arbre de pompe à eau
    9 Vis M6x40
    10 Pompe à eau complète
    11 Raccord coudé
    12 Vis M6x20
    13 Rondelle
    14~ Corps de pompe à eau
    15 Joint d’étanchéité
    16 Bague
    17 Circlip
    18~ Durite
    19 Collier
    20~ Tube
    21 Collier élastique | Le catalogue le nomme « Spring ».
  `, { '9': { records: ['Pompe à eau'] }, '10': { records: ['Pompe à eau'], members: ['1', '2', '3', '4', '5', '6', '7', '8', '14', '15', '16', '17'] }, '12': { records: ['Collecteur d’eau'] } }),
  '248089': parts('Nombre de dents et entraxe estimés : le manuel ne les donne pas.', `
    1 Axe de sélection
    2 Ressort de rappel du sélecteur
    3 Entretoise
    4 Bague
    5 Anneau d’arrêt
    6 Cale
    7 Pion
    8 Ressort
    9 Came de sélection
    10 Pion
    11 Roulement du barillet
    12 Plaque de barillet
    13 Vis M6x14 de plaque
    14~ Barillet de sélection | Le tracé des gorges est simplifié.
    15 Rondelle
    16 Vis M6x15
    17 Vis
    18 Doigt de verrouillage | Tient le barillet sur chaque vitesse.
    19 Rondelle
    20 Ressort du doigt
    21 Ressort
    22 Axe des fourchettes | Le catalogue le nomme « Pin ».
    23~ Fourchette de 5e et 6e
    24~ Fourchette de 5e et 6e
    25~ Fourchette de 1re-4e et 2e-3e
    26 Écrou de pignon de sortie
    27 Rondelle frein
    28 Pignon de sortie de boîte | 14 dents d’après le manuel.
    29 Joint à lèvre de sortie
    30 Bague cannelée
    31 Joint torique
    32 Roulement à aiguilles
    33 Arrêt de roulement
    34~ Arbre primaire complet | Reçoit l’embrayage.
    35 Roulement
    36 Anneau d’arrêt
    37 Cale
    38 Anneau d’arrêt
    39 Rondelle cannelée
    40 Rondelle cannelée
    41 Rondelle cannelée
    42 Rondelle cannelée
    43 Rondelle cannelée
    44 Rondelle d’appui | Le catalogue la nomme « Gasket ».
    45~ Arbre secondaire complet | Le catalogue lui donne le même nom qu’au primaire.
    46 Cale
    47 Rondelle
  `, {
    '1': { records: ['Levier de sélecteur'] }, '12': { records: ['Barillet de sélection, vis et plaque'] }, '13': { records: ['Barillet de sélection, vis et plaque'] }, '14': { records: ['Montage du barillet de sélection'] },
    ...Object.fromEntries(['23', '24', '25'].map((number) => [number, { records: ['Épaisseur des fourchettes de boîte'] }]))
  }),
  '248090': parts(drawn, `
    1 Écrou M7
    2 Cale
    3~ Poulie des câbles | Le catalogue la nomme « Flange ».
    4 Rondelle
    5 Rondelle
    6 Joint à lèvre
    7 Axe des papillons
    8 Papillon
    9 Vis de papillon
    10 Rondelle
    11 Ressort de rappel
    12 Vis M5x10
    13 Support des câbles
    14 Écrou
    15 Vis M5x25
    16 Insert
    17 Bouchon
    18 Injecteur | Un par cylindre.
    19~ Rampe d’injection | Le catalogue la nomme « Bracket ».
    20 Sonde de pression d’admission (MAP)
    21 Vis M4x10
    22~ Tube
    23 Collier élastique
    24 Insert
    25 Joint d’injecteur
    26 Plaque
    27 Vis M3x8
    28 Roulement à aiguilles
    29 Circlip
    30 Plaque
    31 Vis M4x12
    32 Sonde de position des papillons
    33 Rondelle
    34 Vis M4x10
    35 Vis M5x14
    36~ Corps de papillons
    37~ Tube
    38 Collier
    39~ Tube
    40~ Tube
    41 Plaque spéciale
    42 Joint torique
    43 Moteur pas à pas de ralenti
    44 Rondelle spéciale
    45 Bague
    46~ Tube
    47~ Boîtier de régulation de ralenti | Le catalogue le nomme « Timing System ».
    48 Silentbloc
    49 Vis de réglage et son ressort
    50 Joint torique
    51 Vis M6x12
    52 Corps de papillons complet
  `, {
    '13': { records: ['Jeu de la poignée des gaz'] }, '18': { records: ['Pression de carburant'] }, '19': { records: ['Pression de carburant'] },
    '52': { members: Array.from({ length: 51 }, (_, index) => String(index + 1)) }
  }),
  '248091': parts('Nombre de dents et de maillons estimé.', `
    1~ Chaîne de pompe à huile
    2 Pompe à huile complète
    3 Vis M5x10 du pignon
    4 Rondelle
    5~ Pignon de pompe à huile
    6 Couvercle de pompe
    7 Arbre de pompe
    8 Pion | Entraîne le rotor intérieur.
    9 Vis M6x30
    10 Rotor extérieur
    11 Rotor intérieur
    12 Rondelle
    13 Corps de pompe
    14 Bague de centrage
    15 Vis M6x32
    16 Raccord rapide
    17 Crépine d’aspiration
    18 Bouchon fileté
    19 Pion
    20 Joint torique
    21 Vis M6x40
  `, {
    '2': { records: ['Pompe à huile, vis de fixation'], members: ['6', '7', '8', '10', '11', '13'] }, '3': { records: ['Pompe à huile, vis du pignon'] }, '5': { records: ['Pompe à huile, vis du pignon'] },
    '9': { records: ['Pompe à huile, vis de fixation'] }, '10': { records: ['Pompe à huile, jeu entre rotors', 'Pompe à huile, jeu du rotor extérieur dans le corps'] }, '11': { records: ['Pompe à huile, jeu entre rotors'] }
  }),
  '248095': parts('Tracé et sections relevés sur le dessin, longueur estimée.', `
    1 Joint d’échappement | Un par cylindre, neuf à chaque remontage.
    2 Écrou M8 de bride
    3~ Collecteur d’échappement
    4 Support d’échappement
    5~ Silencieux
    6 Sonde lambda | Emplacement approché.
    7 Rondelle
    8 Silentbloc
    9 Silentbloc
    10 Bague épaulée
    11 Vis M8x25
    12 Collier de silencieux
  `, { '2': { records: ['Écrous d’échappement sur la culasse'] }, '11': { records: ['Vis de fixation de l’échappement'] } }),
  '248096': parts('Volume relevé sur le dessin, place autour du boîtier estimée.', `
    1 Collier à vis
    2 Sonde de température d’air
    3 Boîtier de filtre à air complet | Bac, joint, couvercle et vis : le catalogue ne détaille pas ces pièces.
    4~ Tube
    5~ Tube
    6~ Clapet
    7~ Tube
    8~ Absorbeur de vapeurs d’essence
    9~ Tube
    10~ Clapet
    11~ Plaque de l’absorbeur
    12 Collier élastique
    13~ Durite
    14 Clip
    15 Vis M6x8
    16 Collier de 10 mm
    17 Élément de filtre à air | Vis du couvercle à retirer pour l’atteindre.
    18 Vis M6x12
    19 Silentbloc | Le catalogue le nomme « Bush ».
  `),
  '248097': parts('Forme approchée : volume déduit de l’habillage, vu de côté.', `
    1 Vis M6x14
    2~ Trappe de bouchon de réservoir
    3 Ressort
    4 Autocollant Benelli | Sans le dessin du logo.
    5~ Réservoir de carburant
    6 Vis M6x35
    7~ Platine de fixation du réservoir
    8~ Tube
    9 Silentbloc
    10 Bague entretoise
    11 Silentbloc
    12 Pompe à carburant | Sous le réservoir ; emplacement approché.
    13 Vis M5x20 de pompe
    +14~ Tuyau | Dessiné sans figurer dans la liste du catalogue.
    15 Filtre à essence
    16 Vis M5x16 de jauge
    17 Jauge de carburant | Emplacement approché.
    18 Joint de jauge
    19 Vis M6x8
    20 Plaque
    21 Bague
    22 Silentbloc
    23 Rondelle
    24 Vis M6x25
    25~ Durite d’essence
    26 Support de filtre
  `, {
    '5': { records: ['Réservoir de carburant'] }, '6': { records: ['Réservoir de carburant'] }, '12': { records: ['Pompe à carburant', 'Pression de carburant'] }, '13': { records: ['Pompe à carburant'] },
    '16': { records: ['Jauge de carburant'] }, '17': { records: ['Jauge de carburant'] }, '24': { records: ['Réservoir de carburant'] }
  }),
  '248098': parts(fairing, `
    1~ Bec avant
    2 Vis M6x25
    3 Bague épaulée | Le catalogue la nomme « Hose Clamp ».
    4 Silentbloc
    5 Vis M5x12
    6 Agrafe filetée
    7~ Conduit d’air gauche
    8~ Conduit d’air droit
    9 Vis à tôle 4,2x13
    10~ Grille gauche
    11~ Grille droite
    12~ Flanc gauche
    13~ Flanc droit
    14 Rondelle de clignotant
    15~ Clignotant avant gauche
    16~ Clignotant avant droit
    17~ Ouïe gauche
    18~ Ouïe droite
    19 Vis M5x16
    20~ Autocollant avant gauche | Sans le motif.
    21~ Autocollant avant droit | Sans le motif.
    22~ Autocollant de flanc gauche | Sans le motif.
    23~ Autocollant de flanc droit | Sans le motif.
  `, {}, { plastic: true }),
  '248099': parts(fairing, `
    1~ Capot central de réservoir
    2 Vis M6x25
    3 Bague épaulée | Le catalogue la nomme « Hose Clamp ».
    4 Silentbloc
    5 Vis M6x15,2
    6 Vis M5x12
    7 Agrafe filetée
    8~ Flanc gauche de réservoir
    9~ Flanc droit de réservoir
    +10~ Panneau gauche | Dessiné sans figurer dans la liste du catalogue, qui n’a que le droit (n° 11).
    11~ Panneau droit
    12 Vis M5x16
    13~ Cache gauche
    14~ Cache droit
    15 Vis M6x14
    16 Rondelle nylon
    17 Autocollant Benelli | Sans le dessin du logo.
  `, {}, { plastic: true }),
  '248100': parts(fairing, `
    1~ Protection de radiateur | Le nombre de mailles de la grille est estimé.
    2 Vis M5x16
    3 Agrafe filetée
    4~ Support
    5~ Conduit d’air central
    6~ Support gauche
    7~ Support droit
    8 Vis M6x14
    9~ Conduit d’air gauche | Le dessin imprime aussi un 9 à côté d’un autocollant rouge, sans correspondance dans la liste : il n’est pas modélisé.
    10~ Conduit d’air droit
    11 Vis M6x25
    12 Bague épaulée | Le catalogue la nomme « Hose Clamp ».
    13 Silentbloc
    14~ Panneau inférieur gauche
    15~ Panneau inférieur droit
    16~ Carénage supérieur gauche
    17~ Carénage supérieur droit
    18 Vis M5x12
    19~ Autocollant TRK droit | Sans le motif.
    20~ Autocollant TRK gauche | Sans le motif.
    21~ Autocollant 502 X | Sans le motif.
  `, {}, { plastic: true }),
  '248101': parts(drawn, `
    1~ Bras oscillant
    2 Bague
    3 Joint à lèvre
    4 Circlip
    5 Roulement
    6 Roulement
    7 Entretoise centrale
    8 Axe du bras oscillant
    9 Écrou d’axe
    10~ Patin de chaîne
    11 Vis M6x15,2
    12 Bague de guidage
    13 Vis M6x25
    14 Vis M6x14
    15 Vis M6x8
    16~ Capteur ABS de roue arrière
    17 Tendeur de chaîne | Un de chaque côté.
    18 Vis M8 de tendeur
    19 Écrou M8 de tendeur
    20 Rondelle
    21~ Garde-boue arrière et carter de chaîne
    22 Entretoise
    23~ Amortisseur arrière
    24 Vis M12x75
    25 Écrou M12x1,25
    26 Vis M12x65
    27 Silentbloc
  `, {
    '5': { records: ['Extracteur de roulements de bras oscillant'] }, '6': { records: ['Extracteur de roulements de bras oscillant'] },
    '13': { records: ['Garde-boue arrière'] }, '17': { records: ['Tension de chaîne', 'Axe de roue arrière'] }, '18': { records: ['Tension de chaîne'] },
    '21': { records: ['Garde-boue arrière', 'Carter de chaîne supérieur'] }, '23': { records: ['Amortisseur arrière, haut et bas', 'Précharge de l’amortisseur'] },
    '24': { records: ['Amortisseur arrière, haut et bas'] }, '25': { records: ['Amortisseur arrière, haut et bas'] }, '26': { records: ['Amortisseur arrière, haut et bas'] }
  }),
  '248102': parts('Volume relevé à vue sur le dessin.', `
    1 Vis de raccord du bloc ABS | Une par durite, avec deux rondelles d’étanchéité neuves.
    2 Passe-durite
    3~ Durite du maître-cylindre arrière au bloc ABS | ${route}
    4~ Durite du bloc ABS à l’étrier arrière | ${route}
    5~ Maître-cylindre arrière
    6~ Étrier arrière
    7 Plaquette arrière | Vendues par paire.
    8 Contacteur de frein arrière
    9 Rondelle d’étanchéité | De chaque côté de chaque raccord, neuve à chaque remontage.
    10~ Durite du maître-cylindre avant au bloc ABS | ${route}
    11~ Durite de frein avant | ${route}
    12~ Durite de frein avant | ${route}
    13~ Maître-cylindre avant complet
    14~ Étrier avant gauche
    15~ Étrier avant droit
    16~ Bloc hydraulique ABS
    17 Vis M6x12
    18 Plaquette avant | Une paire par étrier.
    19 Vis de raccord avec capuchon
    20 Rondelle élastique
    21 Vis M8x25 d’étrier avant
    22 Vis de raccord
    23 Vis d’axe de levier
    24~ Bocal et tuyau de frein arrière
    25 Levier de frein avant
    26 Écrou M6 d’axe de levier
    27 Vis M6x12
    28 Contacteur de frein avant
    29 Bride de maître-cylindre
    30 Vis M5x16
  `, {
    '1': { records: ['Bloc ABS, raccords de tubes'] }, '5': { records: ['Maître-cylindre arrière'] }, '6': { records: ['Étrier arrière', 'Raccord de durite, étrier arrière'] }, '7': { records: ['Garniture des plaquettes'] }, '8': { records: ['Maître-cylindre arrière'] },
    '13': { records: ['Maître-cylindre avant, bride', 'Maître-cylindre avant, raccord de durite'] }, '14': { records: ['Étriers avant', 'Raccord de durite, étrier avant'] }, '15': { records: ['Étriers avant', 'Raccord de durite, étrier avant'] },
    '16': { records: ['Bloc ABS, fixation', 'Bloc ABS, raccords de tubes'] }, '18': { records: ['Garniture des plaquettes'] }, '19': { records: ['Raccord de durite, étrier avant'] }, '21': { records: ['Étriers avant'] },
    '22': { records: ['Maître-cylindre avant, raccord de durite', 'Raccord de durite, étrier avant', 'Raccord de durite, étrier arrière'] },
    '23': { records: ['Levier de frein avant'] }, '25': { records: ['Levier de frein avant'] }, '26': { records: ['Levier de frein avant'] }, '28': { records: ['Contacteur de frein avant'] }, '29': { records: ['Maître-cylindre avant, bride'] }
  }),
  '248103': parts(route, `
    1 Vis M6x25
    2 Bague
    3 Ventilateur électrique | Derrière le faisceau du radiateur.
    4 Radiateur complet | Dimensions relevées sur le dessin.
    5~ Durite
    6~ Durite
    7 Vis M6x12
    8 Collier à vis
    9~ Tube
    +10 Collier élastique | Dessiné sans figurer dans la liste du catalogue.
    11 Bouchon de vase d’expansion
    12~ Tube
    13 Vase d’expansion | Forme relevée sur le dessin.
    14 Vis M6x12
    15 Collier
    16 Bague
    17~ Tube
    18 Silentbloc
    19~ Tube
    20 Silentbloc
    21 Rondelle élastique
    22 Rondelle
    23 Collier
    24~ Tube
    25~ Durite
    26 Goupille
    27~ Durite
    28~ Durite
    29 Bouchon de radiateur | À n’ouvrir que moteur froid.
  `, { '1': { records: ['Radiateur'] }, '4': { records: ['Radiateur'] } }),
  '248104': parts('Forme relevée sur le dessin et calée sur l’empattement ; le manuel ne la cote pas.', `
    1~ Cadre
    2 Vis M10x1,25x50
    3 Écrou M10
    4 Vis M10x75
    5~ Arceau de protection moteur | Vendus par paire.
    6 Vis M8x20
    7 Vis M8x60
    8 Vis M10x130
    9 Silentbloc
    10 Entretoise
    11 Entretoise
    12 Vis
    13 Écrou M6
    14 Vis
    15 Vis M6x8
    16 Plaque
    17~ Support gauche
    18~ Support droit
    19 Plaque d’homologation | Sans texte.
    20 Rivet 3,2x7
    21 Silentbloc
    22~ Berceau avant
    23 Agrafe filetée
    24 Vis M8x16
    25~ Support
    26 Vis M10x20
    27~ Support de bulle
    28 Vis M8x20
    29 Rondelle élastique
    30 Vis M8x16
    31 Vis M6x35
    32 Silentbloc
    33 Vis M10x17
    34~ Cache de cadre gauche
    35~ Cache de cadre droit
    +36 Vis de cache de cadre | Dessinée sans figurer dans la liste du catalogue.
  `, { '1': { records: ['Boucle arrière du cadre'] }, '5': { records: ['Protections moteur'] } }),
  '248105': parts('Forme de fonderie relevée sur le dessin, sans cote au manuel.', `
    1~ Platine gauche
    2 Axe de repose-pied
    3 Plaque
    4~ Repose-pied avant gauche
    5 Caoutchouc de repose-pied
    6 Écrou M5
    7 Anneau d’arrêt
    8 Vis M8x20
    9~ Platine droite
    10~ Repose-pied avant droit
    11 Rondelle
    12 Goupille fendue
    13 Axe de la pédale de frein
    14 Bague de la pédale
    +15 Joint torique de l’axe | Dessiné sans figurer dans la liste du catalogue.
    16~ Pédale de frein
    17 Vis M6x35
    18 Écrou M6
    19 Vis M6x25
    20~ Patin de la pédale de frein
    +21 Écrou M6 de blocage | Dessiné sans figurer dans la liste du catalogue.
    22 Rotule
    23 Écrou M6
    24 Tringle de réglage | Règle la hauteur du sélecteur.
    25 Vis M6x22
    26 Ressort de rappel
    27 Goujon fileté
    28~ Sélecteur de vitesse
    29 Vis M6x25
    +30 Rondelle | Dessinée sans figurer dans la liste du catalogue.
    31 Rondelle
  `, {
    '1': { records: ['Supports de repose-pieds avant'] }, '8': { records: ['Supports de repose-pieds avant'] }, '9': { records: ['Supports de repose-pieds avant'] }, '16': { records: ['Tringle de pédale de frein'] },
    '28': { records: ['Levier de sélecteur'] }
  }),
  '248106': parts('Forme de fonderie relevée sur le dessin, sans cote au manuel.', `
    1 Goupille fendue
    2 Rondelle
    3 Caoutchouc de repose-pied droit
    +4 Cache du caoutchouc droit | Dessiné sans figurer dans la liste du catalogue, qui n’a que le gauche (n° 8).
    5~ Repose-pied arrière droit
    6~ Support de repose-pied droit
    7 Anneau d’arrêt
    8 Cache du caoutchouc gauche
    9 Caoutchouc de repose-pied gauche
    10 Vis M4x10
    11~ Support de repose-pied gauche
    12 Vis M8x16
    13 Axe de repose-pied
    14~ Repose-pied arrière gauche
    15 Ressort
    16 Ressort de bille
    17 Bille de verrouillage
    18 Plaque de verrouillage
  `, { '6': { records: ['Supports de repose-pieds arrière'] }, '11': { records: ['Supports de repose-pieds arrière'] }, '12': { records: ['Supports de repose-pieds arrière'] } }),
  '248107': parts('Longueurs relevées sur le dessin, sans cote au manuel.', `
    1~ Béquille latérale
    2 Vis d’axe spéciale
    3 Rondelle
    4 Ressort extérieur
    5 Vis M6x8
    6 Vis M10x40
    7 Rondelle
    8 Vis M5x12
    9 Contacteur de béquille
    10~ Platine de béquille latérale
    11 Écrou M12
    12 Vis M10x60
    13 Rondelle élastique
    14 Ressort intérieur
    15~ Béquille centrale
    16 Ressort de béquille centrale
    17 Écrou frein M6
    18 Butée caoutchouc
    19 Vis M10x30
  `, { '2': { records: ['Béquille latérale'] }, '10': { records: ['Béquille latérale'] } }),
  '248108': parts('Forme relevée sur le dessin ; galbe approché.', `
    1 Commande des gaz
    2 Poignée droite
    3 Interrupteur d’ABS
    4 Collier de faisceau
    5~ Commodo droit
    6 Embout de guidon
    7~ Guidon
    8~ Commodo gauche
    9 Poignée gauche
    10 Commande d’embrayage complète
    11~ Câble d’embrayage | Trajet indicatif.
    12~ Câble d’ouverture des gaz | Trajet indicatif.
    13~ Câble de fermeture des gaz | Trajet indicatif.
    14~ Rétroviseur gauche
    15~ Rétroviseur droit
    16 Vis M6x40
    17 Capuchon d’embout
    18 Collier caoutchouc
    19 Cône d’embout
    20 Embout intérieur
    21 Levier d’embrayage
    22 Vis M6x25
    23 Vis d’axe de levier
    24 Contacteur d’embrayage
    25 Écrou M6
    26 Vis M5x16
    27 Écrou de réglage du câble
    28 Molette de réglage du câble
    +29 Support de levier d’embrayage | Dessiné sans figurer dans la liste du catalogue.
    30~ Protège-main gauche
    31~ Support de protège-main gauche
    32 Bague
    33 Agrafe filetée
    34~ Protège-main droit
    35~ Support de protège-main droit
    -36 Support
    -37 Commande d’embrayage (autre référence)
    -38 Commande d’embrayage (autre référence)
    -39 Levier d’embrayage (autre référence)
    -40 Contacteur d’embrayage (autre référence)
  `, {
    '1': { records: ['Jeu de la poignée des gaz'] }, '7': { records: ['Pontets de guidon'] }, '10': { records: ['Commande d’embrayage au guidon', 'Garde au levier d’embrayage'], members: ['21', '22', '23', '24', '25', '27', '28', '29'] },
    '11': { records: ['Garde au levier d’embrayage'] }, '21': { records: ['Garde au levier d’embrayage'] }, '28': { records: ['Garde au levier d’embrayage'] }, '29': { records: ['Commande d’embrayage au guidon'] }
  }),
  '248109': parts(fairing, `
    1~ Bulle
    2 Vis M6x25
    3 Bague épaulée
    4 Silentbloc
    +5 Écusson | Dessiné sans figurer dans la liste du catalogue. Sans le motif.
    +6 Écrou de fixation de bulle | Dessiné sans figurer dans la liste du catalogue.
    7~ Support latéral gauche
    8~ Support latéral droit
    9 Agrafe filetée
    10~ Capot de tête de fourche | Le catalogue le nomme « Windshield », mais le dessin montre un capot plein.
    11 Vis M5x12
    12 Vis M5x16
    13~ Entourage de phare
  `, { '13': { records: ['Phare'] } }, { plastic: true }),
  '248110': parts(fairing, `
    1~ Panneau gauche
    2~ Panneau droit | Le catalogue le nomme « Upper Fairing ».
    3 Vis M5x12
    4 Agrafe filetée
    5 Silentbloc
    6~ Flanc arrière gauche
    7~ Flanc arrière droit
    8 Vis M6x25
    9 Bague épaulée | Le catalogue la nomme « Hose Clamp ».
    10 Silentbloc
    11~ Panneau inférieur gauche
    12~ Panneau inférieur droit
    13 Rondelle de clignotant
    14~ Clignotant arrière gauche
    15~ Clignotant arrière droit
    16~ Cache central
    17~ Coque arrière centrale
    18~ Autocollant droit | Sans le motif.
    19 Vis M6x20
    20~ Autocollant gauche | Sans le motif.
    21~ Selle avant
    22~ Selle arrière
    23 Vis M6x14
    24~ Protection gauche
    25~ Protection droite
    26~ Carénage central
    27~ Cache de cadre gauche
    28~ Cache de cadre droit
    29 Autocollant | Sans le motif.
    30 Vis M6x22
    31 Vis M6x20
    32 Entretoise
    33~ Sabot moteur
    34 Platine de sabot
    35 Agrafe filetée M6
  `, { '21': { records: ['Selles'] }, '22': { records: ['Selles'] }, '23': { records: ['Selles'] } }, { plastic: true }),
  '248111': parts('Forme approchée : une seule vue au dessin, profondeur estimée.', `
    1~ Bac et passage de roue arrière | Le catalogue le nomme « Upper Fairing ».
    2 Agrafe filetée
    3 Vis M6x8
    4 Agrafe pour vis à tôle 4,2
    5 Vis M5x12
    6 Vis M6x40
    7~ Platine
    8~ Embase du support de plaque
    9 Silentbloc
    10 Catadioptre
    11~ Support de catadioptre
    12~ Bavette
    13 Vis M6x8
    +14 Écrou | Dessiné sans figurer dans la liste du catalogue.
    15~ Garde-boue de roue et son bras
    16 Vis M6x25
    17 Vis M6x14
  `, {}, { plastic: true }),
  '248112': parts('Contour relevé sur le dessin, profondeur estimée.', `
    1~ Compteur | Vu de dos, comme sur le dessin.
    2 Vis M5x12
    3 Vis M5x16
    4 Bague épaulée | Le catalogue la nomme « Hose Clamp ».
    5~ Support de compteur
    6 Agrafe filetée
    7 Silentbloc
    8~ Phare
    9~ Feu arrière | Montré à côté du phare, comme sur le dessin, et non à sa place sur la moto.
    10 Vis M6x25
    11 Ampoule H7 12 V 55 W | Montrée hors du phare en vue écartée.
    12 Écrou M6
  `, { '8': { records: ['Phare'] }, '10': { records: ['Phare'] } }, { plastic: true }),
  '248113': parts('Forme approchée : galbe tendu entre des sections relevées sur le dessin.', `
    1~ Garde-boue avant
    2 Autocollant ABS | Sans le motif.
    3 Vis M5x12
    4~ Support de garde-boue
    5 Vis M5x14
    6 Vis M5x12
    7 Rondelle élastique
    8 Rondelle
    9 Agrafe filetée M5
    10~ Garde-boue inférieur
    11 Rondelle nylon
    12 Bague épaulée
    13 Écrou M5
    14 Catadioptre
    15~ Protection de joint gauche
    16~ Protection de joint droite
    17~ Support de garde-boue
    18 Vis M6x15,2
    19~ Bavette intérieure
    20 Autocollant Benelli | Sans le dessin du logo.
  `, {}, { plastic: true }),
  '248114': parts('Forme et dimensions relevées sur le dessin, qui montre les composants posés à plat et non à leur place sur la moto.', `
    1~ Avertisseur sonore
    2 Vis M8x20
    3~ Boîtier CAN
    4~ Régulateur de tension
    5 Vis M6x30
    6~ Relais de démarreur
    7~ Capteur d’arrêt moteur | Le catalogue le nomme « Switch Off Engine Sensor ».
    8~ Calculateur d’injection
    9~ Sangle élastique
    10~ Relais d’éclairage
    11~ Centrale clignotante
    12~ Diode
    13 Jeu de serrures | Regroupe le contacteur, le bouchon, la serrure de selle et la clé.
    14 Vis M6x25
    15 Vis M8x16
    16~ Prise USB
    17~ Câble d’ouverture de selle
    18~ Support caoutchouc
    19~ Faisceau principal | Nombre et forme des connecteurs simplifiés : ne pas s’y fier pour un branchement.
    20~ Câble de masse
    21~ Câble de batterie
    22~ Câble de masse
    +23~ Batterie | Dessinée sans figurer dans la liste du catalogue.
    24~ Patin
    25~ Collier
    +26~ Sangle | Dessinée sans figurer dans la liste du catalogue.
    27~ Collier caoutchouc
    28~ Passe-câble
    29~ Sangle de batterie
    30~ Prise de diagnostic (OBD)
    31~ Support caoutchouc
    32~ Support caoutchouc
    33 Vis M5x14
    34~ Clé vierge
    35~ Contacteur à clé
    36~ Bouchon de réservoir
    37~ Loquet de selle
    38~ Serrure de selle
  `, { '13': { members: ['34', '35', '36', '37', '38'] } }),
  '248115': parts('Tube et platine relevés sur le dessin, sans cote au manuel.', `
    1~ Cadre porte-valises
    2 Vis M10x25
    3 Vis M10x1,25x30
    4 Écrou M10
    5 Vis M6x12
    6 Collier
    7 Goupille
    8 Vis M8x20
    9 Vis M8x45
    10~ Porte-paquet
    11~ Support
    +12 Écrou M6 | Dessiné sans figurer dans la liste du catalogue.
    13~ Platine
    -14 Platine de top-case noire
    -15 Paire de valises latérales
    -16 Trois bagages en aluminium
    -17 Top-case et sa platine
    -18 Supports latéraux de valises
  `, { '1': { records: ['Supports de repose-pieds arrière'] } }),
  '248116': parts('Dessiné sans cote : l’échelle est estimée.', `
    1~ Extracteur du couvercle de volant | Le catalogue vend sous le même numéro la mallette complète.
    2~ Clé du bouchon de couvercle d’alternateur
    3~ Maintien du volant
    4~ Extracteur de volant
    5~ Blocage du tendeur de distribution
    6~ Clé d’embrayage
    7~ Serre-joint
    +8~ Clé à barre en T | Dessinée sans figurer dans la liste du catalogue : son usage n’y est pas donné.
    9~ Douille à ergots pour l’embrayage
    10~ Clé dentée de blocage des pignons
  `),
  '248117': parts('Forme relevée sur les photos du catalogue, dimensions estimées.', `
    1 Kit d’entretien | Regroupe les cinq articles ci-dessous.
    2~ Filtre à huile
    3~ Élément de filtre à air
    4~ Filtre à essence
    5~ Bougie NGK CR8EB
    6~ Joint de bouchon de vidange
  `, { '1': { members: ['2', '3', '4', '5', '6'] }, '2': { records: ['Cartouche du filtre à huile', 'Quantité d’huile à la vidange'] } })
};
