'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, BarChart, Bar,
} from 'recharts';
import ServiceIcon from '@/components/ui/ServiceIcon';
import EmptyState from '@/components/ui/EmptyState';
import { KpiCardSkeleton, RowSkeleton, ChartSkeleton } from '@/components/ui/Skeleton';
import { useThemeConfig } from '@/lib/ThemeContext';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 1360px;
  margin: 0 auto;

  @media (max-width: 640px) {
    padding: 20px 16px 40px;
  }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 24px;
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-color);
`;

const Subtitle = styled.p`
  margin: 4px 0 0;
  color: var(--text-muted);
  font-size: 0.9rem;
`;

const PrimaryButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 11px 18px;
  background: var(--primary-color);
  color: #041412;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.88rem;
  text-decoration: none;
  transition: transform 0.15s ease;

  &:hover { transform: translateY(-1px); }
`;

const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 24px;

  @media (max-width: 1100px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const KpiCard = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: var(--shadow-card);
`;

const KpiTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
`;

const KpiIcon = styled.div<{ color: string }>`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.color}18;
  color: ${(p) => p.color};
  font-size: 1.2rem;
`;

const KpiLabel = styled.span`
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;
`;

const KpiValue = styled.span`
  font-size: 1.7rem;
  font-weight: 700;
  color: var(--text-color);
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 18px;
  margin-bottom: 18px;

  @media (max-width: 1000px) { grid-template-columns: 1fr; }
`;

const Card = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 22px;
  box-shadow: var(--shadow-card);
`;

const CardHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

const CardTitle = styled.h2`
  font-size: 1.05rem;
  font-weight: 600;
  margin: 0;
  color: var(--text-color);
`;

const ViewLink = styled(Link)`
  font-size: 0.8rem;
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 600;
`;

const RenewalRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--border-color);

  &:last-child { border-bottom: none; }
`;

const RenewalInfo = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const RenewalName = styled.span`
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-color);
`;

const RenewalDate = styled.span`
  font-size: 0.78rem;
  color: var(--text-muted);
`;

const RenewalAmount = styled.span`
  font-weight: 700;
  color: var(--text-color);
  font-size: 0.92rem;
`;

const DaysBadge = styled.span<{ urgent: boolean }>`
  font-size: 0.7rem;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 999px;
  color: ${(p) => (p.urgent ? '#fff' : 'var(--text-muted)')};
  background: ${(p) => (p.urgent ? 'var(--danger-color)' : 'var(--border-color)')};
`;

const ActivityRow = styled.div`
  display: flex;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
`;

const ActivityDot = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary-color);
  margin-top: 6px;
  flex-shrink: 0;
`;

const ActivityText = styled.div`
  font-size: 0.85rem;
  color: var(--text-color);
`;

const ActivityTime = styled.div`
  font-size: 0.72rem;
  color: var(--text-muted);
  margin-top: 2px;
`;

const BudgetBarTrack = styled.div`
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: var(--border-color);
  overflow: hidden;
`;

const BudgetBarFill = styled.div<{ pct: number; over: boolean }>`
  height: 100%;
  width: ${(p) => Math.min(100, p.pct)}%;
  background: ${(p) => (p.over ? 'var(--danger-color)' : 'var(--primary-color)')};
  transition: width 0.4s ease;
