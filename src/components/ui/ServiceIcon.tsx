'use client';

import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import { FALLBACK_COLOR, FALLBACK_ICON } from '@/lib/serviceIcons';

const Wrapper = styled.div<{ color: string; size: number }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: ${(p) => p.size}px;
  height: ${(p) => p.size}px;
  min-width: ${(p) => p.size}px;
  border-radius: ${(p) => Math.max(8, p.size / 3.4)}px;
  background: ${(p) => p.color}18;
  border: 1px solid ${(p) => p.color}35;
  color: ${(p) => p.color};
  font-size: ${(p) => p.size * 0.5}px;
`;

interface ServiceIconProps {
  icon?: string;
  color?: string;
  size?: number;
}

export default function ServiceIcon({ icon, color, size = 36 }: ServiceIconProps) {
  return (
    <Wrapper color={color || FALLBACK_COLOR} size={size}>
      <Icon icon={icon || FALLBACK_ICON} />
    </Wrapper>
  );
}
