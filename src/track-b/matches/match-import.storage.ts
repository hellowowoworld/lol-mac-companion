import type { ImportedMatchSignalBundle } from "./match-import.service";

const IMPORTED_MATCH_BUNDLES_STORAGE_KEY =
  "lol-mac-companion.track-b.imported-match-bundles.v1";
const MAX_IMPORTED_MATCH_BUNDLES = 50;

function getImportedMatchStorage(): Storage | null {
  try {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadImportedMatchBundles(): ImportedMatchSignalBundle[] {
  const storage = getImportedMatchStorage();
  if (!storage) {
    return [];
  }

  try {
    const storedRecords = storage.getItem(IMPORTED_MATCH_BUNDLES_STORAGE_KEY);
    if (!storedRecords) {
      return [];
    }

    const parsedRecords: unknown = JSON.parse(storedRecords);
    return Array.isArray(parsedRecords)
      ? (parsedRecords as ImportedMatchSignalBundle[])
      : [];
  } catch {
    return [];
  }
}

export function saveImportedMatchBundles(
  records: ImportedMatchSignalBundle[],
): void {
  const storage = getImportedMatchStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(
      IMPORTED_MATCH_BUNDLES_STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_IMPORTED_MATCH_BUNDLES)),
    );
  } catch {
    return;
  }
}

export function prependImportedMatchBundle(
  record: ImportedMatchSignalBundle,
): ImportedMatchSignalBundle[] {
  if (!record.matchId) {
    return loadImportedMatchBundles();
  }

  const records = [
    record,
    ...loadImportedMatchBundles().filter(
      (existingRecord) => existingRecord.matchId !== record.matchId,
    ),
  ].slice(0, MAX_IMPORTED_MATCH_BUNDLES);

  saveImportedMatchBundles(records);
  return records;
}

export function clearImportedMatchBundles(): void {
  const storage = getImportedMatchStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(IMPORTED_MATCH_BUNDLES_STORAGE_KEY);
  } catch {
    return;
  }
}
