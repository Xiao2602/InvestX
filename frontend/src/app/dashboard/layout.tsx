'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  LineChart, 
  Trophy, 
  Wallet,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  Settings
} from 'lucide-react';
import styles from './dashboard.module.css';
import apiClient from '@/lib/api.client';
import { MarketProvider, useMarket } from '@/context/MarketContext';
import { Search } from 'lucide-react';
import { AlertNotifier } from '@/components/ui/AlertNotifier';
import { convertUsdToCurrency, getCurrencySymbol, formatCurrency } from '@/lib/currency';

function DashboardHeader({ user, profile }: { user: any, profile: any }) {
  const { activeSymbol, setActiveSymbol, price, direction } = useMarket();
  const [input, setInput] = useState(activeSymbol);
  const [prevCash, setPrevCash] = useState<number | null>(null);
  const [flash, setFlash] = useState<'green' | 'red' | null>(null);
  const [diffAmount, setDiffAmount] = useState<number | null>(null);
  const [diffKey, setDiffKey] = useState(0);

  useEffect(() => {
    if (user?.cashBalance !== undefined) {
      const currentCash = Number(user.cashBalance);
      if (prevCash !== null && currentCash !== prevCash) {
        const diff = currentCash - prevCash;
        if (currentCash > prevCash) {
          setFlash('green');
        } else {
          setFlash('red');
        }
        setDiffAmount(diff);
        setDiffKey(k => k + 1);
        const timer = setTimeout(() => {
          setFlash(null);
          setDiffAmount(null);
        }, 2000);
        setPrevCash(currentCash);
        return () => clearTimeout(timer);
      } else if (prevCash === null) {
        setPrevCash(currentCash);
      }
    }
  }, [user?.cashBalance, prevCash]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) setActiveSymbol(input.toUpperCase());
  };

  const getPriceColor = () => {
    if (direction === 'up') return 'var(--accent-success)';
    if (direction === 'down') return 'var(--accent-danger)';
    return 'var(--text-primary)';
  };

  const currencySymbol = getCurrencySymbol(profile?.preferredCurrency || 'USD');

  const displayPrice = price !== null
    ? convertUsdToCurrency(price, profile?.preferredCurrency || 'USD')
    : null;

  return (
    <header className={styles.header}>
      {/* Central Search Bar */}
      <div className={styles.headerSearch}>
        <form onSubmit={handleSearch} className={styles.searchForm}>
          <Search size={16} className={styles.searchIcon} />
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search symbol..."
            className={styles.headerInput}
          />
        </form>
        {displayPrice !== null && (
          <div className={styles.headerPrice} style={{ color: getPriceColor() }}>
            {formatCurrency(displayPrice, profile?.preferredCurrency || 'USD')}
          </div>
        )}
      </div>

      <div className={styles.userBadge}>
        {profile?.avatarUrl ? (
          <img src={profile.avatarUrl} alt="Avatar" className={styles.userAvatarImage} />
        ) : (
          <div className={styles.userAvatar}>{profile?.username ? profile.username[0].toUpperCase() : 'U'}</div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{profile?.username || 'User'}</span>
          <span style={{ position: 'relative' }} className={flash === 'green' ? styles.flashGreen : flash === 'red' ? styles.flashRed : ''}>
            Capital: {formatCurrency(Number(user?.cashBalance) || 100000, profile?.preferredCurrency || 'USD')}
            {diffAmount !== null && (
              <span
                key={diffKey}
                className={diffAmount > 0 ? styles.diffNoteGreen : styles.diffNoteRed}
              >
                {diffAmount > 0 ? '+' : '-'}{formatCurrency(Math.abs(diffAmount), profile?.preferredCurrency || 'USD')}
              </span>
            )}
          </span>
        </div>
      </div>
    </header>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [portfolioRes, profileRes] = await Promise.all([
          apiClient.get('/portfolio/dashboard'),
          apiClient.get('/user/profile')
        ]);
        
        setUser(portfolioRes.data);
        setProfile(profileRes.data);
      } catch (e) {
        // Redirect to login if unauthorized
        router.push('/auth/login');
      }
    };

    fetchData();

    // Listen to custom update-portfolio event to refresh user data when trades occur
    if (typeof window !== 'undefined') {
      window.addEventListener('update-portfolio', fetchData);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('update-portfolio', fetchData);
      }
    };
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    router.push('/');
  };

  if (!user) {
    return <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center' }}>Loading...</div>;
  }

  return (
    <MarketProvider>
      <div className={`${styles.layout} ${isCollapsed ? styles.collapsedLayout : ''}`}>
        {/* Sidebar */}
        <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''}`}>
          <div className={styles.sidebarHeader}>
            <Link href="/dashboard" className={styles.brand}>
              <div className={styles.brandIcon}></div>
              {!isCollapsed && <span>InvestX</span>}
            </Link>
            <button 
              className={styles.toggleBtn} 
              onClick={() => setIsCollapsed(!isCollapsed)}
              aria-label="Toggle Sidebar"
            >
              {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
            </button>
          </div>

          <nav className={styles.navLinks}>
            <Link 
              href="/dashboard" 
              className={`${styles.navItem} ${pathname === '/dashboard' ? styles.active : ''}`}
              title={isCollapsed ? "Terminal O-P" : ""}
            >
              <LayoutDashboard size={20} />
              {!isCollapsed && <span>Terminal O-P</span>}
            </Link>
            <Link 
              href="/dashboard/history" 
              className={`${styles.navItem} ${pathname === '/dashboard/history' ? styles.active : ''}`}
              title={isCollapsed ? "History" : ""}
            >
              <Wallet size={20} />
              {!isCollapsed && <span>History</span>}
            </Link>
            <Link 
              href="/dashboard/alerts" 
              className={`${styles.navItem} ${pathname === '/dashboard/alerts' ? styles.active : ''}`}
              title={isCollapsed ? "Alerts" : ""}
            >
              <Bell size={20} />
              {!isCollapsed && <span>Alerts</span>}
            </Link>
            <Link 
              href="/dashboard/leaderboard" 
              className={`${styles.navItem} ${pathname === '/dashboard/leaderboard' ? styles.active : ''}`}
              title={isCollapsed ? "Leaderboard" : ""}
            >
              <Trophy size={20} />
              {!isCollapsed && <span>Leaderboard</span>}
            </Link>
            <Link 
              href="/dashboard/profile" 
              className={`${styles.navItem} ${pathname === '/dashboard/profile' ? styles.active : ''}`}
              title={isCollapsed ? "Settings" : ""}
            >
              <Settings size={20} />
              {!isCollapsed && <span>Settings</span>}
            </Link>
          </nav>

          <button className={styles.logoutBtn} onClick={handleLogout} title={isCollapsed ? "Logout" : ""}>
            <LogOut size={20} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </aside>

        {/* Main Content */}
        <main className={styles.mainContent}>
          <DashboardHeader user={user} profile={profile} />

          <div className={styles.contentWrapper}>
            {children}
          </div>
        </main>
      </div>
      <AlertNotifier />
    </MarketProvider>
  );
}
