export const THAI_STOPWORDS: ReadonlySet<string> = new Set([
  'ที่',
  'และ',
  'หรือ',
  'ได้',
  'ไหม',
  'มั้ย',
  'กี่',
  'ยังไง',
  'อย่างไร',
  'ทำ',
  'ต้อง',
  'มี',
  'ใน',
  'ของ',
  'การ',
  'ความ',
  'ไป',
  'มา',
  'กับ',
  'ให้',
  'เรา',
  'คุณ',
  'ผม',
  'ฉัน',
  'ดิฉัน',
  'ช่วย',
  'อยาก',
  'รู้',
  'จะ',
  'ว่า',
  'เป็น',
  'อยู่',
  'นี้',
  'นั้น',
  'นี่',
  'นั่น',
  'ก็',
  'แต่',
  'เพราะ',
  'ถ้า',
  'เมื่อ',
  'แล้ว',
  'ยัง',
  'ไง',
  'อะไร',
  'ใคร',
  'ไหน',
  'ทำไม',
  'เท่าไหร่',
  'เท่าไร',
  'เท่า',
  'ไหร่',
  'ไร',
  'บ้าง',
  'หน่อย',
  'ครับ',
  'ค่ะ',
  'คะ',
  'นะ',
  'สิ',
  'จ๊ะ',
  'จ้า',
  'ละ',
  'เล่า',
  'เหรอ',
  'หรอ',
  'รึ',
  'รึเปล่า',
  'หรือเปล่า',
  'เปล่า',
  'จริง',
  'เอง',
  'ด้วย',
  'โดย',
  'ต่อ',
  'จาก',
  'ถึง',
  'อย่าง',
  'เช่น',
  'อัน',
  'ซึ่ง',
  'ทั้ง',
  'หลาย',
  'บาง',
  'ทุก',
  'แต่ละ',
  'เลย',
  'ล่ะ',
  'ป่ะ',
  'ว่ะ',
  'เนี่ย',
  'นู่น',
  'นู้น',
  'โน่น',
]);

const ZERO_WIDTH_PATTERN = /[\u200B-\u200D\u2060\uFEFF]/g;
const WHITESPACE_PATTERN = /\s+/g;
const WORD_CHAR_PATTERN = /[A-Za-z0-9\u0E00-\u0E7F]/;

export function normalize(text: string): string {
  return text
    .normalize('NFC')
    .replace(ZERO_WIDTH_PATTERN, '')
    .replace(WHITESPACE_PATTERN, ' ')
    .trim()
    .toLowerCase();
}

interface SegmentLike {
  segment: string;
  isWordLike?: boolean;
}

interface SegmenterLike {
  segment(input: string): Iterable<SegmentLike>;
}

interface SegmenterConstructor {
  new (locale: string, options: { granularity: 'word' }): SegmenterLike;
}

let cachedSegmenter: SegmenterLike | null | undefined;

function getThaiSegmenter(): SegmenterLike | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  try {
    const ctor = (Intl as unknown as { Segmenter?: SegmenterConstructor }).Segmenter;
    cachedSegmenter =
      typeof ctor === 'function' ? new ctor('th', { granularity: 'word' }) : null;
  } catch {
    cachedSegmenter = null;
  }
  return cachedSegmenter;
}

function keepToken(token: string): boolean {
  if (!token) return false;
  if (token.length < 2) return false;
  if (THAI_STOPWORDS.has(token)) return false;
  return WORD_CHAR_PATTERN.test(token);
}

function fallbackTokens(normalized: string): string[] {
  const tokens: string[] = [];
  const chunks = normalized.split(/[^A-Za-z0-9\u0E00-\u0E7F]+/);
  for (const chunk of chunks) {
    if (!chunk) continue;
    tokens.push(chunk);
    if (/[\u0E00-\u0E7F]/.test(chunk)) {
      const chars = Array.from(chunk);
      if (chars.length === 1) {
        tokens.push(chunk);
      } else {
        for (let index = 0; index < chars.length - 1; index += 1) {
          tokens.push(`${chars[index]}${chars[index + 1]}`);
        }
      }
    }
  }
  return tokens;
}

export function tokenize(text: string): string[] {
  const normalized = normalize(text);
  if (!normalized) return [];

  const segmenter = getThaiSegmenter();
  const rawTokens: string[] = [];
  if (segmenter) {
    for (const part of segmenter.segment(normalized)) {
      if (part.isWordLike === false) continue;
      rawTokens.push(part.segment);
    }
  } else {
    rawTokens.push(...fallbackTokens(normalized));
  }

  const tokens: string[] = [];
  for (const token of rawTokens) {
    const cleaned = token.trim();
    if (keepToken(cleaned)) tokens.push(cleaned);
  }
  return tokens;
}
