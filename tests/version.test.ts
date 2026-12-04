import { describe, expect, it } from 'vitest';
import { APP_VERSION } from '../src/version';

describe('バージョン', () => {
  it('「1.7」の ような かたちで ある', () => {
    expect(APP_VERSION).toMatch(/^\d+\.\d+(\.\d+)?$/);
  });
});
