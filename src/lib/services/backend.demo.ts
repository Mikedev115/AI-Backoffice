import {
  BACKEND_REQUIRED_MESSAGE,
  type BackendCapability,
  type BackendGate,
} from '$lib/contracts/backend';
import type { ServiceError } from '$lib/contracts/common';

export const demoBackendGate: BackendGate = {
  isConnected(_cap: BackendCapability): boolean {
    return false;
  },
  require(_cap: BackendCapability): ServiceError {
    return {
      code: 'BACKEND_REQUIRED',
      message: BACKEND_REQUIRED_MESSAGE,
    };
  },
};
