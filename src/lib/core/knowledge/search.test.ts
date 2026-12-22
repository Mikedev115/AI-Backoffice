import { describe, expect, it } from 'vitest';
import type { KnowledgeDocument } from '$lib/contracts/knowledge';
import { searchSections } from './search';

const longBody =
  'พนักงานทุกคนมีหน้าที่ดูแลข้อมูลของบริษัทให้ปลอดภัย หากพบเห็นเหตุการณ์ผิดปกติให้รายงานหัวหน้างานทันที ' +
  'และสำหรับการสำรองข้อมูลนั้น ให้ตรวจสอบไฟล์สำรองทุกสัปดาห์ โดยระบบจะเก็บสำเนาไว้สามชุดที่แตกต่างกัน ' +
  'พร้อมทั้งบันทึกวันที่และผู้รับผิดชอบไว้ในทะเบียนกลางของฝ่ายเทคโนโลยีสารสนเทศ เพื่อให้สามารถตรวจสอบย้อนหลังได้เมื่อจำเป็น';

const docs: KnowledgeDocument[] = [
  {
    id: 'travel-policy',
    title: 'นโยบายการเดินทาง',
    category: 'ทดสอบ',
    filename: 'travel-policy.md',
    raw: '',
    sections: [
      {
        heading: 'สิทธิเบี้ยเลี้ยง',
        body: 'พนักงานที่เดินทางไปต่างจังหวัดได้รับเบี้ยเลี้ยงวันละ 450 บาท และต้องแนบใบเสร็จทุกครั้ง',
      },
      {
        heading: 'การจองโรงแรม',
        body: 'ต้องจองโรงแรมผ่านระบบของบริษัทล่วงหน้าอย่างน้อย 5 วันทำการ',
      },
    ],
  },
  {
    id: 'it-guide',
    title: 'คู่มือเทคโนโลยีสารสนเทศ',
    category: 'ทดสอบ',
    filename: 'it-guide.md',
    raw: '',
    sections: [
      {
        heading: 'การตั้งรหัสผ่าน',
        body: 'รหัสผ่านต้องมีความยาวอย่างน้อย 12 ตัวอักษรและเปลี่ยนทุก 90 วัน',
      },
      {
        heading: 'การสำรองข้อมูล',
        body: longBody,
      },
    ],
  },
  {
    id: 'office-notice',
    title: 'ประกาศสำนักงาน',
    category: 'ทดสอบ',
    filename: 'office-notice.md',
    raw: '',
    sections: [
      {
        heading: 'การเดินทาง',
        body: 'พนักงานควรแจ้งการเดินทางล่วงหน้าและลงชื่อในสมุดทะเบียนของสำนักงาน',
      },
    ],
  },
];

describe('searchSections', () => {
  it('finds a synthetic document by its body content', () => {
    const hits = searchSections(docs, 'เบี้ยเลี้ยง');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0]?.docId).toBe('travel-policy');
    expect(hits[0]?.heading).toBe('สิทธิเบี้ยเลี้ยง');
    expect(hits[0]?.snippet).toContain('450');
    expect(hits[0]?.score).toBeGreaterThan(0);
  });

  it('ranks title and heading matches above a body-only match', () => {
    const hits = searchSections(docs, 'นโยบายการเดินทาง');
    expect(hits.length).toBeGreaterThan(1);
    expect(hits[0]?.docId).toBe('travel-policy');
    expect(hits[0]?.score).toBeGreaterThan(hits[hits.length - 1]?.score ?? 0);
    const officeHit = hits.find((hit) => hit.docId === 'office-notice');
    expect(officeHit).toBeDefined();
    expect(hits[0]?.score ?? 0).toBeGreaterThan(officeHit?.score ?? 0);
  });

  it('returns no hits for an off-topic question even when a common word appears in a body', () => {
    expect(searchSections(docs, 'วันนี้ฝนจะตกไหม')).toEqual([]);
  });

  it('returns no hits for an empty or stopword-only query', () => {
    expect(searchSections(docs, '')).toEqual([]);
    expect(searchSections(docs, '   ')).toEqual([]);
    expect(searchSections(docs, 'ที่ และ หรือ')).toEqual([]);
  });

  it('caps repeated query tokens per section', () => {
    const once = searchSections(docs, 'เบี้ยเลี้ยง');
    const repeated = searchSections(docs, 'เบี้ยเลี้ยง เบี้ยเลี้ยง เบี้ยเลี้ยง');
    expect(repeated.length).toBe(once.length);
    expect(repeated[0]?.score).toBe(once[0]?.score);
    expect(once.map((hit) => hit.heading)).toEqual(repeated.map((hit) => hit.heading));
  });

  it('builds a roughly 160-200 character snippet around the first match', () => {
    const hits = searchSections(docs, 'ทะเบียนกลาง');
    const hit = hits.find((candidate) => candidate.heading === 'การสำรองข้อมูล');
    expect(hit).toBeDefined();
    const snippet = hit?.snippet ?? '';
    expect(snippet).toContain('ทะเบียนกลาง');
    expect(snippet.length).toBeGreaterThanOrEqual(150);
    expect(snippet.length).toBeLessThanOrEqual(200);
    expect(snippet.startsWith('…')).toBe(true);
  });
});
