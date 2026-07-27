import './styles.css';
import './fil-rouge.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { createIcons, icons } from 'lucide';
import { manualSummary, systemColors, systemLabels } from './manual';
import {
  maintenanceAdvice,
  maintenanceSchedule,
  periodicChecklist,
  preRideChecks,
  type MaintenanceItem
} from './maintenance';

type Part = {
  number: string;
  name: string;
  url: string;
};

type PartView = {
  index: number;
  diagramId: string;
  title: string;
  system: string;
  sourceUrl: string;
  imageSourceUrl: string;
  imagePath: string;
  parts: Part[];
};

type PartsPayload = {
  model: string;
  source: string;
  generatedAt: string;
  views: PartView[];
};

type Layout = {
  anchor: THREE.Vector3;
  direction: THREE.Vector3;
  size: THREE.Vector3;
};

type AssemblyRecord = {
  view: PartView;
  group: THREE.Group;
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  label: THREE.Sprite;
  anchor: THREE.Vector3;
  direction: THREE.Vector3;
};

type PickResult = {
  record: AssemblyRecord;
  partNumber: string | null;
};

type CadModelAsset = {
  path: string;
  targetSize: number;
  position: [number, number, number];
  rotation: [number, number, number];
};

type MaintenanceEvent = {
  id: string;
  maintenanceId: string;
  date: string;
  odometer: number;
  note: string;
};

type GarageState = {
  odometer: number;
  events: MaintenanceEvent[];
  lastPreRide?: string;
};

type ComputedMaintenance = MaintenanceItem & {
  nextKm: number | null;
  remainingKm: number | null;
  nextDate: string | null;
  remainingDays: number | null;
  lastEvent?: MaintenanceEvent;
  status: 'overdue' | 'due' | 'soon' | 'upcoming' | 'time';
};

const app = document.querySelector<HTMLDivElement>('#app');

if (!app) {
  throw new Error('Missing app root');
}

function publicAsset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

app.innerHTML = `
  <div class="app-shell">
    <aside class="app-nav">
      <div class="brand-block">
        <div class="mark"><span>TRK</span><small>X</small></div>
        <div>
          <h1>TRK 502 X</h1>
          <p>2020 · Rouge / noir</p>
        </div>
      </div>

      <div class="bike-identity">
        <span class="bike-status"><span></span> 01 / Moto active</span>
        <strong id="navOdometer">23 480 km</strong>
        <small>TRK 502 X · 2020</small>
      </div>

      <nav class="primary-nav" aria-label="Navigation principale">
        <button class="active" data-screen="garage"><i data-lucide="activity"></i><span>Briefing</span></button>
        <button data-screen="maintenance"><i data-lucide="git-commit-horizontal"></i><span>Plan</span><em id="dueBadge">0</em></button>
        <button data-screen="workshop"><i data-lucide="scan-line"></i><span>Atelier</span></button>
        <button class="secondary-destination" data-screen="journal"><i data-lucide="notebook-tabs"></i><span>Journal</span></button>
        <button class="secondary-destination" data-screen="manual"><i data-lucide="library-big"></i><span>Dossier</span></button>
        <button class="mobile-more-trigger" id="mobileMoreTrigger"><i data-lucide="menu"></i><span>Plus</span></button>
      </nav>

      <div class="nav-footer">
        <span>SOURCES ACTIVES</span>
        <strong>Manuel officiel + catalogue</strong>
        <small>TRK 502 / 502 X · E4</small>
      </div>
    </aside>

    <main class="workspace">
      <header class="command-bar">
        <div>
          <span>BENELLI / ASSISTANT PERSONNEL</span>
          <strong>FIL ROUGE 502</strong>
        </div>
        <button class="assistant-trigger" data-assistant-open><i data-lucide="circle-dot"></i> Demander à l'assistant</button>
      </header>

      <section class="app-screen active" data-screen-panel="garage">
        <header class="page-header garage-header">
          <div class="diagnostic-copy">
            <p class="eyebrow" id="garageDate">BRIEFING PERSONNEL</p>
            <h2 id="diagnosticHeadline">Rien de critique.<br /><span>Une chose à préparer.</span></h2>
            <p id="diagnosticSummary">L'assistant croise le kilométrage, le manuel constructeur et votre historique.</p>
            <div class="diagnostic-state">
              <span><i></i> État suivi</span>
              <span id="diagnosticDue">1 priorité</span>
              <span>Sources vérifiées</span>
            </div>
          </div>
          <div class="garage-bike-visual" aria-label="Benelli TRK 502 X rouge et noire">
            <span>VOTRE MOTO · RÉFÉRENCE VISUELLE</span>
            <img src="${publicAsset('media/trk-502x-red-black.png')}" alt="Benelli TRK 502 X rouge et noire, vue de trois quarts" />
          </div>
          <button class="odometer-button" id="editOdometer">
            <span>KILOMÉTRAGE ACTUEL</span>
            <strong id="headerOdometer">23 480</strong>
            <em>km</em>
            <i data-lucide="pencil"></i>
          </button>
        </header>

        <div class="garage-grid">
          <section class="next-service">
            <div class="section-kicker"><span>PROCHAINE INTERVENTION</span><em id="nextStatus">À VENIR</em></div>
            <p class="service-type" id="nextServiceType">Révision périodique</p>
            <h3 id="nextServiceTitle">Entretien des 25 000 km</h3>
            <div class="distance-callout"><strong id="distanceValue">1 520</strong><span>km restants</span></div>
            <p class="service-summary" id="nextServiceSummary">Contrôles moteur, freinage, transmission et éléments de sécurité prescrits par le manuel.</p>
            <div class="service-actions">
              <button class="primary-action" data-workshop-diagram="248118">Localiser dans l'atelier <i data-lucide="arrow-right"></i></button>
              <button class="text-action" data-screen-jump="maintenance">Voir dans le plan</button>
              <button class="text-action" id="logServiceButton">Noter comme terminée</button>
            </div>
            <div class="source-note">
              <i data-lucide="shield-check"></i>
              <span>Données vérifiées dans le manuel constructeur. Les opérations marquées <b>atelier</b> sont à confier à un professionnel.</span>
            </div>
          </section>

          <section class="roadbook" aria-labelledby="roadbookTitle">
            <div class="section-kicker"><span id="roadbookTitle">RUBAN KILOMÉTRIQUE</span><em>VIE DE LA MOTO</em></div>
            <div class="roadbook-track" id="roadbookTrack"></div>
          </section>

          <aside class="garage-assistant">
            <div class="section-kicker"><span>ASSISTANT GARAGISTE</span><em>CONTEXTE ACTIF</em></div>
            <h3>Le tour de contrôle</h3>
            <p id="assistantGarageInsight">Je vous aide à vérifier l'essentiel, puis à préparer l'intervention prioritaire.</p>
            <div class="pre-ride-list" id="preRideList"></div>
            <button class="check-action" id="savePreRide"><i data-lucide="check"></i> Enregistrer le contrôle</button>
            <p class="check-feedback" id="checkFeedback" aria-live="polite"></p>
          </aside>
        </div>

        <section class="priority-strip">
          <div><p class="eyebrow">LIGNE D'ATELIER</p><h3>Du constat à l'intervention</h3></div>
          <div class="priority-list" id="priorityList"></div>
          <button class="text-action" data-screen-jump="maintenance">Voir tout le planning <i data-lucide="arrow-right"></i></button>
        </section>
      </section>

      <section class="app-screen maintenance-screen" data-screen-panel="maintenance">
        <header class="page-header">
          <div>
            <p class="eyebrow">PLAN D'ENTRETIEN · SOURCÉ</p>
            <h2>Chaque échéance, clairement.</h2>
            <p>Échéances calculées d'après votre kilométrage et les périodicités du manuel.</p>
          </div>
          <button class="primary-action" id="addIntervention"><i data-lucide="plus"></i> Ajouter une intervention</button>
        </header>
        <div class="maintenance-toolbar">
          <div class="maintenance-tabs" role="tablist">
            <button class="active" data-maintenance-filter="upcoming">À faire</button>
            <button data-maintenance-filter="all">Planning complet</button>
            <button data-maintenance-filter="history">Historique</button>
          </div>
          <label class="schedule-search"><i data-lucide="search"></i><input id="maintenanceSearch" type="search" placeholder="Huile, chaîne, freins..." /></label>
        </div>
        <div class="schedule-summary" id="scheduleSummary"></div>
        <div class="maintenance-list" id="maintenanceList"></div>
      </section>

      <section class="app-screen workshop-screen" data-screen-panel="workshop">
        <div class="technical-sidebar">
          <div class="technical-heading"><p class="eyebrow">VUE TECHNIQUE</p><h2>Localiser. Comprendre. Intervenir.</h2></div>
          <label class="search-box"><i data-lucide="search"></i><input id="searchInput" type="search" placeholder="Rechercher une vue ou une pièce" /></label>
          <div class="system-tabs" id="systemTabs"></div>
          <div class="assembly-list" id="assemblyList"></div>
        </div>

        <div class="stage">
          <div class="toolbar">
            <div class="mode-switch" id="modeSwitch" role="tablist" aria-label="Mode d'affichage">
              <button role="tab" aria-label="Dessin pièces" aria-selected="true" data-mode="diagram" class="active"><i data-lucide="panel-top"></i><span>Dessin pièces</span></button>
              <button role="tab" aria-label="Assemblage 3D" aria-selected="false" data-mode="bike"><i data-lucide="box"></i><span>Assemblage 3D</span></button>
              <button role="tab" aria-label="Axes 3D" aria-selected="false" data-mode="exploded"><i data-lucide="move-3d"></i><span>Axes 3D</span></button>
              <button role="tab" aria-label="Schéma électrique" aria-selected="false" data-mode="electrical"><i data-lucide="zap"></i><span>Électrique</span></button>
            </div>
            <span class="mode-fidelity" id="modeFidelity">Source catalogue · repères non interactifs</span>
            <label class="range-control"><span>Écartement</span><input id="explodeRange" type="range" min="0" max="1.8" value="0" step="0.01" /></label>
            <label class="toggle-control"><input id="labelToggle" type="checkbox" checked /><span>Repères</span></label>
            <button id="focusButton" class="icon-button" aria-label="Centrer la sélection" title="Centrer la sélection"><i data-lucide="crosshair"></i></button>
            <button id="resetButton" class="icon-button" aria-label="Réinitialiser la caméra" title="Réinitialiser la caméra"><i data-lucide="rotate-ccw"></i></button>
          </div>
          <div class="diagram-stage active" id="diagramStage">
            <div class="diagram-stage-meta"><span id="stageDiagramId">DESSIN —</span><strong id="stageDiagramTitle">Vue éclatée</strong></div>
            <img id="stageDiagramImage" alt="Dessin de pièces constructeur sélectionné" />
          </div>
          <div id="viewport" class="viewport"></div>
          <div class="viewport-status" id="viewportStatus">Chargement des données...</div>
        </div>

        <aside class="inspector">
          <section class="selection-panel">
            <div class="section-heading"><i data-lucide="wrench"></i><div><span>ASSEMBLAGE SÉLECTIONNÉ</span><h2 id="selectedTitle">Sélection</h2></div></div>
            <div class="meta-row" id="selectedMeta"></div>
            <img id="diagramImage" class="diagram-image" alt="Vue éclatée sélectionnée" />
            <div class="parts-header"><span id="partsCount">0 pièce</span><a id="sourceLink" target="_blank" rel="noreferrer">Commander sur EasyParts</a></div>
            <div class="parts-list" id="partsList"></div>
          </section>
          <section class="linked-maintenance">
            <div class="section-heading"><i data-lucide="clipboard-check"></i><div><span>ENTRETIEN ASSOCIÉ</span><h2>Conseils du garagiste</h2></div></div>
            <div id="linkedMaintenanceList"></div>
          </section>
        </aside>
      </section>

      <section class="app-screen journal-screen" data-screen-panel="journal">
        <header class="page-header">
          <div>
            <p class="eyebrow">JOURNAL DE LA MOTO</p>
            <h2>La mémoire de chaque intervention.</h2>
            <p>Historique local, kilométrage, notes et opérations enregistrées sur votre TRK 502 X.</p>
          </div>
          <button class="primary-action" id="journalAddIntervention"><i data-lucide="plus"></i> Ajouter une intervention</button>
        </header>
        <div class="journal-summary" id="journalSummary"></div>
        <div class="journal-timeline" id="journalTimeline"></div>
      </section>

      <section class="app-screen manual-screen" data-screen-panel="manual">
        <header class="page-header">
          <div>
            <p class="eyebrow">DOSSIER TECHNIQUE · TRK 502 / 502 X</p>
            <h2>Le manuel, rendu exploitable.</h2>
            <p>Conseils, valeurs, fluides et tableaux repris du manuel utilisateur français.</p>
          </div>
          <a class="manual-download" href="${publicAsset('Benelli%20TRK%20502%20X%20Parts/TRK502%20TRK502X%20Owners%20Manual%20-%20FR.pdf')}" target="_blank"><i data-lucide="file-text"></i> Ouvrir le PDF</a>
        </header>
        <nav class="manual-index" aria-label="Sections du manuel">
          <button class="active" data-manual-section="advice">Conseils d'entretien</button>
          <button data-manual-section="schedule">Tableau périodique</button>
          <button data-manual-section="specs">Fluides & valeurs</button>
          <button data-manual-section="electrical">Électricité</button>
        </nav>
        <div class="manual-content">
          <section class="manual-view active" data-manual-panel="advice">
            <div class="manual-intro"><p class="eyebrow">GESTES ESSENTIELS</p><h3>Ce que le manuel recommande pour garder la moto fiable.</h3></div>
            <div class="advice-list" id="adviceList"></div>
          </section>
          <section class="manual-view" data-manual-panel="schedule">
            <div class="manual-intro"><p class="eyebrow">PÉRIODICITÉS CONSTRUCTEUR</p><h3>Contrôler, régler, lubrifier ou remplacer.</h3></div>
            <div class="schedule-legend">
              <p><strong>Coupons :</strong> 1 000 · 7 000 · 13 000 · 19 000 · 25 000 km, puis reprendre le cycle tous les 6 000 km.</p>
              <p><strong>Contrôle annuel :</strong> inutile si un coupon périodique a déjà été effectué dans l'année.</p>
              <p><strong>Légende du manuel :</strong> I = inspecter, régler, nettoyer, lubrifier ou remplacer selon besoin · R = remplacer · T = serrer au couple.</p>
            </div>
            <div class="manual-schedule" id="manualSchedule"></div>
          </section>
          <section class="manual-view" data-manual-panel="specs">
            <div class="manual-intro"><p class="eyebrow">VALEURS DE RÉFÉRENCE</p><h3>Fluides, pressions et caractéristiques d'usage.</h3></div>
            <div class="manual-grid" id="manualGrid"></div>
          </section>
          <section class="manual-view" data-manual-panel="electrical">
            <div class="manual-intro"><p class="eyebrow">ÉLECTRICITÉ</p><h3>Fusibles, batterie et schéma électrique.</h3></div>
            <div class="wiring-layout"><div class="manual-grid" id="electricalManualGrid"></div><img src="${publicAsset('manual/electrical-system.png')}" alt="Schéma électrique TRK 502 X" /></div>
          </section>
        </div>
      </section>
    </main>

    <button class="floating-assistant" data-assistant-open aria-label="Ouvrir l'assistant"><i data-lucide="message-square-text"></i></button>

    <div class="assistant-scrim" id="assistantScrim"></div>
    <aside class="assistant-drawer" id="assistantDrawer" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="assistantTitle">
      <header>
        <div><span>ASSISTANT TRK</span><small>Contexte conservé</small></div>
        <button id="assistantClose" aria-label="Fermer l'assistant"><i data-lucide="x"></i></button>
      </header>
      <div class="assistant-body">
        <p class="eyebrow">BRIEFING ASSISTANT</p>
        <h2 id="assistantTitle">Je garde le fil de votre moto.</h2>
        <p id="assistantMessage">Je croise le manuel, votre kilométrage et les données catalogue pour vous proposer la prochaine action utile.</p>
        <div class="assistant-provenance">
          <span><i data-lucide="shield-check"></i> Manuel constructeur</span>
          <span><i data-lucide="history"></i> Historique local</span>
        </div>
        <div class="assistant-prompts">
          <button data-assistant-action="chain">Où se trouve le kit chaîne ? <i data-lucide="arrow-up-right"></i></button>
          <button data-assistant-action="plan">Que dois-je entretenir bientôt ? <i data-lucide="arrow-up-right"></i></button>
          <button data-assistant-action="manual">Montre-moi les conseils du manuel <i data-lucide="arrow-up-right"></i></button>
        </div>
      </div>
      <form class="assistant-question" id="assistantQuestion">
        <label for="assistantInput">QUESTION SUR LA MOTO</label>
        <div><input id="assistantInput" placeholder="Ex. Pourquoi tous les 500 km ?" /><button aria-label="Envoyer"><i data-lucide="arrow-up"></i></button></div>
      </form>
    </aside>

    <div class="mobile-more-sheet" id="mobileMoreSheet" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Navigation complémentaire">
      <div><span>PLUS</span><button id="mobileMoreClose" aria-label="Fermer"><i data-lucide="x"></i></button></div>
      <button data-more-screen="journal"><i data-lucide="notebook-tabs"></i><span><strong>Journal</strong><small>Interventions et notes</small></span></button>
      <button data-more-screen="manual"><i data-lucide="library-big"></i><span><strong>Dossier technique</strong><small>Manuel, tableaux et valeurs</small></span></button>
    </div>

    <dialog class="app-dialog" id="odometerDialog">
      <form method="dialog">
        <button class="dialog-close" value="cancel" aria-label="Fermer"><i data-lucide="x"></i></button>
        <p class="eyebrow">MISE À JOUR</p><h2>Kilométrage actuel</h2><p>Le planning sera recalculé dès l'enregistrement.</p>
        <label class="odometer-input"><input id="odometerInput" type="number" min="0" max="999999" step="1" inputmode="numeric" /><span>km</span></label>
        <div class="dialog-actions"><button value="cancel" class="text-action">Annuler</button><button value="default" class="primary-action" id="saveOdometer">Mettre à jour</button></div>
      </form>
    </dialog>

    <dialog class="app-dialog service-dialog" id="serviceDialog">
      <form method="dialog">
        <button class="dialog-close" value="cancel" aria-label="Fermer"><i data-lucide="x"></i></button>
        <p class="eyebrow">CARNET D'ENTRETIEN</p><h2>Noter une intervention</h2><p>Cette saisie reste enregistrée sur cet appareil et recalcule la prochaine échéance.</p>
        <label><span>Opération</span><select id="serviceSelect"></select></label>
        <div class="form-row"><label><span>Date</span><input id="serviceDate" type="date" /></label><label><span>Kilométrage</span><input id="serviceOdometer" type="number" min="0" step="1" /></label></div>
        <label><span>Note facultative</span><textarea id="serviceNote" rows="3" placeholder="Pièces utilisées, observations..."></textarea></label>
        <div class="dialog-actions"><button value="cancel" class="text-action">Annuler</button><button value="default" class="primary-action" id="saveService">Enregistrer l'intervention</button></div>
      </form>
    </dialog>
  </div>
`;

