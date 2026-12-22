import type { DocSection, KnowledgeDocument } from '$lib/contracts/knowledge';

const HEADING_PATTERN = /^##\s+(.+)$/;

export function docIdFromFilename(filename: string): string {
  return filename.replace(/\.md$/i, '').normalize('NFC').trim();
}

export function parseDocument(
  filename: string,
  raw: string,
  category: string,
  title: string,
): KnowledgeDocument {
  const text = raw.replace(/\r\n?/g, '\n');
  const sections: DocSection[] = [];
  let currentHeading: string | null = null;
  let currentLines: string[] = [];

  const flush = (): void => {
    if (currentHeading === null) return;
    sections.push({
      heading: currentHeading.trim(),
      body: currentLines.join('\n').trim(),
    });
    currentHeading = null;
    currentLines = [];
  };

  for (const line of text.split('\n')) {
    const match = HEADING_PATTERN.exec(line.trim());
    if (match) {
      flush();
      currentHeading = match[1] ?? '';
      continue;
    }
    if (currentHeading !== null) {
      currentLines.push(line);
    }
  }
  flush();

  if (sections.length === 0 && text.trim()) {
    sections.push({ heading: title.trim() || docIdFromFilename(filename), body: text.trim() });
  }

  return {
    id: docIdFromFilename(filename),
    title: title.trim(),
    category: category.trim(),
    filename,
    sections,
    raw,
  };
}
