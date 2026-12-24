export type MaintenanceEvent = {
  id: string;
  maintenanceId: string;
  /** Date locale au format AAAA-MM-JJ. */
  date: string;
  odometer: number;
  note: string;
};

export type GarageState = {
  odometer: number;
  /** Faux tant que l'utilisateur n'a pas saisi son propre kilométrage. */
  odometerConfirmed: boolean;
  events: MaintenanceEvent[];
  lastPreRide?: string;
};

type ReadableStorage = Pick<Storage, 'getItem'>;
type WritableStorage = Pick<Storage, 'setItem'>;

export const storageKey = 'trk-garage-state-v1';
export const maxOdometer = 999_999;
const startingOdometer = 23_480;

export function createInitialState(): GarageState {
  return { odometer: startingOdometer, odometerConfirmed: false, events: [] };
}

/** Le jour local, contrairement à `toISOString()` qui bascule sur la date UTC. */
export function toLocalIsoDate(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return !Number.isNaN(date.getTime()) && toLocalIsoDate(date) === value;
}

export function isOdometer(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= maxOdometer;
}

function parseEvent(value: unknown, index: number): MaintenanceEvent | null {
  if (typeof value !== 'object' || value === null) return null;
  const event = value as Record<string, unknown>;
  if (typeof event.maintenanceId !== 'string' || !isIsoDate(event.date) || !isOdometer(event.odometer)) return null;
  return {
    id: typeof event.id === 'string' && event.id ? event.id : `import-${index}`,
    maintenanceId: event.maintenanceId,
    date: event.date,
    odometer: Math.round(event.odometer),
    note: typeof event.note === 'string' ? event.note : ''
  };
}

/** Valide un carnet venu du stockage local ou d'un fichier. `null` si ce n'en est pas un. */
export function parseGarageState(value: unknown): { state: GarageState; rejected: number } | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as Record<string, unknown>;
  if (!isOdometer(raw.odometer) || !Array.isArray(raw.events)) return null;

  const seen = new Set<string>();
  const events = raw.events
    .map(parseEvent)
    .filter((event): event is MaintenanceEvent => event !== null)
    .map((event, index) => {
      const id = seen.has(event.id) ? `${event.id}-${index}` : event.id;
      seen.add(id);
      return { ...event, id };
    });

  const lastPreRide =
    typeof raw.lastPreRide === 'string' && !Number.isNaN(Date.parse(raw.lastPreRide)) ? raw.lastPreRide : undefined;

  return {
    state: {
      odometer: Math.round(raw.odometer),
      // Les carnets antérieurs à ce champ n'étaient enregistrés qu'après une saisie.
      odometerConfirmed: raw.odometerConfirmed !== false,
      events,
      lastPreRide
    },
    rejected: raw.events.length - events.length
  };
}

export function loadGarageState(storage: ReadableStorage): GarageState {
  try {
    const saved = storage.getItem(storageKey);
    return (saved && parseGarageState(JSON.parse(saved))?.state) || createInitialState();
  } catch {
    return createInitialState();
  }
}

/** Renvoie faux si le navigateur refuse l'écriture (navigation privée, quota). */
export function saveGarageState(storage: WritableStorage, state: GarageState) {
  try {
    storage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function serializeBackup(state: GarageState, now: Date) {
  return JSON.stringify({ format: 'fil-rouge-502', version: 1, exportedAt: now.toISOString(), garage: state }, null, 2);
}

export function parseBackup(text: string) {
  try {
    const payload = JSON.parse(text) as Record<string, unknown> | null;
    if (payload?.format !== 'fil-rouge-502') return null;
    return parseGarageState(payload.garage);
  } catch {
    return null;
  }
}
