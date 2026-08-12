'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import getSymbolFromCurrency from 'currency-symbol-map';
import { PaymentMethod, EmailReminder, UserProfile } from '@/types';
import { useThemeConfig } from '@/lib/ThemeContext';
import EmptyState from '@/components/ui/EmptyState';
import { RowSkeleton } from '@/components/ui/Skeleton';

const currencyList = require('currency-symbol-map/map');

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 900px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0 0 20px;
  color: var(--text-color);
`;

const Tabs = styled.div`
  display: flex;
  gap: 6px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
  overflow-x: auto;
`;

const Tab = styled.button<{ active: boolean }>`
  padding: 10px 16px;
  background: none;
  border: none;
  border-bottom: 2px solid ${(p) => (p.active ? 'var(--primary-color)' : 'transparent')};
  color: ${(p) => (p.active ? 'var(--primary-color)' : 'var(--text-muted)')};
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  white-space: nowrap;
`;

const Card = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 24px;
  margin-bottom: 18px;
`;

const CardTitle = styled.h2`
  font-size: 1rem;
  font-weight: 600;
  margin: 0 0 16px;
  color: var(--text-color);
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
`;

const Label = styled.label`
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-muted);
`;

const Input = styled.input`
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-color);
  font-size: 0.88rem;
`;

const Select = styled.select`
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-color);
  font-size: 0.88rem;
`;

const Row2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary-color);
  color: #041412;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
`;

const AvatarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
`;

const AvatarCircle = styled.div`
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary-color);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  font-weight: 700;
  overflow: hidden;

  img { width: 100%; height: 100%; object-fit: cover; }
`;

const ThemeToggleRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
`;

const Switch = styled.label`
  position: relative;
  display: inline-block;
  width: 46px;
  height: 26px;

  input { opacity: 0; width: 0; height: 0; }

  span {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background: var(--border-color);
    border-radius: 999px;
    transition: 0.2s;
  }
  span::before {
    content: '';
    position: absolute;
    height: 20px; width: 20px;
    left: 3px; bottom: 3px;
    background: white;
    border-radius: 50%;
    transition: 0.2s;
  }
  input:checked + span { background: var(--primary-color); }
  input:checked + span::before { transform: translateX(20px); }
`;

const PMRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
`;

const PMIcon = styled.div<{ color: string }>`
  width: 36px; height: 36px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  background: ${(p) => p.color}18;
  color: ${(p) => p.color};
`;

const EmailRow = styled.div`
  padding: 14px 0;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
`;

const EmailSubject = styled.div`
  font-weight: 600;
  font-size: 0.88rem;
  color: var(--text-color);
`;

const EmailMeta = styled.div`
  font-size: 0.75rem;
  color: var(--text-muted);
  margin: 3px 0 6px;
`;

const EmailBody = styled.div`
  font-size: 0.82rem;
  color: var(--text-muted);
  white-space: pre-wrap;
  line-height: 1.5;
`;

const TABS = ['Profile', 'Preferences', 'Payment Methods', 'Email History'];

