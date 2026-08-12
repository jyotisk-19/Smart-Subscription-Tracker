'use client';

import { ReactNode, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';
import { ThemeProvider, useThemeConfig } from '@/lib/ThemeContext';
import NotificationBell from '@/components/NotificationBell';

const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  background: var(--background-color);
`;

const Sidebar = styled.aside<{ open: boolean }>`
  width: var(--sidebar-width);
  background: var(--surface-color);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 100;
  transition: transform 0.25s ease;

  @media (max-width: 900px) {
    transform: translateX(${(p) => (p.open ? '0' : '-100%')});
    box-shadow: ${(p) => (p.open ? '0 0 40px rgba(0,0,0,0.4)' : 'none')};
  }
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 20px 10px;
  text-decoration: none;
  color: var(--text-color);
  font-weight: 700;
  font-size: 1.1rem;

  span.dot {
    color: var(--primary-color);
  }
`;

const NavSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-bottom: 18px;
`;

const NavLabel = styled.div`
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  padding: 10px 12px 6px;
`;

const NavItem = styled(Link)<{ active: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  text-decoration: none;
  font-size: 0.88rem;
  font-weight: 500;
  color: ${(p) => (p.active ? 'var(--primary-color)' : 'var(--text-color)')};
  background: ${(p) => (p.active ? 'var(--primary-soft)' : 'transparent')};
  transition: background 0.15s ease;

  &:hover {
    background: var(--primary-soft);
  }

  svg, iconify-icon {
    font-size: 1.15rem;
  }
`;

const Topbar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 28px;
  border-bottom: 1px solid var(--border-color);
  background: var(--background-color);
  position: sticky;
  top: 0;
  z-index: 40;
`;

const MobileMenuButton = styled.button`
  display: none;
  background: var(--surface-color);
  border: 1px solid var(--border-color);
  color: var(--text-color);
  width: 38px;
  height: 38px;
  border-radius: 8px;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media (max-width: 900px) {
    display: flex;
  }
`;

const TopbarActions = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const IconAction = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--surface-color);
  color: var(--text-color);
  cursor: pointer;
  font-size: 1.1rem;
  transition: all 0.2s ease;

  &:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
  }
`;

const ProfileWrapper = styled.div`
  position: relative;
`;

const Avatar = styled.button`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--border-color);
  background: var(--primary-soft);
  color: var(--primary-color);
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

const ProfileMenu = styled.div`
  position: absolute;
  top: 50px;
  right: 0;
  width: 200px;
  background: var(--surface-elevated);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  padding: 8px;
  z-index: 50;
`;

const ProfileMenuItem = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 10px 12px;
  background: none;
  border: none;
  border-radius: 8px;
  color: var(--text-color);
  font-size: 0.85rem;
  cursor: pointer;
  text-align: left;

  &:hover {
    background: var(--primary-soft);
  }
`;

const Main = styled.main`
  flex: 1;
  margin-left: var(--sidebar-width);
  min-height: 100vh;

  @media (max-width: 900px) {
    margin-left: 0;
  }
`;

const Overlay = styled.div<{ show: boolean }>`
  display: ${(p) => (p.show ? 'block' : 'none')};
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 90;

  @media (min-width: 901px) {
    display: none;
  }
`;

const NAV_ITEMS = [
  { section: 'Overview', items: [
    { href: '/dashboard', label: 'Dashboard', icon: 'mdi:view-dashboard-outline' },
    { href: '/analytics', label: 'Analytics', icon: 'mdi:chart-line' },
  ]},
  { section: 'Manage', items: [
    { href: '/subscriptions', label: 'Subscriptions', icon: 'mdi:credit-card-multiple-outline' },
    { href: '/calendar', label: 'Calendar', icon: 'mdi:calendar-month-outline' },
    { href: '/categories', label: 'Categories', icon: 'mdi:shape-outline' },
  ]},
  { section: 'Account', items: [
    { href: '/notifications', label: 'Notifications', icon: 'mdi:bell-outline' },
    { href: '/settings', label: 'Settings', icon: 'mdi:cog-outline' },
  ]},
];

function ShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useThemeConfig();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profile, setProfile] = useState<{ name?: string; username?: string; avatar?: string } | null>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setProfile(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    document.cookie = 'token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
    window.location.href = '/login';
  };

  const initials = (profile?.name || profile?.username || '?').slice(0, 1).toUpperCase();

  return (
    <Shell>
      <Overlay show={mobileOpen} onClick={() => setMobileOpen(false)} />
      <Sidebar open={mobileOpen}>
        <Brand href="/dashboard">
          <Icon icon="mdi:credit-card-clock-outline" style={{ color: 'var(--primary-color)' }} />
          Sub<span className="dot">scription</span>
        </Brand>

        {NAV_ITEMS.map((group) => (
          <NavSection key={group.section}>
            <NavLabel>{group.section}</NavLabel>
            {group.items.map((item) => (
              <NavItem key={item.href} href={item.href} active={pathname === item.href}>
                <Icon icon={item.icon} />
                {item.label}
              </NavItem>
            ))}
          </NavSection>
        ))}
      </Sidebar>

      <Main>
        <Topbar>
          <MobileMenuButton onClick={() => setMobileOpen((o) => !o)}>
            <Icon icon="mdi:menu" />
          </MobileMenuButton>
          <div />
          <TopbarActions>
            <IconAction onClick={toggleTheme} title="Toggle theme">
              <Icon icon={theme === 'dark' ? 'mdi:weather-sunny' : 'mdi:weather-night'} />
            </IconAction>
            <NotificationBell />
            <ProfileWrapper ref={profileRef}>
              <Avatar onClick={() => setProfileOpen((o) => !o)}>
                {profile?.avatar ? <img src={profile.avatar} alt="avatar" /> : initials}
              </Avatar>
              {profileOpen && (
                <ProfileMenu>
                  <ProfileMenuItem onClick={() => { setProfileOpen(false); router.push('/settings'); }}>
                    <Icon icon="mdi:account-outline" /> Profile & Settings
                  </ProfileMenuItem>
                  <ProfileMenuItem onClick={handleLogout} style={{ color: 'var(--danger-color)' }}>
                    <Icon icon="mdi:logout" /> Log out
                  </ProfileMenuItem>
                </ProfileMenu>
              )}
            </ProfileWrapper>
          </TopbarActions>
        </Topbar>
        {children}
      </Main>
    </Shell>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <ShellInner>{children}</ShellInner>
    </ThemeProvider>
  );
}
