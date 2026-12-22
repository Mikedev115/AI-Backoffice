import type { Result } from './common';

export interface DocSection {
  heading: string;
  body: string;
}

export interface KnowledgeDocument {
  id: string;
  title: string;
  category: string;
  filename: string;
  sections: DocSection[];
  raw: string;
}

export interface SourceRef {
  docId: string;
  docTitle: string;
  filename: string;
  heading: string;
}

// heading = '' when citing a whole file
export type KnowledgeReply =
  | { kind: 'answer'; text: string; sources: SourceRef[] }
  | { kind: 'no-answer'; text: string }
  | { kind: 'files'; message: string; files: SourceRef[] };

export interface KnowledgeService {
  listDocuments(): Promise<Result<KnowledgeDocument[]>>;
  getDocument(id: string): Promise<Result<KnowledgeDocument>>;
  ask(question: string): Promise<Result<KnowledgeReply>>;
  uploadDocument(fileName: string): Promise<Result<KnowledgeDocument>>;
}
