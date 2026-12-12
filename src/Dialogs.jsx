import React, { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import data from '../data/portfolio.json';
import { SocialGlyph } from './icons';
import { useWheel } from './motion';

const CaseStudy = lazy(() => import('./CaseStudy').then(m => ({ default: m.CaseStudy })));

function Journey({ close }) {
  const cards = data.journeyCards;
  const [selected, select] = useState(0);
  const prevSelected = useRef(0);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const swipeTimer = useRef(0);
  const wheelLock = useRef(0);

  useLayoutEffect(() => {
    prevSelected.current = selected;
  }, [selected]);

  useEffect(() => () => clearTimeout(swipeTimer.current), []);

  function advance(step) {
    select(i => (i + step + cards.length) % cards.length);
  }

  const half = Math.floor(cards.length / 2);
  const currentOffsets = cards.map((_, i) => (i - selected + cards.length + half) % cards.length - half);
  const prevOffsets = cards.map((_, i) => (i - prevSelected.current + cards.length + half) % cards.length - half);
  const activeCard = cards[selected];

  return <>
    <h2 className="sr-only" id="dialog-title">Harsh’s journey</h2>
    <p className="sr-only" aria-live="polite">
      {`Card ${selected + 1} of ${cards.length}: ${activeCard.kicker} ${activeCard.title}${activeCard.subtitle ? `, ${activeCard.subtitle}` : ''}`}
    </p>
    <div
      className="carousel-stage"
      onPointerDown={e => {
        drag.current = e.clientX;
        suppressClick.current = false;
        clearTimeout(swipeTimer.current);
      }}
      onPointerCancel={() => { drag.current = null; }}
      onPointerUp={e => {
        if (drag.current !== null && Math.abs(e.clientX - drag.current) > 36) {
          advance(e.clientX < drag.current ? 1 : -1);
          suppressClick.current = true;
          clearTimeout(swipeTimer.current);
          swipeTimer.current = setTimeout(() => { suppressClick.current = false; }, 0);
        }
        drag.current = null;
      }}
      onWheel={e => {
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (Math.abs(delta) < 18) return;
        const now = performance.now();
        if (now - wheelLock.current < 320) return;
        wheelLock.current = now;
        advance(delta > 0 ? 1 : -1);
      }}
      onClickCapture={e => {
        if (!suppressClick.current) return;
        suppressClick.current = false;
        clearTimeout(swipeTimer.current);
        if (e.detail !== 0) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault();
          advance(e.key === 'ArrowLeft' ? -1 : 1);
        }
      }}
    >
      <div className="carousel-track">
        <button type="button" className="dlg-close fan-close" onClick={close} aria-label="Close dialog">×</button>
        {cards.map((card, i) => {
          const offset = currentOffsets[i];
          const prevOffset = prevOffsets[i];
          const wrapping = Math.abs(offset - prevOffset) > 2;
          const distance = Math.abs(offset);
          const active = offset === 0;
          const isPortrait = card.image.includes('profile');
          const xFactor = distance === 2 ? offset * 0.94 : offset;
          const scale = distance === 0 ? 1 : distance === 1 ? 0.84 : 0.72;
          const ty = distance === 0 ? 0 : distance === 1 ? 10 : 22;
          const rot = offset * (distance === 2 ? 2.6 : 3.4);
          const scaleDrop = 1 - scale;

          return <button
            key={card.title}
            type="button"
            className={isPortrait ? 'fan-card is-portrait' : 'fan-card'}
            data-distance={distance}
            aria-label={`${card.kicker} ${card.title}${card.subtitle ? ` — ${card.subtitle}` : ''} (${i + 1} of ${cards.length})`}
            onClick={() => {
              if (offset !== 0) select(i);
            }}
            aria-pressed={active}
            style={{
              backgroundColor: card.accent,
              zIndex: wrapping ? 1 : 20 - distance * 5,
              transform: `translateX(calc(var(--fan-step) * var(--fan-spread, 1) * ${xFactor})) translateY(calc(var(--fan-spread, 1) * ${ty}px)) rotate(calc(var(--fan-spread, 1) * ${rot}deg)) scale(calc(1 - var(--fan-spread, 1) * ${scaleDrop}))`,
            }}
          >
            {isPortrait && <img className="fan-bg" src="./images/about-bg.webp" alt="" width="640" height="857" loading="lazy" decoding="async" />}
            <img className="fan-media" src={card.image} alt="" loading="lazy" decoding="async" />
            <span className="fan-card-copy">
              <small>{card.kicker}</small>
              <strong>{card.title}</strong>
              {card.subtitle && <small className="fan-sub">{card.subtitle}</small>}
            </span>
          </button>;
        })}
      </div>
    </div>
  </>;
}

