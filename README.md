# VisualisateurMoto

Assistant personnel d'entretien pour une Benelli TRK 502 X, avec carnet
kilométrique, échéances constructeur, historique local et visualisateur
technique 3D.

## Fonctions principales

- échéances calculées depuis le kilométrage et les dates notés : 38 opérations
  du plan constructeur, retards compris ;
- tableau constructeur complet de 54 lignes ;
- assistant de recherche dans les manuels, le catalogue et le carnet : chaque
  réponse cite sa page, aucun texte n'est généré ;
- journal des interventions, modifiable, avec export et import d'une sauvegarde ;
- contrôle rapide avant départ ;
- atelier : moto entière en 3D à toucher pour choisir un assemblage, dessins
  constructeur, modèles 3D à écarter, schéma électrique, et pour chaque
  assemblage les couples, limites d'usure et outils relevés ;
- consultation hors ligne après une première visite. Un modèle 3D est
  disponible hors ligne une fois ouvert ; le PDF du manuel demande le réseau.

Les données du carnet restent dans le stockage local du navigateur : elles ne
passent pas d'un appareil à l'autre et disparaissent si ce stockage est effacé.
L'export du journal sert de copie de sécurité. Aucun compte ni serveur n'est
nécessaire.

Les modèles 3D ont une forme indicative. Ils ne servent pas à prendre une cote.

## Démarrage

Prérequis : Node.js 22.6+ et pnpm 9.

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

## Tests

```bash
pnpm test
```

Ils couvrent le calcul des échéances, les données du plan, le carnet et sa
sauvegarde, et les réponses de l'assistant. Le déploiement les exécute avant de
construire le site.

## Sources techniques

Le plan d'entretien est repris des pages PDF 244 à 250 du manuel français
Benelli TRK 502 / TRK 502 X :

- coupons à 1 000, 7 000, 13 000, 19 000 et 25 000 km ;
- reprise du cycle tous les 6 000 km après 25 000 km ;
- échéances particulières par kilométrage ou durée ;
- distinction entre opérations utilisateur et interventions d'atelier.

Le manuel d'atelier TRK 502 / TRK 502 X (EN V4) complète ce plan et fournit les
valeurs de `src/workshop-data.ts`. Il n'est ni versionné ni publié : seules des
valeurs reformulées sont reprises, avec leur page. Quand les deux manuels
divergent, l'échéance la plus courte est retenue et l'autre est affichée ; pour
un couple ou un réglage, les deux valeurs sont montrées. Une valeur imprimée qui
paraît fausse est signalée, jamais corrigée en silence.

Les fichiers CAD de travail non optimisés ne sont pas versionnés en raison de
leur volume. Les modèles GLB nécessaires à l'application sont disponibles dans
`public/models`. Après un
ajout ou un remplacement, `pnpm optimize-models` les compresse.

Les 40 assemblages sont construits pièce par pièce par les scripts
`scripts/build-*.mjs` (par exemple `node scripts/build-fork-model.mjs`, ou
`node scripts/build-248102-freins.mjs` pour le dessin 248102), à partir des dessins
et des cotes d'atelier. Les formes que ces sources ne cotent pas, carénages
surtout, sont approchées : la fiche de la pièce le dit. Chaque pièce du fichier porte
son repère du catalogue ; les noms et les valeurs associées sont dans
`src/model-parts.ts` et `src/drawn-parts.ts`.

Les volumes passent par [Sculta](https://www.npmjs.com/package/sculta-3d), un
moteur de modélisation solide installé avec les dépendances de développement :
`scripts/sculta.mjs` unit les volumes emboîtés d'un corps, taille les panneaux et
vérifie que le résultat est un solide fermé. Chaque script affiche les corps qui
sont restés en plusieurs volumes. Le profil de l'habillage est relevé dans
`scripts/bike-body.mjs` sur la vue de côté publiée par Benelli ; les largeurs
sont estimées. `node scripts/build-models.mjs` reconstruit tout, moto entière
comprise ; un ou plusieurs mots limitent la liste, par exemple
`node scripts/build-models.mjs 248098 moto`.

La moto entière réunit ces modèles, allégés, dans un seul fichier :
`node --experimental-strip-types scripts/build-moto.mjs`, à relancer quand l'un
d'eux change. Les raccords entre assemblages sont ajustés à vue.
