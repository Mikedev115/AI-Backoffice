import { describe, expect, it } from 'vitest';
import {
  KNOWLEDGE_CATEGORIES,
  KNOWLEDGE_MANIFEST,
  loadKnowledgeDocuments,
} from './index';

describe('knowledge sample data', () => {
  const docs = loadKnowledgeDocuments();

  it('loads the 8 sample files from the manifest', () => {
    expect(docs).toHaveLength(8);
    expect(docs.map((doc) => doc.filename)).toEqual(Object.keys(KNOWLEDGE_MANIFEST));
    expect(new Set(docs.map((doc) => doc.id)).size).toBe(8);
  });

  it('groups the files into the 3 expected categories', () => {
    const categories = new Set(docs.map((doc) => doc.category));
    expect(categories.size).toBe(3);
    expect(Array.from(categories).sort()).toEqual([...KNOWLEDGE_CATEGORIES].sort());
    expect(docs.filter((doc) => doc.category === 'บุคลากร')).toHaveLength(4);
    expect(docs.filter((doc) => doc.category === 'ลูกค้า')).toHaveLength(3);
    expect(docs.filter((doc) => doc.category === 'สินค้า')).toHaveLength(1);
  });

  it('gives every file at least one "## " section with a heading and body', () => {
    for (const doc of docs) {
      expect(doc.raw).toContain('## ');
      expect(doc.sections.length).toBeGreaterThan(0);
      for (const section of doc.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.body.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps the key policy facts in the parsed sections', () => {
    const leave = docs.find((doc) => doc.filename === 'นโยบายการลางาน.md');
    const vacation = leave?.sections.find((section) => section.heading === 'สิทธิการลาพักร้อน');
    expect(vacation?.body).toContain('10 วันทำการต่อปี');
    expect(vacation?.body).toContain('3 วันทำการ');

    const product = docs.find((doc) => doc.filename === 'ข้อมูลสินค้า.md');
    expect(product?.raw).toContain('35 บาท');
    expect(product?.raw).toContain('อัญชันมะนาว');
    expect(product?.raw).toContain('เก๊กฮวย');
  });
});
