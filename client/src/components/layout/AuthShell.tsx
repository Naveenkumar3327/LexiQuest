import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="auth-page">
      <div className="auth-frame">
        <section className="auth-story" aria-label="The Word Atlas">
          <Link to="/" className="auth-brand" aria-label="LexiQuest home">
            <img src="/images/lexiquest-logo.png" alt="LexiQuest" />
          </Link>
          <div className="auth-story-copy">
            <span className="eyebrow"><MapPin size={15} /> Your English journey</span>
            <h2>Every new word opens a place.</h2>
            <p>Learn at your pace, follow your progress across the atlas, and come back for the next small discovery.</p>
          </div>
          <svg className="auth-map-art" viewBox="0 0 520 310" role="img" aria-label="Illustrated route connecting three learning regions">
            <path d="M18 226 C90 236 102 123 184 152 S278 247 338 150 S430 92 500 54" fill="none" stroke="#12377f" strokeWidth="4" strokeDasharray="3 12" strokeLinecap="round" />
            <path d="M9 194 C60 132 103 136 142 96 C179 56 230 73 248 32" fill="none" stroke="#c9d7eb" strokeWidth="2" />
            <path d="M217 277 C282 251 309 285 365 240 C421 195 445 221 506 173" fill="none" stroke="#c9d7eb" strokeWidth="2" />
            <g fill="#fff" stroke="#d7deea" strokeWidth="2">
              <circle cx="75" cy="215" r="34" /><circle cx="181" cy="152" r="34" />
              <circle cx="337" cy="151" r="34" /><circle cx="475" cy="65" r="34" />
            </g>
            <g fill="#12377f" fontFamily="Inter, sans-serif" fontSize="13" fontWeight="700" textAnchor="middle">
              <text x="75" y="220">Words</text><text x="181" y="157">Lessons</text>
              <text x="337" y="156">Voice</text><text x="475" y="70">Quests</text>
            </g>
            <circle cx="337" cy="151" r="8" fill="#ffb51b" stroke="#fff" strokeWidth="4" />
          </svg>
          <div className="auth-story-foot">
            <span>Picture vocabulary</span><span>Speaking practice</span><span>Daily challenges</span>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-card">
            <Link to="/" className="auth-brand auth-brand-mobile" aria-label="LexiQuest home">
              <img src="/images/lexiquest-logo.png" alt="LexiQuest" />
            </Link>
            <span className="eyebrow">Welcome to LexiQuest <ArrowRight size={15} /></span>
            <h1>{title}</h1>
            <p className="auth-description">{description}</p>
            {children}
            <div className="auth-footer">{footer}</div>
          </div>
        </section>
      </div>
    </main>
  );
}