createIcons({ icons });

const viewport = document.querySelector<HTMLDivElement>('#viewport')!;
const viewportStatus = document.querySelector<HTMLDivElement>('#viewportStatus')!;
const assemblyList = document.querySelector<HTMLDivElement>('#assemblyList')!;
const systemTabs = document.querySelector<HTMLDivElement>('#systemTabs')!;
const searchInput = document.querySelector<HTMLInputElement>('#searchInput')!;
const explodeRange = document.querySelector<HTMLInputElement>('#explodeRange')!;
const labelToggle = document.querySelector<HTMLInputElement>('#labelToggle')!;
const selectedTitle = document.querySelector<HTMLHeadingElement>('#selectedTitle')!;
const selectedMeta = document.querySelector<HTMLDivElement>('#selectedMeta')!;
const diagramImage = document.querySelector<HTMLImageElement>('#diagramImage')!;
const diagramStage = document.querySelector<HTMLDivElement>('#diagramStage')!;
const stageDiagramImage = document.querySelector<HTMLImageElement>('#stageDiagramImage')!;
const stageDiagramId = document.querySelector<HTMLSpanElement>('#stageDiagramId')!;
const stageDiagramTitle = document.querySelector<HTMLElement>('#stageDiagramTitle')!;
const partsCount = document.querySelector<HTMLSpanElement>('#partsCount')!;
const partsList = document.querySelector<HTMLDivElement>('#partsList')!;
const sourceLink = document.querySelector<HTMLAnchorElement>('#sourceLink')!;
const manualGrid = document.querySelector<HTMLDivElement>('#manualGrid')!;
const electricalManualGrid = document.querySelector<HTMLDivElement>('#electricalManualGrid')!;
const linkedMaintenanceList = document.querySelector<HTMLDivElement>('#linkedMaintenanceList')!;
const resetButton = document.querySelector<HTMLButtonElement>('#resetButton')!;
const focusButton = document.querySelector<HTMLButtonElement>('#focusButton')!;
const maintenanceList = document.querySelector<HTMLDivElement>('#maintenanceList')!;
const maintenanceSearch = document.querySelector<HTMLInputElement>('#maintenanceSearch')!;
const scheduleSummary = document.querySelector<HTMLDivElement>('#scheduleSummary')!;
const roadbookTrack = document.querySelector<HTMLDivElement>('#roadbookTrack')!;
const priorityList = document.querySelector<HTMLDivElement>('#priorityList')!;
const preRideList = document.querySelector<HTMLDivElement>('#preRideList')!;
const adviceList = document.querySelector<HTMLDivElement>('#adviceList')!;
const manualSchedule = document.querySelector<HTMLDivElement>('#manualSchedule')!;
const odometerDialog = document.querySelector<HTMLDialogElement>('#odometerDialog')!;
const serviceDialog = document.querySelector<HTMLDialogElement>('#serviceDialog')!;
const odometerInput = document.querySelector<HTMLInputElement>('#odometerInput')!;
const serviceSelect = document.querySelector<HTMLSelectElement>('#serviceSelect')!;
const serviceDate = document.querySelector<HTMLInputElement>('#serviceDate')!;
const serviceOdometer = document.querySelector<HTMLInputElement>('#serviceOdometer')!;
const serviceNote = document.querySelector<HTMLTextAreaElement>('#serviceNote')!;
const assistantDrawer = document.querySelector<HTMLElement>('#assistantDrawer')!;
const assistantScrim = document.querySelector<HTMLDivElement>('#assistantScrim')!;
const mobileMoreSheet = document.querySelector<HTMLDivElement>('#mobileMoreSheet')!;
const journalTimeline = document.querySelector<HTMLDivElement>('#journalTimeline')!;
const journalSummary = document.querySelector<HTMLDivElement>('#journalSummary')!;
const modeFidelity = document.querySelector<HTMLSpanElement>('#modeFidelity')!;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0d1110');
scene.fog = new THREE.Fog('#0d1110', 4.5, 9.5);

const camera = new THREE.PerspectiveCamera(48, 1, 0.05, 100);
camera.position.set(2.6, 1.45, 2.9);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
viewport.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 0.72, 0);
controls.maxDistance = 7;
controls.minDistance = 0.55;

const raycaster = new THREE.Raycaster();
const gltfLoader = new GLTFLoader();
const pointer = new THREE.Vector2();
const selectable: THREE.Object3D[] = [];
const assemblies: AssemblyRecord[] = [];
const wiringObjects: THREE.Object3D[] = [];
const mechanicalConnections = new THREE.Group();
const referenceMotorcycle = new THREE.Group();

function cadAsset(
  path: string,
  targetSize: number,
  rotation: [number, number, number] = [0, 0, 0],
  position: [number, number, number] = [0, 0, 0]
): CadModelAsset {
  return { path, targetSize, position, rotation };
}

