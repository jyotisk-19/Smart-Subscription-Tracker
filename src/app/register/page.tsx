'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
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
  max-width: 440px;
  background: rgba(26, 26, 26, 0.85);
  border: 1px solid #333;
  border-radius: 12px;
  padding: 40px;
  box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.37);
  backdrop-filter: blur(10px);
  animation: ${fadeIn} 0.5s ease-out;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const AppTitle = styled.h1`
  color: #fff;
  font-size: 1.8rem;
  font-weight: 700;
  margin-bottom: 5px;
  text-align: center;
`;

const Subtitle = styled.p`
  color: #888;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 30px;
`;

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

const Label = styled.label`
  color: #ccc;
  font-size: 0.85rem;
  font-weight: 500;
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
  transition: border-color 0.2s ease;
  &:focus { border-color: #03DAC6; }
`;

const StrengthTrack = styled.div`
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: #2a2a33;
  overflow: hidden;
  margin-top: 4px;
`;

const StrengthFill = styled.div<{ pct: number; color: string }>`
  height: 100%;
  width: ${(p) => p.pct}%;
  background: ${(p) => p.color};
  transition: width 0.25s ease, background 0.25s ease;
`;

const StrengthLabel = styled.div<{ color: string }>`
  font-size: 0.75rem;
  color: ${(p) => p.color};
  font-weight: 600;
  margin-top: 4px;
`;

const IssuesList = styled.ul`
  margin: 6px 0 0;
  padding-left: 18px;
  color: #888;
  font-size: 0.75rem;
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
  margin-top: 6px;
  transition: all 0.3s ease;

  &:hover { background: #03c4b2; transform: translateY(-1px); }
  &:disabled { background: #444; color: #888; cursor: not-allowed; transform: none; }
`;

const ErrorMsg = styled.div`
  color: #cf6679;
  background: rgba(207, 102, 121, 0.1);
  border: 1px solid rgba(207, 102, 121, 0.3);
  padding: 10px 14px;
  border-radius: 6px;
  font-size: 0.85rem;
  width: 100%;
  text-align: center;
  box-sizing: border-box;
`;

const BottomText = styled.p`
  color: #888;
  font-size: 0.85rem;
  margin-top: 25px;
  text-align: center;

  a {
    color: #03DAC6;
    text-decoration: none;
    font-weight: 500;
    margin-left: 5px;
    &:hover { text-decoration: underline; }
  }
`;

export default function RegisterPage() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const strengthPct = (strength.score / 4) * 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!strength.valid) {
      setError(`Password too weak. Missing: ${strength.issues.join(', ')}`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to register');

      router.push('/login');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer>
      <Card>
        <AppTitle>Create your account</AppTitle>
        <Subtitle>Start tracking every subscription in one place</Subtitle>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="username">Username</Label>
            <Input id="username" type="text" placeholder="Choose a username" value={username} onChange={(e) => setUsername(e.target.value)} required disabled={isLoading} />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="email">Email (optional, used for reminders)</Label>
            <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="Create a password" value={password} onChange={(e) => setPassword(e.target.value)} required disabled={isLoading} />
            {password.length > 0 && (
              <>
                <StrengthTrack><StrengthFill pct={strengthPct} color={strength.color} /></StrengthTrack>
                <StrengthLabel color={strength.color}>{strength.label}</StrengthLabel>
                {strength.issues.length > 0 && (
                  <IssuesList>
                    {strength.issues.map((issue) => <li key={issue}>{issue}</li>)}
                  </IssuesList>
                )}
              </>
            )}
          </InputGroup>

          <InputGroup>
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input id="confirmPassword" type="password" placeholder="Re-enter your password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required disabled={isLoading} />
          </InputGroup>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Creating account...' : 'Sign Up'}
          </Button>
        </Form>

        <BottomText>
          Already have an account?
          <Link href="/login">Log in</Link>
        </BottomText>
      </Card>
    </PageContainer>
  );
}
