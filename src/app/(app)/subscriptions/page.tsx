'use client';

import { useEffect, useMemo, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import ServiceIcon from '@/components/ui/ServiceIcon';
import EmptyState from '@/components/ui/EmptyState';
import { RowSkeleton } from '@/components/ui/Skeleton';
import SubscriptionModal from '@/components/SubscriptionModal';
import { Subscription, Category } from '@/types';
import { exportToCSV, exportToExcel, exportToPDF, parseSubscriptionsCSV } from '@/lib/exportImport';
import { useThemeConfig } from '@/lib/ThemeContext';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 1360px;
  margin: 0 auto;
  @media (max-width: 640px) { padding: 20px 16px 40px; }
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
`;

const Title = styled.h1`
  font-size: 1.6rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-color);
`;

const Actions = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
`;

const Button = styled.button<{ primary?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  border: 1px solid ${(p) => (p.primary ? 'transparent' : 'var(--border-color)')};
  background: ${(p) => (p.primary ? 'var(--primary-color)' : 'var(--surface-color)')};
  color: ${(p) => (p.primary ? '#041412' : 'var(--text-color)')};
  transition: transform 0.15s ease;
  &:hover { transform: translateY(-1px); }
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const Toolbar = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  align-items: center;
`;

const SearchBox = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 9px 14px;
  flex: 1;
  min-width: 220px;

  input {
    border: none;
    background: none;
    outline: none;
    color: var(--text-color);
    font-size: 0.88rem;
    width: 100%;
  }
`;

const Select = styled.select`
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-color);
  font-size: 0.85rem;
`;

const Table = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  overflow: hidden;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 2.5fr 1.2fr 1fr 1fr 0.8fr auto;
  align-items: center;
  gap: 12px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }

  @media (max-width: 800px) {
    grid-template-columns: 1fr auto;
  }
