export function isValidImageUrl(u) {
  if (!u || typeof u !== 'string') return false;
  const s = u.trim();

  // Detect data:image/*;base64,... and ensure payload exists
  if (s.startsWith('data:')) {
    // Only allow image data URLs with a non-empty base64 payload
    const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(s);
    if (!match) return false;
    const payload = match[2] || '';
    // payload must contain at least one non-padding character
    return payload.replace(/=+$/, '').length > 0;
  }

  // Allow http(s) and blob URLs
  try {
    const url = new URL(s, typeof window !== 'undefined' ? window.location.origin : 'http://localhost');
    return ['http:', 'https:', 'blob:'].includes(url.protocol);
  } catch (e) {
    return false;
  }
}
