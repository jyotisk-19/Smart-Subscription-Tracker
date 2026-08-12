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
    const methods = await db.all(
      'SELECT * FROM payment_methods WHERE user_id = ? ORDER BY is_default DESC, name ASC',
      [user.userId]
    );
    await db.close();
    return NextResponse.json(methods);
  } catch (error) {
    console.error('Error fetching payment methods:', error);
    return NextResponse.json({ error: 'Failed to fetch payment methods' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { name, type, last4, icon, color, isDefault } = await request.json();
    if (!name) return NextResponse.json({ error: 'Name is required' }, { status: 400 });

    const db = await getDb();

    if (isDefault) {
      await db.run('UPDATE payment_methods SET is_default = 0 WHERE user_id = ?', [user.userId]);
    }

    const result = await db.run(
      `INSERT INTO payment_methods (user_id, name, type, last4, icon, color, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [user.userId, name, type || 'card', last4 || '', icon || 'mdi:credit-card-outline', color || '#03DAC6', isDefault ? 1 : 0]
    );
    const method = await db.get('SELECT * FROM payment_methods WHERE id = ?', [result.lastID]);
    await db.close();

    await logActivity(user.userId, 'create', 'payment_method', result.lastID as number, `Added payment method "${name}"`);

    return NextResponse.json(method);
  } catch (error) {
    console.error('Error creating payment method:', error);
    return NextResponse.json({ error: 'Failed to create payment method' }, { status: 500 });
  }
}
