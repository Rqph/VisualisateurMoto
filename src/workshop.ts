import { bikeModel, bikeZone, engineAssemblies, engineZone } from './bike.ts';
import { matchesView, modelPath, searchParts, viewTitle, type Part, type PartView } from './catalog.ts';
import { refreshIcons } from './icons.ts';
import { maintenanceSchedule } from './maintenance.ts';
import { systemColors, systemLabels } from './manual.ts';
import { formatInterval } from './schedule.ts';
import { publicAsset } from './shell.ts';
import { escapeHtml } from './text.ts';
import { modelPart, modelPartRecords, modelParts, unlistedParts } from './model-parts.ts';
import type { Viewer } from './viewer3d.ts';
import { workshopRecordsFor, workshopSourceLabel, type WorkshopKind, type WorkshopRecord } from './workshop-data.ts';

type Mode = 'bike' | 'diagram' | 'model' | 'electrical';
const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const electricalDiagram = 'manual/electrical-system.png';
const defaultDiagram = '248118';
const workshopKinds: [WorkshopKind, string][] = [['torque', 'Couples de serrage'], ['limit', 'Limites et réglages'], ['tool', 'Outils']];

function renderRecords(records: WorkshopRecord[]) {
  if (!records.length) return '';
  return `<dl>${records
    .map(
      (record) => `
          <div>
            <dt>${escapeHtml(record.label)}</dt>
            <dd>
              <strong>${escapeHtml(record.value)}</strong>
              ${record.caution ? `<p><i data-lucide="triangle-alert"></i>${escapeHtml(record.caution)}</p>` : ''}
              <small>${escapeHtml(workshopSourceLabel(record.pages))}</small>
            </dd>
          </div>`
    )
    .join('')}</dl>`;
}

