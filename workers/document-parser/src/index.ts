/** Document parser stub — PDF/DOCX to text for clinic and contract files. */
export function parseDocument(fileKey: string) {
  return { fileKey, text: "", status: "queued" as const };
}
