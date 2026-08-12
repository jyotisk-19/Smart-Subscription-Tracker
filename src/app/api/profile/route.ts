import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const row = await db.get('SELECT id, username, email, name, avatar, created_at FROM users WHERE id = ?', [user.userId]);
    await db.close();
    if (!row) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({
      id: row.id,
      username: row.username,
      email: row.email,
      name: row.name,
      avatar: row.avatar,
      createdAt: row.created_at,
    });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Failed to fetch profile' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, email, avatar } = await request.json();

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    const db = await getDb();

    if (email) {
      const existingEmail = await db.get('SELECT id FROM users WHERE email = ? AND id != ?', [email, user.userId]);
      if (existingEmail) {
        await db.close();
        return NextResponse.json({ error: 'Email already in use' }, { status: 400 });
      }
    }

    await db.run('UPDATE users SET name = ?, email = ?, avatar = ? WHERE id = ?', [
      name ?? null,
      email ?? null,
      avatar ?? null,
      user.userId,
    ]);
    const updated = await db.get('SELECT id, username, email, name, avatar, created_at FROM users WHERE id = ?', [user.userId]);
    await db.close();

    await logActivity(user.userId, 'update', 'user', user.userId, 'Updated profile');

    return NextResponse.json({
      id: updated.id,
      username: updated.username,
      email: updated.email,
      name: updated.name,
      avatar: updated.avatar,
      createdAt: updated.created_at,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