export default function SettingsPage() {
  const { config, updateConfig, theme, toggleTheme } = useThemeConfig();
  const [tab, setTab] = useState('Profile');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [pmName, setPmName] = useState('');
  const [pmLast4, setPmLast4] = useState('');
  const [emailHistory, setEmailHistory] = useState<EmailReminder[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/profile').then((r) => (r.ok ? r.json() : null)).then((data) => {
      setProfile(data);
      setName(data?.name || '');
      setEmail(data?.email || '');
    });
    fetch('/api/payment-methods').then((r) => (r.ok ? r.json() : [])).then(setPaymentMethods);
  }, []);

  useEffect(() => {
    setBudgetInput(config.monthlyBudget != null ? String(config.monthlyBudget) : '');
  }, [config.monthlyBudget]);

  useEffect(() => {
    if (tab === 'Email History') {
      setLoadingHistory(true);
      fetch('/api/email-reminders').then((r) => (r.ok ? r.json() : [])).then(setEmailHistory).finally(() => setLoadingHistory(false));
    }
  }, [tab]);

  const saveProfile = async () => {
    await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const saveBudget = async () => {
    const parsed = budgetInput.trim() === '' ? null : parseFloat(budgetInput);
    await updateConfig({ monthlyBudget: parsed });
  };

  const addPaymentMethod = async () => {
    if (!pmName.trim()) return;
    await fetch('/api/payment-methods', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: pmName, last4: pmLast4, type: 'card', icon: 'mdi:credit-card-outline', color: '#03DAC6' }),
    });
    setPmName(''); setPmLast4('');
    fetch('/api/payment-methods').then((r) => (r.ok ? r.json() : [])).then(setPaymentMethods);
  };

  const deletePaymentMethod = async (id?: number) => {
    if (!id) return;
    await fetch(`/api/payment-methods/${id}`, { method: 'DELETE' });
    fetch('/api/payment-methods').then((r) => (r.ok ? r.json() : [])).then(setPaymentMethods);
  };

  return (
    <Page>
      <Title>Settings</Title>
      <Tabs>
        {TABS.map((t) => <Tab key={t} active={tab === t} onClick={() => setTab(t)}>{t}</Tab>)}
      </Tabs>

      {tab === 'Profile' && (
        <Card>
          <CardTitle>Your Profile</CardTitle>
          <AvatarRow>
            <AvatarCircle>
              {profile?.avatar ? <img src={profile.avatar} alt="avatar" /> : (name || profile?.username || '?').slice(0, 1).toUpperCase()}
            </AvatarCircle>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Signed in as <strong style={{ color: 'var(--text-color)' }}>{profile?.username}</strong>
            </div>
          </AvatarRow>
          <Row2>
            <FieldGroup>
              <Label>Display Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </FieldGroup>
            <FieldGroup>
              <Label>Email</Label>
              <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </FieldGroup>
          </Row2>
          <Button onClick={saveProfile}><Icon icon="mdi:content-save-outline" /> {saved ? 'Saved!' : 'Save Profile'}</Button>
        </Card>
      )}

      {tab === 'Preferences' && (
        <Card>
          <CardTitle>Appearance & Preferences</CardTitle>
          <ThemeToggleRow>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Dark Mode</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Toggle between light and dark themes</div>
            </div>
            <Switch>
              <input type="checkbox" checked={theme === 'dark'} onChange={toggleTheme} />
              <span />
            </Switch>
          </ThemeToggleRow>

          <Row2 style={{ marginTop: 18 }}>
            <FieldGroup>
              <Label>Currency</Label>
              <Select value={config.currency} onChange={(e) => updateConfig({ currency: e.target.value })}>
                {Object.keys(currencyList).map((curr) => (
                  <option key={curr} value={curr}>{curr} ({getSymbolFromCurrency(curr) || 'N/A'})</option>
                ))}
              </Select>
            </FieldGroup>
            <FieldGroup>
              <Label>Monthly Budget</Label>
              <div style={{ display: 'flex', gap: 8 }}>
                <Input type="number" value={budgetInput} onChange={(e) => setBudgetInput(e.target.value)} placeholder="e.g. 150" />
                <Button onClick={saveBudget}>Save</Button>
              </div>
            </FieldGroup>
          </Row2>
        </Card>
      )}

      {tab === 'Payment Methods' && (
        <Card>
          <CardTitle>Payment Methods</CardTitle>
          {paymentMethods.length === 0 ? (
            <EmptyState icon="mdi:credit-card-outline" title="No payment methods yet" />
          ) : (
            paymentMethods.map((pm) => (
              <PMRow key={pm.id}>
                <PMIcon color={pm.color}><Icon icon={pm.icon} /></PMIcon>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{pm.name}</div>
                  {pm.last4 && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>•••• {pm.last4}</div>}
                </div>
                <Button onClick={() => deletePaymentMethod(pm.id)} style={{ background: 'transparent', color: 'var(--danger-color)', border: '1px solid var(--danger-color)' }}>
                  Remove
                </Button>
              </PMRow>
            ))
          )}
          <Row2 style={{ marginTop: 16 }}>
            <FieldGroup>
              <Label>Name</Label>
              <Input value={pmName} onChange={(e) => setPmName(e.target.value)} placeholder="e.g. Chase Sapphire" />
            </FieldGroup>
            <FieldGroup>
              <Label>Last 4 digits (optional)</Label>
              <Input value={pmLast4} onChange={(e) => setPmLast4(e.target.value)} placeholder="1234" maxLength={4} />
            </FieldGroup>
          </Row2>
          <Button onClick={addPaymentMethod}><Icon icon="mdi:plus" /> Add Payment Method</Button>
        </Card>
      )}

      {tab === 'Email History' && (
        <Card>
          <CardTitle>Simulated Email Reminders</CardTitle>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: -8, marginBottom: 16 }}>
            No real emails are sent — this is a simulated log of the reminders that would go out for upcoming renewals.
          </p>
          {loadingHistory ? (
            <><RowSkeleton /><RowSkeleton /></>
          ) : emailHistory.length === 0 ? (
            <EmptyState icon="mdi:email-outline" title="No reminders sent yet" description="Reminders appear here as subscriptions approach renewal." />
          ) : (
            emailHistory.map((e) => (
              <EmailRow key={e.id}>
                <EmailSubject>{e.subject}</EmailSubject>
                <EmailMeta>To {e.emailTo} · {new Date(e.sentAt).toLocaleString()}</EmailMeta>
                <EmailBody>{e.body}</EmailBody>
              </EmailRow>
            ))
          )}
        </Card>
      )}
    </Page>
  );
}
