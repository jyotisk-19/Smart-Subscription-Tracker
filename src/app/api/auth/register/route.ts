import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import bcrypt from 'bcryptjs';
import { evaluatePasswordStrength } from '@/lib/passwordPolicy';
import { rateLimit, getClientKey } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const limit = rateLimit(`register:${clientKey}`, 5, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const { username, email, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: 'Username must be at least 3 characters' },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const strength = evaluatePasswordStrength(password);
    if (!strength.valid) {
      return NextResponse.json(
        { error: `Password too weak. Missing: ${strength.issues.join(', ')}` },
        { status: 400 }
      );
    }

    const db = await getDb();

    const existingUser = await db.get('SELECT * FROM users WHERE username = ?', [username]);
    if (existingUser) {
      await db.close();
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 400 }
      );
    }

    if (email) {
      const existingEmail = await db.get('SELECT * FROM users WHERE email = ?', [email]);
      if (existingEmail) {
        await db.close();
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await db.run(
      'INSERT INTO users (username, password_hash, email, name) VALUES (?, ?, ?, ?)',
      [username, passwordHash, email || null, username]
    );

    // Give new users their own default currency configuration
    await db.run(
      'INSERT INTO user_configuration (user_id, currency, show_currency_symbol, theme) VALUES (?, ?, ?, ?)',
      [result.lastID, 'USD', 1, 'dark']
    );

    await db.close();

    if (result.lastID) {
      await logActivity(result.lastID, 'register', 'user', result.lastID, 'Account created');
    }

    return NextResponse.json({ message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Failed to register user' },
      { status: 500 }
    );
  }
}
