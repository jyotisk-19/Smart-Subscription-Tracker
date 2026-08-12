'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import ServiceIcon from '@/components/ui/ServiceIcon';
import { ChartSkeleton } from '@/components/ui/Skeleton';
import SubscriptionModal from '@/components/SubscriptionModal';
import { Subscription } from '@/types';
import { useThemeConfig } from '@/lib/ThemeContext';
import { getNextRenewalDate, toMonthlyCost } from '@/lib/dateUtils';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 1100px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const Back = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 0.85rem;
  cursor: pointer;
  margin-bottom: 16px;
  padding: 0;

  &:hover { color: var(--primary-color); }
`;

const HeaderCard = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 24px;
  margin-bottom: 20px;
  flex-wrap: wrap;
`;

const HeaderInfo = styled.div`
  flex: 1;
  min-width: 200px;
`;

const NameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const NameText = styled.h1`
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-color);
`;

const StatusPill = styled.span<{ status: string }>`
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: capitalize;
  color: ${(p) => (p.status === 'active' ? 'var(--success-color)' : p.status === 'paused' ? 'var(--warning-color)' : 'var(--danger-color)')};
  background: ${(p) => (p.status === 'active' ? 'rgba(34,197,94,0.12)' : p.status === 'paused' ? 'rgba(250,204,21,0.12)' : 'rgba(207,102,121,0.12)')};
`;

const HeaderMeta = styled.div`
  color: var(--text-muted);
  font-size: 0.85rem;
  margin-top: 4px;
`;

const HeaderActions = styled.div`
  display: flex;
  gap: 10px;
`;

const Button = styled.button<{ danger?: boolean; primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  border: 1px solid ${(p) => (p.danger ? 'var(--danger-color)' : p.primary ? 'transparent' : 'var(--border-color)')};
  background: ${(p) => (p.primary ? 'var(--primary-color)' : 'var(--surface-color)')};
  color: ${(p) => (p.danger ? 'var(--danger-color)' : p.primary ? '#041412' : 'var(--text-color)')};
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 20px;
  @media (max-width: 800px) { grid-template-columns: 1fr; }
`;

const StatCard = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 18px;
`;

const StatLabel = styled.div`
  color: var(--text-muted);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  margin-bottom: 8px;
`;

const StatValue = styled.div`
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--text-color);
`;

const Card = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 22px;
  margin-bottom: 18px;
`;

const CardTitle = styled.h2`
  font-size: 1.02rem;
  font-weight: 600;
  margin: 0 0 14px;
  color: var(--text-color);
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid var(--border-color);
  font-size: 0.88rem;
  &:last-child { border-bottom: none; }
`;

const Tag = styled.span`
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary-color);
  font-size: 0.75rem;
  font-weight: 600;
  margin: 2px 4px 2px 0;
`;

export default function SubscriptionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { config } = useThemeConfig();
  const [sub, setSub] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const currencySymbol = config.showCurrencySymbol === false ? '' : '$';

  const load = () => {
    setLoading(true);
    fetch(`/api/subscriptions/${params.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then(setSub)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [params.id]);

  const handleSave = async (subscription: Subscription) => {
    await fetch(`/api/subscriptions/${params.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription),
    });
    load();
  };

  const handleDelete = async () => {
    if (!confirm('Delete this subscription? This cannot be undone.')) return;
    await fetch(`/api/subscriptions/${params.id}`, { method: 'DELETE' });
    router.push('/subscriptions');
  };

  const setStatus = async (status: string) => {
    if (!sub) return;
    await handleSave({ ...sub, status: status as any });
  };

  if (loading) {
    return <Page><ChartSkeleton height="400px" /></Page>;
  }

  if (!sub) {
    return (
      <Page>
        <Back onClick={() => router.push('/subscriptions')}><Icon icon="mdi:arrow-left" /> Back</Back>
        <Card><CardTitle>Subscription not found</CardTitle></Card>
      </Page>
    );
  }

  const next = getNextRenewalDate(sub.dueDate || sub.due_date || '', sub.intervalValue || 1, sub.intervalUnit || 'months');
  const monthly = toMonthlyCost(sub.amount, sub.intervalValue || 1, sub.intervalUnit || 'months');

  return (
    <Page>
      <Back onClick={() => router.push('/subscriptions')}><Icon icon="mdi:arrow-left" /> Back to subscriptions</Back>

      <HeaderCard>
        <ServiceIcon icon={sub.icon} color={sub.color} size={56} />
        <HeaderInfo>
          <NameRow>
            <NameText>{sub.name}</NameText>
            <StatusPill status={sub.status || 'active'}>{sub.status || 'active'}</StatusPill>
          </NameRow>
          <HeaderMeta>
            {sub.category ? `${sub.category.name} · ` : ''}
            Every {sub.intervalValue} {sub.intervalUnit}
          </HeaderMeta>
        </HeaderInfo>
        <HeaderActions>
          {(sub.status || 'active') === 'active' ? (
            <Button onClick={() => setStatus('paused')}><Icon icon="mdi:pause-circle-outline" /> Pause</Button>
          ) : (
            <Button onClick={() => setStatus('active')}><Icon icon="mdi:play-circle-outline" /> Resume</Button>
          )}
          <Button primary onClick={() => setModalOpen(true)}><Icon icon="mdi:pencil-outline" /> Edit</Button>
          <Button danger onClick={handleDelete}><Icon icon="mdi:trash-can-outline" /> Delete</Button>
        </HeaderActions>
      </HeaderCard>

      <Grid>
        <StatCard>
          <StatLabel>Billing Amount</StatLabel>
          <StatValue>{currencySymbol}{sub.amount.toFixed(2)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Monthly Equivalent</StatLabel>
          <StatValue>{currencySymbol}{monthly.toFixed(2)}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Next Renewal</StatLabel>
          <StatValue>{next ? next.toLocaleDateString() : '—'}</StatValue>
        </StatCard>
      </Grid>

      <Card>
        <CardTitle>Details</CardTitle>
        <DetailRow><span>Category</span><span>{sub.category?.name || 'Uncategorized'}</span></DetailRow>
        <DetailRow><span>Payment Method</span><span>{sub.paymentMethod?.name || sub.account || 'Not set'}</span></DetailRow>
        <DetailRow><span>Autopay</span><span>{sub.autopay ? 'Enabled' : 'Disabled'}</span></DetailRow>
        <DetailRow><span>Renewal Reminders</span><span>{sub.notify ? 'Enabled' : 'Disabled'}</span></DetailRow>
        <DetailRow><span>Currency</span><span>{sub.currency}</span></DetailRow>
        {sub.tags && sub.tags.length > 0 && (
          <DetailRow>
            <span>Tags</span>
            <span>{sub.tags.map((t) => <Tag key={t}>{t}</Tag>)}</span>
          </DetailRow>
        )}
      </Card>

      {modalOpen && (
        <SubscriptionModal
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          selectedSubscription={sub}
          defaultCurrency={config.currency}
        />
      )}
    </Page>
  );
}
