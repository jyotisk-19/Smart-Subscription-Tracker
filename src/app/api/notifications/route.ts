import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { getNextRenewalDate, daysUntil, toMonthlyCost } from '@/lib/dateUtils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const RENEWAL_WINDOW_DAYS = 7;

async function syncNotifications(userId: number) {
  const db = await getDb();
  const subs = await db.all(
    'SELECT * FROM subscriptions WHERE (user_id = ? OR user_id IS NULL) AND status != ?',
    [userId, 'cancelled']
  );

  const today = new Date();
  const todayKey = today.toISOString().split('T')[0];

  for (const sub of subs) {
    if (!sub.notify) continue;
    const next = getNextRenewalDate(sub.due_date, sub.interval_value, sub.interval_unit, today);
    if (!next) continue;
    const days = daysUntil(next, today);
    if (days < 0 || days > RENEWAL_WINDOW_DAYS) continue;

    const dedupeTag = `[renewal:${sub.id}:${next.toISOString().split('T')[0]}]`;
    const already = await db.get(
      'SELECT id FROM notifications WHERE user_id = ? AND message LIKE ?',
      [userId, `%${dedupeTag}%`]
    );
    if (already) continue;

    const message =
      days === 0
        ? `${sub.name} renews today for ${sub.amount}. ${dedupeTag}`
        : `${sub.name} renews in ${days} day${days === 1 ? '' : 's'} for ${sub.amount}. ${dedupeTag}`;

    await db.run(
      `INSERT INTO notifications (user_id, subscription_id, type, title, message, is_read)
       VALUES (?, ?, 'renewal', ?, ?, 0)`,
      [userId, sub.id, `Upcoming renewal: ${sub.name}`, message]
    );
  }

  // Budget alert
  const config = await db.get(
    'SELECT * FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1',
    [userId]
  );
  if (config?.monthly_budget) {
    const monthlyTotal = subs
      .filter((s) => s.status !== 'paused')
      .reduce((sum, s) => sum + toMonthlyCost(s.amount, s.interval_value, s.interval_unit), 0);

    if (monthlyTotal > config.monthly_budget) {
      const monthKey = `${today.getFullYear()}-${today.getMonth()}`;
      const dedupeTag = `[budget:${monthKey}]`;
      const already = await db.get(
        'SELECT id FROM notifications WHERE user_id = ? AND message LIKE ?',
        [userId, `%${dedupeTag}%`]
      );
      if (!already) {
        await db.run(
          `INSERT INTO notifications (user_id, subscription_id, type, title, message, is_read)
           VALUES (?, NULL, 'budget', 'Budget exceeded', ?, 0)`,
          [userId, `Your monthly spend of ${monthlyTotal.toFixed(2)} exceeds your budget of ${config.monthly_budget}. ${dedupeTag}`]
        );
      }
    }
  }

  await db.close();
}

function stripDedupeTag(message: string) {
  return message.replace(/\s*\[(renewal|budget):[^\]]+\]\s*$/, '');
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await syncNotifications(user.userId);

    const db = await getDb();
    const rows = await db.all(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 50',
      [user.userId]
    );
    await db.close();

    const result = rows.map((r) => ({
      id: r.id,
      subscriptionId: r.subscription_id,
      type: r.type,
      title: r.title,
      message: stripDedupeTag(r.message),
      isRead: Boolean(r.is_read),
      createdAt: r.created_at,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id, markAllRead } = await request.json();
    const db = await getDb();

    if (markAllRead) {
      await db.run('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [user.userId]);
    } else if (id) {
      await db.run('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [id, user.userId]);
    }

    await db.close();
    return NextResponse.json({ message: 'Updated' });
  } catch (error) {
    console.error('Error updating notifications:', error);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}
