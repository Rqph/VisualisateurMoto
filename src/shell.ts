import { manualPdfPath } from './manual.ts';

export function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export const shell = `
  <a class="skip-link" href="#workspace">Aller au contenu</a>
  <div class="app-shell">
    <header class="topbar">
      <h1 class="wordmark" translate="no">Fil Rouge 502</h1>
      <nav class="primary-nav" aria-label="Navigation principale">
        <a href="#/garage" data-screen="garage"><i data-lucide="activity"></i><span>Briefing</span></a>
        <a href="#/maintenance" data-screen="maintenance"><i data-lucide="clipboard-check"></i><span>Plan</span><em id="dueBadge" hidden></em></a>
        <a href="#/workshop" data-screen="workshop"><i data-lucide="wrench"></i><span>Atelier</span></a>
        <a href="#/journal" data-screen="journal"><i data-lucide="notebook-tabs"></i><span>Journal</span></a>
        <a href="#/manual" data-screen="manual"><i data-lucide="library-big"></i><span>Dossier</span></a>
      </nav>
      <button class="assistant-trigger" data-assistant-open aria-label="Demander à l’assistant"><i data-lucide="search"></i><span>Demander à l’assistant</span></button>
    </header>

    <main class="workspace" id="workspace" tabindex="-1">
      <section class="app-screen garage-screen" data-screen-panel="garage" aria-labelledby="diagnosticHeadline">
        <div class="road">
          <div class="road-copy">
            <p class="road-date" id="garageDate"></p>
            <h2 id="diagnosticHeadline"></h2>
            <p class="road-summary" id="diagnosticSummary"></p>
            <div class="road-actions">
              <button id="editOdometer"></button>
              <button class="text-action" id="unknownOperations" data-screen-jump="maintenance" hidden></button>
            </div>
          </div>
          <img class="road-bike" src="${publicAsset('media/trk-502x-red-black.png')}" width="380" height="320" fetchpriority="high" alt="Benelli TRK 502 X rouge et noire" />
          <ol class="road-line" id="roadbookTrack" aria-label="Kilométrage actuel et prochaines échéances"></ol>
        </div>

        <div class="garage-grid">
          <section class="next-service" aria-labelledby="nextServiceTitle">
            <div>
              <h3 id="nextServiceTitle"></h3>
              <p class="next-due"><strong id="nextServiceDue"></strong> <span id="nextServiceType"></span></p>
              <p class="next-details" id="nextServiceSummary"></p>
              <div class="service-actions">
                <button class="primary-action" id="logServiceButton">Noter comme fait</button>
                <button class="secondary-action" id="nextWorkshop">Voir dans l’atelier</button>
              </div>
              <div class="source-note" id="nextServiceSource"></div>
            </div>
            <div class="following">
              <h4>Ensuite</h4>
              <div class="priority-list" id="priorityList"></div>
              <button class="text-action" data-screen-jump="maintenance">Voir tout le plan</button>
            </div>
          </section>

          <section class="pre-ride" aria-labelledby="preRideTitle">
            <h3 id="preRideTitle">Avant de partir</h3>
            <p id="preRideDate"></p>
            <div class="pre-ride-list" id="preRideList"></div>
            <button class="secondary-action" id="savePreRide">Enregistrer le contrôle</button>
            <p class="check-feedback" id="checkFeedback" aria-live="polite"></p>
          </section>
        </div>
      </section>

      <section class="app-screen page" data-screen-panel="maintenance" aria-labelledby="planTitle">
        <header class="page-header">
          <div>
            <h2 id="planTitle">Plan d’entretien</h2>
            <p id="scheduleSummary"></p>
          </div>
          <button class="primary-action" data-add-service><i data-lucide="plus"></i>Noter une intervention</button>
        </header>
        <div class="page-tools">
          <div class="segmented" role="group" aria-label="Filtrer le plan">
            <button class="active" data-maintenance-filter="upcoming">À prévoir</button>
            <button data-maintenance-filter="all">Tout le plan</button>
          </div>
          <label class="search-box"><i data-lucide="search"></i><input id="maintenanceSearch" name="maintenance-search" type="search" autocomplete="off" aria-label="Rechercher une opération" placeholder="Huile, chaîne, freins…" /></label>
        </div>
        <div class="maintenance-list" id="maintenanceList"></div>
      </section>

      <section class="app-screen workshop-screen" data-screen-panel="workshop" aria-labelledby="selectedTitle">
        <div class="technical-sidebar">
          <label class="search-box"><i data-lucide="search"></i><input id="searchInput" name="part-search" type="search" autocomplete="off" aria-label="Rechercher une vue ou une pièce" placeholder="Vue ou pièce…" /></label>
          <div class="system-tabs" id="systemTabs" role="group" aria-label="Filtrer par système"></div>
          <div class="assembly-list" id="assemblyList"></div>
        </div>

        <div class="stage">
          <div class="toolbar">
            <div class="segmented" role="group" aria-label="Mode d’affichage">
              <button data-mode="bike">Moto entière</button>
              <button data-mode="diagram">Dessin</button>
              <button data-mode="model">Modèle 3D</button>
              <button data-mode="electrical" aria-label="Électricité, schéma constructeur">Électricité</button>
            </div>
            <label class="range-control"><span>Écarter les pièces</span><input id="spreadRange" type="range" min="0" max="1.5" value="0" step="0.01" /></label>
            <button id="resetButton" class="icon-button" aria-label="Recentrer la vue" title="Recentrer la vue"><i data-lucide="rotate-ccw"></i></button>
          </div>
          <div class="stage-view">
            <a class="diagram-stage" id="stageDiagramLink" target="_blank" rel="noopener" title="Ouvrir en taille réelle"><img id="stageDiagramImage" alt="" /></a>
            <div id="viewport" class="viewport"></div>
          </div>
          <p class="viewport-status" id="viewportStatus" role="status"></p>
          <section class="part-card" id="partCard" aria-label="Pièce sélectionnée" aria-live="polite" hidden></section>
        </div>

        <aside class="inspector">
          <section>
            <h2 id="selectedTitle"></h2>
            <p class="selected-meta"><span id="selectedMeta"></span> <a id="sourceLink" target="_blank" rel="noreferrer">Voir sur EasyParts</a></p>
            <div class="parts-list" id="partsList"></div>
          </section>
          <section class="workshop-data">
            <h2>Couples, limites, outils</h2>
            <div id="workshopData"></div>
          </section>
          <section>
            <h2>Entretien de cet assemblage</h2>
            <div class="linked-list" id="linkedMaintenanceList"></div>
          </section>
        </aside>
      </section>

      <section class="app-screen page" data-screen-panel="journal" aria-labelledby="journalTitle">
        <header class="page-header">
          <div>
            <h2 id="journalTitle">Journal</h2>
            <p id="journalSummary"></p>
          </div>
          <button class="primary-action" data-add-service><i data-lucide="plus"></i>Noter une intervention</button>
        </header>
        <div class="journal-layout">
          <div class="journal-timeline" id="journalTimeline"></div>
          <aside class="backup">
            <h3>Garder une copie</h3>
            <p>Votre carnet est enregistré dans ce navigateur, sur cet appareil. Exportez-le pour le sauvegarder ou le passer sur un autre appareil.</p>
            <div>
              <button class="secondary-action" id="exportBackup"><i data-lucide="download"></i>Exporter</button>
              <button class="secondary-action" id="importBackup"><i data-lucide="upload"></i>Importer</button>
            </div>
            <input id="backupFile" type="file" accept="application/json,.json" aria-label="Fichier de sauvegarde" hidden />
          </aside>
        </div>
      </section>

      <section class="app-screen page" data-screen-panel="manual" aria-labelledby="manualTitle">
        <header class="page-header">
          <div>
            <h2 id="manualTitle">Dossier technique</h2>
            <p>Conseils, valeurs et tableaux du manuel utilisateur français, comparés au manuel d’atelier.</p>
          </div>
          <a class="secondary-action" href="${publicAsset(manualPdfPath)}" target="_blank" rel="noopener"><i data-lucide="file-text"></i>Ouvrir le manuel (PDF)</a>
        </header>
        <div class="page-tools">
          <nav class="segmented" aria-label="Sections du dossier">
            <a href="#/manual/advice" data-manual-section="advice">Conseils</a>
            <a href="#/manual/schedule" data-manual-section="schedule">Tableau périodique</a>
            <a href="#/manual/specs" data-manual-section="specs">Valeurs et couples</a>
            <a href="#/manual/electrical" data-manual-section="electrical">Électricité</a>
          </nav>
        </div>
        <section class="manual-view" data-manual-panel="advice" aria-label="Conseils d’entretien">
          <div class="advice-list" id="adviceList"></div>
        </section>
        <section class="manual-view" data-manual-panel="schedule" aria-label="Tableau périodique">
          <div class="schedule-legend">
            <p><b class="code-I">I</b> Inspecter, régler, nettoyer, lubrifier ou remplacer selon besoin</p>
            <p><b class="code-R">R</b> Remplacer</p>
            <p><b class="code-T">T</b> Serrer au couple prescrit</p>
          </div>
          <p class="schedule-note">Après 25 000 km, le cycle reprend tous les 6 000 km. Le contrôle annuel est inutile si un coupon a été fait dans l’année.</p>
          <div class="manual-schedule" id="manualSchedule" tabindex="0" role="region" aria-label="Tableau périodique constructeur"></div>
        </section>
        <section class="manual-view" data-manual-panel="specs" aria-label="Valeurs et couples">
          <div class="manual-grid" id="manualGrid"></div>
        </section>
        <section class="manual-view" data-manual-panel="electrical" aria-label="Électricité">
          <div class="wiring-layout">
            <div class="manual-grid" id="electricalManualGrid"></div>
            <a href="${publicAsset('manual/electrical-system.png')}" target="_blank" rel="noopener" title="Ouvrir en taille réelle"><img src="${publicAsset('manual/electrical-system.png')}" width="1819" height="1282" alt="Schéma électrique constructeur de la TRK 502 X" loading="lazy" /></a>
          </div>
        </section>
      </section>
    </main>

    <dialog class="assistant-drawer" id="assistantDrawer" aria-labelledby="assistantTitle">
      <header>
        <div>
          <h2 id="assistantTitle">Assistant</h2>
          <p>Cherche dans les manuels, le catalogue et votre carnet</p>
        </div>
        <button class="icon-button" data-close-dialog aria-label="Fermer l’assistant"><i data-lucide="x"></i></button>
      </header>
      <div class="assistant-body" id="assistantBody">
        <div id="assistantAnswer" aria-live="polite"></div>
        <div class="assistant-prompts" id="assistantPrompts"></div>
      </div>
      <form class="assistant-question" id="assistantQuestion">
        <label for="assistantInput">Votre question</label>
        <div><input id="assistantInput" name="question" placeholder="Quelle pression pour les pneus ?" autocomplete="off" enterkeyhint="search" /><button aria-label="Envoyer"><i data-lucide="arrow-up"></i></button></div>
      </form>
    </dialog>

    <dialog class="app-dialog" id="odometerDialog" aria-labelledby="odometerTitle">
      <form id="odometerForm" novalidate>
        <button type="button" class="icon-button dialog-close" data-close-dialog aria-label="Fermer"><i data-lucide="x"></i></button>
        <h2 id="odometerTitle">Kilométrage actuel</h2>
        <p>Relevez le compteur : le plan est recalculé aussitôt.</p>
        <label class="odometer-input"><input id="odometerInput" name="odometer" autocomplete="off" aria-label="Kilométrage" aria-describedby="odometerError" type="number" min="0" max="999999" step="1" inputmode="numeric" /><span>km</span></label>
        <p class="form-error" id="odometerError" role="alert"></p>
        <div class="dialog-actions"><button type="button" class="secondary-action" data-close-dialog>Annuler</button><button type="submit" class="primary-action">Mettre à jour</button></div>
      </form>
    </dialog>

    <dialog class="app-dialog" id="serviceDialog" aria-labelledby="serviceDialogTitle">
      <form id="serviceForm" novalidate>
        <button type="button" class="icon-button dialog-close" data-close-dialog aria-label="Fermer"><i data-lucide="x"></i></button>
        <h2 id="serviceDialogTitle">Noter une intervention</h2>
        <label><span>Opération</span><select id="serviceSelect" name="operation"></select></label>
        <p class="service-hint" id="serviceHint"></p>
        <div class="form-row"><label><span>Date</span><input id="serviceDate" name="date" type="date" aria-describedby="serviceError" /></label><label><span>Kilométrage</span><input id="serviceOdometer" name="service-odometer" autocomplete="off" aria-describedby="serviceError" type="number" min="0" max="999999" step="1" inputmode="numeric" /></label></div>
        <label><span>Note facultative</span><textarea id="serviceNote" name="note" rows="3" maxlength="2000" placeholder="Pièces utilisées, observations…"></textarea></label>
        <p class="form-error" id="serviceError" role="alert"></p>
        <div class="dialog-actions"><button type="button" class="secondary-action" data-close-dialog>Annuler</button><button type="submit" class="primary-action">Enregistrer</button></div>
      </form>
    </dialog>

    <div class="toast" id="toast" role="status" hidden><span id="toastText"></span><button id="toastAction" hidden>Annuler</button></div>
  </div>
`;
