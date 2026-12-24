import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import '@fontsource/ibm-plex-mono/latin-600.css';
import '@fontsource/saira-condensed/latin-500.css';
import '@fontsource/saira-condensed/latin-600.css';
import '@fontsource/saira-condensed/latin-700.css';
import './styles.css';
import './fil-rouge.css';
import { answerQuestion, type AssistantAction } from './assistant.ts';
import type { PartView } from './catalog.ts';
import {
  isIsoDate,
  isOdometer,
  loadGarageState,
  parseBackup,
  saveGarageState,
  serializeBackup,
  toLocalIsoDate,
  type GarageState,
  type MaintenanceEvent
} from './garage-state.ts';
import { refreshIcons } from './icons.ts';
import { maintenanceAdvice, maintenanceSchedule, preRideChecks } from './maintenance.ts';
import { electricalGroups, manualPdfPath, manualSpecs, sourceLabel, specGroups } from './manual.ts';
import { couponColumns, periodicChecklist } from './periodic-checklist.ts';
import {
  computeSchedule,
  couponId,
  formatDue,
  formatInterval,
  formatNumber,
  isActionable,
  isPriority,
  statusLabels,
  type ComputedMaintenance
} from './schedule.ts';
import { publicAsset, shell } from './shell.ts';
import { escapeHtml, normalize } from './text.ts';
import { createWorkshop } from './workshop.ts';
import {
  generalTorquePages,
  generalTorques,
  manualDivergences,
  workshopPage,
  workshopRecords,
  workshopSourceLabel
} from './workshop-data.ts';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('Missing app root');
app.innerHTML = shell;

const element = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const screens = ['garage', 'maintenance', 'workshop', 'journal', 'manual'];

const maintenanceSearch = element<HTMLInputElement>('maintenanceSearch');
const preRideList = element('preRideList');
const odometerDialog = element<HTMLDialogElement>('odometerDialog');
const odometerInput = element<HTMLInputElement>('odometerInput');
const serviceDialog = element<HTMLDialogElement>('serviceDialog');
const serviceSelect = element<HTMLSelectElement>('serviceSelect');
const serviceDate = element<HTMLInputElement>('serviceDate');
const serviceOdometer = element<HTMLInputElement>('serviceOdometer');
const serviceNote = element<HTMLTextAreaElement>('serviceNote');
const assistantDrawer = element<HTMLDialogElement>('assistantDrawer');
const assistantInput = element<HTMLInputElement>('assistantInput');

let garage = loadGarageState(localStorageOrMemory());
let schedule: ComputedMaintenance[] = [];
let views: PartView[] = [];
let maintenanceFilter = 'upcoming';
let editedEventId: string | null = null;

const workshop = createWorkshop((diagramId) => navigate('workshop', diagramId));

// ---------------------------------------------------------------- Carnet

function localStorageOrMemory(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    return window.localStorage;
  } catch {
    return {
      getItem: () => null,
      setItem: () => {
        throw new Error('Stockage indisponible');
      }
    };
  }
}

function updateGarage(next: GarageState) {
  garage = next;
  const saved = saveGarageState(localStorageOrMemory(), garage);
  renderGarageData();
  if (!saved) {
    showToast('Le navigateur refuse l’enregistrement : cette saisie sera perdue à la fermeture. Exportez votre carnet.');
  }
  return saved;
}

function eventTitle(event: MaintenanceEvent) {
  return maintenanceSchedule.find((item) => item.id === event.maintenanceId)?.title ?? 'Intervention';
}

function formatDate(isoDate: string) {
  return new Date(`${isoDate}T12:00:00`).toLocaleDateString('fr-FR');
}

function plural(count: number, singular: string, many = `${singular}s`) {
  return `${formatNumber(count)} ${count > 1 ? many : singular}`;
}

/** Source d'une opération : manuel utilisateur (consultable), manuel d'atelier (page seulement) ou les deux. */
function operationSource(item: { pages: readonly number[]; workshop?: { pages: number[] } }, note = '') {
  const sources = [
    item.pages.length ? sourceLink(item.pages) : '',
    item.workshop ? `<span class="workshop-source">${escapeHtml(workshopSourceLabel(item.workshop.pages))}</span>` : '',
    note ? `<span class="workshop-source">${escapeHtml(note)}</span>` : ''
  ].join('');
  // Un seul bloc : ces sources sont posées dans des grilles à côté d'une icône.
  return `<span class="operation-source">${sources}</span>`;
}

