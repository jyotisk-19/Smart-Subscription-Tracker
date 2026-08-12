import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { UserConfiguration } from '@/types';
import { getAuthenticatedUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const revalidate = 0;

function serialize(row: any): UserConfiguration {
  return {
    currency: row?.currency || 'USD',
    showCurrencySymbol: row ? Boolean(row.show_currency_symbol) : true,
    theme: (row?.theme as 'dark' | 'light') || 'dark',
    monthlyBudget: row?.monthly_budget ?? null,
    dateFormat: row?.date_format || 'MM/DD/YYYY',
  };
}

async function getOrCreateConfig(db: any, userId: number) {
  let row = await db.get('SELECT * FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
  if (!row) {
    await db.run(
      'INSERT INTO user_configuration (user_id, currency, show_currency_symbol, theme) VALUES (?, ?, ?, ?)',
      [userId, 'USD', 1, 'dark']
    );
    row = await db.get('SELECT * FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1', [userId]);
  }
  return row;
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const row = await getOrCreateConfig(db, user.userId);
    await db.close();
    return NextResponse.json(serialize(row));
  } catch (error) {
    console.error('Error fetching user configuration:', error);
    return NextResponse.json({ error: 'Failed to fetch user configuration' }, { status: 500 });
  }
}

async function upsert(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const config: Partial<UserConfiguration> = await request.json();
  const db = await getDb();
  const existing = await getOrCreateConfig(db, user.userId);

  const merged = {
    currency: config.currency ?? existing.currency,
    show_currency_symbol: config.showCurrencySymbol ?? Boolean(existing.show_currency_symbol),
    theme: config.theme ?? existing.theme,
    monthly_budget: config.monthlyBudget !== undefined ? config.monthlyBudget : existing.monthly_budget,
    date_format: config.dateFormat ?? existing.date_format,
  };

  await db.run(
    'UPDATE user_configuration SET currency = ?, show_currency_symbol = ?, theme = ?, monthly_budget = ?, date_format = ? WHERE id = ?',
    [merged.currency, merged.show_currency_symbol ? 1 : 0, merged.theme, merged.monthly_budget, merged.date_format, existing.id]
  );

  const updated = await db.get('SELECT * FROM user_configuration WHERE id = ?', [existing.id]);
  await db.close();
  return NextResponse.json(serialize(updated));
}

export async function POST(request: Request) {
  try {
    return await upsert(request);
  } catch (error) {
    console.error('Error updating user configuration:', error);
    return NextResponse.json({ error: 'Failed to update user configuration' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    return await upsert(request);
  } catch (error) {
    console.error('Error updating user configuration:', error);
    return NextResponse.json({ error: 'Failed to update user configuration' }, { status: 500 });
  }
}
