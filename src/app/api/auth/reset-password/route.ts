import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { hashPassword } from '@/lib/auth/password';
import { resetPasswordSchema } from '@/lib/validation/schemas';
import { checkRateLimit } from '@/lib/auth/rate-limiter';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimit = checkRateLimit(`reset_pw_${ip}`, 5, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    }

    const body = await request.json();
    const validation = resetPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid token or password requirements not met' }, { status: 400 });
    }

    const { token, password } = validation.data;

    const resetTokenRecord = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetTokenRecord || resetTokenRecord.expiresAt < new Date()) {
      return NextResponse.json({ error: 'Invalid or expired password reset token' }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetTokenRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.deleteMany({
        where: { userId: resetTokenRecord.userId },
      }),
      prisma.session.deleteMany({
        where: { userId: resetTokenRecord.userId },
      }),
    ]);

    await prisma.auditLog.create({
      data: {
        userId: resetTokenRecord.userId,
        action: 'PASSWORD_RESET_SUCCESS',
        ipAddress: ip,
      },
    });

    return NextResponse.json({ message: 'Password has been reset successfully. Please log in with your new password.' });
  } catch (error) {
    console.error('[Reset Password Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
