import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { getNextRenewalDate, daysUntil } from '@/lib/dateUtils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const REMINDER_WINDOW_DAYS = 3;

async function syncSimulatedEmails(userId: number) {
  const db = await getDb();
  const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
  const subs = await db.all(
    'SELECT * FROM subscriptions WHERE (user_id = ? OR user_id IS NULL) AND notify = 1 AND status != ?',
    [userId, 'cancelled']
  );

  const today = new Date();
  const emailTo = user?.email || `${user?.username || 'user'}@local`;

  for (const sub of subs) {
    const next = getNextRenewalDate(sub.due_date, sub.interval_value, sub.interval_unit, today);
    if (!next) continue;
    const days = daysUntil(next, today);
    if (days < 0 || days > REMINDER_WINDOW_DAYS) continue;

    const dedupeTag = `[reminder:${sub.id}:${next.toISOString().split('T')[0]}]`;
    const already = await db.get(
      'SELECT id FROM email_reminders WHERE user_id = ? AND body LIKE ?',
      [userId, `%${dedupeTag}%`]
    );
    if (already) continue;

    const subject = `Reminder: ${sub.name} renews ${days === 0 ? 'today' : `in ${days} day(s)`}`;
    const body = `Hi,\n\nThis is a reminder that your subscription to ${sub.name} will renew on ${next.toDateString()} for ${sub.amount} ${sub.currency !== 'default' ? sub.currency : ''}.\n\nThanks,\nSubscription Manager\n${dedupeTag}`;

    await db.run(
      `INSERT INTO email_reminders (user_id, subscription_id, email_to, subject, body, status)
       VALUES (?, ?, ?, ?, ?, 'sent')`,
      [userId, sub.id, emailTo, subject, body]
    );
  }

  await db.close();
}

function stripDedupeTag(body: string) {
  return body.replace(/\n?\[reminder:[^\]]+\]\s*$/, '');
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    await syncSimulatedEmails(user.userId);

    const db = await getDb();
    const rows = await db.all(
      `SELECT er.*, s.name as subscription_name FROM email_reminders er
       LEFT JOIN subscriptions s ON s.id = er.subscription_id
       WHERE er.user_id = ? ORDER BY er.sent_at DESC, er.id DESC LIMIT 50`,
      [user.userId]
    );
    await db.close();

    const result = rows.map((r) => ({
      id: r.id,
      subscriptionId: r.subscription_id,
      subscriptionName: r.subscription_name,
      emailTo: r.email_to,
      subject: r.subject,
      body: stripDedupeTag(r.body),
      status: r.status,
      sentAt: r.sent_at,
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching email reminders:', error);
    return NextResponse.json({ error: 'Failed to fetch email reminders' }, { status: 500 });
  }
}