// Every model uses the same motorcycle reference: X front/rear, Y vertical, Z lateral.
const cadModelAssets: Record<string, CadModelAsset> = {
  '248079': cadAsset('/models/complete-engine-248079.glb', 0.62, [0, Math.PI / 2, 0]),
  '248080': cadAsset('/models/camshaft-timing-248080.glb', 0.48, [0, Math.PI / 2, 0]),
  '248081': cadAsset('/models/cylinder-head-248081.glb', 0.52, [0, Math.PI / 2, 0]),
  '248082': cadAsset('/models/crank-gear-248082.glb', 0.46, [0, Math.PI / 2, 0]),
  '248083': cadAsset('/models/allumage-demarreur-stator-248083.glb', 0.42, [0, Math.PI / 2, 0]),
  '248084': cadAsset('/models/half-crankcases-248084.glb', 0.54, [0, Math.PI / 2, 0]),
  '248085': cadAsset('/models/lh-engine-cover-248085.glb', 0.38, [0, Math.PI / 2, 0]),
  '248086': cadAsset('/models/rh-engine-covers-248086.glb', 0.42, [0, Math.PI / 2, 0]),
  '248087': cadAsset('/models/pompe-eau-248087.glb', 0.34, [0, Math.PI / 2, 0]),
  '248088': cadAsset('/models/embrayage-248088.glb', 0.4, [0, Math.PI / 2, 0]),
  '248089': cadAsset('/models/gear-box-248089.glb', 0.5, [0, Math.PI / 2, 0]),
  '248090': cadAsset('/models/corps-de-papillon-248090.glb', 0.42, [0, Math.PI / 2, 0]),
  '248091': cadAsset('/models/lubrification-248091.glb', 0.42, [0, Math.PI / 2, 0]),
  '248092': cadAsset('/models/fourche-248092.glb', 0.9, [0, Math.PI / 2, 0.18]),
  '248093': cadAsset('/models/roue-avant-jante-248093.glb', 0.72, [0, Math.PI / 2, 0]),
  '248094': cadAsset('/models/roue-arriere-jante-248094.glb', 0.68, [0, Math.PI / 2, 0]),
  '248095': cadAsset('/models/echappement-248095.glb', 1.12, [0, Math.PI, 0]),
  '248096': cadAsset('/models/filtre-a-air-248096.glb', 0.54, [0, Math.PI, 0]),
  '248097': cadAsset('/models/reservoir-carburant-radiateur-248097.glb', 0.92, [0, Math.PI, 0]),
  '248098': cadAsset('/models/face-avant-retroviseur-248098.glb', 0.72, [0, Math.PI / 2, 0]),
  '248099': cadAsset('/models/main-fairings-248099.glb', 0.86, [0, Math.PI, 0]),
  '248100': cadAsset('/models/carenage-lateral-248100.glb', 0.78, [0, Math.PI, 0]),
  '248101': cadAsset('/models/bras-oscillant-248101.glb', 0.9, [0, Math.PI, 0]),
  '248102': cadAsset('/models/front-rear-brake-248102.glb', 0.68, [0, Math.PI / 2, 0]),
  '248103': cadAsset('/models/radiateur-pompe-eau-248103.glb', 0.66, [0, Math.PI / 2, 0]),
  '248104': cadAsset('/models/chassis-248104.glb', 1.25, [0, Math.PI, 0]),
  '248105': cadAsset('/models/front-footpeg-248105.glb', 0.56, [0, Math.PI / 2, 0]),
  '248106': cadAsset('/models/rear-footpeg-248106.glb', 0.52, [0, Math.PI / 2, 0]),
  '248107': cadAsset('/models/bequille-centrale-248107.glb', 0.58, [0, Math.PI / 2, 0]),
  '248108': cadAsset('/models/handlebar-ctrl-248108.glb', 0.82, [0, Math.PI / 2, 0]),
  '248109': cadAsset('/models/headlight-fairing-248109.glb', 0.64, [0, Math.PI / 2, 0]),
  '248110': cadAsset('/models/tail-guard-248110.glb', 0.7, [0, Math.PI, 0]),
  '248111': cadAsset('/models/plate-lighting-248111.glb', 0.48, [0, Math.PI / 2, 0]),
  '248112': cadAsset('/models/headlights-instr-248112.glb', 0.58, [0, Math.PI / 2, 0]),
  '248113': cadAsset('/models/front-mudguard-248113.glb', 0.58, [0, Math.PI, 0]),
  '248114': cadAsset('/models/electric-system-248114.glb', 0.82, [0, Math.PI, 0]),
  '248115': cadAsset('/models/side-bags-bracket-248115.glb', 0.86, [0, Math.PI, 0]),
  '248116': cadAsset('/models/workshop-tools-248116.glb', 0.68),
  '248117': cadAsset('/models/maintenance-kit-248117.glb', 0.46),
  '248118': cadAsset('/models/chain-kit-248118.glb', 0.82, [0, Math.PI / 2, 0])
};

const bikeAssemblyIds = new Set([
  '248079',
  '248092',
  '248093',
  '248094',
  '248095',
  '248096',
  '248097',
  '248098',
  '248099',
  '248100',
  '248101',
  '248104',
  '248108',
  '248109',
  '248110',
  '248112',
  '248113',
  '248115',
  '248118'
]);
let views: PartView[] = [];
let selectedView: PartView | null = null;
let activeSystem = 'all';
let activeMode = 'diagram';
let explodeAmount = 0;
let hovered: AssemblyRecord | null = null;
let selectedPartNumber: string | null = null;
let mountedPreloadStarted = false;
let maintenanceFilter = 'upcoming';
let garageState = loadGarageState();
const importedCadModelCount = Object.keys(cadModelAssets).length;
const importedCadLoadState = new Map<string, 'loading' | 'loaded' | 'failed'>();

buildLights();
buildReferenceFloor();
buildBaseMotorcycle();
buildManualPanel();
initializeGarageAssistant();

loadData().catch((error) => {
  viewportStatus.textContent = `Impossible de charger les données : ${error.message}`;
});

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return map[char];
  });
}

function normalizeTitle(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

async function loadData() {
  const response = await fetch(publicAsset('data/parts.json'));
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const payload = (await response.json()) as PartsPayload;
  views = payload.views;
  const status = `${payload.model} - ${views.length} vues eclatees`;
  viewportStatus.dataset.baseStatus = status;
  viewportStatus.textContent = status;
  updateImportedCadStatus();

  buildSystemTabs();
  buildAssemblies();
  buildElectricalHarness();
  buildMechanicalConnections();
  renderAssemblyList();
  selectView(views[0]);
  updateExplosion();
  const chainView = views.find((view) => view.diagramId === '248118');
  if (chainView) selectView(chainView);
  setMode('diagram');
}

function buildLights() {
  scene.add(new THREE.HemisphereLight('#f8f4e8', '#252a31', 1.5));

  const key = new THREE.DirectionalLight('#fff2d0', 2.2);
  key.position.set(2.5, 3.5, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  scene.add(key);

  const rim = new THREE.DirectionalLight('#b9e7ff', 0.65);
  rim.position.set(-2.4, 1.4, -2.6);
  scene.add(rim);
}

function buildReferenceFloor() {
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 3.5),
    new THREE.MeshStandardMaterial({ color: '#23272f', roughness: 0.9, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.01;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(6, 24, '#5c6670', '#303740');
  grid.position.y = 0.002;
  scene.add(grid);
}

function buildBaseMotorcycle() {
  const bike = referenceMotorcycle;
  bike.name = 'TRK502X reference model';
  scene.add(bike);

  const rubber = new THREE.MeshStandardMaterial({ color: '#0c0d0e', roughness: 0.68, metalness: 0.05 });
  const metal = new THREE.MeshStandardMaterial({ color: '#8b949e', roughness: 0.38, metalness: 0.72 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#2b3036', roughness: 0.45, metalness: 0.55 });
  const bodyGreen = new THREE.MeshStandardMaterial({ color: '#c51d2b', roughness: 0.5, metalness: 0.12 });
  const bodyWhite = new THREE.MeshStandardMaterial({ color: '#e9ecef', roughness: 0.42, metalness: 0.08 });
  const accentRed = new THREE.MeshStandardMaterial({ color: '#c92a2a', roughness: 0.46, metalness: 0.1 });
  const engineMat = new THREE.MeshStandardMaterial({ color: '#b6b0a5', roughness: 0.36, metalness: 0.62 });
  const seatMat = new THREE.MeshStandardMaterial({ color: '#151617', roughness: 0.9 });
  const glassMat = new THREE.MeshStandardMaterial({ color: '#a7d8ef', transparent: true, opacity: 0.34, roughness: 0.12 });
  const lightMat = new THREE.MeshStandardMaterial({ color: '#f8f1cf', emissive: '#fff1b5', emissiveIntensity: 0.35, roughness: 0.18 });

  createWheel(bike, new THREE.Vector3(0.76, 0.34, 0), 0.34, 0.045, rubber, metal);
  createWheel(bike, new THREE.Vector3(-0.75, 0.33, 0), 0.32, 0.06, rubber, metal);

  const frameSegments = [
    [-0.78, 0.36, 0, -0.24, 0.9, 0],
    [-0.24, 0.9, 0, 0.42, 0.86, 0],
    [0.42, 0.86, 0, 0.12, 0.48, 0],
    [0.12, 0.48, 0, -0.5, 0.42, 0],
    [-0.5, 0.42, 0, -0.24, 0.9, 0],
    [-0.5, 0.42, 0, 0.42, 0.86, 0],
    [0.74, 0.36, 0, 0.42, 0.86, 0],
    [-0.75, 0.33, 0, -0.5, 0.42, 0]
  ];
  for (const segment of frameSegments) {
    const [ax, ay, az, bx, by, bz] = segment;
    bike.add(cylinderBetween(new THREE.Vector3(ax, ay, az), new THREE.Vector3(bx, by, bz), 0.018, darkMetal));
    bike.add(cylinderBetween(new THREE.Vector3(ax, ay, 0.13), new THREE.Vector3(bx, by, 0.13), 0.012, darkMetal));
    bike.add(cylinderBetween(new THREE.Vector3(ax, ay, -0.13), new THREE.Vector3(bx, by, -0.13), 0.012, darkMetal));
  }

  addBox(bike, [0.42, 0.28, 0.46], [0, 0.49, 0], engineMat, 'crankcase');
  addBox(bike, [0.22, 0.24, 0.19], [0.08, 0.68, 0.11], darkMetal, 'left cylinder');
  addBox(bike, [0.22, 0.24, 0.19], [0.08, 0.68, -0.11], darkMetal, 'right cylinder');
  addBox(bike, [0.24, 0.12, 0.46], [0.09, 0.82, 0], engineMat, 'cylinder head');
  addBox(bike, [0.07, 0.34, 0.42], [0.38, 0.68, 0], darkMetal, 'radiator');
  addBox(bike, [0.58, 0.1, 0.32], [-0.46, 0.98, 0], seatMat, 'rider seat');
  addBox(bike, [0.34, 0.09, 0.3], [-0.82, 0.91, 0], seatMat, 'passenger seat');
  addBox(bike, [0.3, 0.2, 0.4], [0.57, 0.93, 0], bodyWhite, 'front fairing');
  addBox(bike, [0.38, 0.12, 0.36], [-0.82, 0.82, 0], bodyWhite, 'tail guard');
  addBox(bike, [0.5, 0.08, 0.34], [-0.26, 0.83, 0], accentRed, 'side fairing');
  addBox(bike, [0.62, 0.08, 0.16], [-0.4, 0.3, 0.24], metal, 'silencer');
  addBox(bike, [0.46, 0.08, 0.28], [0, 0.25, 0], darkMetal, 'skid plate');

  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 18), bodyGreen);
  tank.name = 'fuel tank';
  tank.position.set(0.02, 0.92, 0);
  tank.scale.set(1.55, 0.75, 1);
  tank.castShadow = true;
  bike.add(tank);

  const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.34), glassMat);
  windscreen.name = 'windscreen';
  windscreen.position.set(0.72, 1.1, 0);
  windscreen.rotation.z = -0.18;
  bike.add(windscreen);

  const headlight = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 32), lightMat);
  headlight.name = 'headlight';
  headlight.position.set(0.73, 0.96, 0);
  headlight.rotation.z = Math.PI / 2;
  bike.add(headlight);

  bike.add(cylinderBetween(new THREE.Vector3(0.76, 0.36, 0.14), new THREE.Vector3(0.55, 1.08, 0.14), 0.02, metal));
  bike.add(cylinderBetween(new THREE.Vector3(0.76, 0.36, -0.14), new THREE.Vector3(0.55, 1.08, -0.14), 0.02, metal));
  bike.add(cylinderBetween(new THREE.Vector3(0.52, 1.12, -0.4), new THREE.Vector3(0.52, 1.12, 0.4), 0.018, darkMetal));

  bike.add(cylinderBetween(new THREE.Vector3(-0.5, 0.44, 0.15), new THREE.Vector3(-0.75, 0.34, 0.15), 0.025, darkMetal));
  bike.add(cylinderBetween(new THREE.Vector3(-0.5, 0.44, -0.15), new THREE.Vector3(-0.75, 0.34, -0.15), 0.025, darkMetal));
  bike.add(cylinderBetween(new THREE.Vector3(-0.2, 0.9, 0), new THREE.Vector3(-0.48, 0.45, 0), 0.027, metal));

  bike.add(cylinderBetween(new THREE.Vector3(0.14, 0.62, 0.14), new THREE.Vector3(0.08, 0.25, 0.2), 0.014, metal));
  bike.add(cylinderBetween(new THREE.Vector3(0.08, 0.25, 0.2), new THREE.Vector3(-0.48, 0.3, 0.24), 0.016, metal));

  bike.add(cylinderBetween(new THREE.Vector3(-0.76, 0.68, -0.25), new THREE.Vector3(-0.98, 0.86, -0.25), 0.012, darkMetal));
  bike.add(cylinderBetween(new THREE.Vector3(-0.76, 0.68, 0.25), new THREE.Vector3(-0.98, 0.86, 0.25), 0.012, darkMetal));
}

function createWheel(
  parent: THREE.Group,
  position: THREE.Vector3,
  radius: number,
  tubeRadius: number,
  tireMaterial: THREE.Material,
  metalMaterial: THREE.Material
) {
  const group = new THREE.Group();
  group.position.copy(position);
  parent.add(group);

  const tire = new THREE.Mesh(new THREE.TorusGeometry(radius, tubeRadius, 18, 72), tireMaterial);
  tire.castShadow = true;
  group.add(tire);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.68, 0.012, 10, 48), metalMaterial);
  group.add(rim);

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.27, radius * 0.27, 0.018, 48), metalMaterial);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);

  const spokeMaterial = new THREE.LineBasicMaterial({ color: '#b9c0c8' });
  const geometry = new THREE.BufferGeometry();
  const points: number[] = [];
  for (let i = 0; i < 18; i += 1) {
    const angle = (i / 18) * Math.PI * 2;
    points.push(0, 0, 0, Math.cos(angle) * radius * 0.66, Math.sin(angle) * radius * 0.66, 0);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  group.add(new THREE.LineSegments(geometry, spokeMaterial));
}

