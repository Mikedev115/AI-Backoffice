export interface FileRequest {
  keyword: string;
}

const FILE_REQUEST_PATTERN = /^ขอ(?:ไฟล์|เอกสาร)\s*([\s\S]*)$/;

export function parseFileRequest(text: string): FileRequest | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  const match = FILE_REQUEST_PATTERN.exec(trimmed);
  if (!match) return null;
  return { keyword: (match[1] ?? '').trim() };
}
