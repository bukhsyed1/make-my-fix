import { verifyAsync } from '@noble/ed25519';
import { LICENCE_PUBLIC_KEY_HEX } from './publicKey';

/**
 * Offline licence keys (Section 12). A key is
 *   MMF1.<base64url(JSON payload)>.<base64url(Ed25519 signature of the payload bytes)>
 * signed at sale time by scripts/keygen.mjs. The app only verifies with the bundled public key.
 * No licence server, no network call.
 */
export type Tier = 'free' | 'pro' | 'commercial';

export interface LicencePayload {
  v: 1;
  tier: 'pro' | 'commercial';
  /** Order / reference id from the sale. No personal data. */
  id: string;
  /** Issue date YYYY-MM-DD. */
  iat: string;
}

export interface LicenceResult {
  ok: boolean;
  tier: Tier;
  payload?: LicencePayload;
  reason?: string;
}

export function b64urlDecode(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export async function verifyLicence(key: string, publicKeyHex = LICENCE_PUBLIC_KEY_HEX): Promise<LicenceResult> {
  const clean = key.trim().replace(/\s+/g, '');
  const parts = clean.split('.');
  if (parts.length !== 3 || parts[0] !== 'MMF1') return { ok: false, tier: 'free', reason: 'That does not look like a Make My Fix key. It should start with MMF1.' };
  try {
    const msg = b64urlDecode(parts[1]);
    const sig = b64urlDecode(parts[2]);
    const good = await verifyAsync(sig, msg, hexToBytes(publicKeyHex));
    if (!good) return { ok: false, tier: 'free', reason: 'This key is not valid. Check it was copied completely.' };
    const payload = JSON.parse(new TextDecoder().decode(msg)) as LicencePayload;
    if (payload.v !== 1 || (payload.tier !== 'pro' && payload.tier !== 'commercial')) return { ok: false, tier: 'free', reason: 'This key is for a different version of the app.' };
    return { ok: true, tier: payload.tier, payload };
  } catch {
    return { ok: false, tier: 'free', reason: 'This key is not valid. Check it was copied completely.' };
  }
}