function addBox(
  parent: THREE.Group,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  name: string
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size[0], size[1], size[2]), material);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.name = name;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function cylinderBetween(start: THREE.Vector3, end: THREE.Vector3, radius: number, material: THREE.Material) {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 14);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(start).add(end).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  mesh.castShadow = true;
  return mesh;
}

function addConnectionTube(
  name: string,
  points: [number, number, number][],
  radius: number,
  color: string,
  closed = false
) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
    closed,
    'catmullrom',
    0.35
  );
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, closed ? 64 : 36, radius, 8, closed),
    new THREE.MeshStandardMaterial({ color, roughness: 0.58, metalness: 0.18 })
  );
  tube.name = name;
  tube.castShadow = true;
  mechanicalConnections.add(tube);
}

function buildMechanicalConnections() {
  mechanicalConnections.name = 'Mechanical links';
  scene.add(mechanicalConnections);

  addConnectionTube('upper coolant hose', [[0.18, 0.63, -0.19], [0.3, 0.72, -0.2], [0.43, 0.74, -0.16]], 0.012, '#20252a');
  addConnectionTube('lower coolant hose', [[0.22, 0.45, -0.18], [0.33, 0.5, -0.2], [0.43, 0.61, -0.16]], 0.013, '#20252a');
  addConnectionTube('left intake boot', [[-0.05, 0.78, 0.1], [0.03, 0.72, 0.1], [0.08, 0.66, 0.1]], 0.018, '#131619');
  addConnectionTube('right intake boot', [[-0.05, 0.78, -0.1], [0.03, 0.72, -0.1], [0.08, 0.66, -0.1]], 0.018, '#131619');
  addConnectionTube('fuel feed', [[0.02, 0.92, -0.05], [0.09, 0.8, -0.08], [0.14, 0.7, -0.08]], 0.006, '#b7a26b');
  addConnectionTube('front brake hose', [[0.51, 1.13, -0.18], [0.62, 0.94, -0.18], [0.72, 0.58, -0.18], [0.76, 0.35, -0.18]], 0.006, '#15181c');
  addConnectionTube('rear brake hose', [[-0.03, 0.47, -0.18], [-0.36, 0.43, -0.18], [-0.69, 0.35, -0.18]], 0.005, '#15181c');
  addConnectionTube(
    'drive chain',
    [[-0.1, 0.44, 0.2], [-0.7, 0.55, 0.2], [-0.9, 0.34, 0.2], [-0.7, 0.17, 0.2], [-0.1, 0.36, 0.2]],
    0.008,
    '#737b82',
    true
  );
}

function buildSystemTabs() {
  const systems = ['all', ...new Set(views.map((view) => view.system))];
  systemTabs.innerHTML = systems
    .map((system) => {
      const label = system === 'all' ? 'Tout' : systemLabels[system] ?? system;
      return `<button data-system="${system}" class="${system === activeSystem ? 'active' : ''}">${escapeHtml(label)}</button>`;
    })
    .join('');

  systemTabs.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
    button.addEventListener('click', () => {
      activeSystem = button.dataset.system ?? 'all';
      renderAssemblyList();
      buildSystemTabs();
    });
  });
}

function buildAssemblies() {
  for (const view of views) {
    const layout = inferLayout(view);
    const group = new THREE.Group();
    group.name = view.title;
    group.position.copy(layout.anchor);
    group.userData.viewId = view.diagramId;

    const material = new THREE.MeshStandardMaterial({
      color: systemColors[view.system] ?? systemColors.misc,
      transparent: true,
      opacity: 0.02,
      roughness: 0.45,
      metalness: 0.08,
      emissive: '#000000',
      emissiveIntensity: 0
    });
    material.depthWrite = false;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
    mesh.scale.copy(layout.size);
    mesh.castShadow = true;
    mesh.userData.viewId = view.diagramId;
    mesh.userData.isHitbox = true;
    group.add(mesh);

    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(mesh.geometry),
      new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 })
    );
    edges.scale.copy(layout.size);
    edges.userData.isHitbox = true;
    group.add(edges);

    const label = makeLabel(view.index.toString().padStart(2, '0'), view.title, systemColors[view.system] ?? systemColors.misc);
    label.position.set(0, layout.size.y * 0.75 + 0.08, 0);
    group.add(label);

    selectable.push(mesh);
    scene.add(group);
    assemblies.push({
      view,
      group,
      mesh,
      label,
      anchor: layout.anchor,
      direction: layout.direction
    });
  }
}

function preloadMountedCadModels() {
  if (mountedPreloadStarted) return;
  mountedPreloadStarted = true;
  [...bikeAssemblyIds].forEach((diagramId, index) => {
    window.setTimeout(() => {
      const view = views.find((candidate) => candidate.diagramId === diagramId);
      if (view) ensureImportedCadModel(view);
    }, index * 120);
  });
}

function ensureImportedCadModel(view: PartView) {
  const asset = cadModelAssets[view.diagramId];
  if (!asset) return;
  const state = importedCadLoadState.get(view.diagramId);
  if (state === 'loading' || state === 'loaded') return;
  const record = assemblies.find((item) => item.view.diagramId === view.diagramId);
  if (!record) return;

  importedCadLoadState.set(view.diagramId, 'loading');

  gltfLoader.load(
    publicAsset(asset.path),
    (gltf) => {
      const wrapper = new THREE.Group();
      wrapper.name = `${view.diagramId} imported Zoo CAD`;
      wrapper.userData.viewId = view.diagramId;
      wrapper.userData.isImportedCad = true;
      wrapper.position.set(asset.position[0], asset.position[1], asset.position[2]);
      wrapper.rotation.set(asset.rotation[0], asset.rotation[1], asset.rotation[2]);

      const imported = gltf.scene;
      imported.name = `${view.title} - Zoo GLB`;
      const box = new THREE.Box3().setFromObject(imported);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      imported.position.sub(center);
      wrapper.scale.setScalar(asset.targetSize / Math.max(size.x, size.y, size.z, 1));

      imported.traverse((object) => {
        object.userData.viewId = view.diagramId;
        object.userData.isImportedCad = true;
        if (!(object instanceof THREE.Mesh)) return;

        object.castShadow = true;
        object.receiveShadow = true;
        selectable.push(object);

        const materials = Array.isArray(object.material) ? object.material : [object.material];
        for (const material of materials) {
          material.userData.baseOpacity = material.opacity;
          material.transparent = material.opacity < 0.98;
        }
      });

      wrapper.add(imported);
      record.group.add(wrapper);
      importedCadLoadState.set(view.diagramId, 'loaded');
      updateImportedCadStatus();
      updateAssemblyMaterials();
    },
    undefined,
    (error) => {
      importedCadLoadState.set(view.diagramId, 'failed');
      updateImportedCadStatus();
      console.warn(`Impossible de charger le modele CAD ${asset.path}`, error);
    }
  );
}

function updateImportedCadStatus() {
  const baseStatus = viewportStatus.dataset.baseStatus ?? viewportStatus.textContent;
  const loadedCount = [...importedCadLoadState.values()].filter((state) => state === 'loaded').length;
  viewportStatus.textContent = importedCadModelCount
    ? `${baseStatus} - ${importedCadModelCount} modeles CAO disponibles (${loadedCount} modele${loadedCount > 1 ? 's' : ''} charge${loadedCount > 1 ? 's' : ''})`
    : baseStatus;
}

type LayoutSpec = {
  anchor: [number, number, number];
  direction: [number, number, number];
  size: [number, number, number];
};

const assemblyLayoutSpecs: Record<string, LayoutSpec> = {
  '248079': { anchor: [0, 0.55, 0], direction: [0, -0.25, 0.8], size: [0.62, 0.55, 0.52] },
  '248080': { anchor: [0.02, 0.72, 0], direction: [-0.1, 0.9, 0.5], size: [0.5, 0.26, 0.38] },
  '248081': { anchor: [0.02, 0.72, 0], direction: [0.05, 0.95, -0.25], size: [0.52, 0.36, 0.46] },
  '248082': { anchor: [0, 0.5, 0], direction: [-0.2, -0.05, 1], size: [0.48, 0.38, 0.34] },
  '248083': { anchor: [0.08, 0.53, -0.24], direction: [0.3, 0.15, -1], size: [0.42, 0.34, 0.28] },
  '248084': { anchor: [0, 0.51, 0], direction: [-0.1, -0.25, 0.8], size: [0.58, 0.44, 0.48] },
  '248085': { anchor: [-0.04, 0.52, 0.25], direction: [-0.15, 0.05, 1], size: [0.38, 0.38, 0.24] },
  '248086': { anchor: [0.04, 0.52, -0.25], direction: [0.2, 0.05, -1], size: [0.42, 0.4, 0.26] },
  '248087': { anchor: [0.24, 0.55, -0.2], direction: [0.85, 0.05, -0.55], size: [0.34, 0.3, 0.24] },
  '248088': { anchor: [0.04, 0.53, -0.26], direction: [0.2, 0.05, -1], size: [0.4, 0.4, 0.24] },
  '248089': { anchor: [-0.14, 0.49, 0], direction: [-0.55, -0.08, 0.65], size: [0.5, 0.32, 0.36] },
  '248090': { anchor: [0.16, 0.72, 0], direction: [0.35, 0.65, -0.65], size: [0.42, 0.34, 0.4] },
  '248091': { anchor: [0, 0.37, 0], direction: [-0.15, -0.8, 0.45], size: [0.48, 0.28, 0.34] },
  '248092': { anchor: [0.66, 0.75, 0], direction: [0.9, 0.55, 0.18], size: [0.34, 0.9, 0.54] },
  '248093': { anchor: [0.76, 0.36, 0], direction: [1.1, 0.1, 0.35], size: [0.72, 0.72, 0.24] },
  '248094': { anchor: [-0.75, 0.34, 0], direction: [-1.1, 0.1, 0.35], size: [0.68, 0.68, 0.28] },
  '248095': { anchor: [-0.12, 0.34, 0.23], direction: [-0.35, -0.15, 1], size: [1.12, 0.3, 0.36] },
  '248096': { anchor: [-0.08, 0.8, 0], direction: [-0.1, 0.7, -0.65], size: [0.54, 0.34, 0.4] },
  '248097': { anchor: [0.05, 0.92, 0], direction: [0.15, 0.95, 0.35], size: [0.92, 0.45, 0.54] },
  '248098': { anchor: [0.63, 0.99, 0], direction: [0.9, 0.55, 0.35], size: [0.64, 0.48, 0.72] },
  '248099': { anchor: [0.16, 0.86, 0], direction: [0.1, 0.55, 0.85], size: [0.86, 0.5, 0.58] },
  '248100': { anchor: [0.03, 0.79, 0], direction: [0.05, 0.5, 0.9], size: [0.78, 0.46, 0.58] },
  '248101': { anchor: [-0.4, 0.43, 0], direction: [-0.8, 0.18, -0.45], size: [0.9, 0.42, 0.4] },
  '248102': { anchor: [0.02, 0.43, 0], direction: [0.55, -0.1, 0.95], size: [0.68, 0.5, 0.34] },
  '248103': { anchor: [0.34, 0.67, 0], direction: [0.85, 0.18, 0.38], size: [0.66, 0.48, 0.3] },
  '248104': { anchor: [-0.06, 0.71, 0], direction: [-0.45, 0.62, -0.7], size: [1.25, 0.72, 0.58] },
  '248105': { anchor: [0, 0.43, 0], direction: [0.12, -0.25, 1], size: [0.42, 0.26, 0.56] },
  '248106': { anchor: [-0.46, 0.52, 0], direction: [-0.55, 0.05, 1], size: [0.42, 0.26, 0.52] },
  '248107': { anchor: [-0.16, 0.27, 0], direction: [-0.45, -0.65, -0.35], size: [0.52, 0.54, 0.52] },
  '248108': { anchor: [0.52, 1.12, 0], direction: [0.8, 0.75, 0.2], size: [0.42, 0.28, 0.82] },
  '248109': { anchor: [0.63, 0.99, 0], direction: [0.9, 0.55, 0.35], size: [0.5, 0.52, 0.64] },
  '248110': { anchor: [-0.67, 0.84, 0], direction: [-0.85, 0.45, 0.45], size: [0.7, 0.36, 0.42] },
  '248111': { anchor: [-0.96, 0.68, 0], direction: [-0.9, 0.25, -0.35], size: [0.3, 0.26, 0.48] },
  '248112': { anchor: [0.65, 1.02, 0], direction: [0.9, 0.55, 0.35], size: [0.46, 0.44, 0.58] },
  '248113': { anchor: [0.75, 0.54, 0], direction: [0.6, 0.48, -0.45], size: [0.58, 0.24, 0.32] },
  '248114': { anchor: [0, 0.82, 0.14], direction: [0.45, 0.75, 1], size: [0.82, 0.5, 0.48] },
  '248115': { anchor: [-0.64, 0.78, 0], direction: [-0.9, 0.25, -0.8], size: [0.86, 0.42, 0.62] },
  '248116': { anchor: [-1.05, 0.95, -0.3], direction: [-0.75, 0.65, -0.55], size: [0.68, 0.32, 0.36] },
  '248117': { anchor: [-1.02, 0.8, 0.3], direction: [-0.75, 0.45, 0.6], size: [0.46, 0.28, 0.32] },
  '248118': { anchor: [-0.53, 0.34, -0.18], direction: [-0.85, -0.1, -0.65], size: [0.82, 0.3, 0.3] }
};

