import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Map, Mic, Sparkles, Trophy } from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const features = [
  { icon: BookOpen, title: 'Picture vocabulary', count: '108+ cards', detail: 'See a word, hear it aloud, and practise it in a sentence.' },
  { icon: Sparkles, title: 'An adaptive path', count: '3 learning levels', detail: 'Recommendations follow your real quiz results and topic strengths.' },
  { icon: Map, title: 'Treasure Hunt', count: '10 stages', detail: 'Follow the island route, solve each clue, and collect its reward.' },
  { icon: Mic, title: 'Speaking practice', count: 'Browser voice tools', detail: 'Listen to a prompt, speak it, then review your transcript feedback.' },
  { icon: Compass, title: 'Interactive quizzes', count: '21+ quizzes', detail: 'Try picture match, fill in the blank, and multiple choice questions.' },
  { icon: Trophy, title: 'Progress that lasts', count: 'XP and streaks', detail: 'Track lessons, daily challenges, achievements, and quiz results.' },
];

export function LandingPage() {
  const user = useAuthStore((state) => state.user);
  const startPath = user ? '/dashboard' : '/register';

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <Link to="/" className="landing-brand" aria-label="LexiQuest home">
          <img src="/images/lexiquest-logo.png" alt="LexiQuest" />
        </Link>
        <nav aria-label="Main navigation">
          <a href="#journey">The journey</a>
          {user ? <Link className="button-primary button-small" to="/dashboard">Open atlas <ArrowRight size={16} /></Link> : <>
            <Link to="/login">Sign in</Link>
            <Link className="button-primary button-small" to="/register">Start learning <ArrowRight size={16} /></Link>
          </>}
        </nav>
      </header>

      <main>
        <section className="landing-hero">
          <motion.div className="landing-copy" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <span className="eyebrow"><Map size={16} /> The Word Atlas</span>
            <h1>Learn English by <em>finding your way.</em></h1>
            <p>Explore vocabulary, lessons, speaking, and quizzes. Each completed step adds a new place to your learning map.</p>
            <div className="landing-actions">
              <Link to={startPath} className="button-primary button-large">{user ? 'Continue learning' : 'Begin your journey'} <ArrowRight size={19} /></Link>
              <a className="button-secondary button-large" href="#journey">See how it works</a>
            </div>
            <div className="landing-proof"><span>Picture words</span><span>Real progress</span><span>Small daily steps</span></div>
          </motion.div>

          <motion.div className="landing-map-card" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 0.08 }}>
            <div className="map-card-heading"><div><span className="eyebrow">Your learning world</span><h2>One path, many discoveries</h2></div><span className="map-card-compass" aria-hidden="true">N</span></div>
            <div className="landing-map" role="img" aria-label="Illustrated preview of a route through vocabulary, lessons, speaking, and quizzes">
              <svg viewBox="0 0 660 390" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
                <path className="map-contour contour-one" d="M-5 75c65-54 119-49 174-12s87 53 139 15 102-41 141-9 95 49 225-4" />
                <path className="map-contour contour-two" d="M-8 314c79-47 124-36 169 0s105 52 163 13 95-50 151-13 103 49 194-5" />
                <path className="map-trail" d="M42 288C111 300 104 167 200 190s84 100 161 43 73-137 161-113 94 3 105-51" />
                <g className="map-pin pin-words"><circle r="30" /><text y="5">Words</text></g>
                <g className="map-pin pin-lessons"><circle r="30" /><text y="5">Lessons</text></g>
                <g className="map-pin pin-speaking"><circle r="30" /><text y="5">Speaking</text></g>
                <g className="map-pin pin-quizzes"><circle r="30" /><text y="5">Quizzes</text></g>
                <g className="map-pin pin-next"><circle r="13" /><path d="M0 -7v14M-7 0h14" /></g>
              </svg>
              <span className="map-caption map-caption-one">Picture Valley</span>
              <span className="map-caption map-caption-two">Echo Cliffs</span>
              <span className="map-caption map-caption-three">Wordsmith Ridge</span>
            </div>
            <div className="map-card-foot"><span><i className="status-dot" /> A new place is waiting</span><Link to={startPath}>Explore <ArrowRight size={15} /></Link></div>
          </motion.div>
        </section>

        <section className="journey-section" id="journey">
          <div className="section-heading"><span className="eyebrow">How the journey works</span><h2>Learn it. Try it. Mark the map.</h2><p>Short activities connect into a clear path, so you always know what comes next.</p></div>
          <div className="journey-steps">
            <article><span className="step-number">01</span><h3>Choose a place</h3><p>Start with a level and a lesson that fits your progress.</p></article>
            <article><span className="step-number">02</span><h3>Practise a skill</h3><p>Learn words, answer quizzes, or speak a sentence aloud.</p></article>
            <article><span className="step-number">03</span><h3>See how far you’ve come</h3><p>Your lessons, rewards, and achievements are saved to your profile.</p></article>
          </div>
        </section>

        <section className="features-section" aria-labelledby="features-heading">
          <div className="section-heading"><span className="eyebrow">Explore the atlas</span><h2 id="features-heading">Every skill has a place.</h2><p>Use the tools already in your learning path, whenever you are ready for them.</p></div>
          <div className="feature-grid">
            {features.map(({ icon: Icon, title, count, detail }) => <article className="feature-card" key={title}>
              <div className="feature-icon"><Icon size={22} /></div><span className="feature-count">{count}</span><h3>{title}</h3><p>{detail}</p>
            </article>)}
          </div>
        </section>

        <section className="landing-cta"><div><span className="eyebrow">Your next step starts here</span><h2>Make a little progress today.</h2></div><Link to={startPath} className="button-reward button-large">{user ? 'Go to your atlas' : 'Create your account'} <ArrowRight size={19} /></Link></section>
      </main>
      <footer className="landing-footer"><img src="/images/lexiquest-logo.png" alt="LexiQuest" /><span>Explore words. Build confidence. Keep going.</span></footer>
    </div>
  );
}
