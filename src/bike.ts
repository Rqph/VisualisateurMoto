// Moto entière : quel assemblage du catalogue se voit où, dans le modèle construit par scripts/build-moto.mjs.

export const bikeModel = 'models/moto-entiere.glb';

export const engineZone = '248079';
/** Assemblages représentés par le moteur complet : dedans, ou fixés dessus. */
export const engineAssemblies = [
  '248080', '248081', '248082', '248083', '248084', '248085', '248086', '248087', '248088', '248089', '248090', '248091'
];
/** Planches du catalogue sans place dessinée sur la moto. */
export const offBike = ['248114', '248116', '248117'];

/** Zone de la moto à mettre en évidence pour un assemblage ; `null` s'il n'y figure pas. */
export function bikeZone(diagramId: string) {
  if (offBike.includes(diagramId)) return null;
  return engineAssemblies.includes(diagramId) ? engineZone : diagramId;
}
