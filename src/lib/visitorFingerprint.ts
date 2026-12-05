const DEVICE_STORAGE_KEY = 'saqib_ref_did';

export function getOrCreateClientDeviceId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(DEVICE_STORAGE_KEY);
    if (existing && /^[a-z0-9_-]{16,64}$/i.test(existing)) {
      return existing;
    }
    const bytes = new Uint8Array(16);
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    const generated = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    window.localStorage.setItem(DEVICE_STORAGE_KEY, generated);
    return generated;
  } catch {
    return '';
  }
}

export function persistClientDeviceId(deviceId: string): void {
  if (typeof window === 'undefined' || !deviceId) return;
  try {
    if (/^[a-z0-9_-]{16,64}$/i.test(deviceId)) {
      window.localStorage.setItem(DEVICE_STORAGE_KEY, deviceId);
    }
  } catch {
    // Ignore storage quota / private mode issues
  }
}

export function getClientBrowserFingerprint(): string {
  if (typeof window === 'undefined') return '';
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const raw = [
      navigator.language || '',
      navigator.platform || '',
      String(navigator.hardwareConcurrency || ''),
      String(screen?.width || 0),
      String(screen?.height || 0),
      String(screen?.colorDepth || 0),
      tz
    ].join('|');

    // Deterministic non-cryptographic FNV-1a 64-bit style digest paired with server HMAC
    let h1 = 0x811c9dc5;
    let h2 = 0xcbf29ce4;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + i;
      h2 = Math.imul(h2, 0x01000193);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  } catch {
    return '';
  }
}
