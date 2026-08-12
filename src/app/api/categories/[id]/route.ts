import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, icon, color } = await request.json();
    const db = await getDb();
    const existing = await db.get('SELECT * FROM categories WHERE id = ?', [params.id]);
    if (!existing || (existing.user_id !== null && existing.user_id !== user.userId)) {
      await db.close();
      return NextResponse.json({ error: 'Category not found' }, { status: 404 });
    }
    await db.run('UPDATE categories SET name = ?, icon = ?, color = ? WHERE id = ?', [
      name, icon, color, params.id,
    ]);
    const updated = await db.get('SELECT * FROM categories WHERE id = ?', [params.id]);
    await db.close();
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating category:', error);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM categories WHERE id = ?', [params.id]);
    if (!existing || existing.user_id === null || existing.user_id !== user.userId) {
      await db.close();
      return NextResponse.json({ error: 'Cannot delete a default category' }, { status: 400 });
    }
    await db.run('UPDATE subscriptions SET category_id = NULL WHERE category_id = ?', [params.id]);
    await db.run('DELETE FROM categories WHERE id = ?', [params.id]);
    await db.close();
    return NextResponse.json({ message: 'Category deleted' });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
