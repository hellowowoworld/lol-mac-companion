import type { PostGameReflection, PostGameReview } from "./review.types";

export type PostGameReviewRecord = {
  reflection: PostGameReflection;
  review: PostGameReview;
};

const REVIEW_RECORDS_STORAGE_KEY =
  "lol-mac-companion.track-b.review-records.v1";

function getReviewStorage(): Storage | null {
  try {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadReviewRecords(): PostGameReviewRecord[] {
  const storage = getReviewStorage();
  if (!storage) {
    return [];
  }

  try {
    const storedRecords = storage.getItem(REVIEW_RECORDS_STORAGE_KEY);
    if (!storedRecords) {
      return [];
    }

    const parsedRecords: unknown = JSON.parse(storedRecords);
    return Array.isArray(parsedRecords)
      ? (parsedRecords as PostGameReviewRecord[])
      : [];
  } catch {
    return [];
  }
}

export function saveReviewRecords(records: PostGameReviewRecord[]): void {
  const storage = getReviewStorage();
  if (!storage) {
    return;
  }

  try {
    storage.setItem(REVIEW_RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    return;
  }
}

export function prependReviewRecord(
  record: PostGameReviewRecord,
): PostGameReviewRecord[] {
  const records = [record, ...loadReviewRecords()];
  saveReviewRecords(records);
  return records;
}

export function clearReviewRecords(): void {
  const storage = getReviewStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(REVIEW_RECORDS_STORAGE_KEY);
  } catch {
    return;
  }
}
