import { describe, expect, it } from 'vitest';
import {
  BACKEND_REQUIRED_MESSAGE,
  type BackendCapability,
} from '$lib/contracts/backend';
import { demoBackendGate } from './backend.demo';
import { services } from './index';

const capabilities: BackendCapability[] = ['knowledge.upload', 'agents.publish', 'ads.connect'];

describe('demoBackendGate', () => {
  it.each(capabilities)('reports %s as not connected', (capability) => {
    expect(demoBackendGate.isConnected(capability)).toBe(false);
  });

  it.each(capabilities)('requires a backend for %s with the Thai message', (capability) => {
    const error = demoBackendGate.require(capability);
    expect(error.code).toBe('BACKEND_REQUIRED');
    expect(error.message).toBe(BACKEND_REQUIRED_MESSAGE);
  });
});

describe('services.backend', () => {
  it('returns BACKEND_REQUIRED with the Thai message for ads.connect', () => {
    const error = services.backend.require('ads.connect');
    expect(error.code).toBe('BACKEND_REQUIRED');
    expect(error.message).toBe(BACKEND_REQUIRED_MESSAGE);
  });
});
