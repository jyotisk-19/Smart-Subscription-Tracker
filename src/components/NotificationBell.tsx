'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import Link from 'next/link';
import { AppNotification } from '@/types';

const Wrapper = styled.div`
  position: relative;
`;

const BellButton = styled.button`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-color);
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
`;

const Badge = styled.span`
  position: absolute;
  top: 4px;
  right: 4px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--danger-color);
  color: #fff;
  font-size: 0.6rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Dropdown = styled.div`
  position: absolute;
  top: 50px;
  right: 0;
  width: 340px;
  max-height: 420px;
  overflow-y: auto;
  background: var(--surface-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  z-index: 50;
`;

const DropdownHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--border-color);
  font-weight: 600;
  font-size: 0.9rem;
`;

const MarkAll = styled.button`
  background: none;
  border: none;
  color: var(--primary-color);
  font-size: 0.78rem;
  cursor: pointer;
  font-weight: 600;
`;

const Item = styled.div<{ read: boolean }>`
  display: flex;
  gap: 10px;
  padding: 12px 16px;
  border-bottom: 1px solid var(--border-color);
  opacity: ${(p) => (p.read ? 0.55 : 1)};
  background: ${(p) => (p.read ? 'transparent' : 'var(--primary-soft)')};
`;

const ItemIcon = styled.div<{ color: string }>`
  width: 32px;
  height: 32px;
  min-width: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.color}20;
  color: ${(p) => p.color};
`;

const ItemBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const ItemTitle = styled.div`
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-color);
`;

const ItemMessage = styled.div`
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.4;
`;

const Empty = styled.div`
  padding: 40px 16px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
`;

const ViewAll = styled(Link)`
  display: block;
  text-align: center;
  padding: 10px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--primary-color);
  text-decoration: none;
`;

function iconForType(type: string) {
  switch (type) {
    case 'renewal': return { icon: 'mdi:calendar-clock', color: '#60a5fa' };
    case 'budget': return { icon: 'mdi:wallet-outline', color: '#facc15' };
    case 'trial_ending': return { icon: 'mdi:timer-sand', color: '#f97316' };
    default: return { icon: 'mdi:bell-outline', color: '#03DAC6' };
  }
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const ref = useRef<HTMLDivElement>(null);

  const load = () => {
    fetch('/api/notifications')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setNotifications(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ markAllRead: true }),
    });
  };

  const markRead = async (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
  };

  return (
    <Wrapper ref={ref}>
      <BellButton onClick={() => setOpen((o) => !o)} title="Notifications">
        <Icon icon="mdi:bell-outline" />
        {unreadCount > 0 && <Badge>{unreadCount > 9 ? '9+' : unreadCount}</Badge>}
      </BellButton>
      {open && (
        <Dropdown>
          <DropdownHeader>
            <span>Notifications</span>
            {unreadCount > 0 && <MarkAll onClick={markAllRead}>Mark all read</MarkAll>}
          </DropdownHeader>
          {notifications.length === 0 ? (
            <Empty>You're all caught up.</Empty>
          ) : (
            notifications.slice(0, 8).map((n) => {
              const { icon, color } = iconForType(n.type);
              return (
                <Item key={n.id} read={n.isRead} onClick={() => !n.isRead && markRead(n.id)}>
                  <ItemIcon color={color}>
                    <Icon icon={icon} />
                  </ItemIcon>
                  <ItemBody>
                    <ItemTitle>{n.title}</ItemTitle>
                    <ItemMessage>{n.message}</ItemMessage>
                  </ItemBody>
                </Item>
              );
            })
          )}
          <ViewAll href="/notifications" onClick={() => setOpen(false)}>View all notifications</ViewAll>
        </Dropdown>
      )}
    </Wrapper>
  );
}
