export type DocumentMetrics = {
  lineCount: number;
  wordCount: number;
  characterCount: number;
};

export function getDocumentMetrics(content: string): DocumentMetrics {
  const trimmedContent = content.trim();
  const wordCount = trimmedContent === "" ? 0 : trimmedContent.split(/\s+/).length;

  return {
    lineCount: content === "" ? 1 : content.split(/\r?\n/).length,
    wordCount,
    characterCount: content.length,
  };
}