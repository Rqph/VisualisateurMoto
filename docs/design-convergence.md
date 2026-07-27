# Convergence design — VisualisateurMoto

Statut : exploration multi-agent terminée, direction finale en attente de
validation utilisateur.

## Agents et angles

- **UX produit** : architecture d’information, parcours desktop/mobile,
  provenance, états vides et sécurité.
- **Direction artistique** : deux directions visuelles, tokens, typographies,
  composition, matières et autocritique anti-générique.
- **Interaction technique** : articulation assistant–pièce–procédure, vues
  éclatées, 3D locale, axes, accessibilité et faisabilité.

Les agents ont travaillé indépendamment, sans modifier l’application.

## Socle UX commun

Quelle que soit la direction visuelle retenue :

- cinq espaces desktop maximum : **Briefing, Plan d’entretien, Atelier, Journal,
  Dossier technique** ;
- quatre entrées mobile : **Briefing, Plan, Atelier, Plus** ;
- assistant transversal et contextuel, jamais enfermé dans une page de chatbot ;
- chaîne de travail :
  `constat → priorité → système → localisation → pièce → procédure → intervention` ;
- vue éclatée comme source visuelle principale dans l’atelier ;
- 3D globale limitée à la localisation macroscopique ;
- 3D locale chargée à la demande pour les pièces et assemblages fiables ;
- distinction visible entre source constructeur, catalogue, donnée utilisateur
  et interprétation de l’assistant ;
- aucun score de santé opaque lorsque les données ne permettent pas de le
  calculer.

## Direction A — Fil Rouge 502

### Thèse

L’assistant rend son raisonnement visible. Un tracé rouge continu relie une
recommandation à sa cause, au système, à la pièce, à la procédure et à la preuve.

### Palette

- carbone structure `#121716`
- blanc technique `#F2F3EF`
- rouge TRK `#C51D2B`
- rouge profondeur `#7E1018`
- aluminium `#AEB6B5`
- glace assistant `#BDD1D0`

### Typographies

- Saira Condensed : titres et catégories mécaniques ;
- Atkinson Hyperlegible : procédures et conversation ;
- IBM Plex Mono : valeurs, kilométrages, références et provenance.

### Composition et signature

- accueil clair organisé autour d’un diagnostic, sans mosaïque de cartes ;
- **Ligne d’atelier** inspirée du cadre tubulaire et des axes de la TRK ;
- chaque nœud du tracé représente un objet ou une source réelle ;
- atelier sombre avec plan éclaté central et inspecteur latéral ;
- modèle global relégué à une petite vue de localisation.

### Mobile et motion

- séquence courte : état, verdict, priorité, action ;
- atelier plein écran, fiche pièce en feuille basse ;
- tracé de la ligne en 180–240 ms ;
- extraction d’une pièce le long de son axe en 280–360 ms ;
- aucun mouvement ambiant.

### Bénéfices et risques

- meilleure traduction de la promesse Jarvis ;
- compréhension immédiate du « pourquoi → où → comment » ;
- forte identité sans sacrifier la lecture ;
- exige de ne tracer que des relations mécaniques et documentaires fiables.

## Direction B — Carénage / Châssis

### Thèse

L’interface reproduit la structure physique de la moto : une enveloppe claire et
rouge pour l’usage quotidien, puis un châssis sombre révélé lorsque l’utilisateur
entre dans l’atelier.

### Palette

- porcelaine technique `#F6F6F2`
- laque TRK `#CB202D`
- ombre de laque `#81121A`
- noir cadre `#111516`
- titane `#9BA4A5`
- ambre contrôle `#D49119`

### Typographies

- Azeret Mono : titres courts, nomenclature et repères ;
- Inter Tight : conversation, lecture et procédures ;
- DM Mono : dimensions, couples et coordonnées d’axes.

### Composition et signature

- grandes surfaces angulaires inspirées du carénage ;
- **Carénage ouvert** : une plaque rouge se rétracte pour révéler la structure
  technique située dessous ;
- calques superposant localisation, vue éclatée et pièce isolée ;
- passage clair/sombre utilisé comme métaphore enveloppe/mécanique.

### Mobile et motion

- pile verticale simple, sans chevauchements décoratifs ;
- bouton « Ouvrir le système » à la place d’une transition complexe ;
- surfaces et calques qui s’écartent selon les diagonales de la TRK.

### Bénéfices et risques

- direction la plus matérielle, mémorable et immersive ;
- excellente mise en scène des couches d’information ;
- risque de devenir décorative ou moins immédiate si les angles et
  superpositions ne correspondent pas à de vrais niveaux d’information.

## Direction C — Planche tubulaire

### Thèse

Une planche technique contemporaine montée dans le cadre de la TRK : plus
atelier de conception que science-fiction, avec une rigueur documentaire très
forte.

### Palette

- rouge carénage `#B51F2E`
- noir mécanique `#111416`
- graphite `#292E32`
- aluminium `#A8ADB0`
- blanc plan `#F4F4F1`
- ambre sécurité `#C8861A`

### Typographies

- Barlow Condensed : titres, systèmes et repères ;
- IBM Plex Sans : textes, assistant et procédures, avec chiffres tabulaires.

### Composition et signature

- grandes zones de travail, lignes, tableaux et rails ;
- diagonales rouges uniquement lorsqu’elles encodent une relation ;
- atelier sombre avec plans blancs très contrastés ;
- assistant présenté comme une note d’atelier structurée.

### Mobile et motion

- hiérarchie très fonctionnelle et peu spectaculaire ;
- transitions mécaniques courtes ;
- 3D toujours optionnelle et chargée à la demande.

### Bénéfices et risques

- direction la plus sobre, robuste et simple à industrialiser ;
- très bonne lisibilité documentaire ;
- moins de présence émotionnelle et moins de sensation « assistant vivant ».

## Recommandation

Adopter **Fil Rouge 502** comme système principal.

Emprunter à **Carénage / Châssis** un seul moment : la transition ciblée lors de
l’entrée dans l’Atelier, où l’enveloppe claire se retire et révèle le châssis
sombre. Ne pas mélanger les deux systèmes de composition ailleurs.

Conserver de **Planche tubulaire** sa discipline documentaire : plans blancs,
tableaux lisibles, provenance visible et absence de décoration gratuite.

## Prototype recommandé

Prototyper un seul parcours complet avant d’étendre l’application :

1. le Briefing annonce que la chaîne mérite une attention prochaine ;
2. l’assistant explique pourquoi et montre ses sources ;
3. la Ligne d’atelier mène à la transmission ;
4. l’Atelier s’ouvre sur le dessin 248118 du kit chaîne ;
5. une pièce ou un assemblage fiable est isolé avec ses axes ;
6. une procédure est préparée ;
7. le mode mobile permet de suivre les étapes et d’enregistrer l’intervention.

## Limites techniques découvertes

- les 40 modèles GLB pèsent environ 140,7 Mo : chargement à la demande
  indispensable ;
- le modèle global actuel est une approximation géométrique et ne doit pas être
  présenté comme une représentation fidèle ;
- les repères des PNG ne sont pas encore cartographiés en coordonnées
  interactives ;
- les maillages GLB ne sont pas reliés individuellement aux références de pièces ;
- la synchronisation desktop/mobile n’existe pas encore, les données étant
  stockées localement ;
- les droits de redistribution et la provenance des ressources techniques
  doivent rester vérifiables.
