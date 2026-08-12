import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { Subscription } from '@/types';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const db = await getDb();
    const subscriptions = await db.all(
      `SELECT s.*,
              c.id as cat_id, c.name as cat_name, c.icon as cat_icon, c.color as cat_color,
              p.id as pm_id, p.name as pm_name, p.type as pm_type, p.last4 as pm_last4, p.icon as pm_icon, p.color as pm_color
       FROM subscriptions s
       LEFT JOIN categories c ON c.id = s.category_id
       LEFT JOIN payment_methods p ON p.id = s.payment_method_id
       WHERE s.user_id = ? OR s.user_id IS NULL
       ORDER BY s.due_date ASC`,
      [user.userId]
    );
    const userConfig = await db.get('SELECT currency, show_currency_symbol FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.userId]);
    await db.close();

    const defaultCurrency = userConfig?.currency || 'USD';
    const showCurrencySymbol = userConfig ? Boolean(userConfig.show_currency_symbol) : true;

    const result = subscriptions.map(sub => ({
      id: sub.id,
      name: sub.name,
      amount: sub.amount,
      dueDate: sub.due_date,
      icon: sub.icon,
      color: sub.color,
      account: sub.account,
      autopay: Boolean(sub.autopay),
      intervalValue: sub.interval_value,
      intervalUnit: sub.interval_unit,
      notify: Boolean(sub.notify),
      currency: sub.currency === 'default' ? defaultCurrency : sub.currency,
      showCurrencySymbol,
      tags: sub.tags ? JSON.parse(sub.tags) : [],
      categoryId: sub.category_id,
      category: sub.cat_id ? { id: sub.cat_id, name: sub.cat_name, icon: sub.cat_icon, color: sub.cat_color } : null,
      paymentMethodId: sub.payment_method_id,
      paymentMethod: sub.pm_id ? { id: sub.pm_id, name: sub.pm_name, type: sub.pm_type, last4: sub.pm_last4, icon: sub.pm_icon, color: sub.pm_color } : null,
      status: sub.status || 'active',
      url: sub.url,
      notes: sub.notes,
      createdAt: sub.created_at,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subscriptions' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const subscription: Subscription & { status?: string } = await request.json();
    const db = await getDb();

    const result = await db.run(
      `INSERT INTO subscriptions (
        user_id, name, amount, due_date, icon, color, account, autopay,
        interval_value, interval_unit, notify, currency, tags,
        category_id, payment_method_id, status, url, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.userId,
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
      ]
    );

    const newSubscription = await db.get('SELECT * FROM subscriptions WHERE id = ?', result.lastID);
    const userConfig = await db.get('SELECT currency, show_currency_symbol FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.userId]);
    await db.close();

    const defaultCurrency = userConfig?.currency || 'USD';
    const showCurrencySymbol = userConfig ? Boolean(userConfig.show_currency_symbol) : true;

    const finalSubscription = {
      ...newSubscription,
      dueDate: newSubscription.due_date,
      intervalValue: newSubscription.interval_value,
      intervalUnit: newSubscription.interval_unit,
      currency: newSubscription.currency === 'default' ? defaultCurrency : newSubscription.currency,
      showCurrencySymbol,
      tags: newSubscription.tags ? JSON.parse(newSubscription.tags) : []
    };

    await logActivity(user.userId, 'create', 'subscription', result.lastID as number, `Added subscription "${subscription.name}"`);

    return NextResponse.json(finalSubscription);
  } catch (error) {
    console.error('Error creating subscription:', error);
    return NextResponse.json(
      { error: 'Failed to create subscription' },
      { status: 500 }
    );
  }
}