function inferLayout(view: PartView): Layout {
  const spec = assemblyLayoutSpecs[view.diagramId];
  if (spec) {
    return {
      anchor: new THREE.Vector3(...spec.anchor),
      direction: new THREE.Vector3(...spec.direction).normalize(),
      size: new THREE.Vector3(...spec.size)
    };
  }

  const title = normalizeTitle(view.title);
  let anchor = new THREE.Vector3(0, 0.72, 0);
  let direction = new THREE.Vector3(0, 0.65, 0.45);
  let size = new THREE.Vector3(0.24, 0.16, 0.22);

  {
    size = new THREE.Vector3(0.34, 0.22, 0.28);
    const has = (...needles: string[]) => needles.some((needle) => title.includes(needle));

    if (has('roue avant')) {
      anchor = new THREE.Vector3(0.76, 0.34, 0);
      direction = new THREE.Vector3(1.1, 0.1, 0.35);
      size = new THREE.Vector3(0.8, 0.8, 0.28);
    } else if (has('roue arriere', 'roue arri')) {
      anchor = new THREE.Vector3(-0.76, 0.33, 0);
      direction = new THREE.Vector3(-1.1, 0.1, 0.35);
      size = new THREE.Vector3(0.78, 0.78, 0.32);
    } else if (has('fourche')) {
      anchor = new THREE.Vector3(0.78, 0.63, 0);
      direction = new THREE.Vector3(0.9, 0.55, 0.18);
      size = new THREE.Vector3(0.6, 0.9, 0.38);
    } else if (has('front/rear brake')) {
      anchor = new THREE.Vector3(0.58, 0.38, 0.03);
      direction = new THREE.Vector3(0.55, -0.1, 0.95);
      size = new THREE.Vector3(0.72, 0.55, 0.34);
    } else if (has('chassis')) {
      anchor = new THREE.Vector3(-0.12, 0.68, 0);
      direction = new THREE.Vector3(-0.45, 0.62, -0.7);
      size = new THREE.Vector3(1.2, 0.7, 0.55);
    } else if (has('bras oscillant')) {
      anchor = new THREE.Vector3(-0.5, 0.42, 0);
      direction = new THREE.Vector3(-0.8, 0.18, -0.45);
      size = new THREE.Vector3(0.82, 0.46, 0.42);
    } else if (has('moteur - set')) {
      anchor = new THREE.Vector3(0.02, 0.52, 0);
      direction = new THREE.Vector3(0.0, -0.15, 0.9);
      size = new THREE.Vector3(0.65, 0.62, 0.62);
    } else if (has('arbre a cames')) {
      anchor = new THREE.Vector3(0.04, 0.72, 0);
      direction = new THREE.Vector3(-0.1, 0.8, 0.75);
      size = new THREE.Vector3(0.6, 0.34, 0.42);
    } else if (has('culasse')) {
      anchor = new THREE.Vector3(0.04, 0.67, 0);
      direction = new THREE.Vector3(0.05, 0.95, -0.25);
      size = new THREE.Vector3(0.6, 0.42, 0.46);
    } else if (has('crank gear')) {
      anchor = new THREE.Vector3(-0.02, 0.44, 0.17);
      direction = new THREE.Vector3(-0.25, -0.05, 1);
      size = new THREE.Vector3(0.64, 0.34, 0.26);
    } else if (has('allumage')) {
      anchor = new THREE.Vector3(0.12, 0.52, -0.26);
      direction = new THREE.Vector3(0.3, 0.2, -1);
      size = new THREE.Vector3(0.56, 0.38, 0.32);
    } else if (has('half crankcases')) {
      anchor = new THREE.Vector3(0.0, 0.43, 0);
      direction = new THREE.Vector3(-0.1, -0.25, 0.8);
      size = new THREE.Vector3(0.7, 0.45, 0.52);
    } else if (has('l.h. engine cover')) {
      anchor = new THREE.Vector3(-0.05, 0.47, 0.31);
      direction = new THREE.Vector3(-0.2, 0.05, 1);
      size = new THREE.Vector3(0.42, 0.42, 0.28);
    } else if (has('r.h. engine covers', 'embrayage')) {
      anchor = new THREE.Vector3(0.07, 0.47, -0.31);
      direction = new THREE.Vector3(0.25, 0.05, -1);
      size = new THREE.Vector3(0.46, 0.46, 0.3);
    } else if (has('gear-box')) {
      anchor = new THREE.Vector3(-0.22, 0.44, 0);
      direction = new THREE.Vector3(-0.55, -0.08, 0.65);
      size = new THREE.Vector3(0.75, 0.34, 0.38);
    } else if (has('pompe a eau') && !has('radiateur')) {
      anchor = new THREE.Vector3(0.36, 0.55, -0.22);
      direction = new THREE.Vector3(0.85, 0.05, -0.55);
      size = new THREE.Vector3(0.46, 0.38, 0.3);
    } else if (has('corps de papillon', 'filtre a air')) {
      anchor = new THREE.Vector3(0.22, 0.78, 0);
      direction = new THREE.Vector3(0.35, 0.65, -0.65);
      size = new THREE.Vector3(0.62, 0.42, 0.45);
    } else if (has('lubrification')) {
      anchor = new THREE.Vector3(-0.02, 0.31, 0.02);
      direction = new THREE.Vector3(-0.15, -0.8, 0.45);
      size = new THREE.Vector3(0.64, 0.32, 0.42);
    } else if (has('echappement')) {
      anchor = new THREE.Vector3(-0.26, 0.34, 0.27);
      direction = new THREE.Vector3(-0.35, -0.15, 1);
      size = new THREE.Vector3(1.1, 0.32, 0.4);
    } else if (has('reservoir')) {
      anchor = new THREE.Vector3(0.2, 0.92, 0);
      direction = new THREE.Vector3(0.15, 0.95, 0.35);
      size = new THREE.Vector3(0.95, 0.48, 0.58);
    } else if (has('radiateur')) {
      anchor = new THREE.Vector3(0.42, 0.66, 0);
      direction = new THREE.Vector3(0.85, 0.18, 0.38);
      size = new THREE.Vector3(0.62, 0.5, 0.28);
    } else if (has('main fairings', 'carenage lateral')) {
      anchor = new THREE.Vector3(0.16, 0.86, 0);
      direction = new THREE.Vector3(0.1, 0.55, 0.85);
      size = new THREE.Vector3(0.82, 0.52, 0.62);
    } else if (has('face avant', 'heandlight', 'head-lights')) {
      anchor = new THREE.Vector3(0.72, 0.94, 0);
      direction = new THREE.Vector3(0.9, 0.55, 0.35);
      size = new THREE.Vector3(0.62, 0.5, 0.62);
    } else if (has('handlebar')) {
      anchor = new THREE.Vector3(0.72, 1.12, 0);
      direction = new THREE.Vector3(0.8, 0.75, 0.2);
      size = new THREE.Vector3(0.95, 0.34, 0.4);
    } else if (has('tail guard')) {
      anchor = new THREE.Vector3(-0.78, 0.86, 0);
      direction = new THREE.Vector3(-0.85, 0.45, 0.45);
      size = new THREE.Vector3(0.62, 0.38, 0.42);
    } else if (has('front footpeg')) {
      anchor = new THREE.Vector3(0.08, 0.45, 0);
      direction = new THREE.Vector3(0.12, -0.25, 1);
      size = new THREE.Vector3(0.45, 0.28, 0.72);
    } else if (has('rear food peg')) {
      anchor = new THREE.Vector3(-0.58, 0.56, 0);
      direction = new THREE.Vector3(-0.55, 0.05, 1);
      size = new THREE.Vector3(0.45, 0.28, 0.72);
    } else if (has('bequille')) {
      anchor = new THREE.Vector3(-0.2, 0.28, 0);
      direction = new THREE.Vector3(-0.45, -0.65, -0.35);
      size = new THREE.Vector3(0.55, 0.55, 0.55);
    } else if (has('eclairage')) {
      anchor = new THREE.Vector3(-0.98, 0.72, 0);
      direction = new THREE.Vector3(-0.9, 0.25, -0.35);
      size = new THREE.Vector3(0.36, 0.28, 0.22);
    } else if (has('garde boue')) {
      anchor = new THREE.Vector3(0.72, 0.48, 0);
      direction = new THREE.Vector3(0.6, 0.48, -0.45);
      size = new THREE.Vector3(0.62, 0.26, 0.34);
    } else if (has('eletric')) {
      anchor = new THREE.Vector3(0.1, 0.82, 0.18);
      direction = new THREE.Vector3(0.45, 0.75, 1);
      size = new THREE.Vector3(0.82, 0.52, 0.5);
    } else if (has('bracket')) {
      anchor = new THREE.Vector3(-0.72, 0.68, 0);
      direction = new THREE.Vector3(-0.9, 0.25, -0.8);
      size = new THREE.Vector3(0.78, 0.42, 0.62);
    } else if (has('outils', 'kit entretien')) {
      anchor = new THREE.Vector3(-0.95, 0.92, -0.22);
      direction = new THREE.Vector3(-0.75, 0.65, -0.55);
      size = new THREE.Vector3(0.5, 0.32, 0.36);
    } else if (has('kit chaine')) {
      anchor = new THREE.Vector3(-0.64, 0.34, -0.22);
      direction = new THREE.Vector3(-0.85, -0.1, -0.65);
      size = new THREE.Vector3(0.82, 0.32, 0.32);
    }

    const layoutJitter = ((view.index % 5) - 2) * 0.035;
    anchor.z += layoutJitter * 0.35;
    direction.normalize();
    return { anchor, direction, size };
  }

  if (/fourche|roue avant|front\/rear brake|garde boue|front footpeg/.test(title)) {
    anchor = new THREE.Vector3(0.72, 0.54, 0);
    direction = new THREE.Vector3(0.85, 0.4, 0.45);
    size = new THREE.Vector3(0.22, 0.28, 0.18);
  }
  if (/roue arrière|bras oscillant|rear food peg|tail guard|kit chaîne/.test(title)) {
    anchor = new THREE.Vector3(-0.72, 0.48, 0);
    direction = new THREE.Vector3(-0.9, 0.25, 0.45);
    size = new THREE.Vector3(0.28, 0.18, 0.2);
  }
  if (/moteur|cames|culasse|crank|embrayage|gear-box|lubrification|engine cover|half crankcases|pompe à eau|corps de papillon/.test(title)) {
    anchor = new THREE.Vector3(0.02, 0.56, title.includes('l.h.') ? 0.22 : title.includes('r.h.') ? -0.22 : 0);
    direction = new THREE.Vector3(0.1, -0.05, title.includes('l.h.') ? 1 : title.includes('r.h.') ? -1 : 0.55);
    size = new THREE.Vector3(0.24, 0.2, 0.26);
  }
  if (/allumage|eletric|head-lights|eclairage/.test(title)) {
    anchor = new THREE.Vector3(0.28, 0.86, 0.18);
    direction = new THREE.Vector3(0.55, 0.7, 0.9);
    size = new THREE.Vector3(0.22, 0.16, 0.18);
  }
  if (/réservoir|filtre à air|main fairings|carénage|face avant|heandlight|handlebar/.test(title)) {
    anchor = new THREE.Vector3(0.24, 0.98, 0);
    direction = new THREE.Vector3(0.25, 0.78, 0.55);
    size = new THREE.Vector3(0.34, 0.18, 0.3);
  }
  if (/radiateur|echappement/.test(title)) {
    anchor = new THREE.Vector3(title.includes('echappement') ? -0.22 : 0.48, title.includes('echappement') ? 0.34 : 0.68, title.includes('echappement') ? 0.26 : 0);
    direction = new THREE.Vector3(title.includes('echappement') ? -0.2 : 0.65, title.includes('echappement') ? -0.1 : 0.25, 0.9);
    size = new THREE.Vector3(0.34, 0.12, 0.16);
  }
  if (/châssis|béquille|bracket|outils|kit entretien/.test(title)) {
    anchor = new THREE.Vector3(-0.22, 0.74, -0.18);
    direction = new THREE.Vector3(-0.55, 0.55, -0.8);
    size = new THREE.Vector3(0.32, 0.14, 0.18);
  }

  const jitter = ((view.index % 5) - 2) * 0.035;
  anchor.z += jitter;
  direction.normalize();
  return { anchor, direction, size };
}

