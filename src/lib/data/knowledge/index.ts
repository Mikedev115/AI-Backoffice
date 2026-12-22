import type { KnowledgeDocument } from '$lib/contracts/knowledge';
import { parseDocument } from '$lib/core/knowledge/parse';

export interface KnowledgeFileMeta {
  category: string;
  title: string;
}

export const KNOWLEDGE_MANIFEST: Readonly<Record<string, KnowledgeFileMeta>> = {
  'นโยบายการลางาน.md': { category: 'บุคลากร', title: 'นโยบายการลางาน' },
  'ระเบียบการเบิกค่าใช้จ่าย.md': { category: 'บุคลากร', title: 'ระเบียบการเบิกค่าใช้จ่าย' },
  'คู่มือพนักงานใหม่.md': { category: 'บุคลากร', title: 'คู่มือพนักงานใหม่' },
  'นโยบายการทำงานล่วงเวลา.md': { category: 'บุคลากร', title: 'นโยบายการทำงานล่วงเวลา' },
  'FAQ ลูกค้า.md': { category: 'ลูกค้า', title: 'FAQ ลูกค้า' },
  'ขั้นตอนรับเรื่องร้องเรียน.md': { category: 'ลูกค้า', title: 'ขั้นตอนรับเรื่องร้องเรียน' },
  'นโยบายการคืนสินค้าและคืนเงิน.md': { category: 'ลูกค้า', title: 'นโยบายการคืนสินค้าและคืนเงิน' },
  'ข้อมูลสินค้า.md': { category: 'สินค้า', title: 'ข้อมูลสินค้า' },
};

export const KNOWLEDGE_CATEGORIES: readonly string[] = ['บุคลากร', 'ลูกค้า', 'สินค้า'];

const rawModules = import.meta.glob('./*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function loadKnowledgeDocuments(): KnowledgeDocument[] {
  const documents: KnowledgeDocument[] = [];
  for (const filename of Object.keys(KNOWLEDGE_MANIFEST)) {
    const meta = KNOWLEDGE_MANIFEST[filename];
    const raw = rawModules[`./${filename}`];
    if (!meta || typeof raw !== 'string') continue;
    documents.push(parseDocument(filename, raw, meta.category, meta.title));
  }
  return documents;
}
