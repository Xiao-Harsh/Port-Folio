import React, { useEffect, useState } from 'react';
import data from '../data/portfolio.json';
import { RevealText } from './RevealText';
import { artwork } from './ProjectArt';

const sonexaProject = data.projects.find(p => p.id === 'sonexa');

const screenCopy = {
  player: {
    beforeTitle: 'Unstructured node payload',
    beforeText: 'Variable latency spikes, duplicate track metadata, and exposed node URLs in client state.',
    beforeTag: 'Concerning: High latency variance',
    afterTitle: 'Normalized Player State',
    afterText: 'Clean unified DTOs from Spring Boot 3 cached in Redis for fast repeat search & crisp album cards.',
    afterOk: 'Successful: Repeat loads served from Redis cache',
    afterIdea: 'Idea: Pre-warm trending feed'
  },
  discover: {
    beforeTitle: 'Blocking sequential node polling',
    beforeText: 'Frontend waited on single discovery host responses, causing blank trending grids when nodes throttled.',
    beforeTag: 'Concerning: Single-point failure',
    afterTitle: 'Parallel Health-Ranked Feed',
    afterText: 'Spring Boot tracks node response times and serves cached trending playlists immediately while refreshing asynchronously.',
    afterOk: 'Successful: Instant initial render',
    afterIdea: 'Idea: Adaptive TTL by endpoint'
  },
  queue: {
    beforeTitle: 'Fragile audio stream URLs',
    beforeText: 'Hardcoded stream links expired or stalled mid-playlist without fallback recovery.',
    beforeTag: 'Concerning: Interrupted playback',
    afterTitle: 'Self-Healing Queue Resolver',
    afterText: 'Automatic failover rebinds stalled track streams to healthy Audius content nodes without resetting playback progress.',
    afterOk: 'Successful: Continuous queue playback',
    afterIdea: 'Idea: Prefetch next 2 tracks'
  }
};

function AvailabilityCounter() {
  const [percent, setPercent] = useState(() =>
    typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 99 : 0
  );
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPercent(99);
      return;
    }
    const start = performance.now();
    let last = 0;
    let frame = 0;
    function count(time) {
      const progress = Math.min(1, (time - start) / 900);
      const next = Math.max(0, Math.round(99 * progress));
      if (next !== last) {
        last = next;
        setPercent(next);
      }
      if (progress < 1) frame = requestAnimationFrame(count);
    }
    frame = requestAnimationFrame(count);
    return () => cancelAnimationFrame(frame);
  }, []);
  return <div className="stat-num" id="cs-stat-num" data-target="99" data-suffix="%">{percent}%</div>;
}