`;

const HeaderRow = styled(Row)`
  color: var(--text-muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  font-weight: 600;
  @media (max-width: 800px) { display: none; }
`;

const NameCell = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: var(--text-color);
  font-weight: 600;
  font-size: 0.92rem;
`;

const Muted = styled.span`
  color: var(--text-muted);
  font-size: 0.85rem;
`;

const CategoryBadge = styled.span<{ color: string }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${(p) => p.color}18;
  color: ${(p) => p.color};
  width: fit-content;
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: capitalize;
  color: ${(p) => (p.status === 'active' ? 'var(--success-color)' : p.status === 'paused' ? 'var(--warning-color)' : 'var(--danger-color)')};
  background: ${(p) => (p.status === 'active' ? 'rgba(34,197,94,0.12)' : p.status === 'paused' ? 'rgba(250,204,21,0.12)' : 'rgba(207,102,121,0.12)')};
  width: fit-content;
`;

const RowActions = styled.div`
  display: flex;
  gap: 6px;
  justify-content: flex-end;
`;

const IconBtn = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-color);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover { color: var(--primary-color); border-color: var(--primary-color); }
`;

function SubscriptionsPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { config } = useThemeConfig();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueDate');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | undefined>(undefined);
  const [importing, setImporting] = useState(false);

  const currencySymbol = config.showCurrencySymbol === false ? '' : '$';

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch('/api/subscriptions').then((r) => (r.ok ? r.json() : [])),
      fetch('/api/categories').then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([subs, cats]) => {
        setSubscriptions(subs);
        setCategories(cats);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditing(undefined);
      setModalOpen(true);
      router.replace('/subscriptions');
    }
  }, [searchParams, router]);

  const filtered = useMemo(() => {
    let list = [...subscriptions];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || (s.tags || []).some((t) => t.toLowerCase().includes(q)));
    }
    if (categoryFilter !== 'all') {
      list = list.filter((s) => String(s.categoryId || 'none') === categoryFilter);
    }
    if (statusFilter !== 'all') {
      list = list.filter((s) => (s.status || 'active') === statusFilter);
    }
    list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'amount') return b.amount - a.amount;
      if (sortBy === 'dueDate') return new Date(a.dueDate || a.due_date || 0).getTime() - new Date(b.dueDate || b.due_date || 0).getTime();
      return 0;
    });
    return list;
  }, [subscriptions, search, categoryFilter, statusFilter, sortBy]);

  const handleSave = async (subscription: Subscription) => {
    const method = subscription.id ? 'PUT' : 'POST';
    const url = subscription.id ? `/api/subscriptions/${subscription.id}` : '/api/subscriptions';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(subscription) });
    load();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this subscription?')) return;
    await fetch(`/api/subscriptions/${id}`, { method: 'DELETE' });
    load();
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const rows = await parseSubscriptionsCSV(file);
      const res = await fetch('/api/subscriptions/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscriptions: rows }),
      });
      const data = await res.json();
      alert(`Imported ${data.imported} subscription(s).${data.errors?.length ? `\n${data.errors.length} row(s) had issues.` : ''}`);
      load();
    } catch (err) {
      alert('Failed to parse CSV file. Please check the format and try again.');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <Page>
      <PageHeader>
        <Title>Subscriptions</Title>
        <Actions>
          <Button onClick={() => exportToCSV(subscriptions)}><Icon icon="mdi:file-delimited-outline" /> CSV</Button>
          <Button onClick={() => exportToExcel(subscriptions)}><Icon icon="mdi:file-excel-outline" /> Excel</Button>
          <Button onClick={() => exportToPDF(subscriptions)}><Icon icon="mdi:file-pdf-box" /> PDF</Button>
          <Button as="label">
            <Icon icon="mdi:file-upload-outline" /> {importing ? 'Importing…' : 'Import CSV'}
            <HiddenFileInput type="file" accept=".csv" onChange={handleImport} />
          </Button>
          <Button primary onClick={() => { setEditing(undefined); setModalOpen(true); }}>
            <Icon icon="mdi:plus" /> Add Subscription
          </Button>
        </Actions>
      </PageHeader>

      <Toolbar>
        <SearchBox>
          <Icon icon="mdi:magnify" style={{ color: 'var(--text-muted)' }} />
          <input placeholder="Search subscriptions or tags..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </SearchBox>
        <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">All Categories</option>
          <option value="none">Uncategorized</option>
          {categories.map((c) => <option key={c.id} value={String(c.id)}>{c.name}</option>)}
        </Select>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="cancelled">Cancelled</option>
        </Select>
        <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="dueDate">Sort: Renewal Date</option>
          <option value="name">Sort: Name</option>
          <option value="amount">Sort: Amount</option>
        </Select>
      </Toolbar>

      <Table>
        <HeaderRow>
          <span>Name</span>
          <span>Category</span>
          <span>Renews</span>
          <span>Amount</span>
          <span>Status</span>
          <span />
        </HeaderRow>
        {loading ? (
          <div style={{ padding: '0 20px' }}><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="mdi:credit-card-off-outline"
            title={subscriptions.length === 0 ? 'No subscriptions yet' : 'No matches'}
            description={subscriptions.length === 0 ? 'Add your first subscription to start tracking your spending.' : 'Try adjusting your search or filters.'}
            actionLabel={subscriptions.length === 0 ? 'Add Subscription' : undefined}
            onAction={subscriptions.length === 0 ? () => setModalOpen(true) : undefined}
          />
        ) : (
          filtered.map((s) => (
            <Row key={s.id}>
              <NameCell href={`/subscriptions/${s.id}`}>
                <ServiceIcon icon={s.icon} color={s.color} size={34} />
                {s.name}
              </NameCell>
              <div>
                {s.category ? (
                  <CategoryBadge color={s.category.color}>
                    <Icon icon={s.category.icon} /> {s.category.name}
                  </CategoryBadge>
                ) : <Muted>—</Muted>}
              </div>
              <Muted>{new Date(s.dueDate || s.due_date || '').toLocaleDateString()}</Muted>
              <span style={{ fontWeight: 600 }}>{currencySymbol}{s.amount.toFixed(2)}</span>
              <div><StatusBadge status={s.status || 'active'}>{s.status || 'active'}</StatusBadge></div>
              <RowActions>
                <IconBtn onClick={() => { setEditing(s); setModalOpen(true); }} title="Edit"><Icon icon="mdi:pencil-outline" /></IconBtn>
                <IconBtn onClick={() => s.id && handleDelete(s.id)} title="Delete"><Icon icon="mdi:trash-can-outline" /></IconBtn>
              </RowActions>
            </Row>
          ))
        )}
      </Table>

      {modalOpen && (
        <SubscriptionModal
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          selectedSubscription={editing}
          defaultCurrency={config.currency}
        />
      )}
    </Page>
  );
}

export default function SubscriptionsPage() {
  return (
    <Suspense fallback={null}>
      <SubscriptionsPageInner />
    </Suspense>
  );
}
