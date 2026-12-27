import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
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
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  Trophy,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
  Zap,
  Coins,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { api } from '../../services/api';

const studentNavItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/levels', label: 'Levels & Lessons', icon: GraduationCap },
  { to: '/adaptive', label: 'Adaptive Path', icon: Sparkles },
  { to: '/vocabulary', label: 'Picture Vocab', icon: BookOpen },
  { to: '/speaking', label: 'Speaking Lab', icon: Mic },
  { to: '/treasure-hunt', label: 'Treasure Hunt', icon: Map },
  { to: '/quizzes', label: 'Quiz Engine', icon: Compass },
  { to: '/challenges', label: 'Daily Challenges', icon: Target },
  { to: '/achievements', label: 'Achievements', icon: Award },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/profile', label: 'My Profile', icon: UserIcon },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, clearSession } = useAuthStore();
  const { darkMode, soundEnabled, toggleDarkMode, toggleSound } = useThemeStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session regardless
    } finally {
      clearSession();
      navigate('/login');
    }
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-indigo-100/70 dark:border-slate-800 flex items-center justify-between">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <img
            src="/images/lexiquest-logo.png"
            alt="LexiQuest logo"
            className="w-11 h-11 rounded-xl object-contain bg-[#fbf9f2] shadow-md"
          />
          <div>
            <span className="font-display font-extrabold text-lg gradient-text block leading-none">
              LexiQuest
            </span>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              English Adventure
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {studentNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-50/80 dark:hover:bg-slate-800/80'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        {user?.role === 'admin' && (
          <div className="pt-3 mt-3 border-t border-indigo-100 dark:border-slate-800">
            <NavLink
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-md'
                    : 'text-sky-700 dark:text-sky-400 bg-sky-50/80 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/50'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Studio</span>
            </NavLink>
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-indigo-100/70 dark:border-slate-800">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-gradient-to-br from-indigo-50/60 via-slate-50 to-sky-50/70 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/40">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl border-r border-indigo-100/80 dark:border-slate-800 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white dark:bg-slate-900 h-full shadow-2xl z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-indigo-100/70 dark:border-slate-800 px-4 sm:px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Welcome back,
                </p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {user?.name}{' '}
                  <span className="ml-1.5 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {user?.level}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/70 dark:border-amber-800/50 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-bold"
                title="Current Learning Streak"
              >
                <Flame className="w-4 h-4 text-amber-500" />
                <span>{user?.streak?.current ?? 0}d</span>
              </div>
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/50 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-bold"
                title="Total Experience Points"
              >
                <Zap className="w-4 h-4 text-indigo-500" />
                <span>{user?.xp ?? 0} XP</span>
              </div>
              <div
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/50 text-sky-700 dark:text-sky-300 text-xs sm:text-sm font-bold"
                title="Total Gold Coins"
              >
                <Coins className="w-4 h-4 text-sky-500" />
                <span>{user?.coins ?? 0}</span>
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-slate-700 transition"
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={soundEnabled ? 'Sound On' : 'Sound Off'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={toggleDarkMode}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-slate-700 transition"
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
