import { manualPdfPath } from './manual.ts';

export function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export const shell = `
  <div class="app-shell">
    <aside class="app-nav">
      <div class="brand-block">
        <div class="mark"><span>TRK</span><small>X</small></div>
        <div>
          <h1>TRK 502 X</h1>
          <p>2020 · rouge et noire</p>
        </div>
      </div>

      <div class="bike-identity">
        <span class="bike-status"><span></span> Ma moto</span>
        <strong id="navOdometer"></strong>
        <small>TRK 502 X · 2020</small>
      </div>

      <nav class="primary-nav" aria-label="Navigation principale">
        <button class="active" data-screen="garage"><i data-lucide="activity"></i><span>Briefing</span></button>
        <button data-screen="maintenance"><i data-lucide="git-commit-horizontal"></i><span>Plan</span><em id="dueBadge" hidden></em></button>
        <button data-screen="workshop"><i data-lucide="scan-line"></i><span>Atelier</span></button>
        <button class="secondary-destination" data-screen="journal"><i data-lucide="notebook-tabs"></i><span>Journal</span></button>
        <button class="secondary-destination" data-screen="manual"><i data-lucide="library-big"></i><span>Dossier</span></button>
        <button class="mobile-more-trigger" id="mobileMoreTrigger" aria-haspopup="dialog"><i data-lucide="menu"></i><span>Plus</span></button>
      </nav>

      <div class="nav-footer">
        <span>SOURCES</span>
        <strong>Manuels constructeur, catalogue</strong>
        <small>TRK 502 / 502 X · E4</small>
      </div>
    </aside>

    <main class="workspace" id="workspace">
      <header class="command-bar">
        <div>
          <span>BENELLI / ASSISTANT PERSONNEL</span>
          <strong>FIL ROUGE 502</strong>
        </div>
        <button class="assistant-trigger" data-assistant-open aria-label="Demander à l’assistant"><i data-lucide="circle-dot"></i> <span>Demander à l’assistant</span></button>
      </header>

      <section class="app-screen active" data-screen-panel="garage">
        <header class="page-header garage-header">
          <div class="diagnostic-copy">
            <p class="eyebrow" id="garageDate">BRIEFING PERSONNEL</p>
            <h2 id="diagnosticHeadline"></h2>
            <p id="diagnosticSummary"></p>
            <div class="diagnostic-state" id="diagnosticState"></div>
          </div>
          <div class="garage-bike-visual">
            <img src="${publicAsset('media/trk-502x-red-black.png')}" alt="Benelli TRK 502 X rouge et noire, vue de trois quarts" />
          </div>
          <button class="odometer-button" id="editOdometer">
            <span id="odometerCaption">KILOMÉTRAGE ACTUEL</span>
            <strong id="headerOdometer"></strong>
            <em>km</em>
            <i data-lucide="pencil"></i>
          </button>
        </header>

        <div class="garage-grid">
          <section class="next-service">
            <div class="section-kicker"><span>PROCHAINE INTERVENTION</span><em id="nextStatus"></em></div>
            <p class="service-type" id="nextServiceType"></p>
            <h3 id="nextServiceTitle"></h3>
            <div class="distance-callout"><strong id="distanceValue"></strong><span id="distanceUnit"></span></div>
            <p class="service-summary" id="nextServiceSummary"></p>
            <div class="service-actions">
              <button class="primary-action" id="nextWorkshop">Voir dans l’atelier <i data-lucide="arrow-right"></i></button>
              <button class="text-action" data-screen-jump="maintenance">Voir dans le plan</button>
              <button class="text-action" id="logServiceButton">Noter comme faite</button>
            </div>
            <div class="source-note">
              <i data-lucide="shield-check"></i>
              <span id="nextServiceSource"></span>
            </div>
          </section>

          <section class="roadbook" aria-labelledby="roadbookTitle">
            <div class="section-kicker"><span id="roadbookTitle">RUBAN KILOMÉTRIQUE</span><em>VIE DE LA MOTO</em></div>
            <div class="roadbook-track" id="roadbookTrack"></div>
          </section>

          <aside class="garage-assistant">
            <div class="section-kicker"><span>AVANT DE PARTIR</span><em id="preRideDate"></em></div>
            <h3>Le tour de contrôle</h3>
            <p>Quatre points à vérifier avant chaque départ.</p>
            <div class="pre-ride-list" id="preRideList"></div>
            <button class="check-action" id="savePreRide"><i data-lucide="check"></i> Enregistrer le contrôle</button>
            <p class="check-feedback" id="checkFeedback" aria-live="polite"></p>
          </aside>
        </div>

        <section class="priority-strip">
          <div><p class="eyebrow">LIGNE D’ATELIER</p><h3>Les trois prochaines opérations</h3></div>
          <div class="priority-list" id="priorityList"></div>
          <button class="text-action" data-screen-jump="maintenance">Voir tout le planning <i data-lucide="arrow-right"></i></button>
        </section>
      </section>

      <section class="app-screen maintenance-screen" data-screen-panel="maintenance">
        <header class="page-header">
          <div>
            <p class="eyebrow">PLAN D'ENTRETIEN · SOURCÉ</p>
            <h2>Chaque échéance, clairement.</h2>
            <p>Échéances calculées d'après votre kilométrage et les périodicités des manuels.</p>
          </div>
          <button class="primary-action" data-add-service><i data-lucide="plus"></i> Ajouter une intervention</button>
        </header>
        <div class="maintenance-toolbar">
          <div class="maintenance-tabs" role="group" aria-label="Filtrer le plan">
            <button class="active" data-maintenance-filter="upcoming">À faire</button>
            <button data-maintenance-filter="all">Planning complet</button>
          </div>
          <label class="schedule-search"><i data-lucide="search"></i><input id="maintenanceSearch" type="search" aria-label="Rechercher une opération" placeholder="Huile, chaîne, freins..." /></label>
        </div>
        <div class="schedule-summary" id="scheduleSummary"></div>
        <div class="maintenance-list" id="maintenanceList"></div>
      </section>

      <section class="app-screen workshop-screen" data-screen-panel="workshop">
        <div class="technical-sidebar">
          <div class="technical-heading"><p class="eyebrow">VUE TECHNIQUE</p><h2>Localiser. Comprendre. Intervenir.</h2></div>
          <label class="search-box"><i data-lucide="search"></i><input id="searchInput" type="search" aria-label="Rechercher une vue ou une pièce" placeholder="Vue ou pièce" /></label>
          <div class="system-tabs" id="systemTabs"></div>
          <div class="assembly-list" id="assemblyList"></div>
        </div>

        <div class="stage">
          <div class="toolbar">
            <div class="mode-switch" role="group" aria-label="Mode d’affichage">
              <button data-mode="diagram"><i data-lucide="panel-top"></i><span>Dessin</span></button>
              <button data-mode="model"><i data-lucide="box"></i><span>Modèle 3D</span></button>
              <button data-mode="electrical"><i data-lucide="zap"></i><span>Schéma électrique</span></button>
            </div>
            <label class="range-control"><span>Écarter les pièces</span><input id="spreadRange" type="range" min="0" max="1.5" value="0" step="0.01" /></label>
            <button id="resetButton" class="icon-button" aria-label="Recentrer la vue" title="Recentrer la vue"><i data-lucide="rotate-ccw"></i></button>
          </div>
          <div class="diagram-stage" id="diagramStage">
            <div class="diagram-stage-meta"><span id="stageDiagramId"></span><strong id="stageDiagramTitle"></strong></div>
            <a id="stageDiagramLink" target="_blank" rel="noopener" title="Ouvrir en taille réelle"><img id="stageDiagramImage" alt="" /></a>
          </div>
          <div id="viewport" class="viewport"></div>
          <section class="part-card" id="partCard" aria-label="Pièce sélectionnée" aria-live="polite" hidden></section>
          <p class="viewport-status" id="viewportStatus" role="status"></p>
        </div>

        <aside class="inspector">
          <section class="selection-panel">
            <div class="section-heading"><i data-lucide="wrench"></i><div><span>ASSEMBLAGE SÉLECTIONNÉ</span><h2 id="selectedTitle"></h2></div></div>
            <div class="meta-row" id="selectedMeta"></div>
            <div class="parts-header"><span id="partsCount"></span><a id="sourceLink" target="_blank" rel="noreferrer">Voir sur EasyParts</a></div>
            <div class="parts-list" id="partsList"></div>
          </section>
          <section class="workshop-data">
            <div class="section-heading"><i data-lucide="gauge"></i><div><span>MANUEL D’ATELIER</span><h2>Couples, limites, outils</h2></div></div>
            <div id="workshopData"></div>
          </section>
          <section class="linked-maintenance">
            <div class="section-heading"><i data-lucide="clipboard-check"></i><div><span>ENTRETIEN ASSOCIÉ</span><h2>Au plan constructeur</h2></div></div>
            <div id="linkedMaintenanceList"></div>
          </section>
        </aside>
      </section>

      <section class="app-screen journal-screen" data-screen-panel="journal">
        <header class="page-header">
          <div>
            <p class="eyebrow">JOURNAL DE LA MOTO</p>
            <h2>La mémoire de chaque intervention.</h2>
            <p>Votre carnet est gardé dans ce navigateur, sur cet appareil. Exportez-le pour en garder une copie ou le passer sur un autre appareil.</p>
          </div>
          <button class="primary-action" data-add-service><i data-lucide="plus"></i> Ajouter une intervention</button>
        </header>
        <div class="journal-bar">
          <div class="journal-summary" id="journalSummary"></div>
          <div class="journal-tools">
            <button class="text-action" id="exportBackup"><i data-lucide="download"></i> Exporter</button>
            <button class="text-action" id="importBackup"><i data-lucide="upload"></i> Importer</button>
            <input id="backupFile" type="file" accept="application/json,.json" aria-label="Fichier de sauvegarde" hidden />
          </div>
        </div>
        <div class="journal-timeline" id="journalTimeline"></div>
      </section>

      <section class="app-screen manual-screen" data-screen-panel="manual">
        <header class="page-header">
          <div>
            <p class="eyebrow">DOSSIER TECHNIQUE · TRK 502 / 502 X</p>
            <h2>Le manuel, rendu exploitable.</h2>
            <p>Conseils, valeurs, fluides et tableaux repris du manuel utilisateur français, comparés au manuel d’atelier.</p>
          </div>
          <a class="manual-download" href="${publicAsset(manualPdfPath)}" target="_blank" rel="noopener"><i data-lucide="file-text"></i> Ouvrir le PDF</a>
        </header>
        <div class="manual-index" role="group" aria-label="Sections du manuel">
          <button class="active" data-manual-section="advice">Conseils d'entretien</button>
          <button data-manual-section="schedule">Tableau périodique</button>
          <button data-manual-section="specs">Valeurs & couples</button>
          <button data-manual-section="electrical">Électricité</button>
        </div>
        <div class="manual-content">
          <section class="manual-view active" data-manual-panel="advice">
            <div class="manual-intro"><p class="eyebrow">GESTES ESSENTIELS</p><h3>Ce que le manuel recommande pour garder la moto fiable.</h3></div>
            <div class="advice-list" id="adviceList"></div>
          </section>
          <section class="manual-view" data-manual-panel="schedule">
            <div class="manual-intro"><p class="eyebrow">PÉRIODICITÉS CONSTRUCTEUR</p><h3>Contrôler, régler, lubrifier ou remplacer.</h3></div>
            <div class="schedule-legend">
              <p><strong>I</strong> inspecter, régler, nettoyer, lubrifier ou remplacer selon besoin</p>
              <p><strong>R</strong> remplacer · <strong>T</strong> serrer au couple prescrit</p>
              <p>Après 25 000 km, le cycle reprend tous les 6 000 km. Le contrôle annuel est inutile si un coupon a été fait dans l’année.</p>
            </div>
            <div class="manual-schedule" id="manualSchedule" tabindex="0" role="region" aria-label="Tableau périodique constructeur"></div>
          </section>
          <section class="manual-view" data-manual-panel="specs">
            <div class="manual-intro"><p class="eyebrow">VALEURS DE RÉFÉRENCE</p><h3>Réglages, couples, fluides et pressions.</h3></div>
            <div class="manual-grid" id="manualGrid"></div>
          </section>
          <section class="manual-view" data-manual-panel="electrical">
            <div class="manual-intro"><p class="eyebrow">ÉLECTRICITÉ</p><h3>Fusibles, batterie et schéma électrique.</h3></div>
            <div class="wiring-layout"><div class="manual-grid" id="electricalManualGrid"></div><a href="${publicAsset('manual/electrical-system.png')}" target="_blank" rel="noopener" title="Ouvrir en taille réelle"><img src="${publicAsset('manual/electrical-system.png')}" alt="Schéma électrique constructeur de la TRK 502 X" loading="lazy" /></a></div>
          </section>
        </div>
      </section>
    </main>

    <dialog class="assistant-drawer" id="assistantDrawer" aria-labelledby="assistantTitle">
      <header>
        <div><span id="assistantTitle">ASSISTANT TRK</span><small>Cherche dans les manuels, le catalogue et votre carnet</small></div>
        <button data-close-dialog aria-label="Fermer l’assistant"><i data-lucide="x"></i></button>
      </header>
      <div class="assistant-body" id="assistantBody">
        <div id="assistantAnswer" aria-live="polite"></div>
        <div class="assistant-prompts" id="assistantPrompts"></div>
      </div>
      <form class="assistant-question" id="assistantQuestion">
        <label for="assistantInput">QUESTION SUR LA MOTO</label>
        <div><input id="assistantInput" placeholder="Ex. Quelle pression pour les pneus ?" autocomplete="off" enterkeyhint="search" /><button aria-label="Envoyer"><i data-lucide="arrow-up"></i></button></div>
      </form>
    </dialog>

    <dialog class="mobile-more-sheet" id="mobileMoreSheet" aria-label="Navigation complémentaire">
      <div><span>PLUS</span><button data-close-dialog aria-label="Fermer"><i data-lucide="x"></i></button></div>
      <button data-screen-jump="journal"><i data-lucide="notebook-tabs"></i><span><strong>Journal</strong><small>Interventions, notes et sauvegarde</small></span></button>
      <button data-screen-jump="manual"><i data-lucide="library-big"></i><span><strong>Dossier technique</strong><small>Manuel, tableaux et valeurs</small></span></button>
    </dialog>

    <dialog class="app-dialog" id="odometerDialog" aria-labelledby="odometerTitle">
      <form id="odometerForm" novalidate>
        <button type="button" class="dialog-close" data-close-dialog aria-label="Fermer"><i data-lucide="x"></i></button>
        <p class="eyebrow">MISE À JOUR</p><h2 id="odometerTitle">Kilométrage actuel</h2><p>Relevez le compteur : le plan est recalculé aussitôt.</p>
        <label class="odometer-input"><input id="odometerInput" aria-label="Kilométrage" aria-describedby="odometerError" type="number" min="0" max="999999" step="1" inputmode="numeric" /><span>km</span></label>
        <p class="form-error" id="odometerError" role="alert"></p>
        <div class="dialog-actions"><button type="button" class="text-action" data-close-dialog>Annuler</button><button type="submit" class="primary-action">Mettre à jour</button></div>
      </form>
    </dialog>

    <dialog class="app-dialog service-dialog" id="serviceDialog" aria-labelledby="serviceDialogTitle">
      <form id="serviceForm" novalidate>
        <button type="button" class="dialog-close" data-close-dialog aria-label="Fermer"><i data-lucide="x"></i></button>
        <p class="eyebrow">CARNET D’ENTRETIEN</p><h2 id="serviceDialogTitle">Noter une intervention</h2>
        <label><span>Opération</span><select id="serviceSelect"></select></label>
        <p class="service-hint" id="serviceHint"></p>
        <div class="form-row"><label><span>Date</span><input id="serviceDate" type="date" /></label><label><span>Kilométrage</span><input id="serviceOdometer" type="number" min="0" max="999999" step="1" inputmode="numeric" /></label></div>
        <label><span>Note facultative</span><textarea id="serviceNote" rows="3" maxlength="2000" placeholder="Pièces utilisées, observations…"></textarea></label>
        <p class="form-error" id="serviceError" role="alert"></p>
        <div class="dialog-actions"><button type="button" class="text-action" data-close-dialog>Annuler</button><button type="submit" class="primary-action">Enregistrer</button></div>
      </form>
    </dialog>

    <div class="toast" id="toast" role="status" hidden><span id="toastText"></span><button id="toastAction" hidden>Annuler</button></div>
  </div>
`;
