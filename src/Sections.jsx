import React, { memo, useEffect, useRef, useState } from 'react';
import data from '../data/portfolio.json';
import { SocialGlyph } from './icons';
import { RevealText } from './RevealText';

const { profile, about, socials } = data;
const githubSocial = socials.find(s => s.id === 'github');
const linkedinSocial = socials.find(s => s.id === 'linkedin');
const githubUrl = githubSocial?.url || `https://github.com/${data.githubUsername}`;
const linkedinUrl = linkedinSocial?.url || 'https://www.linkedin.com/in/harsh-kumar06newdelhi/';

function CopyIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.8" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10.5 3.5H4.3A1.8 1.8 0 0 0 2.5 5.3v6.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5v3.5M8 11v.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function portraitFallback(event) {
  const image = event.currentTarget;
  if (image.src !== profile.avatarUrl) {
    image.src = profile.avatarUrl;
    image.alt = `Photo portrait of ${profile.name}`;
  }
}

function Name() {
  let index = 0;
  return (
    <h1 className="nameplay in" id="hero-heading" tabIndex={-1} aria-label={profile.name}>
      {profile.name.split(' ').map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}
          <span className="word" aria-hidden="true">
            {[...word].map(char => (
              <span className="char" key={index} style={{ '--i': index++ }}>{char}</span>
            ))}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
}

export const Header = memo(function Header() {
  return (
    <header className="site-head">
      <div className="wrap head-inner">
        <a href="#top" className="brand" id="reload-brand" aria-label={`${profile.monogram} — Back to top`}>
          <span id="brand-monogram">{profile.monogram.replace(/\.$/, '')}<i aria-hidden="true">.</i></span>
        </a>

        <div className="head-actions" aria-label="Quick links">
          <a
            className="icon-btn"
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub profile"
            data-social="github"
          >
            <SocialGlyph id="github" />
          </a>

          <a
            className="icon-btn"
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn profile"
            data-social="linkedin"
          >
            <SocialGlyph id="linkedin" />
          </a>
        </div>
      </div>
    </header>
  );
});

export const Hero = memo(function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="hero-heading">
      <Name />
      <div className="based">
        <p className="meta-line">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d="M7.5 3A1.5 1.5 0 0 0 6 4.5V6H3.5A1.5 1.5 0 0 0 2 7.5v8A1.5 1.5 0 0 0 3.5 17h13a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 16.5 6H14V4.5A1.5 1.5 0 0 0 12.5 3h-5ZM7.5 6V4.5h5V6h-5Z" />
          </svg>
          <span>
            <span id="hero-role"><RevealText offset={0}>{profile.role + ','}</RevealText></span>{' '}
            <a
              className="pk"
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              id="hero-handle-link"
            ><RevealText offset={2}>{'@' + profile.handle}</RevealText></a>
          </span>
        </p>
        <p className="meta-line">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d="M10 2a6 6 0 0 0-6 6c0 4.35 5.18 9.33 5.4 9.54a.85.85 0 0 0 1.2 0C10.82 17.33 16 12.35 16 8a6 6 0 0 0-6-6Zm0 8.2a2.2 2.2 0 1 1 0-4.4 2.2 2.2 0 0 1 0 4.4Z" />
          </svg>
          <span>
            <RevealText offset={5}>Based in</RevealText>{' '}
            <a className="pk" href="#contact" id="hero-location-btn">
              <RevealText offset={7}>{profile.location}</RevealText>
            </a>
          </span>
        </p>
      </div>
    </section>
  );
});

export const About = memo(function About({ open, onPreload }) {
  function moveScene(event) {
    if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const rx = (event.clientX - box.left) / box.width - 0.5;
    const ry = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.setProperty('--px', (rx * 18).toFixed(1) + 'px');
    event.currentTarget.style.setProperty('--py', (ry * 14).toFixed(1) + 'px');
  }
  function resetScene(event) {
    event.currentTarget.style.setProperty('--px', '0px');
    event.currentTarget.style.setProperty('--py', '0px');
  }
  return (
    <section id="about" className="wrap about" aria-labelledby="about-heading">
      <div className="about-visual">
        <div className="scene" id="about-scene" onPointerMove={moveScene} onPointerLeave={resetScene}>
          <div className="scene-bg" aria-hidden="true">
            <img src="./images/about-bg.webp" alt="" width="640" height="857" loading="lazy" decoding="async" fetchPriority="low" />
          </div>
          <img
            src={profile.portraitUrl}
            srcSet="./images/profile-640.webp 640w, ./images/profile.webp 960w"
            sizes="(max-width:760px) 78vw, 45vw"
            alt={`Illustrated character portrait of ${profile.name}`}
            className="scene-img"
            id="about-portrait"
            width="640"
            height="1029"
            loading="lazy"
            decoding="async"
            onError={portraitFallback}
          />
          <button
            type="button"
            className="me-plus-btn"
            onPointerEnter={onPreload}
            onPointerDown={onPreload}
            onFocus={onPreload}
            onClick={e => open('journey', e.currentTarget, e.currentTarget.getBoundingClientRect())}
            aria-label="Explore my journey and more about me"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 5a1 1 0 0 1 1 1v5h5a1 1 0 1 1 0 2h-5v5a1 1 0 1 1-2 0v-5H6a1 1 0 1 1 0-2h5V6a1 1 0 0 1 1-1Z" />
            </svg>
          </button>
        </div>
      </div>

      <div className="about-copy">
        <h2 id="about-heading" className="sr-only" tabIndex={-1}>About {profile.name}</h2>
        <p className="big" id="about-lead"><RevealText>{about.lead}</RevealText></p>
        <div id="about-paragraphs">{about.paragraphs.map(p => <p key={p}>{p}</p>)}</div>

        <div className="clients-block">
          <h3>Stack &amp; Milestones</h3>
          <dl className="clients" id="about-highlights">{about.highlights.map(h => <div key={h.term}><dt>{h.term}</dt><dd>{h.detail}</dd></div>)}</dl>
        </div>
      </div>
    </section>
  );
});

