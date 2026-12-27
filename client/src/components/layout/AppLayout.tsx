import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Mic,
  MoreHorizontal,
  ShieldCheck,
  Target,
  Trophy,
  UserRound,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { api } from '../../services/api';

const navItems = [
  { to: '/dashboard', label: 'Word Atlas', icon: LayoutDashboard },
  { to: '/levels', label: 'Levels & lessons', icon: GraduationCap },
  { to: '/adaptive', label: 'Adaptive path', icon: Compass },
  { to: '/vocabulary', label: 'Word cards', icon: BookOpen },
  { to: '/speaking', label: 'Speaking practice', icon: Mic },
  { to: '/treasure-hunt', label: 'Treasure Hunt', icon: Map },
  { to: '/quizzes', label: 'Quizzes', icon: Target },
  { to: '/challenges', label: 'Daily challenges', icon: Flame },
  { to: '/achievements', label: 'Passport stamps', icon: Award },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/profile', label: 'My profile', icon: UserRound },
];

const mobileItems = navItems.filter((item) => ['/dashboard', '/levels', '/vocabulary', '/speaking'].includes(item.to));

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, clearSession } = useAuthStore();
  const { soundEnabled, toggleSound } = useThemeStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Local session still needs to clear when the API is offline.
    } finally {
      clearSession();
      navigate('/login');
    }
  };

  const activeLabel = navItems.find((item) => location.pathname.startsWith(item.to))?.label || 'Word Atlas';

  const navigation = (
    <>
      <div className="sidebar-brand-row">
        <Link to="/dashboard" className="sidebar-brand" onClick={() => setMobileOpen(false)}>
          <img src="/images/lexiquest-logo.png" alt="LexiQuest" />
        </Link>
        <button type="button" className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button>
      </div>
      <nav className="sidebar-nav" aria-label="Learning navigation">
        <span className="nav-section-label">YOUR JOURNEY</span>
        {navItems.map(({ to, label, icon: Icon }) => <NavLink
          key={to}
          to={to}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
        >
          <Icon aria-hidden="true" size={19} /><span>{label}</span>
        </NavLink>)}
        {user?.role === 'admin' && <>
          <span className="nav-section-label nav-section-admin">WORKSPACE</span>
          <NavLink to="/admin" onClick={() => setMobileOpen(false)} className={({ isActive }) => `sidebar-link admin-link${isActive ? ' active' : ''}`}>
            <ShieldCheck aria-hidden="true" size={19} /><span>Admin studio</span>
          </NavLink>
        </>}
      </nav>
      <div className="sidebar-bottom">
        <Link to="/profile" className="account-mini" onClick={() => setMobileOpen(false)}>
          <span className="account-avatar">{user?.name?.slice(0, 1).toUpperCase() || 'L'}</span>
          <span className="account-copy"><strong>{user?.name || 'Learner'}</strong><small>{user?.role === 'admin' ? 'Administrator' : user?.level || 'Learner'}</small></span>
        </Link>
        <button type="button" className="sidebar-logout" onClick={handleLogout}><LogOut size={18} /><span>Sign out</span></button>
      </div>
    </>
  );

  return (
    <div className="app-shell">
      <aside className="app-sidebar">{navigation}</aside>
      {mobileOpen && <div className="mobile-drawer-backdrop" role="presentation" onClick={() => setMobileOpen(false)}>
        <aside className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Main navigation" onClick={(event) => event.stopPropagation()}>{navigation}</aside>
      </div>}
      <div className="app-column">
        <header className="app-topbar">
          <div className="topbar-leading">
            <button type="button" className="icon-button menu-button" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
            <div><span className="topbar-kicker">THE WORD ATLAS</span><h1>{activeLabel}</h1></div>
          </div>
          <div className="topbar-trail" aria-label="Your current progress">
            <span className="topbar-stat"><Flame size={17} aria-hidden="true" /><b>{user?.streak?.current ?? 0}</b><span>day streak</span></span>
            <span className="topbar-stat"><Zap size={17} aria-hidden="true" /><b>{user?.xp ?? 0}</b><span>XP</span></span>
            <button type="button" className="icon-button sound-toggle" onClick={toggleSound} aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'} title={soundEnabled ? 'Sound effects on' : 'Sound effects off'}>
              {soundEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
            </button>
          </div>
        </header>
        <main className="app-main">{children}</main>
      </div>
      <nav className="mobile-tabbar" aria-label="Quick navigation">
        {mobileItems.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} aria-label={label} className={({ isActive }) => `mobile-tab${isActive ? ' active' : ''}`}><Icon size={20} aria-hidden="true" /><span>{label === 'Levels & lessons' ? 'Levels' : label === 'Word cards' ? 'Words' : label === 'Speaking practice' ? 'Speak' : 'Atlas'}</span></NavLink>)}
        <button type="button" className={`mobile-tab${mobileOpen ? ' active' : ''}`} onClick={() => setMobileOpen(true)} aria-label="More navigation"><MoreHorizontal size={20} /><span>More</span></button>
      </nav>
    </div>
  );
}
