'use client';

import { useState } from 'react';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';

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
  margin-bottom: 5px;
  text-align: center;
`;

const Subtitle = styled.p`
  color: #888;
  font-size: 0.88rem;
  text-align: center;
  margin-bottom: 26px;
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
`;

const BottomText = styled.p`
  color: #888;
  font-size: 0.85rem;
  margin-top: 22px;
  text-align: center;

  a { color: #03DAC6; text-decoration: none; margin-left: 5px; &:hover { text-decoration: underline; } }
`;

export default function ForgotPasswordPage() {
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; devResetLink?: string } | null>(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');
      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageContainer>
      <Card>
        <AppTitle>Reset your password</AppTitle>
        <Subtitle>Enter your username or email and we'll simulate sending a reset link.</Subtitle>

        {error && <Message error style={{ marginBottom: 16 }}>{error}</Message>}
        {result && (
          <Message style={{ marginBottom: 16 }}>
            {result.message}
            {result.devResetLink && (
              <>
                <br /><br />
                <Link href={result.devResetLink} style={{ color: '#03DAC6', fontWeight: 600 }}>
                  Open simulated reset link →
                </Link>
              </>
            )}
          </Message>
        )}

        <Form onSubmit={handleSubmit}>
          <Input
            type="text"
            placeholder="Username or email"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required
            disabled={loading}
          />
          <Button type="submit" disabled={loading}>{loading ? 'Sending...' : 'Send Reset Link'}</Button>
        </Form>

        <BottomText>
          Remembered your password?
          <Link href="/login">Log in</Link>
        </BottomText>
      </Card>
    </PageContainer>
  );
}