`;

const RecommendationRow = styled.div`
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
`;

const COLORS = ['#03DAC6', '#60a5fa', '#facc15', '#f472b6', '#b388ff', '#fb923c', '#22c55e', '#e50914', '#818cf8', '#94a3b8'];

interface Insights {
  stats: { monthlyTotal: number; yearlyTotal: number; average: number; activeCount: number; pausedCount: number; totalCount: number; monthlyBudget: number | null };
  upcomingRenewals: { id: number; name: string; amount: number; icon?: string; color?: string; nextRenewal: string; daysUntil: number }[];
  categoryBreakdown: { name: string; color: string; icon: string; monthly: number; count: number }[];
  duplicates: any[];
  recommendations: { id: string; type: string; title: string; detail: string; potentialSavings: number }[];
}

interface ActivityEntry {
  id: number;
  description: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { config } = useThemeConfig();
  const [insights, setInsights] = useState<Insights | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [trend, setTrend] = useState<{ month: string; total: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/insights').then((r) => (r.ok ? r.json() : null)),
      fetch('/api/activity?limit=8').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/subscriptions').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([insightsData, activityData, subs]) => {
        setInsights(insightsData);
        setActivity(Array.isArray(activityData) ? activityData : []);

        // Build a simple 6-month projected cost trend (flat unless subs change - it's a spend projection, not history)
        if (insightsData?.stats) {
          const months: { month: string; total: number }[] = [];
          const now = new Date();
          for (let i = -2; i <= 3; i++) {
            const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
            months.push({
              month: d.toLocaleString('default', { month: 'short' }),
              total: Math.round(insightsData.stats.monthlyTotal * 100) / 100,
            });
          }
          setTrend(months);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const currencySymbol = config.showCurrencySymbol === false ? '' : '$';
  const budget = insights?.stats.monthlyBudget;
  const budgetPct = budget ? ((insights?.stats.monthlyTotal || 0) / budget) * 100 : 0;

  return (
    <Page>
      <PageHeader>
        <div>
          <Title>Dashboard</Title>
          <Subtitle>Here's what's happening with your subscriptions.</Subtitle>
        </div>
        <PrimaryButton href="/subscriptions?new=1">
          <Icon icon="mdi:plus" /> Add Subscription
        </PrimaryButton>
      </PageHeader>

      <KpiGrid>
        {loading || !insights ? (
          <>
            <KpiCardSkeleton /><KpiCardSkeleton /><KpiCardSkeleton /><KpiCardSkeleton />
          </>
        ) : (
          <>
            <KpiCard>
              <KpiTop>
                <KpiIcon color="#03DAC6"><Icon icon="mdi:cash-multiple" /></KpiIcon>
              </KpiTop>
              <KpiLabel>Monthly Spend</KpiLabel>
              <KpiValue>{currencySymbol}{insights.stats.monthlyTotal.toFixed(2)}</KpiValue>
            </KpiCard>
            <KpiCard>
              <KpiTop>
                <KpiIcon color="#facc15"><Icon icon="mdi:calendar-text" /></KpiIcon>
              </KpiTop>
              <KpiLabel>Annual Spend</KpiLabel>
              <KpiValue>{currencySymbol}{insights.stats.yearlyTotal.toFixed(2)}</KpiValue>
            </KpiCard>
            <KpiCard>
              <KpiTop>
                <KpiIcon color="#b388ff"><Icon icon="mdi:credit-card-multiple-outline" /></KpiIcon>
              </KpiTop>
              <KpiLabel>Active Subscriptions</KpiLabel>
              <KpiValue>{insights.stats.activeCount}</KpiValue>
            </KpiCard>
            <KpiCard>
              <KpiTop>
                <KpiIcon color="#60a5fa"><Icon icon="mdi:chart-bell-curve-cumulative" /></KpiIcon>
              </KpiTop>
              <KpiLabel>Average per Sub</KpiLabel>
              <KpiValue>{currencySymbol}{insights.stats.average.toFixed(2)}</KpiValue>
            </KpiCard>
          </>
        )}
      </KpiGrid>

      <Grid2>
        <Card>
          <CardHeader>
            <CardTitle>Spend Overview</CardTitle>
            <ViewLink href="/analytics">Full analytics →</ViewLink>
          </CardHeader>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#03DAC6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#03DAC6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={{ background: 'var(--surface-elevated)', border: '1px solid var(--border-color)', borderRadius: 8 }} />
                <Area type="monotone" dataKey="total" stroke="#03DAC6" fill="url(#spendGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>By Category</CardTitle>
          </CardHeader>
          {loading ? <ChartSkeleton /> : insights && insights.categoryBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={insights.categoryBreakdown}
                  dataKey="monthly"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={95}
                  paddingAngle={2}
                >
                  {insights.categoryBreakdown.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'var(--surface-elevated)', border: '1px solid var(--border-color)', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <EmptyState icon="mdi:chart-donut" title="No category data yet" description="Add subscriptions and assign categories to see a breakdown." />
          )}
        </Card>
      </Grid2>

      <Grid2>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Renewals</CardTitle>
            <ViewLink href="/calendar">Calendar →</ViewLink>
          </CardHeader>
          {loading ? (
            <><RowSkeleton /><RowSkeleton /><RowSkeleton /></>
          ) : insights && insights.upcomingRenewals.length > 0 ? (
            insights.upcomingRenewals.map((r) => (
              <RenewalRow key={r.id}>
                <ServiceIcon icon={r.icon} color={r.color} size={38} />
                <RenewalInfo>
                  <RenewalName>{r.name}</RenewalName>
                  <RenewalDate>{new Date(r.nextRenewal).toLocaleDateString()}</RenewalDate>
                </RenewalInfo>
                <DaysBadge urgent={r.daysUntil <= 2}>{r.daysUntil === 0 ? 'Today' : `${r.daysUntil}d`}</DaysBadge>
                <RenewalAmount>{currencySymbol}{r.amount.toFixed(2)}</RenewalAmount>
              </RenewalRow>
            ))
          ) : (
            <EmptyState icon="mdi:calendar-check-outline" title="No renewals in the next 30 days" />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          {loading ? (
            <><RowSkeleton /><RowSkeleton /><RowSkeleton /></>
          ) : activity.length > 0 ? (
            activity.map((a) => (
              <ActivityRow key={a.id}>
                <ActivityDot />
                <div>
                  <ActivityText>{a.description}</ActivityText>
                  <ActivityTime>{new Date(a.createdAt).toLocaleString()}</ActivityTime>
                </div>
              </ActivityRow>
            ))
          ) : (
            <EmptyState icon="mdi:timeline-outline" title="No activity yet" description="Actions you take will show up here." />
          )}
        </Card>
      </Grid2>

      <Grid2>
        <Card>
          <CardHeader>
            <CardTitle>Savings Recommendations</CardTitle>
            <Icon icon="mdi:creation" style={{ color: 'var(--primary-color)' }} />
          </CardHeader>
          {loading ? (
            <><RowSkeleton /><RowSkeleton /></>
          ) : insights && insights.recommendations.length > 0 ? (
            insights.recommendations.map((rec) => (
              <RecommendationRow key={rec.id}>
                <Icon icon="mdi:lightbulb-on-outline" style={{ color: 'var(--warning-color)', fontSize: '1.3rem', marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-color)' }}>{rec.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{rec.detail}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--success-color)', marginTop: 4, fontWeight: 600 }}>
                    Potential savings: {currencySymbol}{rec.potentialSavings.toFixed(2)}
                  </div>
                </div>
              </RecommendationRow>
            ))
          ) : (
            <EmptyState icon="mdi:check-decagram-outline" title="No suggestions right now" description="We'll surface savings ideas as your subscriptions grow." />
          )}
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Budget</CardTitle>
            <ViewLink href="/settings">Edit →</ViewLink>
          </CardHeader>
          {loading ? <ChartSkeleton height="140px" /> : budget ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>{currencySymbol}{(insights?.stats.monthlyTotal || 0).toFixed(2)} spent</span>
                <span>{currencySymbol}{budget.toFixed(2)} budget</span>
              </div>
              <BudgetBarTrack>
                <BudgetBarFill pct={budgetPct} over={budgetPct > 100} />
              </BudgetBarTrack>
              <div style={{ marginTop: 10, fontSize: '0.8rem', color: budgetPct > 100 ? 'var(--danger-color)' : 'var(--text-muted)' }}>
                {budgetPct > 100
                  ? `You're ${currencySymbol}${((insights?.stats.monthlyTotal || 0) - budget).toFixed(2)} over budget`
                  : `${(100 - budgetPct).toFixed(0)}% of budget remaining`}
              </div>
            </>
          ) : (
            <EmptyState icon="mdi:wallet-outline" title="No budget set" description="Set a monthly budget in Settings to track your spending against it." />
          )}
        </Card>
      </Grid2>
    </Page>
  );
}