function ProjectDetails({ project, repo }) {
  return <div className="proj-card"><header className="pm-head">
    <p className="pm-eyebrow">{project.category}</p><h2 id="dialog-title">{project.eyebrow}</h2>
    {repo && <div className="pm-gh-stats">{repo.language} · {repo.stargazers_count} stars · {repo.forks_count} forks</div>}
  </header>
    {project.image && <div className="pm-preview"><img src={project.image} alt={project.eyebrow + ' preview'} /></div>}
    <p className="pm-desc">{project.description}</p>
    <ul className="pm-tech">{project.tech.map(t => <li key={t}>{t}</li>)}</ul>
    <div className="pm-actions">{project.liveUrl && <a className="cs-action-btn primary" href={project.liveUrl} target="_blank" rel="noopener noreferrer">Live project</a>}
      <a className="cs-action-btn" href={project.githubUrl} target="_blank" rel="noopener noreferrer">Source code</a></div>
  </div>;
}

const projectVeils = {
  sonexa: 'var(--sonexa-surface)',
  retrokey: '#033e46',
  xiwat: '#00006e',
  focuslock: '#ffdb00',
  algobuddy: '#14288c',
};

export function PortfolioDialog({ selection, close: dismiss, repos }) {
  const ref = useRef(null);
  const closing = useRef(false);
  const source = useRef(null);
  const spreadAnim = useRef(null);
  const sheetAnim = useRef(null);
  const veilAnim = useRef(null);
  const id = selection.id;
  const project = data.projects.find(p => p.id === id);
  useWheel(id === 'sonexa', ref);

  function getOriginOffset(dialog, fallback) {
    const el = source.current?.isConnected ? source.current : document.querySelector('.me-plus-btn');
    const r = (dialog.classList.contains('me-dlg') && el ? el.getBoundingClientRect() : null) || fallback || el?.getBoundingClientRect();
    if (!r) return { dx: 0, dy: 24 };
    return {
      dx: Math.round(r.left + r.width / 2 - innerWidth / 2),
      dy: Math.round(r.top + r.height / 2 - innerHeight / 2)
    };
  }
  function getLiveRect(fallback) {
    return source.current?.isConnected ? source.current.getBoundingClientRect() : fallback;
  }
  function getCaseKeyframes(dialog, rect, forceAtTop = false) {
    const box = dialog.getBoundingClientRect();
    if (!rect || !box.width || !box.height) return null;
    const sheet = dialog.querySelector('.sheet');
    const atTop = forceAtTop || !sheet || sheet.scrollTop < 32;
    const dx = Math.round((rect.left + rect.width / 2) - (box.left + box.width / 2));
    const dy = atTop ? Math.round(rect.top - box.top) : 0;
    const topInset = atTop ? 0 : Math.max(0, Math.round(rect.top - box.top));
    const leftInset = Math.max(0, Math.round(rect.left - box.left - dx));
    const rightInset = Math.max(0, Math.round((box.right - rect.right) + dx));
    const bottomInset = atTop
      ? Math.max(0, Math.round(box.height - rect.height))
      : Math.max(0, Math.round(box.bottom - rect.bottom));
    const startRadius = getComputedStyle(document.querySelector('.tile.bp') || dialog).borderRadius || '40px';
    const endRadius = getComputedStyle(dialog).borderRadius || '42px';
    return {
      compact: {
        transform: `translate3d(${dx}px, ${dy}px, 0)`,
        clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px round ${startRadius})`
      },
      expanded: {
        transform: 'translate3d(0px, 0px, 0)',
        clipPath: `inset(0px 0px 0px 0px round ${endRadius})`
      }
    };
  }
  function getProjKeyframes(dialog, rect) {
    const box = dialog.getBoundingClientRect();
    if (!rect || !box.width || !box.height) return null;
    const minDx = Math.round(rect.right - box.right);
    const maxDx = Math.round(rect.left - box.left);
    const rawDx = Math.round((rect.left + rect.width / 2) - (box.left + box.width / 2));
    const dx = box.width >= rect.width ? Math.max(minDx, Math.min(maxDx, rawDx)) : rawDx;
    const leftInset = box.width >= rect.width ? Math.max(0, Math.round(rect.left - (box.left + dx))) : 0;
    const rightInset = box.width >= rect.width ? Math.max(0, Math.round((box.right + dx) - rect.right)) : 0;
    const scaleX = box.width >= rect.width ? 1 : +(rect.width / box.width).toFixed(4);
    const fitsY = box.height >= rect.height;
    const minDy = Math.round(rect.bottom - box.bottom);
    const maxDy = Math.round(rect.top - box.top);
    const rawDy = Math.round((rect.top + rect.height / 2) - (box.top + box.height / 2));
    const dy = fitsY ? Math.max(minDy, Math.min(maxDy, rawDy)) : rawDy;
    const topInset = fitsY ? Math.max(0, Math.round(rect.top - (box.top + dy))) : 0;
    const bottomInset = fitsY ? Math.max(0, Math.round((box.bottom + dy) - rect.bottom)) : 0;
    const scaleY = fitsY ? 1 : +(rect.height / box.height).toFixed(4);
    const sourceTile = source.current?.closest?.('.tile') || document.querySelector('.tile.bp');
    const startRadius = getComputedStyle(sourceTile || dialog).borderRadius || '40px';
    const endRadius = getComputedStyle(dialog).borderRadius || '42px';
    const scalePart = (scaleX !== 1 || scaleY !== 1) ? ` scale(${scaleX}, ${scaleY})` : '';
    return {
      compact: {
        transform: `translate3d(${dx}px, ${dy}px, 0)${scalePart}`,
        clipPath: `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px round ${startRadius})`
      },
      expanded: {
        transform: `translate3d(0px, 0px, 0)${scalePart ? ' scale(1, 1)' : ''}`,
        clipPath: `inset(0px 0px 0px 0px round ${endRadius})`
      }
    };
  }
  function revealTileAfterClose(withPhones) {
    const tile = source.current?.closest?.('.tile');
    if (!tile) return;
    if (withPhones) {
      [
        ['.phone-back-left', 0],
        ['.phone-back-right', 140],
        ['.phone-center', 280],
      ].forEach(([selector, delay]) => {
        tile.querySelector(selector)?.animate([
          { opacity: 0, translate: '0 42%' },
          { opacity: 1, translate: '0 0' }
        ], {
          delay, duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards'
        });
      });
    }
    const baseDelay = withPhones ? 180 : 0;
    const dur = 620;
    const textEase = { easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' };
    if (tile.classList.contains('bp')) {
      tile.querySelector('.cap h2')?.animate([
        { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ], { ...textEase, delay: baseDelay, duration: dur });
      tile.querySelectorAll('.cap-pill, .repo-badge').forEach(el => {
        el.animate([
          { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ], { ...textEase, delay: baseDelay + 120, duration: dur });
      });
      tile.querySelector('.bp-cta-pill')?.animate([
        { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ], { ...textEase, delay: baseDelay + 220, duration: dur });
    } else {
      tile.querySelector('.cap-title-row')?.animate([
        { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
      ], { ...textEase, delay: 40, duration: 640 });
    }
  }
  function closeSheetModal({ dialog, scroller, content, getKeyframes, veilOnUnscrolled, revealPhonesOnScrolled }) {
    sheetAnim.current?.cancel();
    veilAnim.current?.cancel();
    const veil = dialog.querySelector('.dlg-veil');
    const scrolled = scroller && scroller.scrollTop >= 32;
    const animateMorph = (duration, withPhones) => {
      const kf = getKeyframes(dialog, getLiveRect(selection.bounds), true);
      sheetAnim.current = kf
        ? dialog.animate([kf.expanded, kf.compact], { duration, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' })
        : dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' });
      sheetAnim.current.finished.then(() => {
        revealTileAfterClose(withPhones);
        dismiss();
      }, dismiss);
    };
    if (scrolled && veil) {
      veilAnim.current = veil.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards'
      });
      veilAnim.current.finished.then(() => {
        if (!ref.current?.isConnected) return;
        scroller.scrollTop = 0;
        if (content) content.style.opacity = '0';
        animateMorph(1500, revealPhonesOnScrolled);
      }, dismiss);
      return;
    }
    if (content) content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease', fill: 'forwards' });
    if (veilOnUnscrolled && veil) {
      veilAnim.current = veil.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards'
      });
    }
    animateMorph(1760, false);
  }
  function close() {
    if (closing.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return dismiss();
    closing.current = true;
    const dialog = ref.current;
    dialog.classList.add('is-closing');
    const opening = sheetAnim.current;
    if (opening?.playState === 'running') {
      opening.reverse();
      opening.finished.then(dismiss, dismiss);
      return;
    }
    if (dialog.classList.contains('case')) {
      const sheet = dialog.querySelector('.sheet');
      closeSheetModal({
        dialog,
        scroller: sheet,
        content: sheet?.querySelector('.cs'),
        getKeyframes: getCaseKeyframes,
        veilOnUnscrolled: false,
        revealPhonesOnScrolled: true
      });
      return;
    }
    if (dialog.classList.contains('proj-dlg')) {
      const card = dialog.querySelector('.proj-card');
      closeSheetModal({
        dialog,
        scroller: card || dialog,
        content: card,
        getKeyframes: getProjKeyframes,
        veilOnUnscrolled: true,
        revealPhonesOnScrolled: false
      });
      return;
    }
    if (dialog.classList.contains('cf-dlg')) {
      sheetAnim.current?.cancel();
      sheetAnim.current = dialog.animate([
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(0, 10px, 0) scale(0.95)' }
      ], { duration: 380, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' });
      sheetAnim.current.finished.then(dismiss, dismiss);
      return;
    }
    const stage = dialog.querySelector('.carousel-stage, .cf-card') || dialog.lastElementChild || dialog.firstElementChild;
    if (dialog.classList.contains('me-dlg')) {
      dialog.classList.add('is-animating');
      spreadAnim.current?.cancel();
      dialog.animate([{ '--fan-spread': 1 }, { '--fan-spread': 0 }], {
        duration: 460, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards'
      });
      const { dx, dy } = getOriginOffset(dialog, selection.bounds);
      const anim = stage.animate([
        { opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)', filter: 'blur(0px)' },
        { opacity: 0.94, transform: `translate3d(${Math.round(dx * 0.65)}px, ${Math.round(dy * 0.65)}px, 0) scale(0.34)`, filter: 'blur(4px)', offset: 0.68 },
        { opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.05)`, filter: 'blur(10px)' }
      ], { delay: 380, duration: 540, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'both' });
      anim.finished.then(() => {
        source.current?.animate?.([{ transform: 'scale(0.84)' }, { transform: 'scale(1)' }], {
          duration: 340, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)'
        });
        dismiss();
      }, dismiss);
      return;
    }
    const origin = dialog.dataset.origin || '0px, 16px, 0';
    const anim = stage ? stage.animate([
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' },
      { opacity: 0, transform: `translate3d(${origin}) scale(0.88)`, filter: 'blur(8px)' }
    ], { duration: 300, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards' })
      : dialog.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 0.9 }], {
        duration: 280, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'forwards'
      });
    anim.finished.then(dismiss, dismiss);
  }
  useLayoutEffect(() => {
    const dialog = ref.current;
    const trigger = selection.trigger || document.activeElement;
    source.current = id === 'journey' ? (document.querySelector('.me-plus-btn') || trigger) : trigger;
    dialog.showModal();
    document.documentElement.classList.add('modal-open');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const stage = dialog.querySelector('.carousel-stage, .cf-card') || dialog.lastElementChild || dialog.firstElementChild;
      if (dialog.classList.contains('case')) {
        const kf = getCaseKeyframes(dialog, selection.bounds || getLiveRect(null));
        const anim = kf
          ? dialog.animate([kf.compact, kf.expanded], { duration: 1760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
          : dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        sheetAnim.current = anim;
        anim.finished.then(() => {
          if (sheetAnim.current === anim) sheetAnim.current = null;
        }, () => { });
      } else if (dialog.classList.contains('proj-dlg')) {
        const kf = getProjKeyframes(dialog, selection.bounds || getLiveRect(null));
        const veil = dialog.querySelector('.dlg-veil');
        const card = dialog.querySelector('.proj-card');
        if (veil) {
          veilAnim.current?.cancel();
          veilAnim.current = veil.animate([{ opacity: 1 }, { opacity: 0 }], {
            delay: 160, duration: 540, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards'
          });
        }
        if (card) {
          card.animate([{ opacity: 0 }, { opacity: 1 }], {
            delay: 140, duration: 480, easing: 'ease', fill: 'backwards'
          });
        }
        const anim = kf
          ? dialog.animate([kf.compact, kf.expanded], { duration: 1760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
          : dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1760, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        sheetAnim.current = anim;
        anim.finished.then(() => {
          if (sheetAnim.current === anim) sheetAnim.current = null;
        }, () => { });
      } else if (dialog.classList.contains('me-dlg')) {
        const { dx, dy } = getOriginOffset(dialog, selection.bounds);
        dialog.dataset.origin = `${dx}px, ${dy}px, 0`;
        dialog.classList.add('is-animating');
        spreadAnim.current = dialog.animate([{ '--fan-spread': 0 }, { '--fan-spread': 1 }], {
          delay: 360, duration: 720, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both'
        });
        spreadAnim.current.finished.then(() => {
          dialog.classList.remove('is-animating');
        }, () => { });
        stage?.animate([
          { opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.06)`, filter: 'blur(12px)' },
          { opacity: 1, transform: `translate3d(${Math.round(dx * 0.22)}px, ${Math.round(dy * 0.22)}px, 0) scale(0.76)`, filter: 'blur(2px)', offset: 0.38 },
          { opacity: 1, transform: 'translate3d(0px, 0px, 0) scale(1)', filter: 'blur(0px)' }
        ], { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      } else if (dialog.classList.contains('cf-dlg')) {
        const anim = dialog.animate([
          { opacity: 0, transform: 'translate3d(0, 14px, 0) scale(0.94)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
        ], { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
        sheetAnim.current = anim;
        anim.finished.then(() => {
          if (sheetAnim.current === anim) sheetAnim.current = null;
        }, () => { });
      } else {
        const r = selection.bounds || trigger?.getBoundingClientRect();
        const dx = r ? Math.round((r.left + r.width / 2 - innerWidth / 2) * 0.24) : 0;
        const dy = r ? Math.round((r.top + r.height / 2 - innerHeight / 2) * 0.24) : 18;
        dialog.dataset.origin = `${dx}px, ${dy}px, 0`;
        stage?.animate([
          { opacity: 0, transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.78)`, filter: 'blur(10px)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)', filter: 'blur(0px)' }
        ], { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      }
    }
    return () => {
      spreadAnim.current?.cancel();
      sheetAnim.current?.cancel();
      veilAnim.current?.cancel();
      dialog.close();
      document.documentElement.classList.remove('modal-open');
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [selection]);

  const theme = { sonexa: 'case', journey: 'me-dlg', coffee: 'cf-dlg' }[id] || 'proj-dlg';
  return <dialog ref={ref} className={theme} aria-labelledby={id === 'sonexa' ? 'cs-title' : 'dialog-title'}
    onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === ref.current) close(); }}>
    {projectVeils[id] && <div className="dlg-veil" aria-hidden="true" style={{ background: projectVeils[id] }} />}
    {id === 'sonexa' && <button className="dlg-close case-close" onClick={close} aria-label="Close case study">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>}
    {id !== 'sonexa' && id !== 'journey' && <button className="dlg-close modal-close" onClick={close} aria-label="Close dialog">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
    </button>}
    {id === 'sonexa' ? (
      <Suspense fallback={<div className="sheet" id="case-sheet" aria-busy="true" />}>
        <CaseStudy close={close} />
      </Suspense>
    ) : project ? <ProjectDetails project={project} repo={repos?.find(r => r.name === project.repo)} /> :
      id === 'journey' ? <Journey close={close} /> : <div className="cf-card">
        <h2 id="dialog-title">Let’s connect</h2>
        <p className="cf-body">Based in {data.profile.location} — find me here.</p>
        <div className="cf-icon-row">{data.socials.filter(s => ['github', 'linkedin', 'codolio', 'resume'].includes(s.id)).map(s =>
          <a key={s.id} className="cf-icon-link" href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (${s.handle})`}>
            <span className="icon-btn" data-social={s.id} aria-hidden="true"><SocialGlyph id={s.id} /></span>
            <span className="cf-icon-label">{s.label}</span>
          </a>)}</div>
      </div>}
  </dialog>;
}