export function createWorkshop(onSelect: (diagramId: string) => void) {
  const stage = document.querySelector<HTMLElement>('.stage')!;
  const viewport = element('viewport');
  const status = element('viewportStatus');
  const assemblyList = element('assemblyList');
  const systemTabs = element('systemTabs');
  const partsList = element('partsList');
  const searchInput = element<HTMLInputElement>('searchInput');
  const spreadRange = element<HTMLInputElement>('spreadRange');
  const stageImage = element<HTMLImageElement>('stageDiagramImage');
  const partCard = element('partCard');
  const stageLink = element<HTMLAnchorElement>('stageDiagramLink');

  let views: PartView[] = [];
  let selected: PartView | null = null;
  let system = 'all';
  let mode: Mode = 'diagram';
  let visible = false;
  let viewer: Promise<Viewer> | null = null;
  let shownModel: string | null = null;
  let pickedPart: string | null = null;
  /** Moto entière : faux tant que rien n'y est désigné, ou après un appui dans le vide. */
  let zoneShown = false;

  const in3d = () => mode === 'model' || mode === 'bike';

  /** Choisit une pièce par son repère, depuis le modèle 3D ou depuis la liste. */
  function pickPart(number: string | null) {
    if (number === pickedPart) return;
    pickedPart = number;
    renderPartCard();
    partsList.querySelectorAll<HTMLElement>('[data-part]').forEach((button) => {
      const current = button.dataset.part === number;
      button.setAttribute('aria-pressed', `${current}`);
      const row = button.closest<HTMLElement>('.part-row')!;
      row.classList.toggle('picked', current);
      if (!current) return;
      // Défilement limité à la liste, comme pour les assemblages.
      const list = partsList.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      if (box.top < list.top || box.bottom > list.bottom) partsList.scrollTop += box.top - list.top - list.height / 3;
    });
    highlightPicked();
  }

  /** Moto entière : toucher une zone choisit son assemblage. */
  function pickZone(diagramId: string | null) {
    zoneShown = diagramId !== null;
    // Un assemblage interne au moteur reste choisi quand on touche de nouveau le moteur.
    if (diagramId && diagramId !== bikeZone(selected?.diagramId ?? '')) return onSelect(diagramId);
    renderPartCard();
    highlightPicked();
  }

  function highlightPicked() {
    if (mode === 'bike') {
      const zone = zoneShown && selected ? bikeZone(selected.diagramId) : null;
      void viewer?.then((instance) => instance.highlight(zone ? [zone] : [], true)).catch(() => undefined);
      return;
    }
    const part = selected && pickedPart ? modelPart(selected.diagramId, pickedPart) : undefined;
    const numbers = part ? (part.members ?? [pickedPart!]) : [];
    void viewer?.then((instance) => instance.highlight(numbers)).catch(() => undefined);
  }

  function renderZoneCard() {
    partCard.setAttribute('aria-label', 'Assemblage sélectionné');
    partCard.hidden = !zoneShown || !selected;
    if (!zoneShown || !selected) {
      partCard.innerHTML = '';
      return;
    }
    const { diagramId } = selected;
    const zone = bikeZone(diagramId);
    const note = !zone
      ? 'Cette planche n’a pas de place dessinée sur la moto entière.'
      : zone !== diagramId
        ? 'Se trouve dans le moteur ou fixé dessus : le moteur est mis en évidence.'
        : '';
    const engine = [engineZone, ...engineAssemblies];
    const siblings = zone === engineZone ? views.filter((view) => view !== selected && engine.includes(view.diagramId)) : [];
    partCard.innerHTML = `
      <div>
        <header><h3>${escapeHtml(viewTitle(selected))}</h3></header>
        ${note && `<p>${note}</p>`}
        <div class="zone-actions">
          <button data-zone-mode="model">Voir ses pièces en 3D</button>
          <button data-zone-mode="diagram">Dessin</button>
        </div>
      </div>
      ${
        siblings.length
          ? `<div class="zone-inside"><h4>Assemblages du moteur</h4>${siblings
              .map((view) => `<button data-zone-assembly="${escapeHtml(view.diagramId)}">${escapeHtml(viewTitle(view))}</button>`)
              .join('')}</div>`
          : ''
      }
      <button class="icon-button" data-close-part aria-label="Fermer la fiche de l’assemblage"><i data-lucide="x"></i></button>`;
    refreshIcons();
  }

  function renderPartCard() {
    if (mode === 'bike') return renderZoneCard();
    partCard.setAttribute('aria-label', 'Pièce sélectionnée');
    const part = selected && pickedPart ? modelPart(selected.diagramId, pickedPart) : undefined;
    const references = selected?.parts.filter(({ number }) => number === pickedPart) ?? [];
    const [reference] = references;
    partCard.hidden = !part;
    if (!part) {
      partCard.innerHTML = '';
      return;
    }
    partCard.innerHTML = `
      <div>
        <header>
          <span>${escapeHtml(pickedPart!)}</span>
          <h3>${escapeHtml(part.name)}</h3>
        </header>
        ${part.note ? `<p>${escapeHtml(part.note)}</p>` : ''}
        ${
          references.length > 1
            ? `<p>${references.length} références au catalogue pour ce repère : choisir dans la liste des pièces.</p>`
            : reference
            ? `<a href="${escapeHtml(reference.url)}" target="_blank" rel="noreferrer">${escapeHtml(reference.name)}, sur EasyParts <i data-lucide="external-link"></i></a>`
            : '<p>Repère du dessin, absent de la liste EasyParts.</p>'
        }
      </div>
      ${renderRecords(modelPartRecords(part))}
      <button class="icon-button" data-close-part aria-label="Fermer la fiche de la pièce"><i data-lucide="x"></i></button>`;
    refreshIcons();
  }

  function setStatus(text: string) {
    status.textContent = text;
    status.hidden = !text;
  }

  async function updateModel() {
    if (!visible || !in3d()) {
      if (viewer) (await viewer.catch(() => null))?.setActive(visible && in3d());
      return;
    }
    const target = selected;
    const bike = mode === 'bike';
    const path = bike ? bikeModel : target && modelPath(target.diagramId);
    if (!target || !path) return;

    try {
      if (shownModel !== path) setStatus(bike ? 'Chargement de la moto…' : 'Chargement du modèle…');
      viewer ??= import('./viewer3d.ts').then(({ createViewer }) => createViewer(viewport, (part) => (mode === 'bike' ? pickZone(part) : pickPart(part))));
      const instance = await viewer;
      instance.setActive(visible && in3d());
      highlightPicked();
      if (shownModel === path) return;
      shownModel = path;
      const separable = await instance.show(publicAsset(path));
      if (separable === null) return;
      spreadRange.disabled = !separable;
      setStatus(
        bike
          ? 'Touchez la moto pour choisir un assemblage. Implantation ajustée à vue, à ne pas utiliser pour prendre une cote'
          : modelParts[target.diagramId]
            ? 'Touchez une pièce pour l’identifier. Proportions du dessin, à ne pas utiliser pour prendre une cote'
            : 'Forme indicative, à ne pas utiliser pour prendre une cote'
      );
    } catch (error) {
      console.error('Vue 3D indisponible', error);
      if (shownModel !== null && shownModel !== path) return;
      shownModel = null;
      const webglMissing = error instanceof Error && /webgl/i.test(error.message);
      if (webglMissing) viewer = null;
      setStatus(
        webglMissing
          ? 'La 3D n’est pas disponible dans ce navigateur. Le dessin constructeur reste consultable.'
          : 'Le modèle n’a pas pu être chargé. Vérifiez la connexion puis rouvrez cette vue.'
      );
    }
  }

  function renderStage() {
    if (!selected) return;
    const electrical = mode === 'electrical';
    const title = viewTitle(selected);
    const image = publicAsset(electrical ? electricalDiagram : selected.imagePath);
    if (stageImage.getAttribute('src') !== image) stageImage.src = image;
    stageImage.alt = electrical ? 'Schéma électrique constructeur' : `Vue éclatée : ${title}`;
    stageLink.href = image;
    stage.classList.toggle('diagram-active', !in3d());
    document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
      const current = button.dataset.mode === mode;
      button.classList.toggle('active', current);
      button.setAttribute('aria-pressed', `${current}`);
    });
    if (!in3d()) setStatus('');
    void updateModel();
  }

  function renderSystems() {
    const systems = ['all', ...new Set(views.map((view) => view.system))];
    systemTabs.innerHTML = systems
      .map(
        (id) =>
          `<button data-system="${escapeHtml(id)}" aria-pressed="${id === system}" class="${id === system ? 'active' : ''}">${escapeHtml(id === 'all' ? 'Tout' : (systemLabels[id] ?? id))}</button>`
      )
      .join('');
  }

  function renderList() {
    const query = searchInput.value;
    const filtered = views.filter((view) => (system === 'all' || view.system === system) && matchesView(view, query));
    assemblyList.innerHTML = filtered.length
      ? filtered
          .map((view) => {
            const current = selected?.diagramId === view.diagramId;
            const matches = query.trim() ? searchParts(view, query).length : 0;
            const detail = matches
              ? `${matches} pièce${matches > 1 ? 's' : ''} trouvée${matches > 1 ? 's' : ''}`
              : `${view.parts.length} pièce${view.parts.length > 1 ? 's' : ''}`;
            return `
        <button class="assembly-row ${current ? 'active' : ''}" data-assembly="${escapeHtml(view.diagramId)}" ${current ? 'aria-current="true"' : ''}>
          <span class="assembly-index" style="--system-color:${systemColors[view.system] ?? systemColors.misc}">${String(view.index).padStart(2, '0')}</span>
          <span class="assembly-copy">
            <strong>${escapeHtml(viewTitle(view))}</strong>
            <small>${escapeHtml(systemLabels[view.system] ?? view.system)}, ${detail}</small>
          </span>
        </button>`;
          })
          .join('')
      : '<p class="assembly-empty">Aucune pièce ne correspond. Essayez un autre mot ou choisissez « Tout ».</p>';
  }

  function revealSelected() {
    // Défilement limité à la liste : `scrollIntoView` déplacerait aussi la page sur téléphone.
    const row = assemblyList.querySelector<HTMLElement>('.assembly-row.active');
    if (!row) return;
    const list = assemblyList.getBoundingClientRect();
    const box = row.getBoundingClientRect();
    if (box.top < list.top || box.bottom > list.bottom) assemblyList.scrollTop += box.top - list.top - list.height / 3;
    if (box.left < list.left || box.right > list.right) assemblyList.scrollLeft += box.left - list.left - 8;
  }

  function renderInspector() {
    if (!selected) return;
    const matches = new Set(searchInput.value.trim() ? searchParts(selected, searchInput.value) : []);
    element('selectedTitle').textContent = viewTitle(selected);
    element('selectedMeta').textContent =
      `Dessin ${selected.diagramId}, ${selected.parts.length} pièce${selected.parts.length > 1 ? 's' : ''}.`;
    element<HTMLAnchorElement>('sourceLink').href = selected.sourceUrl;
    const identified = modelParts[selected.diagramId];
    // Plusieurs références pour un repère : seul ce qui les distingue (cote, couleur) suit le nom.
    const variant = (part: Part) => {
      const names = selected!.parts.filter(({ number }) => number === part.number).map(({ name }) => name.split(' '));
      if (names.length < 2) return '';
      const shared = names[0].findIndex((word, index) => names.some((words) => words[index] !== word));
      return shared < 0 ? '' : part.name.split(' ').slice(shared).join(' ').replace(/[()]/g, '');
    };
    const listed: Part[] = [
      ...selected.parts,
      ...unlistedParts(selected.diagramId).map((number) => ({ number, name: identified[number].name, url: '' }))
    ].sort((left, right) => Number(left.number) - Number(right.number));
    partsList.innerHTML = listed
      .map((part) =>
        identified?.[part.number]
          ? `
        <div class="part-row part-row-model ${matches.has(part) ? 'active' : ''} ${part.number === pickedPart ? 'picked' : ''}">
          <button data-part="${escapeHtml(part.number)}" aria-pressed="${part.number === pickedPart}">
            <span>${escapeHtml(part.number)}</span>
            <strong>${escapeHtml(identified[part.number].name)}${variant(part) && ` <small>${escapeHtml(variant(part))}</small>`}</strong>
          </button>
          ${
            part.url
              ? `<a href="${escapeHtml(part.url)}" target="_blank" rel="noreferrer" aria-label="${escapeHtml(part.name)} sur EasyParts" title="${escapeHtml(part.name)} sur EasyParts"><i data-lucide="external-link"></i></a>`
              : ''
          }
        </div>`
          : `
        <a class="part-row ${matches.has(part) ? 'active' : ''}" href="${escapeHtml(part.url)}" target="_blank" rel="noreferrer">
          <span>${escapeHtml(part.number)}</span>
          <strong>${escapeHtml(part.name)}</strong>
          <i data-lucide="external-link"></i>
        </a>`
      )
      .join('');
    const firstMatch = partsList.querySelector<HTMLElement>('.part-row.active');
    partsList.scrollTop = firstMatch ? firstMatch.offsetTop - partsList.offsetTop : 0;

    const records = workshopRecordsFor(selected.diagramId);
    element('workshopData').innerHTML = records.length
      ? workshopKinds
          .map(([kind, title]) => {
            const rows = records.filter((record) => record.kind === kind);
            if (!rows.length) return '';
            return `
        <h3>${title}</h3>
        ${renderRecords(rows)}`;
          })
          .join('')
      : '<p class="no-linked-maintenance">Aucune valeur particulière relevée pour cet assemblage. Les couples par diamètre de vis sont dans le dossier technique.</p>';

    const linked = maintenanceSchedule.filter((item) => item.diagramIds.includes(selected!.diagramId));
    element('linkedMaintenanceList').innerHTML = linked.length
      ? linked
          .map(
            (item) => `
        <button data-open-service="${escapeHtml(item.id)}" aria-label="Noter : ${escapeHtml(item.title)}">
          <strong>${escapeHtml(item.title)}</strong>
          <small>${escapeHtml(item.action)}, ${escapeHtml(formatInterval(item))}</small>
          <span>Noter</span>
        </button>`
          )
          .join('')
      : '<p class="no-linked-maintenance">Aucune opération périodique du plan ne concerne cet assemblage.</p>';
    refreshIcons();
  }

  function select(diagramId: string, nextMode: Mode = mode) {
    const view = views.find((candidate) => candidate.diagramId === diagramId);
    if (!view) return;
    if (view !== selected) {
      pickedPart = null;
      if (selected) zoneShown = true;
    }
    selected = view;
    mode = nextMode;
    renderPartCard();
    renderList();
    revealSelected();
    renderInspector();
    renderStage();
  }

  function setMode(next: Mode) {
    mode = next;
    renderPartCard();
    renderStage();
  }

  systemTabs.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-system]');
    if (!button) return;
    system = button.dataset.system!;
    renderSystems();
    renderList();
    systemTabs.querySelector<HTMLButtonElement>('.active')?.focus();
  });
  assemblyList.addEventListener('click', (event) => {
    const row = (event.target as Element).closest<HTMLButtonElement>('[data-assembly]');
    if (!row) return;
    // Choisir un assemblage depuis le schéma électrique ramène à son dessin.
    if (mode === 'electrical') mode = 'diagram';
    onSelect(row.dataset.assembly!);
    assemblyList.querySelector<HTMLButtonElement>('.active')?.focus({ preventScroll: true });
  });
  partsList.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-part]');
    if (!button) return;
    const number = button.dataset.part!;
    pickPart(number === pickedPart ? null : number);
    if (!pickedPart) return;
    if (mode !== 'model') {
      setMode('model');
    }
    // Sur téléphone la liste est sous le modèle : on remonte montrer la pièce demandée.
    const box = stage.getBoundingClientRect();
    if (box.bottom < window.innerHeight / 3) stage.scrollIntoView();
  });
  partCard.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button');
    if (!button) return;
    if (button.dataset.zoneAssembly) onSelect(button.dataset.zoneAssembly);
    else if (button.dataset.zoneMode) setMode(button.dataset.zoneMode as Mode);
    else if (mode === 'bike') pickZone(null);
    else pickPart(null);
  });
  searchInput.addEventListener('input', () => {
    renderList();
    renderInspector();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) =>
    button.addEventListener('click', () => setMode(button.dataset.mode as Mode))
  );
  spreadRange.addEventListener('input', () => {
    void viewer?.then((instance) => instance.setSpread(Number(spreadRange.value)));
  });
  element('resetButton').addEventListener('click', () => {
    void viewer?.then((instance) => instance.resetCamera());
  });

  return {
    setViews(loaded: PartView[]) {
      views = loaded;
      renderSystems();
      select(selected?.diagramId ?? defaultDiagram);
    },
    showError(message: string) {
      assemblyList.innerHTML = `<p class="assembly-empty">${escapeHtml(message)}</p>`;
      setStatus(message);
    },
    /** Ouvre un dessin précis ; une recherche ou un filtre en cours ne doit pas le masquer. */
    open(diagramId?: string) {
      visible = true;
      if (diagramId && diagramId !== selected?.diagramId) {
        const target = views.find((view) => view.diagramId === diagramId);
        if (target && !(system === 'all' || target.system === system)) system = 'all';
        if (target && !matchesView(target, searchInput.value)) searchInput.value = '';
        renderSystems();
        select(diagramId);
      } else {
        revealSelected();
        renderStage();
      }
    },
    showDiagram() {
      mode = 'diagram';
    },
    hide() {
      visible = false;
      void updateModel();
    }
  };
}
