import type { AuthToken, User } from '../types';
import { config } from '../config';

/**
 * Creates a signed token for a user using Web Crypto API
 * This is a simplified JWT-like implementation using HMAC-SHA256
 */
export async function createToken(user: User): Promise<string> {
  const now = Math.floor(Date.now() / 1000);

  const payload: AuthToken = {
    userId: user.id,
    role: user.role,
    permissions: user.permissions,
    issuedAt: now,
    expiresAt: now + config.tokenExpirySeconds,
  };

  const header = {
    alg: 'HS256',
    typ: 'JWT',
  };

  // Encode header and payload
  const encodedHeader = btoa(JSON.stringify(header));
  const encodedPayload = btoa(JSON.stringify(payload));
  const message = `${encodedHeader}.${encodedPayload}`;

  // Create signature using Web Crypto API
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(config.jwtSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(message)
  );

  // Convert signature to base64
  const signatureBase64 = btoa(String.fromCharCode(...new Uint8Array(signature)));

  return `${message}.${signatureBase64}`;
}

/**
 * Verifies and decodes a token
 */
export async function verifyToken(token: string): Promise<AuthToken | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const [encodedHeader, encodedPayload, providedSignature] = parts;
    const message = `${encodedHeader}.${encodedPayload}`;

    // Verify signature
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(config.jwtSecret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    // Decode the provided signature
    const signatureBytes = Uint8Array.from(atob(providedSignature), c => c.charCodeAt(0));

    const isValid = await crypto.subtle.verify(
      'HMAC',
      key,
      signatureBytes,
      encoder.encode(message)
    );

    if (!isValid) {
      return null;
    }

    // Decode payload
    const payload: AuthToken = JSON.parse(atob(encodedPayload));

    // Check expiration
    const now = Math.floor(Date.now() / 1000);
    if (payload.expiresAt < now) {
      return null;
    }

    return payload;
  } catch (error) {
    return null;
  }
}

/**
 * Extracts bearer token from Authorization header
 */
export function extractBearerToken(authHeader: string | undefined): string | null {
  if (!authHeader) {
    return null;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
}