function sourceLink(pages: readonly number[]) {
  return `<a class="manual-link" href="${publicAsset(manualPdfPath)}#page=${pages[0]}" target="_blank" rel="noopener">${escapeHtml(sourceLabel(pages))}</a>`;
}

// ---------------------------------------------------------------- Notifications

let toastTimer = 0;
let toastUndo: (() => void) | null = null;

function showToast(text: string, undo: (() => void) | null = null) {
  element('toastText').textContent = text;
  element('toastAction').hidden = !undo;
  element('toast').hidden = false;
  toastUndo = undo;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(hideToast, undo ? 9000 : 6000);
}

function hideToast() {
  element('toast').hidden = true;
  toastUndo = null;
}

element('toastAction').addEventListener('click', () => {
  toastUndo?.();
  hideToast();
});

// ---------------------------------------------------------------- Rendu

function renderGarageData() {
  schedule = computeSchedule(maintenanceSchedule, garage, toLocalIsoDate(new Date()));
  renderBriefing();
  renderMaintenance();
  renderJournal();
  refreshIcons();
}

function renderBriefing() {
  const odometer = formatNumber(garage.odometer);
  const priorities = schedule.filter(isPriority);
  const urgent = priorities.filter((item) => item.status !== 'soon');
  const unknownCount = schedule.filter((item) => item.status === 'unknown').length;
  const today = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  element('garageDate').textContent = `BRIEFING · ${today.toLocaleUpperCase('fr-FR')}`;
  element('navOdometer').textContent = `${odometer} km`;
  element('headerOdometer').textContent = odometer;
  element('odometerCaption').textContent = garage.odometerConfirmed ? 'KILOMÉTRAGE ACTUEL' : 'EXEMPLE, À REMPLACER';
  element('editOdometer').setAttribute('aria-label', `Modifier le kilométrage, actuellement ${odometer} km`);
  element('editOdometer').classList.toggle('to-confirm', !garage.odometerConfirmed);
  element('dueBadge').textContent = `${priorities.length}`;
  element('dueBadge').hidden = priorities.length === 0;

  // Le briefing met en avant la première échéance datée ou chiffrée.
  const next = schedule.find((item) => item.drivenBy)!;
  const due = formatDue(next);

  if (!garage.odometerConfirmed) {
    element('diagnosticHeadline').innerHTML = 'Commençons par<br /><span>votre kilométrage.</span>';
    element('diagnosticSummary').textContent =
      `${odometer} km n’est qu’une valeur d’exemple. Indiquez celle de votre compteur pour obtenir vos vraies échéances.`;
  } else {
    element('diagnosticHeadline').innerHTML = urgent.length
      ? `${plural(urgent.length, 'action')} à traiter.<br /><span>${urgent.some((item) => item.status === 'overdue') ? 'Dont du retard.' : 'C’est le moment.'}</span>`
      : `Rien d’urgent.<br /><span>${priorities.length ? `${plural(priorities.length, 'opération')} à préparer.` : 'Bonne route.'}</span>`;
    element('diagnosticSummary').textContent =
      `Prochaine échéance : ${next.title.toLocaleLowerCase('fr-FR')}, ${due.toLocaleLowerCase('fr-FR')}.` +
      (next.theoretical ? ' Elle est théorique tant que la dernière intervention n’est pas notée.' : '');
  }
  element('diagnosticState').innerHTML = `
    <span><i></i> ${priorities.length} à prévoir</span>
    <span>${plural(garage.events.length, 'intervention notée', 'interventions notées')}</span>
    ${unknownCount ? `<button data-screen-jump="maintenance">${plural(unknownCount, 'opération')} à renseigner</button>` : ''}`;

  const inDays = next.drivenBy === 'days';
  const remaining = (inDays ? next.remainingDays : next.remainingKm)!;
  const unit = inDays ? (Math.abs(remaining) > 1 ? 'jours' : 'jour') : 'km';
  element('nextStatus').textContent = statusLabels[next.status];
  element('nextStatus').className = next.status;
  element('nextServiceType').textContent = `${next.category} · ${next.action}`;
  element('nextServiceTitle').textContent = next.title;
  element('distanceValue').textContent = formatNumber(Math.abs(remaining));
  element('distanceUnit').textContent = remaining < 0 ? `${unit} de retard` : `${unit} restants`.replace('jour restants', 'jour restant');
  element('nextServiceSummary').textContent = next.details;
  element('nextServiceSource').innerHTML = operationSource(
    next,
    next.professional ? 'Opération à confier à un concessionnaire.' : ''
  );
  element('nextWorkshop').dataset.viewDiagram = next.diagramIds[0] ?? '';
  element('nextWorkshop').hidden = !next.diagramIds.length;
  element('logServiceButton').dataset.openService = next.id;

  renderRoadbook(odometer);
  element('priorityList').innerHTML = schedule
    .filter((item) => item.drivenBy)
    .slice(0, 3)
    .map(
      (item) => `
        <button data-open-service="${escapeHtml(item.id)}" aria-label="Noter : ${escapeHtml(item.title)}, ${escapeHtml(formatDue(item))}">
          <span class="priority-system">${escapeHtml(item.category)}</span>
          <strong>${escapeHtml(item.title)}</strong>
          <em class="${item.status}">${escapeHtml(formatDue(item))}</em>
          <i data-lucide="chevron-right"></i>
        </button>`
    )
    .join('');

  const lastCheck = garage.lastPreRide ? new Date(garage.lastPreRide) : null;
  const checkedToday = lastCheck && toLocalIsoDate(lastCheck) === toLocalIsoDate(new Date());
  element('preRideDate').textContent = lastCheck
    ? checkedToday
      ? 'FAIT AUJOURD’HUI'
      : `DERNIER : ${lastCheck.toLocaleDateString('fr-FR')}`
    : 'JAMAIS NOTÉ';
}

