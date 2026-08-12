'use client';

import styled, { keyframes } from 'styled-components';

const shimmer = keyframes`
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
`;

export const SkeletonBase = styled.div<{ width?: string; height?: string; radius?: string }>`
  width: ${(p) => p.width || '100%'};
  height: ${(p) => p.height || '16px'};
  border-radius: ${(p) => p.radius || '6px'};
  background: linear-gradient(
    90deg,
    var(--border-color) 0%,
    rgba(255, 255, 255, 0.08) 50%,
    var(--border-color) 100%
  );
  background-size: 800px 100%;
  animation: ${shimmer} 1.4s ease-in-out infinite;
`;

export const SkeletonCard = styled.div`
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export function KpiCardSkeleton() {
  return (
    <SkeletonCard>
      <SkeletonBase width="40px" height="40px" radius="10px" />
      <SkeletonBase width="60%" height="12px" />
      <SkeletonBase width="40%" height="22px" />
    </SkeletonCard>
  );
}

export function RowSkeleton() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '14px 0' }}>
      <SkeletonBase width="36px" height="36px" radius="8px" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <SkeletonBase width="40%" height="14px" />
        <SkeletonBase width="25%" height="10px" />
      </div>
      <SkeletonBase width="60px" height="14px" />
    </div>
  );
}

export function ChartSkeleton({ height = '280px' }: { height?: string }) {
  return <SkeletonBase width="100%" height={height} radius="var(--radius-md)" />;
}
