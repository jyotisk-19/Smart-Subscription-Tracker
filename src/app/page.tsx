import Link from 'next/link';
import styled from 'styled-components';
import { Icon } from '@iconify-icon/react';

const Page = styled.div`
  min-height: 100vh;
  background: #050507;
  color: #fff;
  overflow-x: hidden;
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 6vw;
  max-width: 1400px;
  margin: 0 auto;
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 1.15rem;

  span { color: #03DAC6; }
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 28px;

  a { color: #a8a8b3; text-decoration: none; font-size: 0.9rem; }
  a:hover { color: #fff; }

  @media (max-width: 760px) {
    a.hide-mobile { display: none; }
  }
`;

const NavCTA = styled(Link)`
  padding: 9px 18px;
  background: #03DAC6;
  color: #041412;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.88rem;
  text-decoration: none;
`;

const Hero = styled.section`
  text-align: center;
  padding: 90px 6vw 60px;
  max-width: 900px;
  margin: 0 auto;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(3, 218, 198, 0.1);
  border: 1px solid rgba(3, 218, 198, 0.25);
  color: #03DAC6;
  font-size: 0.78rem;
  font-weight: 600;
  margin-bottom: 26px;
`;

const H1 = styled.h1`
  font-size: clamp(2.2rem, 5vw, 3.6rem);
  font-weight: 800;
  line-height: 1.1;
  margin: 0 0 20px;
  background: linear-gradient(180deg, #fff 0%, #b8b8c4 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
`;

const HeroSub = styled.p`
  font-size: 1.1rem;
  color: #9a9aa5;
  line-height: 1.6;
  margin: 0 0 34px;
`;

const HeroActions = styled.div`
  display: flex;
  justify-content: center;
  gap: 14px;
  flex-wrap: wrap;
`;

const PrimaryCTA = styled(Link)`
  padding: 14px 26px;
  background: #03DAC6;
  color: #041412;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.95rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
`;

const SecondaryCTA = styled(Link)`
  padding: 14px 26px;
  background: rgba(255,255,255,0.05);
  border: 1px solid #2a2a33;
  color: #fff;
  border-radius: 10px;
  font-weight: 600;
  font-size: 0.95rem;
  text-decoration: none;
`;

const PreviewWrap = styled.div`
  max-width: 1100px;
  margin: 50px auto 0;
  padding: 0 6vw;
`;

const PreviewCard = styled.div`
  background: linear-gradient(180deg, #14141a 0%, #0d0d10 100%);
  border: 1px solid #24242c;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 40px 100px rgba(0,0,0,0.5);
`;

const StatRow = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 700px) { grid-template-columns: repeat(2, 1fr); }
`;

const StatBox = styled.div`
  background: #16161c;
  border: 1px solid #24242c;
  border-radius: 12px;
  padding: 16px;
`;

const StatLabel = styled.div`
  color: #767680;
  font-size: 0.72rem;
  text-transform: uppercase;
  margin-bottom: 6px;
`;

const StatValue = styled.div`
  font-size: 1.3rem;
  font-weight: 700;
`;

const Section = styled.section`
  max-width: 1200px;
  margin: 110px auto 0;
  padding: 0 6vw;
`;

const SectionHead = styled.div`
  text-align: center;
  max-width: 640px;
  margin: 0 auto 50px;
`;

const SectionTitle = styled.h2`
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 700;
  margin: 0 0 12px;
`;

const SectionSub = styled.p`
  color: #9a9aa5;
  font-size: 1rem;
  line-height: 1.6;
`;

const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  @media (max-width: 900px) { grid-template-columns: repeat(2, 1fr); }
  @media (max-width: 560px) { grid-template-columns: 1fr; }
`;

const FeatureCard = styled.div`
  background: #101014;
  border: 1px solid #24242c;
  border-radius: 16px;
  padding: 26px;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &:hover { border-color: #03DAC6; transform: translateY(-3px); }
`;

const FeatureIcon = styled.div<{ color: string }>`
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) => p.color}18;
  color: ${(p) => p.color};
  font-size: 1.3rem;
  margin-bottom: 16px;
`;

const FeatureTitle = styled.h3`
  font-size: 1.02rem;
  font-weight: 700;
  margin: 0 0 8px;
`;

const FeatureDesc = styled.p`
  color: #8f8f99;
  font-size: 0.88rem;
  line-height: 1.55;
  margin: 0;
`;

const LogoStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 34px;
  color: #767680;
  font-size: 1.4rem;
`;

const CTASection = styled.section`
  max-width: 900px;
  margin: 120px auto 100px;
  padding: 0 6vw;
  text-align: center;
`;

const CTACard = styled.div`
  background: linear-gradient(135deg, rgba(3,218,198,0.12), rgba(3,218,198,0.02));
  border: 1px solid rgba(3,218,198,0.3);
  border-radius: 24px;
  padding: 60px 40px;
`;

const Footer = styled.footer`
  border-top: 1px solid #1c1c22;
  padding: 30px 6vw;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #767680;
  font-size: 0.82rem;
  flex-wrap: wrap;
  gap: 12px;
