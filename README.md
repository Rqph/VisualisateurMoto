# VisualisateurMoto

Assistant personnel d'entretien pour une Benelli TRK 502 X, avec carnet
kilométrique, échéances constructeur, historique local et visualisateur
technique 3D.

## Fonctions principales

- prochaine intervention calculée depuis le kilométrage enregistré ;
- tableau constructeur complet de 54 opérations ;
- conseils d'entretien issus du manuel utilisateur français ;
- contrôle rapide avant départ ;
- journal local des interventions ;
- vues 3D moto, éclatée et électrique ;
- catalogue de pièces et liens vers les assemblages concernés ;
- interface responsive pour ordinateur et téléphone.

Les données personnelles du carnet sont conservées dans le stockage local du
navigateur. Aucun compte ni serveur n'est nécessaire.

## Démarrage

Prérequis : Node.js 20+ et pnpm.

```bash
pnpm install
pnpm dev
```

L'application est ensuite disponible sur `http://127.0.0.1:5173`.

## Production

```bash
pnpm build
pnpm preview
```

Le build copie également le manuel utilisateur français dans `dist`.

## Sources techniques

Le plan d'entretien est repris des pages PDF 244 à 250 du manuel français
Benelli TRK 502 / TRK 502 X :

- coupons à 1 000, 7 000, 13 000, 19 000 et 25 000 km ;
- reprise du cycle tous les 6 000 km après 25 000 km ;
- échéances particulières par kilométrage ou durée ;
- distinction entre opérations utilisateur et interventions d'atelier.

Les fichiers CAD de travail non optimisés ne sont pas versionnés en raison de
leur volume. Les modèles GLB nécessaires à l'application sont disponibles dans
`public/models`.

