import { BACKEND_REQUIRED_MESSAGE } from '$lib/contracts/backend';
import type { Result } from '$lib/contracts/common';
import type {
  KnowledgeDocument,
  KnowledgeReply,
  KnowledgeService,
} from '$lib/contracts/knowledge';
import { buildReply } from '$lib/core/knowledge/answer';
import { loadKnowledgeDocuments } from '$lib/data/knowledge';

const NOT_FOUND_MESSAGE = 'ไม่พบเอกสารที่ระบุในคลังความรู้ตัวอย่าง';

export function createKnowledgeService(): KnowledgeService {
  const documents = loadKnowledgeDocuments();
  const byId = new Map<string, KnowledgeDocument>();
  for (const doc of documents) {
    byId.set(doc.id, doc);
  }

  return {
    async listDocuments(): Promise<Result<KnowledgeDocument[]>> {
      return { ok: true, value: documents.slice() };
    },

    async getDocument(id: string): Promise<Result<KnowledgeDocument>> {
      const doc = byId.get(id);
      if (!doc) {
        return {
          ok: false,
          error: { code: 'NOT_FOUND', message: NOT_FOUND_MESSAGE },
        };
      }
      return { ok: true, value: doc };
    },

    async ask(question: string): Promise<Result<KnowledgeReply>> {
      return { ok: true, value: buildReply(documents, question) };
    },

    async uploadDocument(_fileName: string): Promise<Result<KnowledgeDocument>> {
      return {
        ok: false,
        error: { code: 'BACKEND_REQUIRED', message: BACKEND_REQUIRED_MESSAGE },
      };
    },
  };
}
