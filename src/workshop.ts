import { matchesView, modelPath, searchParts, viewTitle, type PartView } from './catalog.ts';
import { refreshIcons } from './icons.ts';
import { maintenanceSchedule } from './maintenance.ts';
import { systemColors, systemLabels } from './manual.ts';
import { formatInterval } from './schedule.ts';
import { publicAsset } from './shell.ts';
import { escapeHtml } from './text.ts';
import type { Viewer } from './viewer3d.ts';
import { workshopRecordsFor, workshopSourceLabel, type WorkshopKind } from './workshop-data.ts';

type Mode = 'diagram' | 'model' | 'electrical';
const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const electricalDiagram = 'manual/electrical-system.png';
const defaultDiagram = '248118';
const workshopKinds: [WorkshopKind, string][] = [['torque', 'Couples de serrage'], ['limit', 'Limites et réglages'], ['tool', 'Outils']];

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
  const stageLink = element<HTMLAnchorElement>('stageDiagramLink');

  let views: PartView[] = [];
  let selected: PartView | null = null;
  let system = 'all';
  let mode: Mode = 'diagram';
  let visible = false;
  let viewer: Promise<Viewer> | null = null;
  let shownModel: string | null = null;

  function setStatus(text: string) {
    status.textContent = text;
    status.hidden = !text;
  }

  async function updateModel() {
    const active = visible && mode === 'model';
    if (!active) {
      if (viewer) (await viewer.catch(() => null))?.setActive(visible && mode === 'model');
      return;
    }
    const target = selected;
    const path = target && modelPath(target.diagramId);
    if (!target || !path) return;

    try {
      if (shownModel !== path) setStatus('Chargement du modèle…');
      viewer ??= import('./viewer3d.ts').then(({ createViewer }) => createViewer(viewport));
      const instance = await viewer;
      instance.setActive(visible && mode === 'model');
      if (shownModel === path) return;
      shownModel = path;
      const separable = await instance.show(publicAsset(path));
      if (separable === null) return;
      spreadRange.disabled = !separable;
      setStatus('Forme indicative, à ne pas utiliser pour prendre une cote');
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
    element('stageDiagramId').textContent = electrical ? 'MANUEL 8-4' : `DESSIN ${selected.diagramId}`;
    element('stageDiagramTitle').textContent = electrical ? 'Schéma électrique' : title;
    element('diagramStage').classList.toggle('active', mode !== 'model');
    stage.classList.toggle('diagram-active', mode !== 'model');
    document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) => {
      const current = button.dataset.mode === mode;
      button.classList.toggle('active', current);
      button.setAttribute('aria-pressed', `${current}`);
    });
    if (mode !== 'model') setStatus('');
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
            <small>${escapeHtml(systemLabels[view.system] ?? view.system)} · ${detail}</small>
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
    element('selectedMeta').innerHTML = `
      <span>Dessin ${escapeHtml(selected.diagramId)}</span>
      <span>${escapeHtml(systemLabels[selected.system] ?? selected.system)}</span>`;
    element<HTMLAnchorElement>('sourceLink').href = selected.sourceUrl;
    element('partsCount').textContent = `${selected.parts.length} pièce${selected.parts.length > 1 ? 's' : ''}`;
    partsList.innerHTML = selected.parts
      .map(
        (part) => `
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
        <dl>${rows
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
          })
          .join('')
      : '<p class="no-linked-maintenance">Aucune valeur particulière relevée pour cet assemblage. Les couples par diamètre de vis sont dans le dossier technique.</p>';

    const linked = maintenanceSchedule.filter((item) => item.diagramIds.includes(selected!.diagramId));
    element('linkedMaintenanceList').innerHTML = linked.length
      ? linked
          .map(
            (item) => `
        <button data-open-service="${escapeHtml(item.id)}" aria-label="Noter : ${escapeHtml(item.title)}">
          <span>${escapeHtml(item.action)}</span>
          <strong>${escapeHtml(item.title)}</strong>
          <small>${escapeHtml(formatInterval(item))}</small>
          <i data-lucide="plus"></i>
        </button>`
          )
          .join('')
      : '<p class="no-linked-maintenance">Aucune opération périodique du plan ne concerne cet assemblage.</p>';
    refreshIcons();
  }

  function select(diagramId: string, nextMode: Mode = mode) {
    const view = views.find((candidate) => candidate.diagramId === diagramId);
    if (!view) return;
    selected = view;
    mode = nextMode;
    renderList();
    revealSelected();
    renderInspector();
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
  searchInput.addEventListener('input', () => {
    renderList();
    renderInspector();
  });
  document.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((button) =>
    button.addEventListener('click', () => {
      mode = button.dataset.mode as Mode;
      renderStage();
    })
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
