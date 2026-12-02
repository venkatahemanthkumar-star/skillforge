import { afterEach, describe, expect, it } from 'vitest';
import { allowedFrontendOrigins, isAllowedFrontendOrigin } from './cors.js';

afterEach(() => { delete process.env.NODE_ENV; });

describe('frontend credentialed CORS allow-list', () => {
  it('normalizes a configured Vercel URL with legacy http scheme and trailing slash', () => {
    process.env.NODE_ENV = 'production';
    const allowList = allowedFrontendOrigins('http://skillforge-five-black.vercel.app/');
    expect(isAllowedFrontendOrigin('https://skillforge-five-black.vercel.app', allowList)).toBe(true);
  });

  it('allows localhost during development and requests without an Origin header', () => {
    process.env.NODE_ENV = 'development';
    const allowList = allowedFrontendOrigins('http://localhost:5173/');
    expect(isAllowedFrontendOrigin('http://localhost:5173', allowList)).toBe(true);
    expect(isAllowedFrontendOrigin(undefined, allowList)).toBe(true);
  });

  it('rejects unknown origins and insecure remote origins in production', () => {
    process.env.NODE_ENV = 'production';
    const allowList = allowedFrontendOrigins('https://skillforge-five-black.vercel.app');
    expect(isAllowedFrontendOrigin('https://attacker.example', allowList)).toBe(false);
    expect(isAllowedFrontendOrigin('http://skillforge-five-black.vercel.app', allowList)).toBe(false);
  });
});
