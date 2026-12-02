const VERCEL_PRODUCTION_ORIGIN = 'https://skillforge-five-black.vercel.app';

function canonicalOrigin(value: string): string | null {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) return null;
    const localHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (!localHost && parsed.protocol === 'http:') parsed.protocol = 'https:';
    return parsed.origin;
  } catch {
    return null;
  }
}

export function allowedFrontendOrigins(configured = process.env.FRONTEND_URL): Set<string> {
  const configuredOrigins = (configured ?? '').split(',').map(canonicalOrigin).filter((origin): origin is string => origin !== null);
  return new Set([...configuredOrigins, VERCEL_PRODUCTION_ORIGIN, 'http://localhost:5173']);
}

export function isAllowedFrontendOrigin(origin: string | undefined, allowList: ReadonlySet<string>): boolean {
  if (!origin) return true;
  const normalized = canonicalOrigin(origin);
  if (!normalized) return false;

  // Do not allow insecure origins for remote sites in production; canonicalOrigin
  // upgrades configured legacy HTTP origins to HTTPS before comparison.
  try {
    const parsed = new URL(origin);
    const localHost = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
    if (process.env.NODE_ENV === 'production' && !localHost && parsed.protocol !== 'https:') return false;
  } catch {
    return false;
  }

  return allowList.has(normalized);
}
