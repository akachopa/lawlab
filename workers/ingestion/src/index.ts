/** Ingestion worker stub — parse uploaded legal sources then hand off to embedding. */
export function enqueueIngestion(sourceId: string) {
  return { sourceId, status: "queued" as const };
}
