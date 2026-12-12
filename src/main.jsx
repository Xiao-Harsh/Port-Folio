import React, { lazy, memo, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import data from '../data/portfolio.json';
import { Header, Hero, About, Footer } from './Sections';
import { artwork } from './ProjectArt';
import { resolveTargetY, usePageMotion, useWheel } from './motion';

const PortfolioDialog = lazy(() => import('./Dialogs').then(m => ({ default: m.PortfolioDialog })));
const preloadDialogs = () => { import('./Dialogs'); };
const preloadCaseStudy = () => { import('./Dialogs'); import('./CaseStudy'); };

const Navigation = memo(function Navigation({ destination }) {
  const motionActive = usePageMotion();
  const active = destination || motionActive;
  const nav = useRef(null);
  useLayoutEffect(() => {
    const el = nav.current;
    function measure() {
      const link = el?.querySelector('[aria-current]');
      if (!el || !link) return;
      el.style.setProperty('--rl', link.offsetLeft + 'px');
      el.style.setProperty('--rr', (el.clientWidth - link.offsetLeft - link.offsetWidth) + 'px');
    }
    const observer = new ResizeObserver(measure);
    if (el) observer.observe(el);
    measure();
    document.fonts?.ready?.then(measure);
    return () => observer.disconnect();
  }, [active]);
  return (
    <nav className="pillnav" ref={nav} aria-label="Primary navigation">
      <span className="pill-indicator" aria-hidden="true" />
      {['work', 'about', 'contact'].map(id => (
        <a
          key={id}
          href={'#' + id}
          className={active === id ? 'is-active' : ''}
          aria-current={active === id ? 'location' : undefined}
        >
          {id[0].toUpperCase() + id.slice(1)}
        </a>
      ))}
    </nav>
  );
});

const tileThemes = {
  sonexa: 'bp',
  retrokey: 'te-whatu',
  xiwat: 'ev',
  focuslock: 'life',
  algobuddy: 'paperkite',
};
const topCaptionIds = new Set(['sonexa', 'retrokey']);

const Work = memo(function Work({ open, repos }) {
  return (
    <section id="work" className="wrap grid" aria-label="Selected projects" tabIndex={-1}>
      {data.projects.map(p => {
        const repo = repos?.find(r => r.name === p.repo);
        const isFeatured = p.id === 'sonexa';
        const theme = tileThemes[p.id] || 'paperkite';
        const capClass = topCaptionIds.has(p.id) ? 'cap-top' : 'cap-bottom';
        const onPreload = isFeatured ? preloadCaseStudy : preloadDialogs;

        return (
          <article
            key={p.id}
            className={'tile rv ' + theme}
            onPointerMove={e => {
              if (isFeatured || e.pointerType !== 'mouse' || matchMedia('(min-width: 761px)').matches) return;
              const box = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty('--mx', (e.clientX - box.left) + 'px');
              e.currentTarget.style.setProperty('--my', (e.clientY - box.top) + 'px');
            }}
          >
            {artwork[p.id]}
            <div className={'cap ' + capClass}>
              <div className="cap-title-row">
                <h2>{p.eyebrow}</h2>
                <span className="cap-pill">{p.category}</span>
                {repo && repo.stargazers_count > 0 && <span className="repo-badge is-loaded">★ {repo.stargazers_count}</span>}
              </div>
              <p className="cap-sub">{p.title}</p>
              {!isFeatured && <span className="tile-cta">{p.cta}</span>}
            </div>
            {isFeatured && (
              <span className="bp-cta-pill">
                {p.cta}
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M2 8h11M8 3l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            )}
            {isFeatured ? (
              <a
                className="tile-hit"
                href="#sonexa-case"
                aria-label={'Open ' + p.eyebrow + ' case study'}
                aria-haspopup="dialog"
                onPointerEnter={onPreload}
                onPointerDown={onPreload}
                onFocus={onPreload}
                onClick={e => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                  e.preventDefault();
                  open(p.id, e.currentTarget, e.currentTarget.getBoundingClientRect());
                }}
              />
            ) : (
              <button
                type="button"
                className="tile-hit"
                aria-label={'Open ' + p.eyebrow}
                aria-haspopup="dialog"
                onPointerEnter={onPreload}
                onPointerDown={onPreload}
                onFocus={onPreload}
                onClick={e => open(p.id, e.currentTarget, e.currentTarget.getBoundingClientRect())}
              />
            )}
          </article>
        );
      })}
    </section>
  );
});