export const Footer = memo(function Footer({ open, onPreload }) {
  const [username, domain] = profile.email.split('@');
  const mailRef = useRef(null);
  const tipRef = useRef(null);
  const copyTimer = useRef(0);
  const [hovered, setHovered] = useState(false);
  const [copyState, setCopyState] = useState('idle'); // 'idle' | 'copied' | 'failed'
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  function moveTip(event) {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const box = mailRef.current?.getBoundingClientRect();
    const tip = tipRef.current;
    if (!box || !tip) return;
    tip.style.setProperty('--mx', `${Math.round(event.clientX - box.left)}px`);
    tip.style.setProperty('--my', `${Math.round(event.clientY - box.top)}px`);
    if (!hovered) setHovered(true);
  }

  async function copyEmail() {
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(profile.email);
        ok = true;
      }
    } catch {
      ok = false;
    }

    if (!ok) {
      let input;
      try {
        input = document.createElement('textarea');
        input.value = profile.email;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        input.style.pointerEvents = 'none';
        document.body.appendChild(input);
        input.select();
        ok = typeof document.execCommand === 'function' && document.execCommand('copy') === true;
      } catch {
        ok = false;
      } finally {
        input?.remove();
      }
    }

    clearTimeout(copyTimer.current);
    if (ok) {
      setCopyState('copied');
      setAnnouncement(`Copied ${profile.email} to clipboard`);
      copyTimer.current = setTimeout(() => setCopyState('idle'), 1800);
    } else {
      setCopyState('failed');
      setAnnouncement(`Copy failed for ${profile.email}. Use the Email me link or select the address directly.`);
      copyTimer.current = setTimeout(() => setCopyState('idle'), 5000);
    }
  }

  const popClass = copyState === 'copied'
    ? 'mail-cursor-pop is-visible is-copied'
    : copyState === 'failed'
      ? 'mail-cursor-pop is-visible is-failed'
      : hovered
        ? 'mail-cursor-pop is-visible'
        : 'mail-cursor-pop';

  return (
    <footer id="contact" className="site-foot" aria-labelledby="contact-heading">
      <div className="tide-backdrop" aria-hidden="true" />
      <div className="wrap foot-inner">
        <div className="foot-main">
          <h2 className="foot-kicker" id="contact-heading" tabIndex={-1}>Let’s make it matter.</h2>
          <button
            ref={mailRef}
            type="button"
            className="big-mail"
            onPointerEnter={moveTip}
            onPointerMove={moveTip}
            onPointerLeave={() => setHovered(false)}
            onClick={copyEmail}
            aria-label={`Copy email address ${profile.email}`}
          >
            {username}<wbr />@{domain}
            <span ref={tipRef} className={popClass} aria-hidden="true">
              {copyState === 'copied' ? <CheckIcon /> : copyState === 'failed' ? <AlertIcon /> : <CopyIcon />}
              <span>{copyState === 'copied' ? 'Copied!' : copyState === 'failed' ? 'Copy failed' : 'Copy mail'}</span>
            </span>
          </button>
          {copyState === 'failed' && (
            <p className="mail-copy-fallback" role="status">
              Clipboard blocked — <a href={'mailto:' + profile.email}>Email me directly ↗</a> or copy{' '}
              <code className="mail-copy-code">{profile.email}</code>
            </p>
          )}
          <span className="sr-only" aria-live="polite">{announcement}</span>
          <div className="foot-location">
            <span className="foot-loc-item">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fillRule="evenodd" d="M12 1a8.5 8.5 0 0 0-8.5 8.5C3.5 15.4 12 23 12 23s8.5-7.6 8.5-13.5A8.5 8.5 0 0 0 12 1Zm0 5a3.3 3.3 0 1 1 0 6.6A3.3 3.3 0 0 1 12 6Z" /></svg>
              {profile.location}
            </span>
          </div>
          <div className="foot-location foot-connect-line">
            <button
              type="button"
              onPointerEnter={onPreload}
              onPointerDown={onPreload}
              onFocus={onPreload}
              onClick={e => open('coffee', e.currentTarget, e.currentTarget.getBoundingClientRect())}
              aria-haspopup="dialog"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10.5 13.5a3.5 3.5 0 0 0 5 0l3.2-3.2a3.5 3.5 0 0 0-5-5L12 7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
                <path d="M13.5 10.5a3.5 3.5 0 0 0-5 0L5.3 13.7a3.5 3.5 0 0 0 5 5l1.7-1.7" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
              Let’s connect
            </button>
          </div>
        </div>
        <div className="foot-credit">
          <span>© 2026 {profile.name}</span>
          <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
  );
});
