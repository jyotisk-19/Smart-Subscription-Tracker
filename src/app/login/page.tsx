'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styled, { keyframes } from 'styled-components';
import { Icon } from '@iconify-icon/react';

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

const glow = keyframes`
  0% { box-shadow: 0 0 5px rgba(3, 218, 198, 0.2); }
  50% { box-shadow: 0 0 15px rgba(3, 218, 198, 0.4); }
  100% { box-shadow: 0 0 5px rgba(3, 218, 198, 0.2); }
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
  -webkit-backdrop-filter: blur(10px);
  animation: ${fadeIn} 0.5s ease-out;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const LogoContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
`;

const AppTitle = styled.h1`
  font-family: var(--font-montserrat), sans-serif;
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
`;

const Form = styled.form`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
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
  letter-spacing: 0.5px;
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
  transition: all 0.3s ease;
  box-sizing: border-box;

  &:focus {
    border-color: #03DAC6;
    animation: ${glow} 2s infinite;
  }
`;

const OptionsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: -8px;
`;

const RememberLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #aaa;
  font-size: 0.82rem;
  cursor: pointer;

  input { accent-color: #03DAC6; width: 15px; height: 15px; }
`;

const ForgotLink = styled(Link)`
  color: #03DAC6;
  font-size: 0.82rem;
  text-decoration: none;
  &:hover { text-decoration: underline; }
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
  transition: all 0.3s ease;
  margin-top: 10px;

  &:hover {
    background: #03c4b2;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(3, 218, 198, 0.3);
  }

  &:disabled {
    background: #444;
    color: #888;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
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
    transition: color 0.2s;

    &:hover {
      color: #03c4b2;
      text-decoration: underline;
    }
  }
`;

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, rememberMe }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to log in');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <PageContainer>
      <Card>
        <LogoContainer>
          <AppTitle>Subscription Manager</AppTitle>
          <Subtitle>Log in to manage your subscriptions</Subtitle>
        </LogoContainer>

        {error && <ErrorMsg>{error}</ErrorMsg>}

        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Label htmlFor="username">Username or Email</Label>
            <Input
              id="username"
              type="text"
              placeholder="Enter your username or email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={isLoading}
            />
          </InputGroup>

          <InputGroup>
            <Label htmlFor="password">Password</Label>
            <div style={{ position: 'relative' }}>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
                style={{ paddingRight: 40 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#888', cursor: 'pointer' }}
              >
                <Icon icon={showPassword ? 'mdi:eye-off-outline' : 'mdi:eye-outline'} />
              </button>
            </div>
          </InputGroup>

          <OptionsRow>
            <RememberLabel>
              <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
              Remember me
            </RememberLabel>
            <ForgotLink href="/forgot-password">Forgot password?</ForgotLink>
          </OptionsRow>

          <Button type="submit" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Log In'}
          </Button>
        </Form>

        <BottomText>
          Don&apos;t have an account?
          <Link href="/register">Sign up</Link>
        </BottomText>
      </Card>
    </PageContainer>
  );
}