const neededRepos = new Set(data.projects.map(p => p.repo).filter(Boolean));

function serializeRepoSummary(list) {
  return JSON.stringify(list.map(r => [r.name, r.language, r.stargazers_count, r.forks_count]));
}

function useRepositories() {
  const [repos, setRepos] = useState(null);
  useEffect(() => {
    const abort = new AbortController();
    const key = 'portfolio:repos:' + data.githubUsername;
    let cachedList = null;
    let isFresh = false;
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(cached?.repos)) {
        cachedList = cached.repos;
        setRepos(cachedList);
        isFresh = Date.now() - cached.at < 900000;
      }
    } catch { /* Storage can be disabled. */ }
    if (isFresh) return () => abort.abort();

    async function load() {
      const list = [];
      const found = new Set();
      for (let page = 1; ; page++) {
        const url = `https://api.github.com/users/${data.githubUsername}/repos?sort=updated&per_page=100&page=${page}`;
        const response = await fetch(url, { signal: abort.signal });
        if (!response.ok) return;
        const batch = await response.json();
        if (!Array.isArray(batch)) return;
        for (const { name, language, stargazers_count, forks_count } of batch) {
          if (!neededRepos.has(name)) continue;
          found.add(name);
          list.push({ name, language, stargazers_count, forks_count });
        }
        if (found.size >= neededRepos.size || batch.length < 100) break;
      }
      if (abort.signal.aborted) return;
      if (!cachedList || serializeRepoSummary(list) !== serializeRepoSummary(cachedList)) {
        setRepos(list);
      }
      try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), repos: list })); } catch {}
    }

    let idleId = 0;
    let timerId = 0;
    const start = () => { load().catch(() => {}); };
    if (typeof requestIdleCallback === 'function') {
      idleId = requestIdleCallback(start, { timeout: 1500 });
    } else {
      timerId = setTimeout(start, 600);
    }

    return () => {
      abort.abort();
      if (idleId && typeof cancelIdleCallback === 'function') cancelIdleCallback(idleId);
      if (timerId) clearTimeout(timerId);
    };
  }, []);
  return repos;
}

const focusTargets = {
  'main-content': 'main-content',
  top: 'hero-heading',
  work: 'work',
  about: 'about-heading',
  contact: 'contact-heading',
};

