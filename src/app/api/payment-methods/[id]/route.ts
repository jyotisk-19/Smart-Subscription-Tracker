import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, type, last4, icon, color, isDefault } = await request.json();
    const db = await getDb();
    const existing = await db.get('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?', [params.id, user.userId]);
    if (!existing) {
      await db.close();
      return NextResponse.json({ error: 'Payment method not found' }, { status: 404 });
    }

    if (isDefault) {
      await db.run('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [user.userId]);
    }

    await db.run(
      'UPDATE payment_methods SET name = ?, type = ?, last4 = ?, icon = ?, color = ?, is_default = ? WHERE id = ?',
      [name, type, last4, icon, color, isDefault ? 1 : 0, params.id]
    );
    const updated = await db.get('SELECT * FROM payment_methods WHERE id = ?', [params.id]);
    await db.close();
    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating payment method:', error);
    return NextResponse.json({ error: 'Failed to update payment method' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const existing = await db.get('SELECT * FROM payment_methods WHERE id = ? AND user_id = ?', [params.id, user.userId]);
    if (!existing) {
      await db.close();
      return NextResponse.json({ error: 'Payment method not found' }, { status: 404 });
    }
    await db.run('UPDATE subscriptions SET payment_method_id = NULL WHERE payment_method_id = ?', [params.id]);
    await db.run('DELETE FROM payment_methods WHERE id = ?', [params.id]);
    await db.close();
    await logActivity(user.userId, 'delete', 'payment_method', Number(params.id), `Removed payment method "${existing.name}"`);
    return NextResponse.json({ message: 'Payment method deleted' });
  } catch (error) {
    console.error('Error deleting payment method:', error);
    return NextResponse.json({ error: 'Failed to delete payment method' }, { status: 500 });
  }
}
