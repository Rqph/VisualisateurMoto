import type { GarageState, MaintenanceEvent } from './garage-state.ts';
import { toLocalIsoDate } from './garage-state.ts';
import type { MaintenanceItem } from './maintenance.ts';

export type MaintenanceStatus = 'overdue' | 'due' | 'soon' | 'upcoming' | 'unknown' | 'usage' | 'done';

export type ComputedMaintenance = MaintenanceItem & {
  nextKm: number | null;
  remainingKm: number | null;
  nextDate: string | null;
  remainingDays: number | null;
  lastEvent?: MaintenanceEvent;
  /** Vrai si l'échéance suppose un passage précédent que rien ne confirme. */
  theoretical: boolean;
  /** Le terme, distance ou durée, qui arrive en premier. */
  drivenBy: 'km' | 'days' | null;
  status: MaintenanceStatus;
};

export const couponId = 'periodic-service';

// Rythme indicatif, uniquement pour comparer un kilométrage restant à un délai.
const kmPerDay = 25;
const dayMs = 86_400_000;
const statusRank: Record<MaintenanceStatus, number> = {
  overdue: 0,
  due: 1,
  soon: 2,
  upcoming: 3,
  unknown: 4,
  usage: 5,
  done: 6
};
const criticalityRank = { safety: 0, important: 1, routine: 2 };

export function formatNumber(value: number) {
  return new Intl.NumberFormat('fr-FR').format(Math.max(0, Math.round(value)));
}

export function addMonths(isoDate: string, months: number) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const lastDay = new Date(year, month - 1 + months + 1, 0, 12).getDate();
  return toLocalIsoDate(new Date(year, month - 1 + months, Math.min(day, lastDay), 12));
}

export function daysBetween(from: string, to: string) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / dayMs);
}

export function findLastEvent(item: MaintenanceItem, events: MaintenanceEvent[]) {
  return events
    .filter((event) => event.maintenanceId === item.id || (item.includedInCoupon && event.maintenanceId === couponId))
    .sort((a, b) => b.odometer - a.odometer || b.date.localeCompare(a.date))[0];
}

function nextTheoreticalKm(odometer: number, first: number, interval: number) {
  return odometer <= first ? first : first + Math.ceil((odometer - first) / interval) * interval;
}

function kmStatus(remainingKm: number, intervalKm: number): MaintenanceStatus {
  if (remainingKm < 0) return 'overdue';
  // Les seuils suivent l'intervalle : 500 km d'avance n'auraient pas de sens pour la chaîne.
  if (remainingKm <= Math.min(100, intervalKm * 0.05)) return 'due';
  return remainingKm <= Math.min(500, intervalKm * 0.2) ? 'soon' : 'upcoming';
}

function dayStatus(remainingDays: number): MaintenanceStatus {
  if (remainingDays < 0) return 'overdue';
  if (remainingDays <= 7) return 'due';
  return remainingDays <= 30 ? 'soon' : 'upcoming';
}

export function computeItem(item: MaintenanceItem, state: GarageState, today: string): ComputedMaintenance {
  const lastEvent = findLastEvent(item, state.events);
  const firstKm = item.fixedKm ?? item.scheduleOffsetKm ?? item.intervalKm;
  const passedFirst = firstKm !== undefined && state.odometer > firstKm;
  let nextKm: number | null = null;

  if (item.intervalKm && firstKm !== undefined && !(item.fixedKm && !lastEvent && passedFirst)) {
    nextKm = lastEvent ? lastEvent.odometer + item.intervalKm : nextTheoreticalKm(state.odometer, firstKm, item.intervalKm);
  } else if (item.fixedKm && !lastEvent && !passedFirst) {
    nextKm = item.fixedKm;
  }

  const nextDate = item.intervalMonths && lastEvent ? addMonths(lastEvent.date, item.intervalMonths) : null;
  const remainingKm = nextKm === null ? null : nextKm - state.odometer;
  const remainingDays = nextDate === null ? null : daysBetween(today, nextDate);

  const byKm = remainingKm === null ? null : kmStatus(remainingKm, item.intervalKm ?? item.fixedKm!);
  const byDays = remainingDays === null ? null : dayStatus(remainingDays);

  let status: MaintenanceStatus;
  let drivenBy: ComputedMaintenance['drivenBy'] = null;
  if (byKm && byDays) {
    const rankGap = statusRank[byKm] - statusRank[byDays];
    drivenBy = rankGap < 0 || (rankGap === 0 && remainingKm! / kmPerDay <= remainingDays!) ? 'km' : 'days';
    status = drivenBy === 'km' ? byKm : byDays;
  } else if (byKm || byDays) {
    drivenBy = byKm ? 'km' : 'days';
    status = (byKm ?? byDays)!;
  } else if (item.fixedKm) {
    status = lastEvent ? 'done' : 'unknown';
  } else {
    status = item.intervalMonths ? 'unknown' : 'usage';
  }

  return {
    ...item,
    nextKm,
    remainingKm,
    nextDate,
    remainingDays,
    lastEvent,
    theoretical: !lastEvent && nextKm !== null && passedFirst,
    drivenBy,
    status
  };
}