export function CaseStudy({ close }) {
  const [screen, setScreen] = useState('player');
  const [replay, setReplay] = useState(0);
  const copy = screenCopy[screen];
  const liveUrl = sonexaProject?.liveUrl || 'https://sonexamusic.vercel.app/';
  const githubUrl = sonexaProject?.githubUrl || 'https://github.com/Xiao-Harsh/Sonexa';

  return (
    <div className="sheet" id="case-sheet">
      <div className="cs-banner">{artwork.sonexa}</div>
      <article className="cs">
        <header className="cs-head">
          <p className="cs-eyebrow">CASE STUDY · SONEXA</p>
          <h1 id="cs-title" tabIndex="-1" data-reveal="words"><RevealText>Decentralized Audio at Scale</RevealText></h1>
          <p className="cs-lead">
            Build a resilient, low-latency decentralized music player powered by the Audius Protocol—eliminating node bottlenecks with Spring Boot 3 orchestration and Redis caching.
          </p>

          <dl className="cs-meta">
            <div>
              <dt>Stack</dt>
              <dd>React 19, Spring Boot 3, Redis</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>Full-Stack Developer</dd>
            </div>
            <div>
              <dt>Outcome</dt>
              <dd>Automated multi-node failover &amp; Redis read-through caching</dd>
            </div>
          </dl>

          <div className="cs-links-row">
            <a className="cs-action-btn primary" href={liveUrl} target="_blank" rel="noopener noreferrer">
              Open Live App ↗
            </a>
            <a className="cs-action-btn" href={githubUrl} target="_blank" rel="noopener noreferrer">
              View Source on GitHub ↗
            </a>
          </div>
        </header>

        <section className="cs-chapter">
          <span className="ch-num">01</span>
          <h2><RevealText>No margin for dropped streams</RevealText></h2>
          <p className="ch-sub">How dynamic node health-checking and fallback routing keep playback uninterrupted</p>

          <div className="ch-grid">
            <div>
              <h3><RevealText>The challenge</RevealText></h3>
              <p>Decentralized discovery nodes on open audio networks can vary widely in latency or go offline unexpectedly, breaking standard single-endpoint clients.</p>
            </div>
            <div>
              <h3><RevealText>The architecture audit</RevealText></h3>
              <p>Mapped every playback touchpoint—search, trending feed, track metadata, and audio stream resolution—to separate cacheable reads from real-time stream handshakes.</p>
            </div>
            <div>
              <h3><RevealText>Designing for dependencies</RevealText></h3>
              <p>Implemented a &quot;break-glass&quot; multi-node failover chain in Spring Boot 3 so when a primary discovery node stalls, requests transparently reroute to the next healthy node.</p>
            </div>
            <div>
              <h3><RevealText>The result</RevealText></h3>
              <p>Predictable, responsive streaming on React 19 with resilient error recovery and fewer stalled transitions when upstream nodes degrade.</p>
            </div>
          </div>
        </section>

        <section className="cs-chapter">
          <span className="ch-num">02</span>
          <h2><RevealText>Speed without compromise</RevealText></h2>
          <p className="ch-sub">Balancing decentralized freshness with instant Redis-backed query performance</p>

          <div className="stat-hero">
            <AvailabilityCounter />
            <p>Target playback availability (design goal via automated multi-node failover &amp; Redis read-through caching; not production-benchmarked).</p>
          </div>

          <div className="flow-diagram" aria-label="Request routing architecture">
            <div className="flow-row is-primary">
              <span className="flow-dot green" aria-hidden="true"></span>
              <span className="flow-step"><strong>React 19 Client</strong><span className="flow-arrow" aria-hidden="true">→</span></span>
              <span className="flow-step"><em>Spring Boot API Gateway</em><span className="flow-arrow" aria-hidden="true">→</span></span>
              <b>Redis Cache Hit (Target &lt;20ms)</b>
            </div>
            <div className="flow-row">
              <span className="flow-dot amber" aria-hidden="true"></span>
              <span className="flow-step"><strong>Cache Miss</strong><span className="flow-arrow" aria-hidden="true">→</span></span>
              <span className="flow-step"><em>Audius Primary Node</em><span className="flow-arrow" aria-hidden="true">→</span></span>
              <b>Hydrate Cache &amp; Stream</b>
            </div>
            <div className="flow-row">
              <span className="flow-dot amber" aria-hidden="true"></span>
              <span className="flow-step"><strong>Node Timeout</strong><span className="flow-arrow" aria-hidden="true">→</span></span>
              <span className="flow-step"><em>Failover Router</em><span className="flow-arrow" aria-hidden="true">→</span></span>
              <b>Healthy Secondary Node</b>
            </div>
            <div className="flow-row">
              <span className="flow-dot amber" aria-hidden="true"></span>
              <span className="flow-step"><strong>Stream Buffer</strong><span className="flow-arrow" aria-hidden="true">→</span></span>
              <span className="flow-step"><em>Audio Engine</em><span className="flow-arrow" aria-hidden="true">→</span></span>
              <b>Continuous Playback</b>
            </div>
          </div>

          <div className="replay-box" id="replay-box">
            <div className="replay-head">
              <div>
                <h3><RevealText>Intentional resilience</RevealText></h3>
                <p>Simulating node failover latency recovery without interrupting the active listener queue.</p>
              </div>
              <button type="button" className="replay-btn" onClick={() => setReplay(n => n + 1)}>Replay</button>
            </div>
            <div className="replay-track is-playing" key={replay}>
              <span className="step s1">1. Query</span>
              <span className="step s2">2. Node Health Check</span>
              <span className="step s3">3. Redis Hydrate</span>
              <span className="step s4">4. Stream Ready</span>
            </div>
          </div>
        </section>

        <section className="cs-chapter">
          <span className="ch-num">03</span>
          <h2><RevealText>Clean, tactile listening</RevealText></h2>
          <p className="ch-sub">Turning decentralized complexity into an effortless, clutter-free interface</p>

          <div className="screen-switcher" role="navigation" aria-label="Compare screens">
            <button type="button" className={screen === 'player' ? 'sw-tab is-active' : 'sw-tab'} aria-pressed={screen === 'player'} onClick={() => setScreen('player')}>Player</button>
            <button type="button" className={screen === 'discover' ? 'sw-tab is-active' : 'sw-tab'} aria-pressed={screen === 'discover'} onClick={() => setScreen('discover')}>Discover</button>
            <button type="button" className={screen === 'queue' ? 'sw-tab is-active' : 'sw-tab'} aria-pressed={screen === 'queue'} onClick={() => setScreen('queue')}>Queue &amp; Cache</button>
          </div>

          <div className="compare-stage">
            <div className="compare-card">
              <span className="cmp-label">RAW API RESPONSE</span>
              <div className="cmp-body" id="cmp-before"><strong>{copy.beforeTitle}</strong><p>{copy.beforeText}</p><span className="tag concerning">{copy.beforeTag}</span></div>
            </div>
            <div className="compare-card">
              <span className="cmp-label">SONEXA ARCHITECTURE</span>
              <div className="cmp-body" id="cmp-after"><strong>{copy.afterTitle}</strong><p>{copy.afterText}</p><span className="tag successful">{copy.afterOk}</span><span className="tag idea">{copy.afterIdea}</span></div>
            </div>
          </div>
        </section>

        <section className="cs-chapter cs-takeaways">
          <p className="cs-eyebrow">KEY TAKEAWAYS</p>
          <ul className="takeaway-list">
            <li>Decoupling React 19 UI state from decentralized node discovery keeps interactions instant even under network churn.</li>
            <li>Redis read-through caching eliminates redundant upstream lookups for trending tracks and search queries.</li>
            <li>Designing failure states first (&quot;break-glass&quot; routing) builds user trust in decentralized media apps.</li>
          </ul>
          <div className="cs-footer-cta">
            <button type="button" className="pill-cta-dark" onClick={close}>See more work</button>
            <a className="pill-cta-outline" href={githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub Repo ↗
            </a>
          </div>
        </section>
      </article>
    </div>
  );
}
