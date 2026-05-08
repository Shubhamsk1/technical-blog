import { createHmac, timingSafeEqual } from 'crypto';

export type AuthPayload = {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
};

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSecret() {
  return process.env.JWT_SECRET || 'development-secret-change-me';
}

function base64UrlEncode(value: string | Buffer) {
  return Buffer.from(value)
    .toString('base64url');
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8');
}

function signValue(value: string) {
  return createHmac('sha256', getSecret()).update(value).digest('base64url');
}

export function signToken(payload: Omit<AuthPayload, 'iat' | 'exp'>) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(
    JSON.stringify({
      ...payload,
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    })
  );
  const unsignedToken = `${header}.${body}`;

  return `${unsignedToken}.${signValue(unsignedToken)}`;
}

export function verifyToken(token?: string | null): AuthPayload | null {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const unsignedToken = `${header}.${body}`;
  const expectedSignature = signValue(unsignedToken);

  const signatureBuffer = Buffer.from(signature);
  const expectedSignatureBuffer = Buffer.from(expectedSignature);

  if (
    signatureBuffer.length !== expectedSignatureBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as AuthPayload;
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}