function urgency(item: ComputedMaintenance) {
  if (item.drivenBy === 'km') return item.remainingKm! / kmPerDay;
  return item.drivenBy === 'days' ? item.remainingDays! : Infinity;
}

export function computeSchedule(items: MaintenanceItem[], state: GarageState, today: string) {
  return items
    .map((item) => computeItem(item, state, today))
    .sort((a, b) => {
      const byStatus = statusRank[a.status] - statusRank[b.status];
      if (byStatus) return byStatus;
      const [left, right] = [urgency(a), urgency(b)];
      if (left !== right) return left - right;
      // À échéance égale, le coupon passe devant : il regroupe les autres opérations.
      if (a.id === couponId || b.id === couponId) return a.id === couponId ? -1 : 1;
      return criticalityRank[a.criticality] - criticalityRank[b.criticality] || a.title.localeCompare(b.title, 'fr');
    });
}

export function isPriority(item: ComputedMaintenance) {
  return item.status === 'overdue' || item.status === 'due' || item.status === 'soon';
}

/** Ce que montre l'onglet « À faire » : priorités, échéances proches et historique manquant. */
export function isActionable(item: ComputedMaintenance) {
  return (
    isPriority(item) ||
    item.status === 'unknown' ||
    (item.remainingKm !== null && item.remainingKm <= 2000) ||
    (item.remainingDays !== null && item.remainingDays <= 60)
  );
}

export function formatInterval(item: MaintenanceItem) {
  const parts: string[] = [];
  if (item.fixedKm && !item.intervalKm) parts.push(`à ${formatNumber(item.fixedKm)} km`);
  if (item.intervalKm) {
    const every = `tous les ${formatNumber(item.intervalKm)} km`;
    const first = item.fixedKm ?? item.scheduleOffsetKm;
    parts.push(first && first !== item.intervalKm ? `à ${formatNumber(first)} km puis ${every}` : every);
  }
  if (item.intervalMonths) {
    const years = item.intervalMonths / 12;
    parts.push(years === 1 ? 'tous les ans' : Number.isInteger(years) ? `tous les ${years} ans` : `tous les ${item.intervalMonths} mois`);
  }
  return parts.join(' ou ') || 'avant chaque utilisation';
}

export function formatDue(item: ComputedMaintenance) {
  if (item.drivenBy === 'days') {
    const days = item.remainingDays!;
    if (days < 0) return `En retard de ${formatNumber(-days)} jour${days < -1 ? 's' : ''}`;
    if (days === 0) return 'À faire aujourd’hui';
    return `Dans ${formatNumber(days)} jour${days > 1 ? 's' : ''}`;
  }
  if (item.drivenBy === 'km') {
    const km = item.remainingKm!;
    if (km < 0) return `En retard de ${formatNumber(-km)} km`;
    return km === 0 ? 'À faire maintenant' : `Dans ${formatNumber(km)} km`;
  }
  if (item.status === 'unknown') return 'Dernier passage inconnu';
  return item.status === 'done' ? 'Fait' : 'À chaque départ';
}

export const statusLabels: Record<MaintenanceStatus, string> = {
  overdue: 'EN RETARD',
  due: 'À FAIRE',
  soon: 'BIENTÔT',
  upcoming: 'À VENIR',
  unknown: 'À RENSEIGNER',
  usage: 'À CHAQUE DÉPART',
  done: 'FAIT'
};
