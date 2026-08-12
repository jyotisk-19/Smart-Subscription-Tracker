'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import { AppNotification } from '@/types';
import EmptyState from '@/components/ui/EmptyState';
import { RowSkeleton } from '@/components/ui/Skeleton';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 800px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-color);
`;

const MarkAll = styled.button`
  background: none;
  border: none;
  color: var(--primary-color);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
`;

const Card = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
`;

const Item = styled.div<{ read: boolean }>`
  display: flex;
  gap: 14px;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  background: ${(p) => (p.read ? 'transparent' : 'var(--primary-soft)')};
  &:last-child { border-bottom: none; }
`;

const ItemIcon = styled.div<{ color: string }>`
  width: 38px; height: 38px; min-width: 38px;
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  background: ${(p) => p.color}20;
  color: ${(p) => p.color};
`;

function iconForType(type: string) {
  switch (type) {
    case 'renewal': return { icon: 'mdi:calendar-clock', color: '#60a5fa' };
    case 'budget': return { icon: 'mdi:wallet-outline', color: '#facc15' };
    case 'trial_ending': return { icon: 'mdi:timer-sand', color: '#f97316' };
    default: return { icon: 'mdi:bell-outline', color: '#03DAC6' };
  }
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch('/api/notifications').then((r) => (r.ok ? r.json() : [])).then(setNotifications).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ markAllRead: true }) });
  };

  const markRead = async (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    await fetch('/api/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <Page>
      <PageHeader>
        <Title>Notifications</Title>
        {unreadCount > 0 && <MarkAll onClick={markAllRead}>Mark all as read</MarkAll>}
      </PageHeader>
      <Card>
        {loading ? (
          <div style={{ padding: '0 20px' }}><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
        ) : notifications.length === 0 ? (
          <EmptyState icon="mdi:bell-check-outline" title="You're all caught up" description="New renewal and budget alerts will show up here." />
        ) : (
          notifications.map((n) => {
            const { icon, color } = iconForType(n.type);
            return (
              <Item key={n.id} read={n.isRead} onClick={() => !n.isRead && markRead(n.id)}>
                <ItemIcon color={color}><Icon icon={icon} /></ItemIcon>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-color)' }}>{n.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>{n.message}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 6 }}>{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              </Item>
            );
          })
        )}
      </Card>
    </Page>
  );
}
