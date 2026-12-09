import { INITIAL_WORKBENCH_STATE } from "../data/seed";
import type { WorkbenchState } from "../types/workbench";

const STORAGE_KEY = "oiy-blueprint-workbench:v1";

/**
 * Abstract persistence boundary so v1.0 uses localStorage cleanly and v2+ can
 * swap in IndexedDB, File System Access API, or a cloud API without UI rewrites.
 */
export interface StorageAdapter {
  load(): WorkbenchState;
  save(state: WorkbenchState): void;
  reset(): WorkbenchState;
}

class LocalStorageAdapter implements StorageAdapter {
  load(): WorkbenchState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(INITIAL_WORKBENCH_STATE);
      const parsed = JSON.parse(raw) as Partial<WorkbenchState>;
      if (parsed && parsed.schemaVersion === 1 && parsed.dimensions && parsed.profile) {
        return {
          ...structuredClone(INITIAL_WORKBENCH_STATE),
          ...parsed,
        };
      }
      return structuredClone(INITIAL_WORKBENCH_STATE);
    } catch {
      return structuredClone(INITIAL_WORKBENCH_STATE);
    }
  }

  save(state: WorkbenchState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly in UI
    }
  }

  reset(): WorkbenchState {
    const fresh = structuredClone(INITIAL_WORKBENCH_STATE);
    this.save(fresh);
    return fresh;
  }
}

export const workbenchStorage: StorageAdapter = new LocalStorageAdapter();

export function exportStateJson(state: WorkbenchState): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportedState(raw: string): WorkbenchState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<WorkbenchState>;
    if (!parsed || parsed.schemaVersion !== 1 || !parsed.dimensions || !parsed.profile) {
      return null;
    }
    return {
      ...structuredClone(INITIAL_WORKBENCH_STATE),
      ...parsed,
    };
  } catch {
    return null;
  }
}
