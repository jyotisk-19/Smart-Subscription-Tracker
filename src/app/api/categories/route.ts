import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const categories = await db.all(
      'SELECT * FROM categories WHERE user_id = ? OR user_id IS NULL ORDER BY name ASC',
      [user.userId]
    );
    await db.close();
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, icon, color } = await request.json();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const db = await getDb();
    const result = await db.run(
      'INSERT INTO categories (user_id, name, icon, color) VALUES (?, ?, ?, ?)',
      [user.userId, name, icon || 'mdi:shape-outline', color || '#94a3b8']
    );
    const category = await db.get('SELECT * FROM categories WHERE id = ?', [result.lastID]);
    await db.close();
    return NextResponse.json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}
