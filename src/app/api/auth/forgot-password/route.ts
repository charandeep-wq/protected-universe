import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';
import { forgotPasswordSchema } from '@/lib/validation/schemas';
import { checkRateLimit } from '@/lib/auth/rate-limiter';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimit = checkRateLimit(`forgot_pw_${ip}`, 3, 15 * 60 * 1000);

    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many password reset requests. Please try again later.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validation = forgotPasswordSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const { email } = validation.data;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    // Always respond with success to prevent user enumeration attacks
    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          token: resetToken,
          expiresAt,
        },
      });

      // In production, send reset email with URL containing resetToken
      console.log(`[AUTH] Password reset token generated for ${user.email}: ${resetToken}`);
    }

    return NextResponse.json({
      message: 'If an account exists with that email, a password reset link has been issued.',
    });
  } catch (error) {
    console.error('[Forgot Password Error]:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
