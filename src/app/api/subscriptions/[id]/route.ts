import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { Subscription } from '@/types';
import { getAuthenticatedUser } from '@/lib/auth';

async function hydrate(db: any, sub: any) {
  const userConfig = await db.get('SELECT currency, show_currency_symbol FROM user_configuration ORDER BY id DESC LIMIT 1');
  const category = sub.category_id ? await db.get('SELECT * FROM categories WHERE id = ?', [sub.category_id]) : null;
  const paymentMethod = sub.payment_method_id
    ? await db.get('SELECT * FROM payment_methods WHERE id = ?', [sub.payment_method_id])
    : null;

  const defaultCurrency = userConfig?.currency || 'USD';
  const showCurrencySymbol = userConfig ? Boolean(userConfig.show_currency_symbol) : true;

  return {
    ...sub,
    dueDate: sub.due_date,
    intervalValue: sub.interval_value,
    intervalUnit: sub.interval_unit,
    currency: sub.currency === 'default' ? defaultCurrency : sub.currency,
    showCurrencySymbol,
    tags: sub.tags ? JSON.parse(sub.tags) : [],
    categoryId: sub.category_id,
    category: category
      ? { id: category.id, name: category.name, icon: category.icon, color: category.color }
      : null,
    paymentMethodId: sub.payment_method_id,
    paymentMethod: paymentMethod
      ? { id: paymentMethod.id, name: paymentMethod.name, type: paymentMethod.type, last4: paymentMethod.last4, icon: paymentMethod.icon, color: paymentMethod.color }
      : null,
    status: sub.status || 'active',
    createdAt: sub.created_at,
  };
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const id = parseInt(params.id);
    const subscription: Subscription & { status?: string } = await request.json();
    const db = await getDb();

    const existing = await db.get(
      'SELECT * FROM subscriptions WHERE id = ? AND (user_id = ? OR user_id IS NULL)',
      [id, user.userId]
    );

    if (!existing) {
      await db.close();
      return NextResponse.json({ error: 'Subscription not found or unauthorized' }, { status: 404 });
    }

    await db.run(
      `UPDATE subscriptions SET
        name = ?, amount = ?, due_date = ?, icon = ?, color = ?,
        account = ?, autopay = ?, interval_value = ?, interval_unit = ?,
        notify = ?, currency = ?, tags = ?, category_id = ?, payment_method_id = ?,
        status = ?, url = ?, notes = ?
      WHERE id = ?`,
      [
        subscription.name,
        subscription.amount,
        subscription.dueDate,
        subscription.icon,
        subscription.color,
        subscription.account,
        subscription.autopay ? 1 : 0,
        subscription.intervalValue,
        subscription.intervalUnit,
        subscription.notify ? 1 : 0,
        subscription.currency || 'default',
        subscription.tags ? JSON.stringify(subscription.tags) : null,
        subscription.categoryId ?? null,
        subscription.paymentMethodId ?? null,
        subscription.status || 'active',
        subscription.url ?? null,
        subscription.notes ?? null,
        id,
      ]
    );

    const updated = await db.get('SELECT * FROM subscriptions WHERE id = ?', [id]);
    const result = await hydrate(db, updated);
    await db.close();

    await logActivity(user.userId, 'update', 'subscription', id, `Updated subscription "${subscription.name}"`);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error updating subscription:', error);
    return NextResponse.json({ error: 'Failed to update subscription' }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const id = parseInt(params.id);
    const db = await getDb();

    const existing = await db.get(
      'SELECT * FROM subscriptions WHERE id = ? AND (user_id = ? OR user_id IS NULL)',
      [id, user.userId]
    );

    if (!existing) {
      await db.close();
      return NextResponse.json({ error: 'Subscription not found or unauthorized' }, { status: 404 });
    }

    await db.run('DELETE FROM subscriptions WHERE id = ?', [id]);
    await db.close();

    await logActivity(user.userId, 'delete', 'subscription', id, `Deleted subscription "${existing.name}"`);

    return NextResponse.json({ message: 'Subscription deleted successfully' });
  } catch (error) {
    console.error('Error deleting subscription:', error);
    return NextResponse.json({ error: 'Failed to delete subscription' }, { status: 500 });
  }
}

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const id = parseInt(params.id);
    const db = await getDb();

    const subscription = await db.get(
      'SELECT * FROM subscriptions WHERE id = ? AND (user_id = ? OR user_id IS NULL)',
      [id, user.userId]
    );

    if (!subscription) {
      await db.close();
      return NextResponse.json({ error: 'Subscription not found or unauthorized' }, { status: 404 });
    }

    const result = await hydrate(db, subscription);
    await db.close();

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return NextResponse.json({ error: 'Failed to fetch subscription' }, { status: 500 });
  }
}
