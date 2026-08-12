'use client';

import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 60px 24px;
  gap: 14px;
  color: var(--text-muted);
`;

const IconCircle = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary-soft);
  color: var(--primary-color);
  font-size: 2rem;
  margin-bottom: 6px;
`;

const Title = styled.h3`
  color: var(--text-color);
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

const Description = styled.p`
  max-width: 380px;
  font-size: 0.9rem;
  margin: 0;
  line-height: 1.5;
`;

const ActionButton = styled.button`
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary-color);
  color: #041412;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(3, 218, 198, 0.25);
  }
`;

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({ icon = 'mdi:tray-outline', title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Wrapper>
      <IconCircle>
        <Icon icon={icon} />
      </IconCircle>
      <Title>{title}</Title>
      {description && <Description>{description}</Description>}
      {actionLabel && onAction && (
        <ActionButton onClick={onAction}>
          <Icon icon="mdi:plus" />
          {actionLabel}
        </ActionButton>
      )}
    </Wrapper>
  );
}
