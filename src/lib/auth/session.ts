import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from '../db/prisma';

const COOKIE_NAME = 'pcs_session';
const JWT_SECRET = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'super-secret-random-key-change-in-production-min-32-chars'
);

export interface SessionPayload {
  userId: string;
  email: string;
  sessionId: string;
}

/**
 * Creates a database session record and signs an HttpOnly JWT cookie.
 */
export async function createSession(userId: string, email: string): Promise<string> {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

  const dbSession = await prisma.session.create({
    data: {
      userId,
      token: crypto.randomUUID(),
      expiresAt,
    },
  });

  const token = await new SignJWT({
    userId,
    email,
    sessionId: dbSession.id,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);

  const cookieStore = cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires: expiresAt,
    path: '/',
  });

  return token;
}

/**
 * Validates session from HttpOnly cookie against DB session state.
 */
export async function getSession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, JWT_SECRET);
    const sessionData = payload as unknown as SessionPayload;

    const dbSession = await prisma.session.findUnique({
      where: { id: sessionData.sessionId },
    });

    if (!dbSession || dbSession.expiresAt < new Date()) {
      await destroySession();
      return null;
    }

    return sessionData;
  } catch {
    return null;
  }
}

/**
 * Removes the session from the DB and clears the HttpOnly cookie.
 */
export async function destroySession(): Promise<void> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;
    if (token) {
      try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        const sessionData = payload as unknown as SessionPayload;
        if (sessionData.sessionId) {
          await prisma.session.delete({ where: { id: sessionData.sessionId } }).catch(() => {});
        }
      } catch {
        // Token invalid, clear cookie regardless
      }
    }
    cookieStore.delete(COOKIE_NAME);
  } catch {
    // Ignore cookie store error if called outside request context
  }
}