function makeLabel(index: string, title: string, color: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas context unavailable');
  }
  context.fillStyle = 'rgba(248, 247, 243, 0.94)';
  context.strokeStyle = color;
  context.lineWidth = 8;
  context.roundRect(8, 8, 496, 128, 18);
  context.fill();
  context.stroke();
  context.fillStyle = '#151719';
  context.font = '700 34px Inter, Segoe UI, sans-serif';
  context.fillText(index, 28, 58);
  context.font = '600 22px Inter, Segoe UI, sans-serif';
  wrapCanvasText(context, title, 98, 45, 385, 28, 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
      depthWrite: false
    })
  );
  sprite.scale.set(0.34, 0.096, 1);
  return sprite;
}

function wrapCanvasText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (context.measureText(test).width > maxWidth && line) {
      context.fillText(line, x, y + lineCount * lineHeight);
      line = word;
      lineCount += 1;
      if (lineCount >= maxLines) return;
    } else {
      line = test;
    }
  }
  if (lineCount < maxLines) {
    context.fillText(line, x, y + lineCount * lineHeight);
  }
}

function buildElectricalHarness() {
  const lines = [
    ['#f03e3e', [-0.3, 0.35, 0.28], [0.38, 0.86, 0.28], [0.74, 1.02, 0.2]],
    ['#fab005', [-0.18, 0.42, 0.26], [0.28, 0.72, 0.32], [0.88, 0.98, 0.18]],
    ['#1c7ed6', [-0.55, 0.42, -0.24], [0.12, 0.54, -0.3], [0.72, 0.43, -0.22]],
    ['#2f9e44', [-0.62, 0.78, 0.18], [0.06, 0.86, 0.28], [0.56, 1.04, 0.26]],
    ['#be4bdb', [0.08, 0.48, -0.26], [0.46, 0.68, -0.34], [0.92, 0.74, -0.24]]
  ] as const;

  for (const [color, a, b, c] of lines) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(a[0], a[1], a[2]),
      new THREE.Vector3(b[0], b[1], b[2]),
      new THREE.Vector3(c[0], c[1], c[2])
    ]);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 28, 0.008, 8, false),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45, roughness: 0.2 })
    );
    tube.visible = false;
    wiringObjects.push(tube);
    scene.add(tube);
  }
}

function renderAssemblyList() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = views.filter((view) => {
    const matchesSystem = activeSystem === 'all' || view.system === activeSystem;
    const matchesSearch =
      !query ||
      view.title.toLowerCase().includes(query) ||
      view.parts.some((part) => `${part.number} ${part.name}`.toLowerCase().includes(query));
    return matchesSystem && matchesSearch;
  });

  assemblyList.innerHTML = filtered
    .map((view) => {
      const active = selectedView?.diagramId === view.diagramId ? 'active' : '';
      const color = systemColors[view.system] ?? systemColors.misc;
      return `
        <button class="assembly-row ${active}" data-id="${view.diagramId}">
          <span class="assembly-index" style="--system-color:${color}">${String(view.index).padStart(2, '0')}</span>
          <span class="assembly-copy">
            <strong>${escapeHtml(view.title)}</strong>
            <small>${escapeHtml(systemLabels[view.system] ?? view.system)} - ${view.parts.length} pieces</small>
          </span>
        </button>
      `;
    })
    .join('');

  assemblyList.querySelectorAll<HTMLButtonElement>('.assembly-row').forEach((button) => {
    button.addEventListener('click', () => {
      const view = views.find((candidate) => candidate.diagramId === button.dataset.id);
      if (view) {
        selectView(view);
        focusSelected();
      }
    });
  });
  assemblyList.querySelector<HTMLButtonElement>('.assembly-row.active')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function selectView(view: PartView, partNumber: string | null = null) {
  selectedView = view;
  selectedPartNumber = partNumber;
  renderAssemblyList();
  updateInspector();
  ensureImportedCadModel(view);
  updateAssemblyMaterials();
}

function updateInspector() {
  if (!selectedView) return;

  selectedTitle.textContent = selectedView.title;
  selectedMeta.innerHTML = `
    <span>Dessin ${escapeHtml(selectedView.diagramId)}</span>
    <span>${escapeHtml(systemLabels[selectedView.system] ?? selectedView.system)}</span>
    <span>${selectedView.parts.length} pieces</span>
  `;
  diagramImage.src = publicAsset(selectedView.imagePath);
  stageDiagramImage.src = publicAsset(selectedView.imagePath);
  stageDiagramId.textContent = `DESSIN ${selectedView.diagramId}`;
  stageDiagramTitle.textContent = selectedView.title;
  sourceLink.href = selectedView.sourceUrl;
  partsCount.textContent = `${selectedView.parts.length} piece${selectedView.parts.length > 1 ? 's' : ''}`;
  partsList.innerHTML = selectedView.parts
    .map(
      (part) => `
        <a class="part-row ${part.number === selectedPartNumber ? 'active' : ''}" href="${part.url}" target="_blank" rel="noreferrer" data-part-number="${escapeHtml(part.number)}">
          <span>${escapeHtml(part.number)}</span>
          <strong>${escapeHtml(part.name)}</strong>
        </a>
      `
    )
    .join('');

  partsList.querySelectorAll<HTMLAnchorElement>('.part-row').forEach((row) => {
    row.addEventListener('click', (event) => {
      if (!event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        selectedPartNumber = row.dataset.partNumber ?? null;
        updateInspector();
        updateAssemblyMaterials();
      }
    });
  });
  partsList.querySelector<HTMLAnchorElement>('.part-row.active')?.scrollIntoView({ block: 'nearest' });
  renderLinkedMaintenance(selectedView.diagramId);
}

function updateAssemblyMaterials() {
  for (const record of assemblies) {
    const isSelected = selectedView?.diagramId === record.view.diagramId;
    const isHovered = hovered?.view.diagramId === record.view.diagramId;
    const isElectricalMode = activeMode === 'electrical';
    const isElectrical = record.view.system === 'electrical' || /allumage|head|eclairage/i.test(record.view.title);
    const hasImportedCad = Boolean(cadModelAssets[record.view.diagramId]);
    const visibleOnBike = isSelected;

    const modelOpacity =
      activeMode === 'bike' && !visibleOnBike
        ? 0
        : isElectricalMode && !isElectrical
          ? 0.18
          : isSelected
            ? 1
            : isHovered
              ? 0.96
              : 0.86;
    setModelOpacity(record.group, modelOpacity);
    record.mesh.material.opacity = hasImportedCad ? (isSelected ? 0.06 : isHovered ? 0.04 : 0) : 0;
    record.mesh.material.emissive.set(isSelected ? record.mesh.material.color : '#000000');
    record.mesh.material.emissiveIntensity = hasImportedCad && isSelected ? 0.18 : 0;
    record.label.visible = labelToggle.checked && activeMode !== 'bike' && (isSelected || isHovered || activeMode === 'exploded');
  }

  const selectedIsInternal = Boolean(selectedView && !bikeAssemblyIds.has(selectedView.diagramId));
  const referenceOpacity = activeMode === 'electrical' ? 0.18 : activeMode === 'bike' && selectedIsInternal ? 0.22 : 1;
  setModelOpacity(referenceMotorcycle, referenceOpacity);
}

function setModelOpacity(group: THREE.Group, opacity: number) {
  group.traverse((object) => {
    if (!(object instanceof THREE.Mesh) || object.userData.isHitbox) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!(material instanceof THREE.MeshStandardMaterial) && !(material instanceof THREE.MeshBasicMaterial)) continue;
      const baseOpacity = typeof material.userData.baseOpacity === 'number' ? material.userData.baseOpacity : material.opacity;
      material.userData.baseOpacity = baseOpacity;
      const nextOpacity = baseOpacity * opacity;
      material.transparent = nextOpacity < 0.98;
      material.opacity = nextOpacity;
      material.depthWrite = nextOpacity > 0.42;
    }
  });
}

function updateExplosion() {
  explodeAmount = Number(explodeRange.value);
  for (const record of assemblies) {
    record.group.position.copy(record.anchor).add(record.direction.clone().multiplyScalar(explodeAmount));
  }
}

function setMode(mode: string) {
  activeMode = mode;
  const diagramActive = mode === 'diagram';
  diagramStage.classList.toggle('active', diagramActive);
  document.querySelector('.stage')?.classList.toggle('diagram-active', diagramActive);
  modeFidelity.textContent = diagramActive
    ? 'Source catalogue · repères non interactifs'
    : mode === 'electrical'
      ? 'Schéma indicatif · confirmer avec le manuel'
      : 'Représentation locale indicative · géométrie non certifiée';
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
    const selected = button.dataset.mode === mode;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-selected', `${selected}`);
  });

  if (mode === 'bike' || mode === 'diagram') {
    explodeRange.value = '0';
  }
  if ((mode === 'bike' || mode === 'exploded') && selectedView) {
    window.setTimeout(focusSelected, 120);
  }
  if (mode === 'exploded' && Number(explodeRange.value) < 0.75) {
    explodeRange.value = '1.05';
    preloadMountedCadModels();
  }
  if (mode === 'electrical') {
    explodeRange.value = '0.45';
    const electrical = views.find((view) => view.system === 'electrical');
    if (electrical) selectView(electrical);
  }

  wiringObjects.forEach((object) => {
    object.visible = mode === 'electrical';
  });
  mechanicalConnections.visible = false;
  referenceMotorcycle.visible = false;
  updateExplosion();
  updateAssemblyMaterials();
}

function focusSelected() {
  if (!selectedView) return;
  const record = assemblies.find((item) => item.view.diagramId === selectedView?.diagramId);
  if (!record) return;
  const target = new THREE.Vector3();
  record.group.getWorldPosition(target);
  controls.target.copy(target);
  camera.position.copy(target).add(new THREE.Vector3(0.72, 0.5, 0.82));
}

function resetCamera() {
  camera.position.set(2.6, 1.45, 2.9);
  controls.target.set(0, 0.72, 0);
}

function buildManualPanel() {
  const groups = [
    ['Dimensions', manualSummary.dimensions],
    ['Moteur & huile', manualSummary.engine],
    ['Fluides & pressions', manualSummary.fluids],
    ['Châssis', manualSummary.chassis]
  ] as const;

  manualGrid.innerHTML = groups
    .map(
      ([title, rows]) => `
        <div class="manual-group">
          <h3>${escapeHtml(title)}</h3>
          ${rows.map(([key, value]) => `<p><span>${escapeHtml(key)}</span><strong>${escapeHtml(value)}</strong></p>`).join('')}
        </div>
      `
    )
    .join('');

  electricalManualGrid.innerHTML = [
    ['Électricité', manualSummary.electrical],
    ['Fusibles', manualSummary.fuses]
  ]
    .map(
      ([title, rows]) => `
        <div class="manual-group">
          <h3>${escapeHtml(title as string)}</h3>
          ${(rows as readonly (readonly [string, string])[])
            .map(([key, value]) => `<p><span>${escapeHtml(key)}</span><strong>${escapeHtml(value)}</strong></p>`)
            .join('')}
        </div>
      `
    )
    .join('');

  adviceList.innerHTML = maintenanceAdvice
    .map(
      (advice) => `
        <article class="advice-row">
          <div class="advice-index">${escapeHtml(advice.category)}</div>
          <div>
            <h4>${escapeHtml(advice.title)}</h4>
            <p>${escapeHtml(advice.body)}</p>
            ${advice.warning ? `<p class="advice-warning"><i data-lucide="triangle-alert"></i>${escapeHtml(advice.warning)}</p>` : ''}
          </div>
          <div class="advice-meta">
            <strong>${escapeHtml(advice.frequency)}</strong>
            <span>${escapeHtml(advice.sourcePages)}</span>
          </div>
        </article>
      `
    )
    .join('');

  manualSchedule.innerHTML = periodicChecklist
    .map(
      (item) => `
        <article class="manual-schedule-row">
          <div><span>N° ${item.number.toString().padStart(2, '0')}</span><h4>${escapeHtml(item.component)}</h4></div>
          <strong>${escapeHtml(item.cadence)}</strong>
          <p>${escapeHtml(item.operation)}</p>
          <em>${item.professional ? 'ATELIER' : 'UTILISATEUR'}</em>
          <small>${escapeHtml(item.sourcePages)}</small>
        </article>
      `
    )
    .join('');
}

function loadGarageState(): GarageState {
  const fallback: GarageState = { odometer: 23480, events: [] };
  try {
    const saved = localStorage.getItem('trk-garage-state-v1');
    if (!saved) return fallback;
    const parsed = JSON.parse(saved) as Partial<GarageState>;
    return {
      odometer: Number.isFinite(parsed.odometer) ? Number(parsed.odometer) : fallback.odometer,
      events: Array.isArray(parsed.events) ? parsed.events : [],
      lastPreRide: typeof parsed.lastPreRide === 'string' ? parsed.lastPreRide : undefined
    };
  } catch {
    return fallback;
  }
}

function saveGarageState() {
  localStorage.setItem('trk-garage-state-v1', JSON.stringify(garageState));
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.max(0, Math.round(value)));
}

