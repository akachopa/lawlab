/** Embedding worker stub — write vectors to pgvector in production. */
export function enqueueEmbedding(chunkId: string) {
  return { chunkId, status: "queued" as const };
}