export function App() {
  const [selection, setSelection] = useState(null);
  const [destination, setDestination] = useState(null);
  const navSeq = useRef(0);

  useEffect(() => {
    if (!destination) return;
    const release = () => setDestination(null);
    window.addEventListener('wheel', release, { passive: true });
    window.addEventListener('pointerdown', release);
    window.addEventListener('keydown', release);
    return () => {
      window.removeEventListener('wheel', release);
      window.removeEventListener('pointerdown', release);
      window.removeEventListener('keydown', release);
    };
  }, [destination]);

  useEffect(() => {
    const startPreload = () => {
      if (typeof requestIdleCallback === 'function') {
        requestIdleCallback(() => preloadDialogs(), { timeout: 1500 });
      } else {
        preloadDialogs();
      }
    };
    const timer = setTimeout(startPreload, 3400);
    return () => clearTimeout(timer);
  }, []);

  const wheel = useWheel(!selection);
  const repos = useRepositories();

  const open = useCallback((id, trigger, bounds) => {
    if (id === 'sonexa' && location.hash !== '#sonexa-case') {
      history.pushState(null, '', '#sonexa-case');
    }
    setSelection({ id, trigger: trigger || null, bounds: bounds || trigger?.getBoundingClientRect?.() || null });
  }, []);

  const closeDialog = useCallback(() => {
    setSelection(null);
    if (location.hash === '#sonexa-case') {
      history.replaceState(null, '', '#work');
    }
  }, []);

  const scrollToHash = useCallback((rawHash, { push = false, focusTarget = false, instant = false } = {}) => {
    const href = rawHash && rawHash.startsWith('#') ? rawHash : (rawHash ? '#' + rawHash : '#work');
    const id = href.slice(1);

    if (id === 'sonexa-case') {
      window.dispatchEvent(new Event('portfolio:settle-intro'));
      const tileHit = document.querySelector('.tile.bp .tile-hit');
      if (push && location.hash !== '#sonexa-case') history.pushState(null, '', '#sonexa-case');
      setSelection(prev => prev?.id === 'sonexa' ? prev : {
        id: 'sonexa',
        trigger: tileHit || null,
        bounds: tileHit?.getBoundingClientRect() || null,
      });
      return;
    }

    setSelection(prev => prev?.id === 'sonexa' ? null : prev);
    window.dispatchEvent(new Event('portfolio:settle-intro'));

    const y = resolveTargetY(id);
    if (y === null) return;

    if (push && location.hash !== href) {
      history.pushState(null, '', href);
    }

    const seq = ++navSeq.current;
    const destName = id === 'top' || id === 'main-content' || !id ? 'work' : (id === 'about' || id === 'contact' || id === 'work' ? id : null);
    if (destName) setDestination(destName);

    const finalize = () => {
      if (navSeq.current === seq) setDestination(null);
      window.dispatchEvent(new Event('portfolio:sync-motion'));
    };

    if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wheel.current?.stop?.();
      window.scrollTo({ top: y, behavior: 'instant' });
      finalize();
    } else if (wheel.current) {
      wheel.current.scrollTo(y, {
        onComplete: finalize,
        duration: Math.min(1.8, Math.max(0.9, 0.7 + Math.abs(y - scrollY) / 2400)),
        easing: t => t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2,
      });
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' });
      setTimeout(finalize, 500);
    }

    if (focusTarget) {
      const targetId = focusTargets[id] || id;
      const focusEl = document.getElementById(targetId);
      focusEl?.focus({ preventScroll: true });
    }
  }, [wheel]);

  // Support deep link #sonexa-case on initial mount and Back/Forward + direct fragment edits
  useEffect(() => {
    if (location.hash === '#sonexa-case') {
      scrollToHash('#sonexa-case', { push: false, instant: true });
    }
    let lastHash = null;
    let lastAt = 0;
    const onRoute = () => {
      const h = location.hash || '#work';
      const now = performance.now();
      if (h === lastHash && now - lastAt < 30) return;
      lastHash = h;
      lastAt = now;
      scrollToHash(h, { push: false, focusTarget: false });
    };
    window.addEventListener('popstate', onRoute);
    window.addEventListener('hashchange', onRoute);
    return () => {
      window.removeEventListener('popstate', onRoute);
      window.removeEventListener('hashchange', onRoute);
    };
  }, [scrollToHash]);

  function navigate(event) {
    const link = event.target.closest('a');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('#') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.classList.contains('tile-hit')) return;
    const id = href.slice(1);
    if (id !== 'sonexa-case' && !document.getElementById(id) && id !== 'top' && id !== 'work') return;
    event.preventDefault();
    const isKeyboard = event.detail === 0;
    scrollToHash(href, { push: true, focusTarget: isKeyboard });
  }

  return <>
    <div className="page" onClick={navigate}>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <Header />
      <Navigation destination={destination} />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <Work open={open} repos={repos} />
        <About open={open} onPreload={preloadDialogs} />
      </main>
      <Footer open={open} onPreload={preloadDialogs} />
    </div>
    {selection && (
      <Suspense fallback={null}>
        <PortfolioDialog selection={selection} close={closeDialog} repos={repos} />
      </Suspense>
    )}
  </>;
}

if (typeof document !== 'undefined') {
  const rootEl = document.getElementById('root');
  if (rootEl) {
    if (rootEl.hasChildNodes()) {
      hydrateRoot(rootEl, <App />);
    } else {
      createRoot(rootEl).render(<App />);
    }
  }
}
