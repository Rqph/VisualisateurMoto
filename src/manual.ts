export const manualSummary = {
  model: 'Benelli TRK502X EFI 4T ABS E4 2018-2020',
  source: 'TRK502 TRK502X Owners Manual.pdf',
  pages: {
    description: 'PDF 14-16, manual section 2-1 to 2-3',
    specifications: 'PDF 82-85, manual section 8-1 to 8-4',
    electrical: 'PDF 85, Electric System, code 92000P16000H'
  },
  dimensions: [
    ['Overall length', '2220 mm'],
    ['Overall width', '915 mm'],
    ['Overall height', '1480 mm'],
    ['Wheelbase', '1505 mm'],
    ['Seat height', '860 mm'],
    ['Curb weight', '235 kg for TRK502, manual page omits X value in visible crop']
  ],
  engine: [
    ['Cycle', '4-stroke'],
    ['Cooling', 'Liquid cooled'],
    ['Valve train', 'DOHC'],
    ['Arrangement', 'In-line 2-cylinder'],
    ['Displacement', '500 cm3'],
    ['Bore x stroke', '69 x 66.8 mm'],
    ['Compression', '11.5:1'],
    ['Lubrication', 'Wet sump'],
    ['Oil', 'SAE 10W/50, API SJ-JASO MA2'],
    ['Oil quantity', '2.9 L oil change, 3.0 L with filter']
  ],
  chassis: [
    ['Frame', 'Trellis pipes with steel plates'],
    ['Front tire TRK502X', '110/80 ZR19 M/C 59W'],
    ['Rear tire TRK502X', '150/70 ZR17 M/C 69W'],
    ['Front wheel TRK502X', 'Spokes rim, 19 x 3.00'],
    ['Rear wheel TRK502X', 'Spokes rim, 17 x 4.25'],
    ['Front brake', 'Double semi-floating disc, 320 mm, DOT 4'],
    ['Rear brake', 'Single disc, 260 mm, DOT 4'],
    ['Front suspension', 'Upside-down fork, 50 mm stems, 140 mm travel'],
    ['Rear suspension TRK502X', 'Swingarm central monoshock, 50 mm travel']
  ],
  fluids: [
    ['Fuel', 'Premium unleaded gasoline, 91 octane or higher'],
    ['Fuel tank', '20 L +/- 0.5 L'],
    ['Fuel reserve', '3 L'],
    ['Fuel consumption TRK502X', '3.8 L / 100 km'],
    ['Coolant reservoir', '0.3 L'],
    ['Radiator with hoses', '2.4 L'],
    ['Tire pressure cold', 'Front 220 kPa / 32 psi, rear 250 kPa / 36 psi']
  ],
  electrical: [
    ['System voltage', '12 V'],
    ['Ignition system', 'ECU - TLI'],
    ['Charging system', 'AC magneto'],
    ['Battery', 'YTX9-BS, 12 V, 8 Ah'],
    ['Headlight', 'H7 55 W'],
    ['Lighting indicators', 'LED for brake/tail, turns, meter and warning lights']
  ],
  fuses: [
    ['Fuel pump', '15 A'],
    ['Fan', '15 A'],
    ['Headlights', '15 A'],
    ['Ignition coil', '10 A'],
    ['ECU', '15 A'],
    ['Ignition switch', '15 A'],
    ['ABS motor', '40 A']
  ]
} as const;

export const systemLabels: Record<string, string> = {
  engine: 'Moteur',
  chassis: 'Chassis',
  wheels: 'Roues et freinage',
  bodywork: 'Habillage',
  electrical: 'Electrique',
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
