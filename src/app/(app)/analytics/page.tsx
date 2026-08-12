'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
} from 'recharts';
import { Subscription } from '@/types';
import { ChartSkeleton } from '@/components/ui/Skeleton';
import EmptyState from '@/components/ui/EmptyState';
import { useThemeConfig } from '@/lib/ThemeContext';
import { toMonthlyCost } from '@/lib/dateUtils';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 1360px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0 0 4px;
  color: var(--text-color);
`;

const Subtitle = styled.p`
  margin: 0 0 24px;
  color: var(--text-muted);
  font-size: 0.9rem;
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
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

const CardTitle = styled.h2`
  font-size: 1.02rem;
  font-weight: 600;
  margin: 0 0 16px;
  color: var(--text-color);
`;

const COLORS = ['#03DAC6', '#60a5fa', '#facc15', '#f472b6', '#b388ff', '#fb923c', '#22c55e', '#e50914', '#818cf8', '#94a3b8'];

const tooltipStyle = { background: 'var(--surface-elevated)', border: '1px solid var(--border-color)', borderRadius: 8, fontSize: 12 };

export default function AnalyticsPage() {
  const { config } = useThemeConfig();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const currencySymbol = config.showCurrencySymbol === false ? '' : '$';

  useEffect(() => {
    fetch('/api/subscriptions')
      .then((r) => (r.ok ? r.json() : []))
      .then(setSubs)
      .finally(() => setLoading(false));
  }, []);

  const active = useMemo(() => subs.filter((s) => (s.status || 'active') !== 'cancelled'), [subs]);

  const categoryData = useMemo(() => {
    const map = new Map<string, { name: string; value: number; color: string }>();
    active.forEach((s) => {
      const key = s.category?.name || 'Uncategorized';
      const monthly = toMonthlyCost(s.amount, s.intervalValue || 1, s.intervalUnit || 'months');
      const entry = map.get(key) || { name: key, value: 0, color: s.category?.color || '#94a3b8' };
      entry.value += monthly;
      map.set(key, entry);
    });
    return Array.from(map.values()).sort((a, b) => b.value - a.value);
  }, [active]);

  const topSubscriptions = useMemo(() => {
    return [...active]
      .map((s) => ({ name: s.name, value: Math.round(toMonthlyCost(s.amount, s.intervalValue || 1, s.intervalUnit || 'months') * 100) / 100 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [active]);

  // Historical-style monthly total projection (uses current subs as a flat baseline;
  // this reflects projected recurring cost per month, not a ledger of past charges)
  const monthlyTrend = useMemo(() => {
    const total = active.reduce((sum, s) => sum + toMonthlyCost(s.amount, s.intervalValue || 1, s.intervalUnit || 'months'), 0);
    const months = [];
    const now = new Date();
    for (let i = -5; i <= 0; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      months.push({ month: d.toLocaleString('default', { month: 'short' }), total: Math.round(total * 100) / 100 });
    }
    return months;
  }, [active]);

  const intervalBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    active.forEach((s) => {
      const key = s.intervalUnit || 'months';
      map.set(key, (map.get(key) || 0) + 1);
    });
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [active]);

  if (!loading && active.length === 0) {
    return (
      <Page>
        <Title>Analytics</Title>
        <Subtitle>Interactive breakdowns of your subscription spending.</Subtitle>
        <Card>
          <EmptyState icon="mdi:chart-box-outline" title="No data to analyze yet" description="Add subscriptions to unlock spending charts and trends." />
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <Title>Analytics</Title>
      <Subtitle>Interactive breakdowns of your subscription spending.</Subtitle>

      <Grid2>
        <Card>
          <CardTitle>Projected Monthly Spend Trend</CardTitle>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="analyticsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#03DAC6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#03DAC6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${currencySymbol}${v.toFixed(2)}`, 'Monthly']} />
                <Area type="monotone" dataKey="total" stroke="#03DAC6" fill="url(#analyticsGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <CardTitle>Spend by Category</CardTitle>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={95} paddingAngle={2}>
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.name} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${currencySymbol}${v.toFixed(2)}`, 'Monthly']} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </Grid2>

      <Grid2>
        <Card>
          <CardTitle>Top Subscriptions by Cost</CardTitle>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topSubscriptions} layout="vertical" margin={{ left: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" horizontal={false} />
                <XAxis type="number" stroke="var(--text-muted)" fontSize={12} />
                <YAxis type="category" dataKey="name" stroke="var(--text-muted)" fontSize={11} width={100} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${currencySymbol}${v.toFixed(2)}`, 'Monthly']} />
                <Bar dataKey="value" fill="#03DAC6" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <CardTitle>Billing Frequency Mix</CardTitle>
          {loading ? <ChartSkeleton /> : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={intervalBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {intervalBreakdown.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </Card>
      </Grid2>
    </Page>
  );
}
