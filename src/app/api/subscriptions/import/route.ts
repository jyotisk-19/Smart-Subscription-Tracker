import { NextResponse } from 'next/server';
import { getDb, logActivity } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { subscriptions } = await request.json();
    if (!Array.isArray(subscriptions) || subscriptions.length === 0) {
      return NextResponse.json({ error: 'No subscriptions to import' }, { status: 400 });
    }

    const db = await getDb();
    let imported = 0;
    const errors: string[] = [];

    for (const sub of subscriptions) {
      try {
        if (!sub.name || !sub.dueDate) {
          errors.push(`Skipped row: missing name or due date`);
          continue;
        }
        await db.run(
          `INSERT INTO subscriptions (
            user_id, name, amount, due_date, icon, color, account, autopay,
            interval_value, interval_unit, notify, currency, tags, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
          [
            user.userId,
            sub.name,
            sub.amount || 0,
            sub.dueDate,
            'mdi:credit-card-outline',
            '#03DAC6',
            null,
            sub.autopay ? 1 : 0,
            sub.intervalValue || 1,
            sub.intervalUnit || 'months',
            sub.notify ? 1 : 0,
            sub.currency || 'default',
            sub.tags?.length ? JSON.stringify(sub.tags) : null,
          ]
        );
        imported++;
      } catch (e) {
        errors.push(`Failed to import "${sub.name}"`);
      }
    }

    await db.close();

    await logActivity(user.userId, 'import', 'subscription', null, `Imported ${imported} subscription(s) from CSV`);

    return NextResponse.json({ imported, errors });
  } catch (error) {
    console.error('Error importing subscriptions:', error);
    return NextResponse.json({ error: 'Failed to import subscriptions' }, { status: 500 });
  }
}
