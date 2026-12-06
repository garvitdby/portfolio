import { describe, expect, it } from 'vitest';
import { analytics } from '../src/data/analytics';
import { beaconConfig, TOKEN_PATTERN } from '../src/lib/analytics';

const TOKEN = '0123456789abcdef0123456789abcdef';

describe('Cloudflare Web Analytics beacon', () => {
  it('is added only in production with a valid token', () => {
    expect(beaconConfig(TOKEN, true)).toBe(`{"token":"${TOKEN}"}`);
    expect(beaconConfig(TOKEN, false)).toBeNull();
    expect(beaconConfig('', true)).toBeNull();
    expect(beaconConfig('not-a-token', true)).toBeNull();
  });
  it('has an empty or well-formed token in the data file', () => {
    expect(analytics.token === '' || TOKEN_PATTERN.test(analytics.token)).toBe(true);
  });
});
