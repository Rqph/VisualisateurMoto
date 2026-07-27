export const manualSummary = {
  model: 'Benelli TRK502X EFI 4T ABS E4 2018-2020',
  source: 'TRK502 TRK502X Owners Manual.pdf',
  pages: {
    description: 'PDF 14-16, manual section 2-1 to 2-3',
    specifications: 'PDF 82-85, manual section 8-1 to 8-4',
    electrical: 'PDF 85, Electric System, code 92000P16000H'
  },
  dimensions: [
    ['Longueur hors tout', '2 220 mm'],
    ['Largeur hors tout', '915 mm'],
    ['Hauteur hors tout', '1 480 mm'],
    ['Empattement', '1 505 mm'],
    ['Hauteur de selle', '860 mm'],
    ['Poids en ordre de marche', '235 kg pour la TRK 502 ; la valeur X n’apparaît pas dans l’extrait visible']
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
    ['Quantité d’huile', '2,9 L à la vidange ; 3,0 L avec filtre']
  ],
  chassis: [
    ['Cadre', 'Treillis tubulaire avec plaques en acier'],
    ['Pneu avant TRK 502 X', '110/80 ZR19 M/C 59W'],
    ['Pneu arrière TRK 502 X', '150/70 ZR17 M/C 69W'],
    ['Roue avant TRK 502 X', 'Jante à rayons, 19 × 3,00'],
    ['Roue arrière TRK 502 X', 'Jante à rayons, 17 × 4,25'],
    ['Frein avant', 'Double disque semi-flottant, 320 mm, DOT 4'],
    ['Frein arrière', 'Disque simple, 260 mm, DOT 4'],
    ['Suspension avant', 'Fourche inversée, tubes de 50 mm, débattement 140 mm'],
    ['Suspension arrière TRK 502 X', 'Bras oscillant, mono-amortisseur central, débattement 50 mm']
  ],
  fluids: [
    ['Carburant', 'Essence sans plomb, indice d’octane 91 ou supérieur'],
    ['Réservoir', '20 L ± 0,5 L'],
    ['Réserve', '3 L'],
    ['Consommation TRK 502 X', '3,8 L / 100 km'],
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
  fuses: [
    ['Pompe à carburant', '15 A'],
    ['Ventilateur', '15 A'],
    ['Phares', '15 A'],
    ['Bobine d’allumage', '10 A'],
    ['ECU', '15 A'],
    ['Contacteur à clé', '15 A'],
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
