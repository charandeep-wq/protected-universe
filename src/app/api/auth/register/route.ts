import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { registerSchema } from '@/lib/validation/schemas';
import { checkRateLimit } from '@/lib/auth/rate-limiter';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimit = checkRateLimit(`register_${ip}`, 15, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { email, password, displayName } = validation.data;
    const userIdInput = email.toLowerCase().trim();

    const existingUser = await prisma.user.findUnique({
      where: { email: userIdInput },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'This ID already exists. Please enter a new ID and password.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: userIdInput,
        passwordHash,
        displayName: displayName || userIdInput,
      },
    });

    await createSession(user.id, user.email);

    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'USER_REGISTERED',
        ipAddress: ip,
      },
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          createdAt: user.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('[API Register Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
