import type {
  KnowledgeDocument,
  KnowledgeReply,
  SourceRef,
} from '$lib/contracts/knowledge';
import { parseFileRequest } from './intent';
import { searchSections } from './search';
import { normalize, tokenize } from './tokenize';

export const NO_ANSWER_TEXT = 'ไม่พบข้อมูลในเอกสารตัวอย่าง';

const MAX_SOURCES = 3;

function uniqueTokens(text: string): string[] {
  return Array.from(new Set(tokenize(text)));
}

function docHaystack(doc: KnowledgeDocument): {
  normalized: string[];
  tokens: Set<string>;
} {
  const filenameBase = doc.filename.replace(/\.md$/i, '');
  const parts = [doc.title, filenameBase];
  for (const section of doc.sections) parts.push(section.heading);

  const tokens = new Set<string>();
  for (const part of parts) {
    for (const token of tokenize(part)) tokens.add(token);
  }
  return {
    normalized: parts.map((part) => normalize(part)),
    tokens,
  };
}

function matchesKeyword(doc: KnowledgeDocument, keyword: string): boolean {
  const normalizedKeyword = normalize(keyword);
  if (!normalizedKeyword) return true;

  const haystack = docHaystack(doc);
  if (haystack.normalized.some((part) => part.includes(normalizedKeyword))) return true;

  const keywordTokens = uniqueTokens(keyword);
  if (keywordTokens.length === 0) return false;
  return keywordTokens.every((token) => haystack.tokens.has(token));
}

function toSourceRef(doc: KnowledgeDocument, heading = ''): SourceRef {
  return {
    docId: doc.id,
    docTitle: doc.title,
    filename: doc.filename,
    heading,
  };
}

function buildFilesReply(docs: readonly KnowledgeDocument[], keyword: string): KnowledgeReply {
  const trimmed = keyword.trim();
  const matches = trimmed
    ? docs.filter((doc) => matchesKeyword(doc, trimmed))
    : Array.from(docs);
  const files = matches.map((doc) => toSourceRef(doc));

  let message: string;
  if (!trimmed) {
    message = `พบเอกสารในคลังความรู้ตัวอย่างทั้งหมด ${files.length} ไฟล์`;
  } else if (files.length === 0) {
    message = `ไม่พบไฟล์ที่เกี่ยวข้องกับ “${trimmed}” ในคลังความรู้ตัวอย่าง`;
  } else {
    message = `พบ ${files.length} ไฟล์ที่เกี่ยวข้องกับ “${trimmed}”`;
  }

  return { kind: 'files', message, files };
}

export function buildReply(
  docs: readonly KnowledgeDocument[],
  question: string,
): KnowledgeReply {
  const text = typeof question === 'string' ? question : '';

  const fileRequest = parseFileRequest(text);
  if (fileRequest) {
    return buildFilesReply(docs, fileRequest.keyword);
  }

  const hits = searchSections(docs, text);
  const top = hits[0];
  if (!top) {
    return { kind: 'no-answer', text: NO_ANSWER_TEXT };
  }

  const topDoc = docs.find((doc) => doc.id === top.docId);
  const topSection = topDoc?.sections.find((section) => section.heading === top.heading);
  const body = (topSection?.body ?? top.snippet).trim();
  const answerText = `จากเอกสาร “${top.docTitle}” หัวข้อ “${top.heading}”\n\n${body}`;

  const sources: SourceRef[] = [];
  const seen = new Set<string>();
  for (const hit of hits) {
    const key = `${hit.docId}::${hit.heading}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push({
      docId: hit.docId,
      docTitle: hit.docTitle,
      filename: hit.filename,
      heading: hit.heading,
    });
    if (sources.length >= MAX_SOURCES) break;
  }

  return { kind: 'answer', text: answerText, sources };
}