function renderRoadbook(odometer: string) {
  // Un coupon regroupe une quinzaine d'opérations : une seule étape par kilométrage.
  const stops = new Map<number, ComputedMaintenance[]>();
  for (const item of schedule) {
    if (item.nextKm === null) continue;
    stops.set(item.nextKm, [...(stops.get(item.nextKm) ?? []), item]);
  }
  const lastEvent = [...garage.events].sort((a, b) => b.odometer - a.odometer || b.date.localeCompare(a.date))[0];
  const past = lastEvent
    ? `<button class="roadbook-stop past" data-screen-jump="journal"><span>${formatNumber(lastEvent.odometer)}</span><i></i><div><small>DERNIÈRE INTERVENTION</small><strong>${escapeHtml(eventTitle(lastEvent))}</strong></div></button>`
    : '';
  const upcoming = [...stops]
    .sort(([a], [b]) => a - b)
    .slice(0, 4)
    .map(([km, items]) => {
      const others = items.length - 1;
      const action = others ? 'data-screen-jump="maintenance"' : `data-open-service="${escapeHtml(items[0].id)}"`;
      return `<button class="roadbook-stop ${items[0].status}" ${action}><span>${formatNumber(km)}</span><i></i><div><small>${statusLabels[items[0].status]}</small><strong>${escapeHtml(items[0].title)}</strong>${others ? `<small>et ${plural(others, 'autre opération', 'autres opérations')}</small>` : ''}</div></button>`;
    })
    .join('');
  element('roadbookTrack').innerHTML = `${past}
    <div class="roadbook-stop current"><span>${odometer}</span><i></i><div><small>VOUS ÊTES ICI</small><strong>Kilométrage actuel</strong></div></div>
    ${upcoming}`;
}

