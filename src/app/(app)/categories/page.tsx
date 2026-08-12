'use client';

import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import { Category } from '@/types';
import EmptyState from '@/components/ui/EmptyState';
import { RowSkeleton } from '@/components/ui/Skeleton';

const Page = styled.div`
  padding: 28px 32px 60px;
  max-width: 900px;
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

const Button = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary-color);
  color: #041412;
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

const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
  &:last-child { border-bottom: none; }
`;

const IconCircle = styled.div<{ color: string }>`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.color}18;
  color: ${(p) => p.color};
`;

const Name = styled.span`
  flex: 1;
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--text-color);
`;

const Default = styled.span`
  font-size: 0.72rem;
  color: var(--text-muted);
  padding: 3px 8px;
  border-radius: 999px;
  background: var(--border-color);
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
  &:hover { color: var(--danger-color); border-color: var(--danger-color); }
`;

const FormRow = styled.div`
  display: flex;
  gap: 10px;
  padding: 16px 20px;
  border-top: 1px dashed var(--border-color);
  flex-wrap: wrap;
`;

const Input = styled.input`
  flex: 1;
  min-width: 140px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-color);
  font-size: 0.85rem;
`;

const ColorInput = styled.input`
  width: 44px;
  height: 38px;
  padding: 2px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
`;

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('mdi:shape-outline');
  const [color, setColor] = useState('#03DAC6');

  const load = () => {
    setLoading(true);
    fetch('/api/categories').then((r) => (r.ok ? r.json() : [])).then(setCategories).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, icon, color }),
    });
    setName('');
    load();
  };

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (!confirm('Delete this category? Subscriptions using it will become uncategorized.')) return;
    await fetch(`/api/categories/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <Page>
      <PageHeader>
        <Title>Categories</Title>
      </PageHeader>

      <Card>
        {loading ? (
          <div style={{ padding: '0 20px' }}><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
        ) : categories.length === 0 ? (
          <EmptyState icon="mdi:shape-outline" title="No categories yet" />
        ) : (
          categories.map((c: any) => (
            <Row key={c.id}>
              <IconCircle color={c.color}><Icon icon={c.icon} /></IconCircle>
              <Name>{c.name}</Name>
              <Default>{c.user_id ? 'Custom' : 'Default'}</Default>
              {c.user_id && (
                <IconBtn onClick={() => handleDelete(c.id)}><Icon icon="mdi:trash-can-outline" /></IconBtn>
              )}
            </Row>
          ))
        )}
        <FormRow>
          <Input placeholder="New category name" value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Iconify icon (e.g. mdi:tag-outline)" value={icon} onChange={(e) => setIcon(e.target.value)} />
          <ColorInput type="color" value={color} onChange={(e) => setColor(e.target.value)} />
          <Button onClick={handleAdd}><Icon icon="mdi:plus" /> Add</Button>
        </FormRow>
      </Card>
    </Page>
  );
}
