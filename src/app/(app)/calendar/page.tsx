'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import CalendarGrid from '@/components/CalendarGrid';
import SubscriptionModal from '@/components/SubscriptionModal';
import { Subscription, Category } from '@/types';
import { useThemeConfig } from '@/lib/ThemeContext';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 1200px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-color);
`;

const MonthNav = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 8px 14px;
`;

const NavButton = styled.button`
  background: none;
  border: none;
  color: var(--text-color);
  cursor: pointer;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
  &:hover { color: var(--primary-color); }
`;

const MonthLabel = styled.span`
  font-weight: 600;
  font-size: 0.95rem;
  min-width: 130px;
  text-align: center;
`;

const Card = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 20px;
  box-shadow: var(--shadow-card);
`;

const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 18px;
`;

const LegendItem = styled.div<{ color: string }>`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.78rem;
  color: var(--text-muted);

  &::before {
    content: '';
    width: 10px;
    height: 10px;
    border-radius: 3px;
    background: ${(p) => p.color};
  }
`;

export default function CalendarPage() {
  const { config } = useThemeConfig();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  const load = () => {
    fetch('/api/subscriptions').then((r) => (r.ok ? r.json() : [])).then(setSubscriptions);
    fetch('/api/categories').then((r) => (r.ok ? r.json() : [])).then(setCategories);
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (subscription: Subscription) => {
    await fetch('/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription),
    });
    load();
  };

  const usedCategories = categories.filter((c) =>
    subscriptions.some((s) => s.categoryId === c.id)
  );

  return (
    <Page>
      <PageHeader>
        <Title>Calendar</Title>
        <MonthNav>
          <NavButton onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
            <Icon icon="mdi:chevron-left" />
          </NavButton>
          <MonthLabel>{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</MonthLabel>
          <NavButton onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
            <Icon icon="mdi:chevron-right" />
          </NavButton>
        </MonthNav>
      </PageHeader>

      <Card>
        {usedCategories.length > 0 && (
          <Legend>
            {usedCategories.map((c) => (
              <LegendItem key={c.id} color={c.color}>{c.name}</LegendItem>
            ))}
          </Legend>
        )}
        <CalendarGrid
          subscriptions={subscriptions}
          currentDate={currentDate}
          onDateClick={(date) => { setSelectedDate(date); setModalOpen(true); }}
        />
      </Card>

      {modalOpen && (
        <SubscriptionModal
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          selectedDate={selectedDate}
          defaultCurrency={config.currency}
        />
      )}
    </Page>
  );
}