function renderMaintenance() {
  const query = normalize(maintenanceSearch.value).trim();
  // Une recherche porte toujours sur tout le plan : filtrer cacherait des résultats sans le dire.
  const filtered = schedule.filter((item) =>
    query
      ? normalize(`${item.title} ${item.category} ${item.action} ${item.details}`).includes(query)
      : maintenanceFilter === 'all' || isActionable(item)
  );
  const urgentCount = schedule.filter((item) => item.status === 'due' || item.status === 'overdue').length;
  const unknownCount = schedule.filter((item) => item.status === 'unknown').length;

  element('scheduleSummary').innerHTML = `
    <span><strong>${schedule.length}</strong> opérations au plan</span>
    <span><strong>${urgentCount}</strong> à traiter maintenant</span>
    <span><strong>${unknownCount}</strong> à renseigner</span>`;

  element('maintenanceList').innerHTML = filtered.length
    ? filtered
        .map(
          (item) => `
        <article class="maintenance-row ${item.status}">
          <div class="maintenance-status"><span></span><em>${statusLabels[item.status]}</em></div>
          <div class="maintenance-copy">
            <span>${escapeHtml(item.category)} · ${escapeHtml(item.action)}</span>
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.details)}</p>
            ${item.condition ? `<small><i data-lucide="info"></i>${escapeHtml(item.condition)}</small>` : ''}
            ${item.workshop ? `<small><i data-lucide="wrench"></i>${escapeHtml(item.workshop.note)}</small>` : ''}
          </div>
          <div class="maintenance-due">
            <strong>${escapeHtml(formatDue(item))}</strong>
            <span>${escapeHtml(formatInterval(item))}</span>
            ${item.nextDate ? `<span>Au plus tard le ${escapeHtml(formatDate(item.nextDate))}</span>` : ''}
            <span>${
              item.lastEvent
                ? `Fait le ${escapeHtml(formatDate(item.lastEvent.date))} à ${formatNumber(item.lastEvent.odometer)} km${item.lastEvent.maintenanceId === item.id ? '' : ' (coupon)'}`
                : item.theoretical
                  ? 'Théorique : aucune intervention notée'
                  : ''
            }</span>
            <small>${operationSource(item)}</small>
          </div>
          <div class="maintenance-actions">
            <em>${item.professional ? 'CONCESSIONNAIRE' : 'PROPRIÉTAIRE'}</em>
            <button data-open-service="${escapeHtml(item.id)}">${item.status === 'unknown' ? 'Renseigner' : 'Noter comme fait'}</button>
            ${item.diagramIds.length ? `<button class="view-on-bike" data-view-diagram="${escapeHtml(item.diagramIds[0])}">Voir le dessin</button>` : ''}
          </div>
        </article>`
        )
        .join('')
    : `<div class="empty-state"><i data-lucide="search-x"></i><h3>Aucune opération trouvée</h3><p>Essayez un autre mot, par exemple « huile » ou « frein ».</p></div>`;
}

function renderJournal() {
  const events = [...garage.events].sort((a, b) => b.date.localeCompare(a.date) || b.odometer - a.odometer);
  element('journalSummary').innerHTML = `
    <span><strong>${events.length}</strong> ${events.length > 1 ? 'interventions notées' : 'intervention notée'}</span>
    <span><strong>${formatNumber(garage.odometer)}</strong> km au compteur</span>
    <span><strong>${events[0] ? escapeHtml(formatDate(events[0].date)) : '—'}</strong> dernière intervention</span>`;
  element('journalTimeline').innerHTML = events.length
    ? events
        .map((event) => {
          const item = maintenanceSchedule.find((candidate) => candidate.id === event.maintenanceId);
          const title = eventTitle(event);
          return `
        <article>
          <div class="journal-node"><i></i></div>
          <time datetime="${escapeHtml(event.date)}">${escapeHtml(formatDate(event.date))}</time>
          <div>
            <p>${escapeHtml(item?.category ?? 'Entretien')} · ${formatNumber(event.odometer)} km</p>
            <h3>${escapeHtml(title)}</h3>
            ${event.note ? `<span class="journal-note">${escapeHtml(event.note)}</span>` : ''}
            <div class="journal-actions">
              <button data-edit-event="${escapeHtml(event.id)}" aria-label="Modifier : ${escapeHtml(title)}"><i data-lucide="pencil"></i> Modifier</button>
              <button data-delete-event="${escapeHtml(event.id)}" aria-label="Supprimer : ${escapeHtml(title)}"><i data-lucide="trash-2"></i> Supprimer</button>
            </div>
          </div>
        </article>`;
        })
        .join('')
    : `
      <div class="journal-empty">
        <h3>Notez la dernière révision connue.</h3>
        <p>Les échéances seront alors calculées sur votre historique, et non plus sur les seuls coupons théoriques. Vos factures d’atelier donnent la date et le kilométrage.</p>
        <button class="primary-action" data-open-service="${couponId}">Noter la dernière révision</button>
      </div>`;
}

