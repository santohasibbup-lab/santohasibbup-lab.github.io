import fs from 'node:fs';
import path from 'node:path';
import type { Circular, OverrideData } from './schema.js';

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function deepMerge<T>(target: T, override: OverrideData): T {
  if (!isPlainObject(target)) return target;
  const result: Record<string, unknown> = { ...(target as Record<string, unknown>) };

  for (const [key, val] of Object.entries(override)) {
    if (val === undefined) continue;
    const existing = result[key];
    if (isPlainObject(existing) && isPlainObject(val)) {
      result[key] = deepMerge(existing, val);
    } else {
      result[key] = structuredClone(val);
    }
  }
  return result as T;
}

export function loadOverride(slug: string, overridesDir: string): OverrideData | null {
  const filePath = path.join(overridesDir, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw) as OverrideData;
}

export function applyOverrides(
  circular: Circular,
  overridesDir: string
): { circular: Circular; applied: boolean; explicitStatus: Circular['status'] | null } {
  const override = loadOverride(circular.slug, overridesDir);
  if (!override) {
    return { circular, applied: false, explicitStatus: null };
  }
  const merged = deepMerge(circular, override);
  const explicitStatus =
    typeof override.status === 'string'
      ? (override.status as Circular['status'])
      : null;
  if (override.human_reviewed === undefined && merged.pipeline) {
    merged.pipeline = { ...merged.pipeline, human_reviewed: true };
  }
  return { circular: merged, applied: true, explicitStatus };
}
