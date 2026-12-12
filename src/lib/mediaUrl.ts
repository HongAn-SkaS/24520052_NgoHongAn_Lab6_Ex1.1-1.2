// True only when the URL points inside the user's own evidence folder on our CDN.
// Parsing with URL normalizes "../" and "%2e%2e" segments before the prefix check.
export function isOwnedEvidenceUrl(mediaUrl: string, uid: string, cdnBaseUrl: string): boolean {
  let candidate: URL;
  let base: URL;
  try {
    candidate = new URL(mediaUrl);
    base = new URL(cdnBaseUrl);
  } catch {
    return false;
  }
  const expectedPrefix = `${base.pathname.replace(/\/+$/, '')}/evidence/${uid}/`;
  return candidate.origin === base.origin && candidate.pathname.startsWith(expectedPrefix);
}