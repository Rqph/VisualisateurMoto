# Direction artistique — VisualisateurMoto

Statut : brief validé par l’utilisateur le 27 juillet 2026.

## Thèse visuelle

VisualisateurMoto doit devenir l’assistant garagiste personnel d’une Benelli
TRK 502 X rouge et noire : une interface quotidienne claire et rassurante,
capable de synthétiser l’état de la moto comme Jarvis, prolongée par un établi
numérique plus dense et immersif pour comprendre les pièces, les plans et les
procédures.

## Produit et promesse

- Moto de référence : Benelli TRK 502 X, millésime 2020, livrée rouge et noire.
- Usage : outil personnel sur lequel le propriétaire peut se reposer pour
  entretenir, comprendre et documenter sa moto.
- Informations attendues : état général, kilométrage, échéances, alertes,
  historique, manuel, procédures, plans, vues éclatées, visualisations 3D de
  pièces, axes et localisation des pièces sur la moto.
- L’intelligence de l’assistant doit relier les informations et proposer une
  priorité claire, pas seulement afficher des données.

## Décisions confirmées

### Positionnement

- Assistant garagiste personnel en priorité.
- Rigueur d’un carnet d’atelier premium.
- Inspiration Jarvis dans l’intelligence, la proactivité et la fluidité, sans
  reproduire littéralement l’interface d’Iron Man.

### Deux niveaux d’expérience

1. Espace quotidien clair, structuré comme un manuel technique contemporain.
2. Espace atelier plus sombre, dense et immersif pour les plans, les pièces et
   les procédures complexes.

### Accueil

- Montrer d’abord un bilan de santé factuel : état, kilométrage, échéances et
  alertes.
- Ajouter une synthèse courte de l’assistant : ce qui mérite l’attention, le
  niveau d’urgence et la raison.

### Assistant

- Proactif par défaut.
- Pédagogique dans les explications.
- Conversationnel à la demande.
- Il doit pouvoir répondre à des questions naturelles, retrouver une
  information fiable, expliquer les risques et guider vers la bonne procédure.

### 3D et vues techniques

- La vue complète 3D de la moto n’est pas le produit principal.
- Priorité aux vues éclatées claires, aux visualisations 3D de pièces ou de
  systèmes, aux axes, repères et étapes de démontage.
- Un éventuel modèle global de la moto sert uniquement de carte de localisation
  pour montrer où se trouve une pièce.

### Palette et matières

La palette doit être dérivée de la moto réelle fournie en référence :

- rouge profond brillant pour l’identité et les actions principales ;
- noir mécanique et graphite pour la structure ;
- aluminium et gris clair pour les détails techniques ;
- blanc cassé ou blanc technique pour les surfaces de lecture ;
- ambre et rouge de sécurité réservés aux niveaux d’alerte ;
- une couleur lumineuse froide peut être utilisée avec parcimonie pour signaler
  la présence de l’assistant, sans devenir une palette cyan « gaming ».

La référence visuelle transmise par l’utilisateur est conservée dans
`docs/references/trk-502x-red-black.png`.

### Formes et détails signature

- Reprendre les lignes anguleuses du carénage.
- Utiliser les diagonales du cadre tubulaire comme principe de grille ou de
  liaison.
- S’inspirer des rayons, axes, repères de montage et marquages techniques.
- Un système de tracés rouges peut relier une recommandation de l’assistant à
  la pièce, au plan et à la procédure concernés.

### Typographie

- Titres, catégories et repères : caractère condensé, industriel et robuste.
- Procédures et conversation : caractère technique extrêmement lisible.
- Valeurs, kilométrages, couples et références : chiffres ou accents monospace.

### Densité

- Densité adaptative.
- Accueil et assistant : synthèse légère, priorité claire, détails progressifs.
- Atelier technique : densité experte assumée, structurée et filtrable.

### Desktop et mobile

- Mobile : consulter, cocher une étape, photographier, enregistrer une
  intervention et interroger l’assistant dans le garage.
- Desktop : analyser les vues éclatées, la 3D, les plans et les procédures
  complexes.
- Les données, l’historique et la conversation restent communs aux deux.

### Motion

- Interface courante : mouvements mécaniques courts et précis pour confirmer
  les actions, mettre à jour une jauge ou assembler une information.
- Atelier : animations explicatives pour écarter des pièces, afficher des axes,
  mettre en évidence une zone et guider la caméra.
- Chaque animation doit apporter une information et respecter la réduction de
  mouvement.

### Architecture

- Carte blanche pour repenser la navigation et les regroupements.
- Ne pas conserver artificiellement les rubriques actuelles.
- Préserver les fonctions utiles, les données réelles d’entretien, le manuel et
  les ressources techniques.
- L’assistant doit rester disponible transversalement.

## Anti-références

Éviter explicitement :

- l’esthétique gaming/RGB et les néons permanents ;
- le dashboard SaaS générique composé d’une accumulation de cartes arrondies ;
- les interfaces sombres ou trop denses qui deviennent illisibles dans le
  garage ;
- l’atelier vintage grunge, la rouille et les textures décoratives salissantes ;
- les effets futuristes qui ralentissent la consultation ;
- les informations mécaniques inventées ou insuffisamment sourcées.

## Surfaces prioritaires

1. Accueil : état global et synthèse de l’assistant.
2. Échéances et historique d’entretien.
3. Assistant conversationnel relié aux données de la moto.
4. Atelier technique : systèmes, pièces, vues éclatées, axes et procédures.
5. Fiche pièce : localisation, références, valeurs, documents et interventions.
6. Manuel et bibliothèque technique.
7. Mode mobile d’intervention dans le garage.

## Critères de réussite

- En moins de cinq secondes, comprendre l’état de la moto et la prochaine
  priorité.
- Retrouver une procédure ou une pièce sans connaître la terminologie exacte.
- Passer d’une alerte à sa cause, sa localisation, sa procédure et son suivi.
- Garder une lecture confortable en lumière normale et dans un garage.
- Ne jamais confondre information constructeur, recommandation de l’assistant
  et donnée saisie par l’utilisateur.
- Produire une identité immédiatement reconnaissable comme liée à cette TRK
  rouge et noire, pas comme un thème générique de maintenance.

## Préférences souples à explorer

- Nom et organisation finale des espaces.
- Palette exacte et valeurs hexadécimales après échantillonnage de la référence.
- Familles typographiques finales.
- Forme exacte de l’élément signature reliant assistant, pièce et procédure.
- Niveau de contraste entre l’espace quotidien et l’atelier technique.

## Questions techniques à résoudre après validation

- Disponibilité et qualité d’un modèle global utilisable uniquement pour la
  localisation.
- Niveau de fidélité réaliste des visualisations 3D de pièces.
- Faisabilité et source des vues éclatées interactives.
- Stratégie de provenance et de confiance des réponses de l’assistant.
