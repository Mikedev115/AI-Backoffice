import { describe, expect, it } from 'vitest';
import { parseFileRequest } from './intent';

describe('parseFileRequest', () => {
  it('treats a bare file request as a request for all files', () => {
    expect(parseFileRequest('ขอไฟล์')).toEqual({ keyword: '' });
    expect(parseFileRequest('  ขอเอกสาร  ')).toEqual({ keyword: '' });
    expect(parseFileRequest('ขอไฟล์   ')).toEqual({ keyword: '' });
  });

  it('extracts the keyword after the file request', () => {
    expect(parseFileRequest('ขอไฟล์นโยบายการลางาน')).toEqual({ keyword: 'นโยบายการลางาน' });
    expect(parseFileRequest('ขอเอกสาร ระเบียบการเบิก')).toEqual({ keyword: 'ระเบียบการเบิก' });
    expect(parseFileRequest('ขอไฟล์  นโยบาย  ')).toEqual({ keyword: 'นโยบาย' });
    expect(parseFileRequest('ขอไฟล์\nนโยบาย')).toEqual({ keyword: 'นโยบาย' });
  });

  it('returns null when the text is not a file request', () => {
    expect(parseFileRequest('ลาพักร้อนได้กี่วัน')).toBeNull();
    expect(parseFileRequest('ฉันอยากขอไฟล์นโยบาย')).toBeNull();
    expect(parseFileRequest('ขอดูไฟล์นโยบาย')).toBeNull();
    expect(parseFileRequest('')).toBeNull();
    expect(parseFileRequest('   ')).toBeNull();
  });
});
