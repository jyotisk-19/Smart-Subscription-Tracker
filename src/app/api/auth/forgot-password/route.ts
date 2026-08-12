import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import crypto from 'crypto';
import { rateLimit, getClientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const limit = rateLimit(`forgot:${clientKey}`, 5, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const { identifier } = await request.json(); // username or email

    const genericResponse = NextResponse.json({
      message: 'If an account with that username/email exists, a reset link has been sent.',
    });

    if (!identifier) return genericResponse;

    const db = await getDb();
    const user = await db.get(
      'SELECT * FROM users WHERE username = ? OR email = ?',
      [identifier, identifier]
    );

    if (!user) {
      await db.close();
      return genericResponse; // Don't leak whether the account exists
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = Date.now() + RESET_TOKEN_TTL_MS;

    await db.run('UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?', [
      token,
      expiry,
      user.id,
    ]);

    // Simulate sending an email by recording it in email_reminders as a system message.
    const resetLink = `/reset-password?token=${token}`;
    await db.run(
      `INSERT INTO email_reminders (user_id, subscription_id, email_to, subject, body, status)
       VALUES (?, NULL, ?, ?, ?, 'sent')`,
      [
        user.id,
        user.email || `${user.username}@local`,
        'Reset your password',
        `A password reset was requested for your account. Use this link (valid 1 hour): ${resetLink}`,
      ]
    );

    await db.close();

    // In a real deployment this token would only be delivered via email.
    // It's returned here so the simulated flow is fully testable without an SMTP server.
    return NextResponse.json({
      message: 'If an account with that username/email exists, a reset link has been sent.',
      devResetLink: resetLink,
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
