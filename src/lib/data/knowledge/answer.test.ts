import { beforeAll, describe, expect, it } from 'vitest';
import type { KnowledgeDocument, KnowledgeReply } from '$lib/contracts/knowledge';
import { NO_ANSWER_TEXT, buildReply } from '$lib/core/knowledge/answer';
import { loadKnowledgeDocuments } from './index';

let docs: KnowledgeDocument[] = [];

beforeAll(() => {
  docs = loadKnowledgeDocuments();
});

function replyTo(question: string): KnowledgeReply {
  return buildReply(docs, question);
}

describe('buildReply with the sample knowledge files', () => {
  it('answers the vacation question from the leave policy section', () => {
    const reply = replyTo('ลาพักร้อนได้กี่วัน');
    expect(reply.kind).toBe('answer');
    if (reply.kind !== 'answer') return;
    expect(reply.text).toContain('10 วัน');
    expect(reply.sources[0]?.filename).toBe('นโยบายการลางาน.md');
    expect(reply.sources[0]?.heading).toBe('สิทธิการลาพักร้อน');
  });

  it('answers the travel expense question from the expense rules', () => {
    const reply = replyTo('เบิกค่าเดินทางยังไง');
    expect(reply.kind).toBe('answer');
    if (reply.kind !== 'answer') return;
    expect(reply.sources[0]?.filename).toBe('ระเบียบการเบิกค่าใช้จ่าย.md');
    expect(reply.sources[0]?.heading).toBe('ค่าเดินทาง');
    expect(reply.text).toContain('4 บาท');
  });

  it('answers the complaint procedure question from the complaint steps', () => {
    const reply = replyTo('ขั้นตอนรับเรื่องร้องเรียนทำยังไง');
    expect(reply.kind).toBe('answer');
    if (reply.kind !== 'answer') return;
    expect(reply.sources[0]?.filename).toBe('ขั้นตอนรับเรื่องร้องเรียน.md');
    expect(reply.sources[0]?.heading).toBe('ขั้นตอนดำเนินการ');
    expect(reply.text).toContain('1 วันทำการ');
    expect(reply.text).toContain('3 วันทำการ');
  });

  it('returns the fixed Thai no-answer text for an off-topic question', () => {
    const reply = replyTo('วันนี้ฝนจะตกไหม');
    expect(reply).toEqual({ kind: 'no-answer', text: NO_ANSWER_TEXT });
    expect(NO_ANSWER_TEXT).toBe('ไม่พบข้อมูลในเอกสารตัวอย่าง');
  });

  it('lists matching files for a file request keyword', () => {
    const reply = replyTo('ขอไฟล์นโยบาย');
    expect(reply.kind).toBe('files');
    if (reply.kind !== 'files') return;
    expect(reply.files.length).toBeGreaterThanOrEqual(2);
    expect(reply.files.every((file) => file.heading === '')).toBe(true);
    expect(reply.files.map((file) => file.filename)).toContain('นโยบายการลางาน.md');
  });

  it('lists every document for a bare file request', () => {
    const reply = replyTo('ขอไฟล์');
    expect(reply.kind).toBe('files');
    if (reply.kind !== 'files') return;
    expect(reply.files).toHaveLength(docs.length);
    expect(reply.files.every((file) => file.heading === '')).toBe(true);
  });

  it('reports when a file keyword matches nothing instead of inventing files', () => {
    const reply = replyTo('ขอไฟล์งบการเงินปี 2569');
    expect(reply.kind).toBe('files');
    if (reply.kind !== 'files') return;
    expect(reply.files).toHaveLength(0);
    expect(reply.message).toContain('ไม่พบไฟล์');
  });

  it('dedupes sources by document and heading and keeps at most three', () => {
    const reply = replyTo('นโยบาย');
    expect(reply.kind).toBe('answer');
    if (reply.kind !== 'answer') return;
    expect(reply.sources.length).toBeGreaterThan(0);
    expect(reply.sources.length).toBeLessThanOrEqual(3);
    const keys = reply.sources.map((source) => `${source.docId}::${source.heading}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('answers a single distinctive body term such as a price question', () => {
    const reply = replyTo('ราคาเท่าไหร่');
    expect(reply.kind).toBe('answer');
    if (reply.kind !== 'answer') return;
    expect(reply.sources[0]?.filename).toBe('ข้อมูลสินค้า.md');
    expect(reply.text).toContain('35 บาท');
  });
});
