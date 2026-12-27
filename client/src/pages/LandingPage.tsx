import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Map,
  Mic,
  Moon,
  Sparkles,
  Sun,
  Trophy,
  Zap,
} from 'lucide-react';
import { useThemeStore } from '../store/themeStore';
import { useAuthStore } from '../store/authStore';

const features = [
  {
    icon: BookOpen,
    title: '108+ Picture Vocabulary Cards',
    desc: 'Explore 12 colorful categories with local illustrations, phonetics, and instant audio.',
    gradient: 'from-indigo-500 to-violet-500',
  },
  {
    icon: Sparkles,
    title: 'Adaptive Learning Engine',
    desc: 'Rule-based difficulty adjusts automatically based on your quiz accuracy and weak topics.',
    gradient: 'from-violet-500 to-fuchsia-500',
  },
  {
    icon: Map,
    title: '10-Stage Treasure Hunt',
    desc: 'Solve riddles, scrambles, and clues across an interactive island map to unlock treasures.',
    gradient: 'from-sky-500 to-indigo-500',
  },
  {
    icon: Mic,
    title: 'Browser Speaking Lab',
    desc: 'Practice speaking aloud with built-in Web Speech synthesis and recognition feedback.',
    gradient: 'from-emerald-500 to-sky-500',
  },
  {
    icon: Compass,
    title: '21+ Interactive Quizzes',
    desc: 'Picture-match, fill-in-the-blank, and multiple-choice challenges with explanations.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Trophy,
    title: 'XP, Streaks & Badges',
    desc: 'Build daily streaks, complete challenges, unlock achievements, and climb the leaderboard.',
    gradient: 'from-pink-500 to-rose-500',
  },
];

export function LandingPage() {
  const { darkMode, toggleDarkMode } = useThemeStore();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950/60">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl border-b border-indigo-100/70 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/images/lexiquest-logo.png"
              alt="LexiQuest logo"
              className="w-11 h-11 rounded-xl object-contain bg-[#fbf9f2] shadow-md"
            />
            <span className="font-display font-extrabold text-xl gradient-text">LexiQuest</span>
          </Link>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 dark:hover:bg-slate-700 transition"
              aria-label="Toggle color theme"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold shadow-md hover:opacity-95 transition"
              >
                Go to Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl gradient-primary text-white text-sm font-bold shadow-md hover:opacity-95 transition"
                >
                  Start Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-100/80 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-bold mb-5">
              <Zap className="w-3.5 h-3.5" />
              100% Local MERN Educational Adventure
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6">
              Learn English Through{' '}
              <span className="gradient-text">Games, Quests &amp; Voice</span>
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 max-w-xl leading-relaxed">
              Level up from Beginner Explorer to Advanced Wordsmith with picture vocabulary,
              adaptive quizzes, browser speech practice, and a 10-stage Treasure Hunt map.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl gradient-primary text-white font-bold shadow-glow hover:scale-[1.02] transition"
              >
                {user ? 'Continue Learning' : 'Create Student Account'}
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl glass-card font-bold text-slate-800 dark:text-slate-100 hover:border-indigo-400 transition"
              >
                Demo Sign In
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="glass-card rounded-3xl p-4 sm:p-6">
              <img
                src="/images/hero-illustration.svg"
                alt="LexiQuest gamified English learning preview"
                className="w-full h-auto rounded-2xl"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-display font-extrabold text-slate-900 dark:text-white mb-3">
            Everything You Need to Build Fluency
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Designed for active daily engagement across visual, auditory, and interactive challenges.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card rounded-2xl p-6 hover:-translate-y-1 transition"
              >
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} text-white flex items-center justify-center mb-4 shadow-md`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                  {f.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {f.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
