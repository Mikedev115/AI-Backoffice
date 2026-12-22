import type { KnowledgeDocument } from '$lib/contracts/knowledge';
import { tokenize } from './tokenize';

export interface SearchHit {
  docId: string;
  docTitle: string;
  filename: string;
  heading: string;
  snippet: string;
  score: number;
}

// A section needs at least this score to count as a match. A single short word
// that only appears in a body (score 1) is too weak: "วัน" must not turn an
// off-topic question into a hit.
export const MIN_SCORE = 2;

// A single distinctive term (4+ characters) found in a body still counts.
const DISTINCTIVE_TOKEN_LENGTH = 4;
const SNIPPET_LENGTH = 180;
const SNIPPET_LEAD = 40;
const SNIPPET_SNAP = 10;

function makeSnippet(text: string, terms: readonly string[]): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= SNIPPET_LENGTH) return clean;

  const lower = clean.toLowerCase();
  let firstMatch = -1;
  for (const term of terms) {
    if (!term) continue;
    const index = lower.indexOf(term);
    if (index !== -1 && (firstMatch === -1 || index < firstMatch)) {
      firstMatch = index;
    }
  }

  let start: number;
  let end: number;
  if (firstMatch === -1 || firstMatch <= SNIPPET_LEAD) {
    start = 0;
    end = SNIPPET_LENGTH;
  } else {
    start = firstMatch - SNIPPET_LEAD;
    end = start + SNIPPET_LENGTH;
    if (end > clean.length) {
      end = clean.length;
      start = Math.max(0, end - SNIPPET_LENGTH);
    }
  }

  if (start > 0) {
    const space = clean.indexOf(' ', start);
    if (space !== -1 && space < start + SNIPPET_SNAP) start = space + 1;
  }
  if (end < clean.length) {
    const space = clean.lastIndexOf(' ', end);
    if (space > end - SNIPPET_SNAP) end = space;
  }

  const snippet = clean.slice(start, end).trim();
  const prefix = start > 0 ? '…' : '';
  const suffix = end < clean.length ? '…' : '';
  return `${prefix}${snippet}${suffix}`;
}

export function searchSections(
  docs: readonly KnowledgeDocument[],
  query: string,
): SearchHit[] {
  const queryTokens = Array.from(new Set(tokenize(query)));
  if (queryTokens.length === 0) return [];

  const hits: SearchHit[] = [];
  for (const doc of docs) {
    const titleTokens = new Set(tokenize(doc.title));
    for (const section of doc.sections) {
      const headingTokens = new Set(tokenize(section.heading));
      const bodyTokens = new Set(tokenize(section.body));

      let score = 0;
      for (const token of queryTokens) {
        if (titleTokens.has(token)) score += 3;
        if (headingTokens.has(token)) score += 2;
        if (bodyTokens.has(token)) score += 1;
      }

      const distinctiveBodyMatch =
        queryTokens.length === 1 &&
        (queryTokens[0]?.length ?? 0) >= DISTINCTIVE_TOKEN_LENGTH &&
        bodyTokens.has(queryTokens[0] ?? '');
      if (score < MIN_SCORE && !distinctiveBodyMatch) continue;

      hits.push({
        docId: doc.id,
        docTitle: doc.title,
        filename: doc.filename,
        heading: section.heading,
        snippet: makeSnippet(section.body || section.heading, queryTokens),
        score,
      });
    }
  }

  hits.sort((a, b) => b.score - a.score);
  return hits;
}
