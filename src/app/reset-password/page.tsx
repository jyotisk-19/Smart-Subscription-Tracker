'use client';

import { Suspense, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';
import { evaluatePasswordStrength } from '@/lib/passwordPolicy';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const PageContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #080808;
  background-image: url('https://www.transparenttextures.com/patterns/cartographer.png');
  background-repeat: repeat;
  background-size: 300px 300px;
  padding: 20px;
`;

const Card = styled.div`
  width: 100%;
  max-width: 420px;
  background: rgba(26, 26, 26, 0.85);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  backdrop-filter: blur(10px);
  animation: ${fadeIn} 0.5s ease-out;
`;

const AppTitle = styled.h1`
  color: #fff;
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 20px;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  background: #121212;
  border: 1px solid #333;
  border-radius: 6px;
  color: #fff;
  font-size: 0.95rem;
  outline: none;
  box-sizing: border-box;
  &:focus { border-color: #03DAC6; }
`;

const StrengthTrack = styled.div`
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: #2a2a33;
  overflow: hidden;
`;

const StrengthFill = styled.div<{ pct: number; color: string }>`
  height: 100%;
  width: ${(p) => p.pct}%;
  background: ${(p) => p.color};
  transition: width 0.25s ease;
`;

const Button = styled.button`
  width: 100%;
  padding: 14px;
  background: #03DAC6;
  border: none;
  border-radius: 6px;
  color: #080808;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  &:disabled { background: #444; color: #888; cursor: not-allowed; }
`;

const Message = styled.div<{ error?: boolean }>`
  padding: 12px 14px;
  border-radius: 6px;
  font-size: 0.85rem;
  text-align: center;
  color: ${(p) => (p.error ? '#cf6679' : '#03DAC6')};
  background: ${(p) => (p.error ? 'rgba(207, 102, 121, 0.1)' : 'rgba(3, 218, 198, 0.1)')};
  border: 1px solid ${(p) => (p.error ? 'rgba(207, 102, 121, 0.3)' : 'rgba(3, 218, 198, 0.3)')};
  margin-bottom: 16px;
`;

const BottomText = styled.p`
  color: #888;
  font-size: 0.85rem;
  margin-top: 22px;
  text-align: center;
  a { color: #03DAC6; text-decoration: none; margin-left: 5px; &:hover { text-decoration: underline; } }
`;

function ResetPasswordInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reset password');
      setSuccess(true);
      setTimeout(() => router.push('/login'), 1800);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer>
      <Card>
        <AppTitle>Set a new password</AppTitle>
        {error && <Message error>{error}</Message>}
        {success && <Message>Password updated! Redirecting to login...</Message>}
        {!success && (
          <Form onSubmit={handleSubmit}>
            <Input type="password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={loading} />
            {password.length > 0 && <StrengthTrack><StrengthFill pct={(strength.score / 4) * 100} color={strength.color} /></StrengthTrack>}
            <Input type="password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required disabled={loading} />
            <Button type="submit" disabled={loading || !token}>{loading ? 'Updating...' : 'Update Password'}</Button>
          </Form>
        )}
        <BottomText>Back to <Link href="/login">Log in</Link></BottomText>
      </Card>
    </PageContainer>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordInner />
    </Suspense>
  );
}