function formatInterval(item: MaintenanceItem) {
  const intervals: string[] = [];
  if (item.intervalKm) {
    if (item.scheduleOffsetKm === 1000 && item.intervalKm === 6000) {
      intervals.push('1 000 km puis tous les 6 000 km');
    } else {
      intervals.push(`tous les ${formatNumber(item.intervalKm)} km`);
    }
  }
  if (item.intervalMonths) {
    intervals.push(item.intervalMonths % 12 === 0 ? `tous les ${item.intervalMonths / 12} an${item.intervalMonths > 12 ? 's' : ''}` : `tous les ${item.intervalMonths} mois`);
  }
  return intervals.join(' ou ') || item.condition || 'selon l’état';
}

function computeMaintenance(): ComputedMaintenance[] {
  return maintenanceSchedule
    .map((item) => {
      const lastEvent = [...garageState.events]
        .filter((event) => event.maintenanceId === item.id)
        .sort((a, b) => b.odometer - a.odometer)[0];
      let nextKm: number | null = null;
      let nextDate: string | null = null;
      let remainingDays: number | null = null;

      if (item.intervalKm) {
        if (lastEvent) {
          nextKm = lastEvent.odometer + item.intervalKm;
        } else if (typeof item.scheduleOffsetKm === 'number') {
          nextKm =
            garageState.odometer <= item.scheduleOffsetKm
              ? item.scheduleOffsetKm
              : item.scheduleOffsetKm +
                Math.ceil((garageState.odometer - item.scheduleOffsetKm) / item.intervalKm) * item.intervalKm;
        } else {
          nextKm = Math.ceil(garageState.odometer / item.intervalKm) * item.intervalKm;
        }
      }

      if (item.intervalMonths && lastEvent) {
        const dueDate = new Date(`${lastEvent.date}T12:00:00`);
        dueDate.setMonth(dueDate.getMonth() + item.intervalMonths);
        nextDate = dueDate.toISOString().slice(0, 10);
        remainingDays = Math.ceil((dueDate.getTime() - Date.now()) / 86400000);
      }

      const remainingKm = nextKm === null ? null : nextKm - garageState.odometer;
      let status: ComputedMaintenance['status'] =
        remainingKm === null
          ? 'time'
          : remainingKm < 0
            ? 'overdue'
            : remainingKm <= 100
              ? 'due'
              : remainingKm <= 500
                ? 'soon'
                : 'upcoming';

      if (remainingDays !== null) {
        const timeStatus: ComputedMaintenance['status'] =
          remainingDays < 0 ? 'overdue' : remainingDays <= 7 ? 'due' : remainingDays <= 30 ? 'soon' : 'upcoming';
        const rank = { overdue: 0, due: 1, soon: 2, upcoming: 3, time: 4 };
        if (rank[timeStatus] < rank[status]) status = timeStatus;
      }

      return { ...item, nextKm, remainingKm, nextDate, remainingDays, lastEvent, status };
    })
    .sort((a, b) => {
      if (a.remainingKm === null && b.remainingKm === null) return a.title.localeCompare(b.title);
      if (a.remainingKm === null) return 1;
      if (b.remainingKm === null) return -1;
      return a.remainingKm - b.remainingKm;
    });
}

function formatDue(item: ComputedMaintenance) {
  const timeIsCloser =
    item.remainingDays !== null &&
    (item.remainingKm === null || item.remainingDays <= 30 || item.remainingKm > item.remainingDays * 25);
  if (timeIsCloser) {
    if (item.remainingDays! < 0) return `En retard de ${formatNumber(Math.abs(item.remainingDays!))} j`;
    if (item.remainingDays === 0) return 'À faire aujourd’hui';
    return `Dans ${formatNumber(item.remainingDays!)} jours`;
  }
  if (item.remainingKm === null) return item.intervalMonths ? `Tous les ${item.intervalMonths} mois` : 'Selon l’état';
  if (item.remainingKm < 0) return `En retard de ${formatNumber(Math.abs(item.remainingKm))} km`;
  if (item.remainingKm === 0) return 'À faire maintenant';
  return `Dans ${formatNumber(item.remainingKm)} km`;
}

function statusLabel(status: ComputedMaintenance['status']) {
  return {
    overdue: 'EN RETARD',
    due: 'À FAIRE',
    soon: 'BIENTÔT',
    upcoming: 'À VENIR',
    time: 'CALENDAIRE'
  }[status];
}

function initializeGarageAssistant() {
  renderPreRideChecks();
  renderGarage();
  renderMaintenance();
  setupNavigation();

  document.querySelector<HTMLButtonElement>('#editOdometer')!.addEventListener('click', openOdometerDialog);
  document.querySelector<HTMLButtonElement>('#saveOdometer')!.addEventListener('click', (event) => {
    event.preventDefault();
    const value = Number(odometerInput.value);
    if (!Number.isFinite(value) || value < 0) return;
    garageState.odometer = Math.round(value);
    saveGarageState();
    odometerDialog.close();
    renderGarage();
    renderMaintenance();
  });

  document.querySelector<HTMLButtonElement>('#logServiceButton')!.addEventListener('click', () => {
    openServiceDialog(computeMaintenance()[0]?.id);
  });
  document.querySelector<HTMLButtonElement>('#addIntervention')!.addEventListener('click', () => openServiceDialog());
  document.querySelector<HTMLButtonElement>('#journalAddIntervention')!.addEventListener('click', () => openServiceDialog());
  document.querySelector<HTMLButtonElement>('#saveService')!.addEventListener('click', (event) => {
    event.preventDefault();
    const maintenanceId = serviceSelect.value;
    const odometer = Number(serviceOdometer.value);
    if (!maintenanceId || !Number.isFinite(odometer) || !serviceDate.value) return;
    garageState.events.push({
      id: `${Date.now()}`,
      maintenanceId,
      date: serviceDate.value,
      odometer: Math.round(odometer),
      note: serviceNote.value.trim()
    });
    if (odometer > garageState.odometer) garageState.odometer = Math.round(odometer);
    saveGarageState();
    serviceDialog.close();
    renderGarage();
    renderMaintenance();
  });

  document.querySelector<HTMLButtonElement>('#savePreRide')!.addEventListener('click', () => {
    const checks = [...preRideList.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    if (!checks.every((check) => check.checked)) {
      document.querySelector<HTMLParagraphElement>('#checkFeedback')!.textContent = 'Coche les 4 points avant d’enregistrer.';
      return;
    }
    garageState.lastPreRide = new Date().toISOString();
    saveGarageState();
    document.querySelector<HTMLParagraphElement>('#checkFeedback')!.textContent = 'Contrôle enregistré aujourd’hui.';
  });

  maintenanceSearch.addEventListener('input', renderMaintenance);
  document.querySelectorAll<HTMLButtonElement>('[data-maintenance-filter]').forEach((button) => {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', `${button.classList.contains('active')}`);
    button.addEventListener('click', () => {
      maintenanceFilter = button.dataset.maintenanceFilter ?? 'upcoming';
      document.querySelectorAll<HTMLButtonElement>('[data-maintenance-filter]').forEach((candidate) => {
        const selected = candidate === button;
        candidate.classList.toggle('active', selected);
        candidate.setAttribute('aria-selected', `${selected}`);
      });
      renderMaintenance();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-manual-section]').forEach((button) => {
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', `${button.classList.contains('active')}`);
    button.addEventListener('click', () => {
      const section = button.dataset.manualSection;
      document.querySelectorAll<HTMLButtonElement>('[data-manual-section]').forEach((candidate) => {
        const selected = candidate === button;
        candidate.classList.toggle('active', selected);
        candidate.setAttribute('aria-selected', `${selected}`);
      });
      document.querySelectorAll<HTMLElement>('[data-manual-panel]').forEach((panel) => panel.classList.toggle('active', panel.dataset.manualPanel === section));
    });
  });

  let assistantOrigin: HTMLElement | null = null;
  const closeAssistant = () => {
    assistantDrawer.classList.remove('open');
    assistantScrim.classList.remove('open');
    assistantDrawer.setAttribute('aria-hidden', 'true');
    assistantOrigin?.focus();
  };
  const openAssistant = (origin?: HTMLElement) => {
    assistantOrigin = origin ?? null;
    assistantDrawer.classList.add('open');
    assistantScrim.classList.add('open');
    assistantDrawer.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => document.querySelector<HTMLButtonElement>('#assistantClose')?.focus(), 0);
  };
  document.querySelectorAll<HTMLButtonElement>('[data-assistant-open]').forEach((button) => button.addEventListener('click', () => openAssistant(button)));
  document.querySelector<HTMLButtonElement>('#assistantClose')!.addEventListener('click', closeAssistant);
  assistantScrim.addEventListener('click', closeAssistant);
  assistantDrawer.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAssistant();
    if (event.key !== 'Tab') return;
    const focusable = [...assistantDrawer.querySelectorAll<HTMLElement>('button, input, [href], [tabindex]:not([tabindex="-1"])')].filter(
      (element) => !element.hasAttribute('disabled')
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const closeMore = () => {
    mobileMoreSheet.classList.remove('open');
    mobileMoreSheet.setAttribute('aria-hidden', 'true');
  };
  document.querySelector<HTMLButtonElement>('#mobileMoreTrigger')!.addEventListener('click', () => {
    mobileMoreSheet.classList.add('open');
    mobileMoreSheet.setAttribute('aria-hidden', 'false');
  });
  document.querySelector<HTMLButtonElement>('#mobileMoreClose')!.addEventListener('click', closeMore);
  document.querySelectorAll<HTMLButtonElement>('[data-more-screen]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelector<HTMLButtonElement>(`[data-screen="${button.dataset.moreScreen}"]`)?.click();
      closeMore();
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-assistant-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const action = button.dataset.assistantAction;
      closeAssistant();
      if (action === 'chain') openWorkshopDiagram('248118');
      if (action === 'plan') document.querySelector<HTMLButtonElement>('[data-screen="maintenance"]')?.click();
      if (action === 'manual') document.querySelector<HTMLButtonElement>('[data-screen="manual"]')?.click();
    });
  });

  document.querySelector<HTMLFormElement>('#assistantQuestion')!.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.querySelector<HTMLInputElement>('#assistantInput')!;
    const question = input.value.trim();
    if (!question) return;
    document.querySelector('#assistantMessage')!.textContent =
      `Question notée : « ${question} ». Je peux déjà vous conduire vers le plan, le manuel ou l'atelier avec le contexte disponible localement.`;
    input.value = '';
  });

  document.querySelectorAll<HTMLButtonElement>('[data-workshop-diagram]').forEach((button) => {
    button.addEventListener('click', () => openWorkshopDiagram(button.dataset.workshopDiagram ?? '248118'));
  });
}

function openWorkshopDiagram(diagramId: string) {
  document.querySelector<HTMLButtonElement>('[data-screen="workshop"]')?.click();
  const openDiagram = () => {
    const diagram = views.find((view) => view.diagramId === diagramId);
    if (diagram) {
      selectView(diagram);
      setMode('diagram');
    }
  };
  if (views.length) openDiagram();
  else window.setTimeout(openDiagram, 500);
}

