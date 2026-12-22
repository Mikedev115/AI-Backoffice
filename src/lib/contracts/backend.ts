import type { ServiceError } from './common';

export type BackendCapability = 'knowledge.upload' | 'agents.publish' | 'ads.connect';

export const BACKEND_REQUIRED_MESSAGE = 'ฟีเจอร์นี้ต้องใช้ระบบหลังบ้าน — เดโมนี้ยังไม่เชื่อมต่อ';

export interface BackendGate {
  isConnected(cap: BackendCapability): boolean;
  require(cap: BackendCapability): ServiceError;
}
