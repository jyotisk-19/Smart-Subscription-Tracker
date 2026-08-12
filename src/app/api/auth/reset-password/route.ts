import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { evaluatePasswordStrength } from '@/lib/passwordPolicy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();

    if (!token || !password) {
      return NextResponse.json({ error: 'Token and new password are required' }, { status: 400 });
    }

    const strength = evaluatePasswordStrength(password);
    if (!strength.valid) {
      return NextResponse.json(
        { error: `Password too weak. Missing: ${strength.issues.join(', ')}` },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE reset_token = ?', [token]);

    if (!user || !user.reset_token_expiry || user.reset_token_expiry < Date.now()) {
      await db.close();
      return NextResponse.json({ error: 'This reset link is invalid or has expired' }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await db.run(
      'UPDATE users SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL, failed_attempts = 0, locked_until = NULL WHERE id = ?',
      [passwordHash, user.id]
    );
    await db.close();

    await logActivity(user.id, 'password_reset', 'user', user.id, 'Password was reset');

    return NextResponse.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
