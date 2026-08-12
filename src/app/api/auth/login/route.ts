import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
import { JWT_SECRET, MAX_FAILED_ATTEMPTS, LOCKOUT_DURATION_MS } from '@/lib/auth';
import { rateLimit, getClientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const limit = rateLimit(`login:${clientKey}`, 10, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const { username, password, rememberMe } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE username = ? OR email = ?', [username, username]);

    if (!user) {
      await db.close();
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Check lockout
    if (user.locked_until && user.locked_until > Date.now()) {
      const secondsLeft = Math.ceil((user.locked_until - Date.now()) / 1000);
      await db.close();
      return NextResponse.json(
        { error: `Account locked due to too many failed attempts. Try again in ${Math.ceil(secondsLeft / 60)} minute(s).` },
        { status: 423 }
      );
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      const attempts = (user.failed_attempts || 0) + 1;
      const shouldLock = attempts >= MAX_FAILED_ATTEMPTS;
      await db.run(
        'UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?',
        [shouldLock ? 0 : attempts, shouldLock ? Date.now() + LOCKOUT_DURATION_MS : null, user.id]
      );
      await db.close();
      if (shouldLock) {
        return NextResponse.json(
          { error: `Too many failed attempts. Account locked for ${LOCKOUT_DURATION_MS / 60000} minutes.` },
          { status: 423 }
        );
      }
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      );
    }

    // Successful login - reset failed attempts
    await db.run('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [user.id]);
    await db.close();

    const maxAgeSeconds = rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24; // 30 days vs 24h
    const expirationTime = rememberMe ? '30d' : '24h';

    const token = await new SignJWT({ userId: user.id, username: user.username })
      .setProtectedHeader({ alg: 'HS256' })
      .setExpirationTime(expirationTime)
      .sign(JWT_SECRET);

    const response = NextResponse.json({
      message: 'Logged in successfully',
      user: { id: user.id, username: user.username, email: user.email, name: user.name, avatar: user.avatar },
    });

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: maxAgeSeconds,
      path: '/',
    });

    await logActivity(user.id, 'login', 'user', user.id, 'Logged in');

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Failed to log in' },
      { status: 500 }
    );
  }
}
