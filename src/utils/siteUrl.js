// Share links must always point at the canonical site, never at a preview host
// or the legacy .in domain, so a copied link keeps working for the reader.
export const SITE_ORIGIN = 'https://swastiksrijan.org';

export function shareUrl(path = '/') {
  return `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}