function renderManual() {
  const renderGroups = (groups: typeof specGroups) =>
    groups
      .map(
        ({ title, rows, pages }) => `
        <div class="manual-group">
          <h3>${escapeHtml(title)}</h3>
          ${rows
            .map(([label, value]) => {
              const other = manualDivergences[label];
              return `<p><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}${other ? `<em>Atelier : ${escapeHtml(other.value)} (p. ${escapeHtml(other.pages.map(workshopPage).join(', '))})</em>` : ''}</strong></p>`;
            })
            .join('')}
          <small>${sourceLink(pages)}</small>
        </div>`
      )
      .join('');
  element('manualGrid').innerHTML =
    renderGroups(specGroups) +
    `<div class="manual-group">
          <h3>Couples par diamètre de vis</h3>
          ${generalTorques.map(([label, value]) => `<p><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></p>`).join('')}
          <small>Seulement si aucun couple particulier n’est donné, filets propres et secs. ${escapeHtml(workshopSourceLabel(generalTorquePages))}</small>
        </div>`;
  element('electricalManualGrid').innerHTML = renderGroups(electricalGroups);

  element('adviceList').innerHTML = maintenanceAdvice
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
            <span>${sourceLink(advice.pages)}</span>
          </div>
        </article>`
    )
    .join('');

  const codeLabels: Record<string, string> = { I: 'Inspecter', R: 'Remplacer', T: 'Serrer', '-': 'Rien' };
  element('manualSchedule').innerHTML = `
    <table>
      <thead><tr><th scope="col">N°</th><th scope="col">Composant</th>${couponColumns.map((column) => `<th scope="col">${column}</th>`).join('')}<th scope="col">Page</th></tr></thead>
      <tbody>${periodicChecklist
        .map(
          (row) => `
        <tr>
          <td>${row.number}</td>
          <th scope="row">${escapeHtml(row.component)}<small>${escapeHtml(row.operation)}${row.note ? ` · ${escapeHtml(row.note)}` : ''}</small></th>
          ${[...row.codes].map((code) => `<td class="code-${code === '-' ? 'none' : code}"><abbr title="${codeLabels[code]}">${code === '-' ? '·' : code}</abbr></td>`).join('')}
          <td><a href="${publicAsset(manualPdfPath)}#page=${row.page}" target="_blank" rel="noopener" aria-label="Manuel, page PDF ${row.page}">${row.page}</a></td>
        </tr>`
        )
        .join('')}
      </tbody>
    </table>`;
}

// ---------------------------------------------------------------- Navigation

function navigate(screen: string, diagramId?: string) {
  const hash = `#/${screen}${diagramId ? `/${diagramId}` : ''}`;
  if (window.location.hash === hash) applyRoute();
  else window.location.hash = hash;
}

let currentScreen = '';

function applyRoute() {
  const [, requested, diagramId] = window.location.hash.split('/');
  const screen = screens.includes(requested) ? requested : 'garage';
  document.querySelectorAll<HTMLButtonElement>('[data-screen]').forEach((button) => {
    const active = button.dataset.screen === screen;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  const inMore = screen === 'journal' || screen === 'manual';
  element('mobileMoreTrigger').classList.toggle('active', inMore);
  document.querySelectorAll<HTMLElement>('[data-screen-panel]').forEach((panel) => {
    panel.classList.toggle('active', panel.dataset.screenPanel === screen);
  });
  if (screen === 'workshop') workshop.open(diagramId);
  else workshop.hide();
  if (screen !== currentScreen) {
    window.scrollTo({ top: 0 });
    document.querySelector(`[data-screen-panel="${screen}"]`)?.scrollTo({ top: 0 });
  }
  currentScreen = screen;
}

function openDiagram(diagramId: string) {
  workshop.showDiagram();
  navigate('workshop', diagramId);
}

window.addEventListener('hashchange', applyRoute);

// Un seul écouteur : les listes sont redessinées sans cumuler d'abonnements.
document.addEventListener('click', (event) => {
  const target = (event.target as Element).closest<HTMLElement>(
    '[data-screen], [data-screen-jump], [data-open-service], [data-add-service], [data-view-diagram], [data-edit-event], [data-delete-event], [data-assistant-open], [data-ask], [data-close-dialog], [data-maintenance-filter], [data-manual-section]'
  );
  if (!target) return;
  const { dataset } = target;
  const dialog = target.closest('dialog');

  if (dataset.closeDialog !== undefined) dialog?.close();
  else if (dataset.ask) ask(dataset.ask);
  else if (dataset.assistantOpen !== undefined) openAssistant();
  else if (dataset.screen || dataset.screenJump) {
    dialog?.close();
    navigate((dataset.screen ?? dataset.screenJump)!);
  } else if (dataset.viewDiagram) {
    dialog?.close();
    openDiagram(dataset.viewDiagram);
  } else if (dataset.openService || dataset.addService !== undefined) {
    dialog?.close();
    openServiceDialog({ maintenanceId: dataset.openService });
  } else if (dataset.editEvent) {
    const edited = garage.events.find((candidate) => candidate.id === dataset.editEvent);
    if (edited) openServiceDialog({ event: edited });
  } else if (dataset.deleteEvent) deleteEvent(dataset.deleteEvent);
  else if (dataset.maintenanceFilter) {
    maintenanceFilter = dataset.maintenanceFilter;
    selectInGroup(target, '[data-maintenance-filter]');
    renderMaintenance();
    refreshIcons();
  } else if (dataset.manualSection) {
    selectInGroup(target, '[data-manual-section]');
    document.querySelectorAll<HTMLElement>('[data-manual-panel]').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.manualPanel === dataset.manualSection);
    });
  }
});