`;

const FEATURES = [
  { icon: 'mdi:view-dashboard-outline', color: '#03DAC6', title: 'Unified Dashboard', desc: 'KPI cards, spend trends, upcoming renewals, and activity — all in one glance.' },
  { icon: 'mdi:chart-donut', color: '#60a5fa', title: 'Interactive Analytics', desc: 'Line, bar, pie, and area charts to understand exactly where your money goes.' },
  { icon: 'mdi:calendar-month-outline', color: '#facc15', title: 'Color-Coded Calendar', desc: 'See every renewal laid out by category color, month by month.' },
  { icon: 'mdi:creation', color: '#b388ff', title: 'Smart Savings Tips', desc: 'Automatic duplicate detection and savings recommendations based on your usage.' },
  { icon: 'mdi:bell-outline', color: '#f472b6', title: 'Renewal Reminders', desc: 'A notification center plus simulated email reminders so nothing sneaks up on you.' },
  { icon: 'mdi:file-export-outline', color: '#22c55e', title: 'Import & Export', desc: 'Bring in subscriptions from CSV, and export to CSV, Excel, or PDF anytime.' },
];

export default function LandingPage() {
  return (
    <Page>
      <Nav>
        <Brand>
          <Icon icon="mdi:credit-card-clock-outline" style={{ color: '#03DAC6' }} />
          Sub<span>scription</span>
        </Brand>
        <NavLinks>
          <Link href="#features" className="hide-mobile">Features</Link>
          <Link href="/login">Log in</Link>
          <NavCTA href="/register">Get started</NavCTA>
        </NavLinks>
      </Nav>

      <Hero>
        <Eyebrow><Icon icon="mdi:sparkles-outline" /> Subscription tracking, reimagined</Eyebrow>
        <H1>Every subscription. One clear view.</H1>
        <HeroSub>
          Track spend, catch renewals before they hit your card, and find savings automatically —
          with a dashboard built for clarity, not clutter.
        </HeroSub>
        <HeroActions>
          <PrimaryCTA href="/register">Get started free <Icon icon="mdi:arrow-right" /></PrimaryCTA>
          <SecondaryCTA href="/login">Log in</SecondaryCTA>
        </HeroActions>
      </Hero>

      <PreviewWrap>
        <PreviewCard>
          <StatRow>
            <StatBox><StatLabel>Monthly Spend</StatLabel><StatValue>$187.42</StatValue></StatBox>
            <StatBox><StatLabel>Annual Spend</StatLabel><StatValue>$2,249.04</StatValue></StatBox>
            <StatBox><StatLabel>Active Subs</StatLabel><StatValue>14</StatValue></StatBox>
            <StatBox><StatLabel>Avg / Sub</StatLabel><StatValue>$13.39</StatValue></StatBox>
          </StatRow>
          <div style={{ color: '#767680', fontSize: '0.82rem', textAlign: 'center', padding: '20px 0' }}>
            Your dashboard — KPI cards, charts, renewals, and activity, redesigned for clarity.
          </div>
        </PreviewCard>
      </PreviewWrap>

      <Section id="features">
        <SectionHead>
          <SectionTitle>Everything you need, nothing you don't</SectionTitle>
          <SectionSub>Built with the same design principles as the tools you already love.</SectionSub>
        </SectionHead>
        <FeatureGrid>
          {FEATURES.map((f) => (
            <FeatureCard key={f.title}>
              <FeatureIcon color={f.color}><Icon icon={f.icon} /></FeatureIcon>
              <FeatureTitle>{f.title}</FeatureTitle>
              <FeatureDesc>{f.desc}</FeatureDesc>
            </FeatureCard>
          ))}
        </FeatureGrid>
      </Section>

      <Section>
        <SectionHead>
          <SectionSub style={{ marginBottom: 0 }}>Inspired by the craft of Stripe, Vercel, Notion, and Linear</SectionSub>
        </SectionHead>
        <LogoStrip>
          <Icon icon="simple-icons:stripe" />
          <Icon icon="simple-icons:vercel" />
          <Icon icon="simple-icons:notion" />
          <Icon icon="simple-icons:linear" />
        </LogoStrip>
      </Section>

      <CTASection>
        <CTACard>
          <SectionTitle>Ready to see where your money goes?</SectionTitle>
          <SectionSub style={{ marginBottom: 30 }}>Set up your first subscription in under a minute.</SectionSub>
          <PrimaryCTA href="/register">Create your free account <Icon icon="mdi:arrow-right" /></PrimaryCTA>
        </CTACard>
      </CTASection>

      <Footer>
        <Brand style={{ fontSize: '0.95rem' }}>
          <Icon icon="mdi:credit-card-clock-outline" style={{ color: '#03DAC6' }} />
          Sub<span>scription</span> Manager
        </Brand>
        <div>© {new Date().getFullYear()} Subscription Manager. All rights reserved.</div>
      </Footer>
    </Page>
  );
}
