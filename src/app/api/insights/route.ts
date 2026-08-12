import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getAuthenticatedUser } from '@/lib/auth';
import { getNextRenewalDate, daysUntil, toMonthlyCost } from '@/lib/dateUtils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

function similarity(a: string, b: string): number {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;

  // Simple bigram overlap (Dice coefficient) - cheap "fuzzy match" without extra deps
  const bigrams = (s: string) => {
    const set = new Set<string>();
    for (let i = 0; i < s.length - 1; i++) set.add(s.slice(i, i + 2));
    return set;
  };
  const setA = bigrams(na);
  const setB = bigrams(nb);
  let overlap = 0;
  setA.forEach((bg) => { if (setB.has(bg)) overlap++; });
  return (2 * overlap) / (setA.size + setB.size || 1);
}

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const db = await getDb();
    const subs = await db.all(
      `SELECT s.*, c.name as category_name, c.color as category_color, c.icon as category_icon
       FROM subscriptions s LEFT JOIN categories c ON c.id = s.category_id
       WHERE (s.user_id = ? OR s.user_id IS NULL)`,
      [user.userId]
    );
    const config = await db.get('SELECT * FROM user_configuration WHERE user_id = ? ORDER BY id DESC LIMIT 1', [user.userId]);
    await db.close();

    const active = subs.filter((s) => s.status !== 'cancelled');

    // ---- Core stats ----
    const monthlyTotal = active
      .filter((s) => s.status !== 'paused')
      .reduce((sum, s) => sum + toMonthlyCost(s.amount, s.interval_value, s.interval_unit), 0);
    const yearlyTotal = monthlyTotal * 12;
    const average = active.length ? monthlyTotal / active.length : 0;

    const today = new Date();
    const upcoming = active
      .map((s) => {
        const next = getNextRenewalDate(s.due_date, s.interval_value, s.interval_unit, today);
        return next ? { ...s, nextRenewal: next, daysUntil: daysUntil(next, today) } : null;
      })
      .filter((s): s is any => s !== null && s.daysUntil >= 0 && s.daysUntil <= 30)
      .sort((a, b) => a.daysUntil - b.daysUntil);

    // ---- Category breakdown ----
    const categoryMap = new Map<string, { name: string; color: string; icon: string; monthly: number; count: number }>();
    active.forEach((s) => {
      const key = s.category_name || 'Uncategorized';
      const monthly = toMonthlyCost(s.amount, s.interval_value, s.interval_unit);
      const entry = categoryMap.get(key) || {
        name: key,
        color: s.category_color || '#94a3b8',
        icon: s.category_icon || 'mdi:shape-outline',
        monthly: 0,
        count: 0,
      };
      entry.monthly += monthly;
      entry.count += 1;
      categoryMap.set(key, entry);
    });
    const categoryBreakdown = Array.from(categoryMap.values()).sort((a, b) => b.monthly - a.monthly);

    // ---- Duplicate detection ----
    const duplicates: any[] = [];
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const score = similarity(active[i].name, active[j].name);
        if (score >= 0.6) {
          duplicates.push({
            subscriptionA: { id: active[i].id, name: active[i].name, amount: active[i].amount },
            subscriptionB: { id: active[j].id, name: active[j].name, amount: active[j].amount },
            confidence: Math.round(score * 100),
          });
        }
      }
    }

    // ---- "AI" savings recommendations (rule-based heuristics) ----
    const recommendations: { id: string; type: string; title: string; detail: string; potentialSavings: number }[] = [];

    duplicates.forEach((d, idx) => {
      const min = Math.min(d.subscriptionA.amount, d.subscriptionB.amount);
      recommendations.push({
        id: `dup-${idx}`,
        type: 'duplicate',
        title: `Possible duplicate: ${d.subscriptionA.name} & ${d.subscriptionB.name}`,
        detail: `These look like the same service (${d.confidence}% match). Cancelling one could save you money.`,
        potentialSavings: Math.round(min * 100) / 100,
      });
    });

    // Annual switch suggestion: subscriptions billed monthly with high monthly cost could save ~15% if annual
    active
      .filter((s) => (s.interval_unit || '').startsWith('month') && s.amount > 0)
      .forEach((s) => {
        const annualEquivalent = s.amount * 12;
        const estimatedAnnualPrice = annualEquivalent * 0.85; // typical annual discount
        const savings = annualEquivalent - estimatedAnnualPrice;
        if (savings > 5) {
          recommendations.push({
            id: `annual-${s.id}`,
            type: 'annual_switch',
            title: `Switch ${s.name} to annual billing`,
            detail: `Annual plans typically save ~15%. Estimated savings if ${s.name} offers one.`,
            potentialSavings: Math.round(savings * 100) / 100,
          });
        }
      });

    // Unused/low-value flag: subscriptions with autopay off and no notify - likely forgotten
    active
      .filter((s) => !s.autopay && !s.notify)
      .forEach((s) => {
        recommendations.push({
          id: `forgotten-${s.id}`,
          type: 'review',
          title: `Review ${s.name}`,
          detail: `No autopay and no reminders set - this subscription might be easy to forget about. Consider reviewing if you still use it.`,
          potentialSavings: Math.round(toMonthlyCost(s.amount, s.interval_value, s.interval_unit) * 100) / 100,
        });
      });

    // Budget-driven recommendation
    if (config?.monthly_budget && monthlyTotal > config.monthly_budget) {
      const over = monthlyTotal - config.monthly_budget;
      recommendations.push({
        id: 'budget-overage',
        type: 'budget',
        title: 'You are over your monthly budget',
        detail: `You're spending ${over.toFixed(2)} more per month than your budget. Consider pausing or cancelling your lowest-priority subscriptions.`,
        potentialSavings: Math.round(over * 100) / 100,
      });
    }

    recommendations.sort((a, b) => b.potentialSavings - a.potentialSavings);

    return NextResponse.json({
      stats: {
        monthlyTotal: Math.round(monthlyTotal * 100) / 100,
        yearlyTotal: Math.round(yearlyTotal * 100) / 100,
        average: Math.round(average * 100) / 100,
        activeCount: active.filter((s) => s.status === 'active').length,
        pausedCount: active.filter((s) => s.status === 'paused').length,
        totalCount: subs.length,
        monthlyBudget: config?.monthly_budget ?? null,
      },
      upcomingRenewals: upcoming.slice(0, 10).map((s) => ({
        id: s.id,
        name: s.name,
        amount: s.amount,
        icon: s.icon,
        color: s.color,
        nextRenewal: s.nextRenewal.toISOString().split('T')[0],
        daysUntil: s.daysUntil,
      })),
      categoryBreakdown,
      duplicates,
      recommendations: recommendations.slice(0, 8),
    });
  } catch (error) {
    console.error('Error computing insights:', error);
    return NextResponse.json({ error: 'Failed to compute insights' }, { status: 500 });
  }
}