function selectInGroup(selected: HTMLElement, selector: string) {
  document.querySelectorAll<HTMLElement>(selector).forEach((button) => {
    button.classList.toggle('active', button === selected);
    button.setAttribute('aria-pressed', `${button === selected}`);
  });
}

// Un clic sur le fond referme la fenêtre, comme Échap.
document.querySelectorAll('dialog').forEach((dialog) => {
  let pressedBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => (pressedBackdrop = event.target === dialog));
  dialog.addEventListener('click', (event) => {
    if (pressedBackdrop && event.target === dialog) dialog.close();
  });
});

// ---------------------------------------------------------------- Saisies

element('mobileMoreTrigger').addEventListener('click', () => element<HTMLDialogElement>('mobileMoreSheet').showModal());

element('editOdometer').addEventListener('click', () => {
  odometerInput.value = garage.odometerConfirmed ? `${garage.odometer}` : '';
  odometerInput.placeholder = `${garage.odometer}`;
  element('odometerError').textContent = '';
  odometerDialog.showModal();
  odometerInput.focus();
  odometerInput.select();
});

element('odometerForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const value = Number(odometerInput.value);
  const highest = Math.max(0, ...garage.events.map((candidate) => candidate.odometer));
  if (!odometerInput.value || !isOdometer(value)) {
    element('odometerError').textContent = 'Saisissez un kilométrage entre 0 et 999 999.';
    return;
  }
  if (value < highest) {
    element('odometerError').textContent =
      `Une intervention est notée à ${formatNumber(highest)} km. Corrigez-la d’abord dans le journal si elle est fausse.`;
    return;
  }
  odometerDialog.close();
  if (updateGarage({ ...garage, odometer: Math.round(value), odometerConfirmed: true })) showToast('Kilométrage mis à jour.');
});

function updateServiceHint() {
  const item = maintenanceSchedule.find((candidate) => candidate.id === serviceSelect.value);
  const covered = maintenanceSchedule.filter((candidate) => candidate.includedInCoupon).length;
  element('serviceHint').textContent =
    item?.id === couponId
      ? `Un coupon vaut aussi pour les ${covered} opérations prévues à chaque passage : huile, filtres, contrôles et serrages.`
      : item
        ? `Périodicité : ${formatInterval(item)}.`
        : '';
}