function setupNavigation() {
  const showScreen = (screen: string) => {
    document.querySelectorAll<HTMLButtonElement>('[data-screen]').forEach((button) => button.classList.toggle('active', button.dataset.screen === screen));
    document.querySelectorAll<HTMLElement>('[data-screen-panel]').forEach((panel) => panel.classList.toggle('active', panel.dataset.screenPanel === screen));
    if (screen === 'workshop') requestAnimationFrame(resize);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  document.querySelectorAll<HTMLButtonElement>('[data-screen]').forEach((button) => button.addEventListener('click', () => showScreen(button.dataset.screen ?? 'garage')));
  document.querySelectorAll<HTMLButtonElement>('[data-screen-jump]').forEach((button) => button.addEventListener('click', () => showScreen(button.dataset.screenJump ?? 'garage')));
}

function openOdometerDialog() {
  odometerInput.value = `${garageState.odometer}`;
  odometerDialog.showModal();
  odometerInput.select();
}

function openServiceDialog(maintenanceId?: string) {
  serviceSelect.innerHTML = maintenanceSchedule.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join('');
  if (maintenanceId) serviceSelect.value = maintenanceId;
  serviceDate.value = new Date().toISOString().slice(0, 10);
  serviceOdometer.value = `${garageState.odometer}`;
  serviceNote.value = '';
  serviceDialog.showModal();
}

function renderPreRideChecks() {
  preRideList.innerHTML = preRideChecks
    .map(
      (check) => `
        <label>
          <input type="checkbox" value="${escapeHtml(check.id)}" />
          <span><strong>${escapeHtml(check.label)}</strong><small>${escapeHtml(check.detail)}</small></span>
          <i data-lucide="check"></i>
        </label>
      `
    )
    .join('');
}

function renderGarage() {
  const computed = computeMaintenance();
  const next = computed[0];
  const odometerText = formatNumber(garageState.odometer);
  const todayLabel = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    .format(new Date())
    .toLocaleUpperCase('fr-FR');
  document.querySelector('#garageDate')!.textContent = `BRIEFING · ${todayLabel}`;
  document.querySelector('#navOdometer')!.textContent = `${odometerText} km`;
  document.querySelector('#headerOdometer')!.textContent = odometerText;
  const dueCount = computed.filter((item) => item.remainingKm !== null && item.remainingKm <= 500).length;
  document.querySelector('#dueBadge')!.textContent = `${dueCount}`;
  document.querySelector('#diagnosticDue')!.textContent = `${dueCount} priorité${dueCount > 1 ? 's' : ''}`;

  const urgent = computed.filter((item) => item.status === 'overdue' || item.status === 'due');
  const diagnosticHeadline = document.querySelector<HTMLElement>('#diagnosticHeadline')!;
  diagnosticHeadline.innerHTML = urgent.length
    ? `${urgent.length} action${urgent.length > 1 ? 's' : ''} à traiter.<br /><span>Je vous guide.</span>`
    : `Rien de critique.<br /><span>${dueCount ? `${dueCount} chose${dueCount > 1 ? 's' : ''} à préparer.` : 'La moto est suivie.'}</span>`;

  if (next) {
    document.querySelector('#nextStatus')!.textContent = statusLabel(next.status);
    document.querySelector('#nextStatus')!.className = next.status;
    document.querySelector('#nextServiceType')!.textContent = `${next.category} · ${next.action}`;
    document.querySelector('#nextServiceTitle')!.textContent = next.title;
    document.querySelector('#distanceValue')!.textContent = next.remainingKm === null ? '—' : formatNumber(Math.abs(next.remainingKm));
    document.querySelector('.distance-callout span')!.textContent = next.remainingKm !== null && next.remainingKm < 0 ? 'km de retard' : 'km restants';
    document.querySelector('#nextServiceSummary')!.textContent = next.details;
    document.querySelector('#diagnosticSummary')!.textContent =
      `Le prochain point identifié concerne ${next.title.toLocaleLowerCase('fr-FR')} — ${formatDue(next).toLocaleLowerCase('fr-FR')}.`;
    document.querySelector('#assistantGarageInsight')!.textContent =
      `Le manuel indique ${formatInterval(next)}. Votre kilométrage place cette opération ${formatDue(next).toLocaleLowerCase('fr-FR')}.`;
    document.querySelector('#assistantMessage')!.textContent =
      `Votre prochaine priorité est « ${next.title} » (${formatDue(next).toLocaleLowerCase('fr-FR')}). Je peux la localiser, expliquer la source ou préparer l'intervention.`;
    const workshopAction = document.querySelector<HTMLButtonElement>('[data-workshop-diagram]')!;
    const linkedDiagram = next.diagramIds[0];
    workshopAction.dataset.workshopDiagram = linkedDiagram ?? '';
    workshopAction.disabled = !linkedDiagram;
    workshopAction.title = linkedDiagram ? `Ouvrir le dessin ${linkedDiagram}` : 'Aucun dessin directement associé';
  }

  const roadbookItems = computed.filter((item) => item.nextKm !== null).slice(0, 4);
  const lastEvents = [...garageState.events].sort((a, b) => b.odometer - a.odometer).slice(0, 1);
  roadbookTrack.innerHTML = `
    ${lastEvents.map((event) => `<div class="roadbook-stop past"><span>${formatNumber(event.odometer)}</span><i></i><div><small>INTERVENTION NOTÉE</small><strong>${escapeHtml(maintenanceSchedule.find((item) => item.id === event.maintenanceId)?.title ?? 'Entretien')}</strong></div></div>`).join('')}
    <div class="roadbook-stop current"><span>${odometerText}</span><i></i><div><small>VOUS ÊTES ICI</small><strong>Kilométrage actuel</strong></div></div>
    ${roadbookItems.map((item) => `<button class="roadbook-stop ${item.status}" data-open-service="${escapeHtml(item.id)}"><span>${formatNumber(item.nextKm!)}</span><i></i><div><small>${statusLabel(item.status)}</small><strong>${escapeHtml(item.title)}</strong></div></button>`).join('')}
  `;

  priorityList.innerHTML = computed
    .slice(0, 3)
    .map(
      (item) => `
        <button data-open-service="${escapeHtml(item.id)}">
          <span class="priority-system">${escapeHtml(item.category)}</span>
          <strong>${escapeHtml(item.title)}</strong>
          <em class="${item.status}">${escapeHtml(formatDue(item))}</em>
          <i data-lucide="chevron-right"></i>
        </button>
      `
    )
    .join('');

  document.querySelectorAll<HTMLButtonElement>('[data-open-service]').forEach((button) => button.addEventListener('click', () => openServiceDialog(button.dataset.openService)));
  renderJournal();
  createIcons({ icons });
}

function renderJournal() {
  const events = [...garageState.events].sort((a, b) => b.date.localeCompare(a.date));
  const last = events[0];
  journalSummary.innerHTML = `
    <span><strong>${events.length}</strong> interventions enregistrées</span>
    <span><strong>${formatNumber(garageState.odometer)}</strong> km suivis</span>
    <span><strong>${last ? escapeHtml(new Date(`${last.date}T12:00:00`).toLocaleDateString('fr-FR')) : '—'}</strong> dernière entrée</span>
  `;
  journalTimeline.innerHTML = events.length
    ? events
        .map((event, index) => {
          const item = maintenanceSchedule.find((candidate) => candidate.id === event.maintenanceId);
          return `
            <article>
              <div class="journal-node"><span>${String(index + 1).padStart(2, '0')}</span><i></i></div>
              <time>${escapeHtml(new Date(`${event.date}T12:00:00`).toLocaleDateString('fr-FR'))}</time>
              <div>
                <p>${escapeHtml(item?.category ?? 'Entretien')} · ${formatNumber(event.odometer)} km</p>
                <h3>${escapeHtml(item?.title ?? 'Intervention')}</h3>
                <span>${escapeHtml(event.note || 'Intervention enregistrée sans note complémentaire.')}</span>
              </div>
            </article>
          `;
        })
        .join('')
    : `
      <div class="journal-empty">
        <span>01</span>
        <p class="eyebrow">MÉMOIRE À INITIALISER</p>
        <h3>Ajoutez la dernière intervention connue.</h3>
        <p>Le planning pourra alors calculer les prochaines échéances à partir de votre historique réel.</p>
        <button class="primary-action" id="journalEmptyAdd">Ajouter une intervention</button>
      </div>
    `;
  document.querySelector<HTMLButtonElement>('#journalEmptyAdd')?.addEventListener('click', () => openServiceDialog());
}

function renderMaintenance() {
  const computed = computeMaintenance();
  const query = normalizeTitle(maintenanceSearch.value);
  const filtered =
    maintenanceFilter === 'history'
      ? []
      : computed.filter((item) => {
          const matchesQuery = !query || normalizeTitle(`${item.title} ${item.category} ${item.details}`).includes(query);
          const matchesFilter = maintenanceFilter === 'all' || item.remainingKm === null || item.remainingKm <= 2000;
          return matchesQuery && matchesFilter;
        });

  const dueCount = computed.filter((item) => item.status === 'due' || item.status === 'overdue').length;
  scheduleSummary.innerHTML = `
    <span><strong>${computed.length}</strong> opérations documentées</span>
    <span><strong>${dueCount}</strong> à traiter maintenant</span>
    <span><strong>${garageState.events.length}</strong> interventions enregistrées</span>
  `;

  if (maintenanceFilter === 'history') {
    const events = [...garageState.events].sort((a, b) => b.date.localeCompare(a.date));
    maintenanceList.innerHTML = events.length
      ? events
          .map((event) => {
            const item = maintenanceSchedule.find((candidate) => candidate.id === event.maintenanceId);
            return `<article class="history-row"><time>${escapeHtml(new Date(event.date).toLocaleDateString('fr-FR'))}</time><div><h3>${escapeHtml(item?.title ?? 'Intervention')}</h3><p>${escapeHtml(event.note || 'Aucune note')}</p></div><strong>${formatNumber(event.odometer)} km</strong></article>`;
          })
          .join('')
      : `<div class="empty-state"><i data-lucide="notebook-pen"></i><h3>Aucune intervention enregistrée</h3><p>Ajoute ta dernière révision pour personnaliser les prochaines échéances.</p><button class="primary-action" id="emptyAddService">Ajouter une intervention</button></div>`;
    document.querySelector<HTMLButtonElement>('#emptyAddService')?.addEventListener('click', () => openServiceDialog());
  } else {
    maintenanceList.innerHTML = filtered.length
      ? filtered
          .map(
            (item) => `
              <article class="maintenance-row ${item.status}">
                <div class="maintenance-status"><span></span><em>${statusLabel(item.status)}</em></div>
                <div class="maintenance-copy">
                  <span>${escapeHtml(item.category)} · ${escapeHtml(item.action)}</span>
                  <h3>${escapeHtml(item.title)}</h3>
                  <p>${escapeHtml(item.details)}</p>
                  ${item.condition ? `<small><i data-lucide="info"></i>${escapeHtml(item.condition)}</small>` : ''}
                </div>
                <div class="maintenance-due">
                  <strong>${escapeHtml(formatDue(item))}</strong>
                  <span>${escapeHtml(formatInterval(item))}</span>
                  ${item.nextDate ? `<span>Échéance : ${escapeHtml(new Date(`${item.nextDate}T12:00:00`).toLocaleDateString('fr-FR'))}</span>` : ''}
                  <small>${escapeHtml(item.sourcePages)}</small>
                </div>
                <div class="maintenance-actions">
                  ${item.professional ? '<em>ATELIER RECOMMANDÉ</em>' : '<em>UTILISATEUR</em>'}
                  <button data-open-service="${escapeHtml(item.id)}">Noter comme fait</button>
                  ${item.diagramIds.length ? `<button class="view-on-bike" data-view-diagram="${escapeHtml(item.diagramIds[0])}">Voir sur la moto</button>` : ''}
                </div>
              </article>
            `
          )
          .join('')
      : `<div class="empty-state"><i data-lucide="search-x"></i><h3>Aucun entretien trouvé</h3><p>Essaie un autre terme ou affiche le planning complet.</p></div>`;
  }

  document.querySelectorAll<HTMLButtonElement>('[data-open-service]').forEach((button) => button.addEventListener('click', () => openServiceDialog(button.dataset.openService)));
  document.querySelectorAll<HTMLButtonElement>('[data-view-diagram]').forEach((button) => {
    button.addEventListener('click', () => {
      openWorkshopDiagram(button.dataset.viewDiagram ?? '');
    });
  });
  createIcons({ icons });
}

function renderLinkedMaintenance(diagramId: string) {
  const items = maintenanceSchedule.filter((item) => item.diagramIds.includes(diagramId)).slice(0, 4);
  linkedMaintenanceList.innerHTML = items.length
    ? items
        .map(
          (item) => `
            <button data-linked-maintenance="${escapeHtml(item.id)}">
              <span>${escapeHtml(item.action)}</span>
              <strong>${escapeHtml(item.title)}</strong>
              <small>${escapeHtml(formatInterval(item))}</small>
              <i data-lucide="arrow-up-right"></i>
            </button>
          `
        )
        .join('')
    : '<p class="no-linked-maintenance">Aucune opération périodique directement associée à cet assemblage.</p>';
  linkedMaintenanceList.querySelectorAll<HTMLButtonElement>('[data-linked-maintenance]').forEach((button) => button.addEventListener('click', () => openServiceDialog(button.dataset.linkedMaintenance)));
  createIcons({ icons });
}

function pointerToViewport(event: PointerEvent) {
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

function pickAssembly(event: PointerEvent): PickResult | null {
  pointerToViewport(event);
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(selectable, false);
  if (!hits.length) return null;
  const id = hits[0].object.userData.viewId;
  const record = assemblies.find((candidate) => candidate.view.diagramId === id);
  if (!record) return null;
  return {
    record,
    partNumber: hits[0].object.userData.partNumber ?? null
  };
}

renderer.domElement.addEventListener('pointermove', (event) => {
  hovered = pickAssembly(event)?.record ?? null;
  renderer.domElement.style.cursor = hovered ? 'pointer' : 'grab';
  updateAssemblyMaterials();
});

renderer.domElement.addEventListener('pointerleave', () => {
  hovered = null;
  updateAssemblyMaterials();
});

renderer.domElement.addEventListener('click', (event) => {
  const picked = pickAssembly(event);
  if (picked) {
    selectView(picked.record.view, picked.partNumber);
  }
});

explodeRange.addEventListener('input', () => {
  if (activeMode === 'bike' && Number(explodeRange.value) > 0.05) {
    setMode('exploded');
  }
  updateExplosion();
});

labelToggle.addEventListener('change', updateAssemblyMaterials);
searchInput.addEventListener('input', renderAssemblyList);
resetButton.addEventListener('click', resetCamera);
focusButton.addEventListener('click', focusSelected);

document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.mode ?? 'bike'));
});

function resize() {
  const { clientWidth, clientHeight } = viewport;
  renderer.setSize(clientWidth, clientHeight, false);
  camera.aspect = clientWidth / Math.max(clientHeight, 1);
  camera.updateProjectionMatrix();
}

window.addEventListener('resize', resize);
resize();

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
