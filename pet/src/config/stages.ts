export const CLIP_NAMES = ['idle', 'walk', 'eat', 'play', 'sleep', 'happy', 'sad'] as const;
export type ClipName = (typeof CLIP_NAMES)[number];

export type PlaceholderShape = 'sphere' | 'capsule' | 'cone' | 'box';

export interface StageConfig {
  id: string;
  displayName: string;
  /** Minimum pet age, in hours, before this stage can begin. */
  minAgeHours: number;
  carePointsRequired: number;
  /** Path to a GLB relative to the site root (e.g. "models/stage1.glb"), or null for a placeholder. */
  modelPath: string | null;
  scale: number;
  /** Our clip name -> the clip's name inside the GLB. */
  animations: Partial<Record<ClipName, string>>;
  behaviours: string[];
  /** Used while modelPath is null. Height in metres. */
  placeholder: { shape: PlaceholderShape; color: string; height: number };
}

/** Checks the shape of stages.json and returns the stages. Throws a readable error if it is wrong. */
export function parseStages(data: unknown): StageConfig[] {
  const stages = (data as { stages?: unknown })?.stages;
  if (!Array.isArray(stages) || stages.length === 0) {
    throw new Error('stages.json: "stages" must be a non-empty list');
  }
  const ids = new Set<string>();
  stages.forEach((s: StageConfig, i) => {
    const where = `stages.json: stage ${i + 1}`;
    if (typeof s.id !== 'string' || !s.id) throw new Error(`${where} needs an "id"`);
    if (ids.has(s.id)) throw new Error(`${where}: id "${s.id}" is used twice`);
    ids.add(s.id);
    if (typeof s.displayName !== 'string') throw new Error(`${where} needs a "displayName"`);
    for (const key of ['minAgeHours', 'carePointsRequired', 'scale'] as const) {
      if (typeof s[key] !== 'number') throw new Error(`${where}: "${key}" must be a number`);
    }
    if (s.modelPath !== null && typeof s.modelPath !== 'string') {
      throw new Error(`${where}: "modelPath" must be a path or null`);
    }
    if (typeof s.animations !== 'object' || s.animations === null) {
      throw new Error(`${where} needs an "animations" map`);
    }
    if (!Array.isArray(s.behaviours)) throw new Error(`${where} needs a "behaviours" list`);
    if (s.modelPath === null && !s.placeholder) {
      throw new Error(`${where} needs a "placeholder" while it has no model`);
    }
  });
  return stages as StageConfig[];
}

export async function loadStages(url: string): Promise<StageConfig[]> {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
  return parseStages(await res.json());
}

/** Picks a clip that exists: the one asked for, else idle, else null. */
export function resolveClip<T extends string>(
  wanted: ClipName,
  available: ReadonlySet<T> | readonly T[],
  mapping: Partial<Record<ClipName, T>> = {},
): T | null {
  const has = (name: T | undefined): name is T =>
    name !== undefined && (Array.isArray(available) ? available.includes(name) : (available as ReadonlySet<T>).has(name));
  const direct = mapping[wanted] ?? (wanted as unknown as T);
  if (has(direct)) return direct;
  const idle = mapping.idle ?? ('idle' as unknown as T);
  return has(idle) ? idle : null;
}