function openServiceDialog({ maintenanceId, event }: { maintenanceId?: string; event?: MaintenanceEvent }) {
  editedEventId = event?.id ?? null;
  const selectedId = event?.maintenanceId ?? maintenanceId ?? couponId;
  const known = maintenanceSchedule.some((item) => item.id === selectedId);
  serviceSelect.innerHTML =
    (known ? '' : `<option value="${escapeHtml(selectedId)}">Intervention</option>`) +
    maintenanceSchedule.map((item) => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join('');
  serviceSelect.value = selectedId;
  const today = toLocalIsoDate(new Date());
  serviceDate.max = today;
  serviceDate.value = event?.date ?? today;
  serviceOdometer.value = event ? `${event.odometer}` : garage.odometerConfirmed ? `${garage.odometer}` : '';
  serviceNote.value = event?.note ?? '';
  element('serviceError').textContent = '';
  element('serviceDialogTitle').textContent = event ? 'Modifier l’intervention' : 'Noter une intervention';
  updateServiceHint();
  serviceDialog.showModal();
}

serviceSelect.addEventListener('change', updateServiceHint);

element('serviceForm').addEventListener('submit', (submitEvent) => {
  submitEvent.preventDefault();
  const odometer = Number(serviceOdometer.value);
  const error = !isIsoDate(serviceDate.value)
    ? 'Indiquez la date de l’intervention.'
    : serviceDate.value > toLocalIsoDate(new Date())
      ? 'La date ne peut pas être dans le futur.'
      : !serviceOdometer.value || !isOdometer(odometer)
        ? 'Indiquez le kilométrage au moment de l’intervention, entre 0 et 999 999.'
        : '';
  if (error) {
    element('serviceError').textContent = error;
    return;
  }

  const entry: MaintenanceEvent = {
    id: editedEventId ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    maintenanceId: serviceSelect.value,
    date: serviceDate.value,
    odometer: Math.round(odometer),
    note: serviceNote.value.trim()
  };
  const events = editedEventId
    ? garage.events.map((event) => (event.id === editedEventId ? entry : event))
    : [...garage.events, entry];
  // Une intervention plus récente que le compteur le fait avancer, jamais reculer.
  const raisesOdometer = !garage.odometerConfirmed || entry.odometer > garage.odometer;
  serviceDialog.close();
  const saved = updateGarage({
    ...garage,
    events,
    odometer: raisesOdometer ? entry.odometer : garage.odometer,
    odometerConfirmed: true
  });
  if (saved) {
    showToast(
      `${editedEventId ? 'Intervention modifiée' : 'Intervention notée'}.${raisesOdometer ? ` Compteur à ${formatNumber(entry.odometer)} km.` : ''}`
    );
  }
});

function deleteEvent(id: string) {
  const removed = garage.events.find((event) => event.id === id);
  if (!removed) return;
  const saved = updateGarage({ ...garage, events: garage.events.filter((event) => event.id !== id) });
  if (saved) {
    showToast(`« ${eventTitle(removed)} » supprimée du journal.`, () => {
      updateGarage({ ...garage, events: [...garage.events, removed] });
    });
  }
}

preRideList.innerHTML = preRideChecks
  .map(
    (check) => `
      <label>
        <input type="checkbox" value="${escapeHtml(check.id)}" />
        <span><strong>${escapeHtml(check.label)}</strong><small>${escapeHtml(check.detail)}</small></span>
      </label>`
  )
  .join('');

element('savePreRide').addEventListener('click', () => {
  const checks = [...preRideList.querySelectorAll<HTMLInputElement>('input')];
  const missing = checks.filter((check) => !check.checked).length;
  if (missing) {
    element('checkFeedback').textContent = `Encore ${plural(missing, 'point')} à vérifier avant d’enregistrer.`;
    return;
  }
  if (!updateGarage({ ...garage, lastPreRide: new Date().toISOString() })) return;
  checks.forEach((check) => (check.checked = false));
  element('checkFeedback').textContent = 'Contrôle enregistré. Bonne route.';
});

maintenanceSearch.addEventListener('input', () => {
  renderMaintenance();
  refreshIcons();
});

// ---------------------------------------------------------------- Sauvegarde

element('exportBackup').addEventListener('click', () => {
  const now = new Date();
  const url = URL.createObjectURL(new Blob([serializeBackup(garage, now)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `carnet-trk-502x-${toLocalIsoDate(now)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const backupFile = element<HTMLInputElement>('backupFile');
element('importBackup').addEventListener('click', () => backupFile.click());
backupFile.addEventListener('change', async () => {
  const file = backupFile.files?.[0];
  backupFile.value = '';
  if (!file) return;
  const backup = parseBackup(await file.text());
  if (!backup) {
    showToast('Ce fichier n’est pas une sauvegarde de Fil Rouge 502. Votre carnet n’a pas changé.');
    return;
  }
  const previous = garage;
  if (!updateGarage(backup.state)) return;
  showToast(
    `Carnet importé : ${plural(backup.state.events.length, 'intervention')}${backup.rejected ? `, ${plural(backup.rejected, 'entrée illisible ignorée', 'entrées illisibles ignorées')}` : ''}.`,
    () => updateGarage(previous)
  );
});

// ---------------------------------------------------------------- Assistant

const suggestions = ['Que dois-je prévoir bientôt ?', 'Quelle pression pour les pneus ?', 'Comment tendre la chaîne ?', 'Où sont les protège-mains ?'];

function renderSuggestions(questions: string[], title: string) {
  element('assistantPrompts').innerHTML =
    `<p class="eyebrow">${escapeHtml(title)}</p>` +
    questions
      .map((question) => `<button data-ask="${escapeHtml(question)}">${escapeHtml(question)} <i data-lucide="arrow-up-right"></i></button>`)
      .join('');
}

function openAssistant() {
  if (!assistantDrawer.open) assistantDrawer.showModal();
  assistantInput.focus();
}

function actionButton(action: AssistantAction) {
  const attribute =
    action.kind === 'diagram'
      ? `data-view-diagram="${escapeHtml(action.diagramId)}"`
      : action.kind === 'screen'
        ? `data-screen-jump="${escapeHtml(action.screen)}"`
        : `data-open-service="${escapeHtml(action.maintenanceId)}"`;
  return `<button ${attribute}>${escapeHtml(action.label)}</button>`;
}

function ask(question: string) {
  const answer = answerQuestion(question, { schedule, advice: maintenanceAdvice, specs: manualSpecs, workshop: workshopRecords, views });
  const origin =
    answer.origin === 'manual'
      ? operationSource({ pages: answer.pages, workshop: answer.workshopPages && { pages: answer.workshopPages } })
      : answer.origin === 'catalog'
        ? 'Catalogue de pièces EasyParts'
        : answer.origin === 'garage'
          ? 'Votre carnet et le plan constructeur'
          : '';
  element('assistantAnswer').innerHTML = `
    <p class="assistant-asked">${escapeHtml(question)}</p>
    <h2>${escapeHtml(answer.title)}</h2>
    <p class="assistant-text">${escapeHtml(answer.text)}</p>
    ${
      answer.parts?.length
        ? `<ul class="assistant-parts">${answer.parts.map((part) => `<li><span>${escapeHtml(part.number)}</span><a href="${escapeHtml(part.url)}" target="_blank" rel="noreferrer">${escapeHtml(part.name)}</a></li>`).join('')}</ul>`
        : ''
    }
    ${answer.warning ? `<p class="assistant-warning"><i data-lucide="triangle-alert"></i>${escapeHtml(answer.warning)}</p>` : ''}
    ${origin ? `<p class="assistant-source"><i data-lucide="shield-check"></i>${origin}</p>` : ''}
    <div class="assistant-actions">${answer.actions.map(actionButton).join('')}</div>`;
  renderSuggestions(answer.related.length ? answer.related : suggestions, answer.found ? 'VOIR AUSSI' : 'ESSAYEZ');
  element('assistantBody').scrollTop = 0;
  refreshIcons();
}

element('assistantQuestion').addEventListener('submit', (event) => {
  event.preventDefault();
  const question = assistantInput.value.trim();
  if (!question) return;
  ask(question);
  assistantInput.select();
});

// ---------------------------------------------------------------- Démarrage

element('assistantAnswer').innerHTML = `
  <h2>Que voulez-vous savoir ?</h2>
  <p class="assistant-text">Je cherche la réponse dans le manuel constructeur, le manuel d’atelier, le catalogue de pièces et votre carnet. Chaque réponse cite sa source. Si l’information n’y est pas, je vous le dis.</p>`;
renderSuggestions(suggestions, 'POUR COMMENCER');
document.querySelectorAll('[data-maintenance-filter], [data-manual-section]').forEach((button) => {
  button.setAttribute('aria-pressed', `${button.classList.contains('active')}`);
});
renderManual();
renderGarageData();
applyRoute();

// Le jour peut changer pendant que l'application reste ouverte, et un autre onglet peut écrire le carnet.
let renderedDay = toLocalIsoDate(new Date());
document.addEventListener('visibilitychange', () => {
  const today = toLocalIsoDate(new Date());
  if (document.hidden || today === renderedDay) return;
  renderedDay = today;
  renderGarageData();
});
window.addEventListener('storage', () => {
  garage = loadGarageState(localStorageOrMemory());
  renderGarageData();
});

async function loadCatalog() {
  const response = await fetch(publicAsset('data/parts.json'));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  ({ views } = (await response.json()) as { views: PartView[] });
  workshop.setViews(views);
  applyRoute();
}

const catalogReady = loadCatalog().catch((error) => {
  console.error('Catalogue indisponible', error);
  workshop.showError('Le catalogue de pièces n’a pas pu être chargé. Vérifiez la connexion puis rechargez la page.');
});

// Consultation hors ligne : utile dans un garage sans réseau.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  void (async () => {
    try {
      await navigator.serviceWorker.register(publicAsset('sw.js'));
      const [registration] = await Promise.all([navigator.serviceWorker.ready, catalogReady, document.fonts.ready]);
      const loaded = performance.getEntriesByType('resource').map((entry) => entry.name);
      const diagrams = views.map((view) => new URL(publicAsset(view.imagePath), window.location.href).href);
      const wiring = new URL(publicAsset('manual/electrical-system.png'), window.location.href).href;
      registration.active?.postMessage({ type: 'cache', urls: [...loaded, ...diagrams, wiring] });
    } catch (error) {
      console.warn('Mode hors ligne indisponible', error);
    }
  })();
}
