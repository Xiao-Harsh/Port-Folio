import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const desktopMotion = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';
const wheel = {
  autoRaf: true,
  lerp: 0,
  duration: 1.1,
  easing: t => 1 - (1 - t) ** 4,
  smoothWheel: true,
  wheelMultiplier: 1.1,
};

function getDocTop(el) {
  let y = 0;
  let cur = el;
  while (cur) {
    y += cur.offsetTop || 0;
    cur = cur.offsetParent;
  }
  return y;
}

export function useWheel(enabled, sheet) {
  const instance = useRef(null);
  useEffect(() => {
    const media = matchMedia(desktopMotion);
    function configure() {
      instance.current?.destroy();
      instance.current = null;
      if (!enabled || !media.matches) return;
      const wrapper = sheet?.current?.querySelector('.sheet');
      instance.current = new Lenis(wrapper ? { ...wheel, wrapper, content: wrapper } : wheel);
    }
    configure();
    media.addEventListener('change', configure);
    return () => {
      media.removeEventListener('change', configure);
      instance.current?.destroy();
      instance.current = null;
    };
  }, [enabled, sheet]);
  return instance;
}

export function aboutLanding(about) {
  if (!about) return 0;
  if (!matchMedia('(min-width: 761px)').matches) return getDocTop(about) - 24;
  const copy = about.querySelector('.about-copy');
  if (!copy) return getDocTop(about) - 24;
  const readingTop = Math.max(80, (innerHeight - copy.offsetHeight) / 2 + 18);
  return getDocTop(about) + copy.offsetTop - readingTop;
}

export function resolveTargetY(id) {
  if (!id || id === 'top' || id === 'work' || id === 'main-content') return 0;
  const target = document.getElementById(id);
  if (!target) return null;
  const anchor = target.id === 'about'
    ? aboutLanding(target)
    : getDocTop(target) - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0);
  return Math.max(0, Math.min(document.documentElement.scrollHeight - innerHeight, anchor));
}

export function usePageMotion() {
  const [active, setActive] = useState('work');
  useEffect(() => {
    const about = document.getElementById('about');
    const footer = document.getElementById('contact');
    const scene = document.getElementById('about-scene');
    const work = document.getElementById('work');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = matchMedia('(min-width:761px)');
    const hero = document.querySelector('.hero');
    const page = hero?.closest('.page');
    if (!about || !footer || !scene || !hero || !page) return;

    let introAnims = [];
    let introTimer = 0;
    const interrupts = ['wheel', 'touchstart', 'keydown'];
    const initialHashId = location.hash.slice(1);
    const target = initialHashId ? document.getElementById(initialHashId) : null;
    const isSectionHash = (target && target.id !== 'work' && target.id !== 'top') || initialHashId === 'sonexa-case';
    const tiles = [...document.querySelectorAll('.tile.rv')];
    const runIntro = !reduce.matches && !isSectionHash && scrollY < 40;
    let cancelled = false;
    let tilesReleased = !runIntro;
    const clamp = value => Math.max(0, Math.min(1, value));
    let previousY = scrollY;
    let previousTime = performance.now();
    let upwards = false;
    let phase;
    let pending = 0;

    let metrics = {
      height: innerHeight,
      start: 0,
      end: 1,
      heroEnd: 0,
      aboutDocTop: 0,
      footerDocTop: 0,
      sceneDocTop: 0,
      sceneHeight: 1,
    };

    function measureMetrics() {
      const height = window.innerHeight;
      metrics = {
        height,
        start: desktop.matches ? aboutLanding(about) : getDocTop(footer) - height,
        end: Math.max(1, document.documentElement.scrollHeight - height),
        heroEnd: Math.max(1, getDocTop(hero) + hero.offsetHeight),
        aboutDocTop: getDocTop(about),
        footerDocTop: getDocTop(footer),
        sceneDocTop: getDocTop(scene),
        sceneHeight: Math.max(1, scene.offsetHeight),
      };
    }

    const last = {
      approach: '',
      fade: '',
      inert: null,
      tide: '',
      contactVisible: null,
      heroExit: '',
      ppy: '',
      bgy: '',
      active: 'work',
    };

    function update(time = performance.now()) {
      pending = 0;
      const { height, start, end, heroEnd, aboutDocTop, footerDocTop, sceneDocTop, sceneHeight } = metrics;
      const top = footerDocTop - scrollY;
      const aboutTop = aboutDocTop - scrollY;
      const portraitTop = sceneDocTop - scrollY;
      const y = scrollY;

      const nextApproach = Math.max(0, Math.round(top)) + 'px';
      if (nextApproach !== last.approach) {
        last.approach = nextApproach;
        footer.style.setProperty('--approach', nextApproach);
      }

      const targetPhase = clamp((y - start) / Math.max(1, end - start));
      if (y !== previousY) upwards = y < previousY;
      previousY = y;
      const dt = Math.min(64, Math.max(0, time - previousTime));
      previousTime = time;
      if (phase === undefined || reduce.matches) phase = targetPhase;
      phase += (targetPhase - phase) * (1 - Math.exp(-dt / (upwards ? 240 : 340)));
      if (Math.abs(phase - targetPhase) < 0.0005) phase = targetPhase;

      const fade = reduce.matches ? 0 : clamp((phase - (upwards ? 0.52 : 0.56)) / 0.34);
      const fadeStr = fade.toFixed(4);
      if (fadeStr !== last.fade) {
        last.fade = fadeStr;
        about.style.setProperty('--fade', fadeStr);
      }
      const nextInert = fade === 1;
      if (nextInert !== last.inert) {
        last.inert = nextInert;
        about.inert = nextInert;
      }

      const tide = reduce.matches ? 1 : clamp((phase - (upwards ? 0.46 : 0.42)) / (upwards ? 0.44 : 0.46));
      const tideStr = tide.toFixed(4);
      if (tideStr !== last.tide) {
        last.tide = tideStr;
        footer.style.setProperty('--tide', tideStr);
      }

      const contactVisible = reduce.matches || phase > (upwards ? 0.78 : 0.74);
      if (contactVisible !== last.contactVisible) {
        last.contactVisible = contactVisible;
        footer.classList.toggle('contact-visible', contactVisible);
      }

      const exit = clamp((y / heroEnd - 0.28) / 0.5);
      const heroExitStr = (reduce.matches ? 0 : exit * exit * (3 - 2 * exit)).toFixed(4);
      if (heroExitStr !== last.heroExit) {
        last.heroExit = heroExitStr;
        page.style.setProperty('--hero-exit', heroExitStr);
      }

      if (phase !== targetPhase) schedule();

      const offset = (portraitTop + sceneHeight / 2 - height / 2) / height;
      const ppyStr = (reduce.matches ? 0 : Math.max(-22, Math.min(22, -28 * offset))).toFixed(2) + 'px';
      const bgyStr = (reduce.matches ? 0 : Math.max(-14, Math.min(14, 16 * offset))).toFixed(2) + 'px';
      if (ppyStr !== last.ppy) {
        last.ppy = ppyStr;
        scene.style.setProperty('--ppy', ppyStr);
      }
      if (bgyStr !== last.bgy) {
        last.bgy = bgyStr;
        scene.style.setProperty('--bgy', bgyStr);
      }

      const nextActive = top < height * 0.36 || y >= end - 2
        ? 'contact' : aboutTop < height * 0.55 ? 'about' : 'work';
      if (nextActive !== last.active) {
        last.active = nextActive;
        setActive(nextActive);
      }
    }

    function schedule() { if (!pending) pending = requestAnimationFrame(update); }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add(entry.target === scene ? 'on' : 'seen');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: desktop.matches ? '0px 0px -12% 0px' : '0px 0px 40px 0px' });

    let followTimer = 0;
    let navTimer = 0;
    let remainingReleased = !runIntro;
    const [firstTile, ...restTiles] = tiles;
    const releaseFollowTiles = () => {
      clearTimeout(followTimer);
      followTimer = 0;
      if (cancelled || remainingReleased) return;
      remainingReleased = true;
      restTiles.forEach(el => observer.observe(el));
    };

    const settleHero = event => {
      interrupts.forEach(type => window.removeEventListener(type, settleHero, true));
      clearTimeout(introTimer);
      clearTimeout(navTimer);
      clearTimeout(followTimer);
      introAnims.forEach(a => a.cancel());
      introAnims = [];
      document.documentElement.classList.remove('intro-lock', 'intro-nav');
      if (!cancelled && !tilesReleased) {
        tilesReleased = true;
        if (desktop.matches || event) {
          remainingReleased = true;
          tiles.forEach(el => observer.observe(el));
        } else {
          if (firstTile) observer.observe(firstTile);
          followTimer = setTimeout(releaseFollowTiles, 760);
        }
      }
      schedule();
    };

    const onScrollRelease = () => {
      if (tilesReleased && !remainingReleased && scrollY > 12) releaseFollowTiles();
      schedule();
    };

    if (runIntro) {
      interrupts.forEach(type => window.addEventListener(type, settleHero, { passive: true, capture: true }));
      observer.observe(scene);
    } else {
      [...tiles, scene].forEach(el => observer.observe(el));
    }

    let intro = 0;
    let fontFallback = 0;
    measureMetrics();

    if (initialHashId && initialHashId !== 'sonexa-case') {
      const y = resolveTargetY(initialHashId);
      if (y !== null) window.scrollTo({ top: y, behavior: 'instant' });
      else target?.scrollIntoView({ behavior: 'instant' });
    }

    function beginIntro() {
      if (cancelled || intro) return;
      if (window.__goFallback) {
        clearTimeout(window.__goFallback);
        window.__goFallback = 0;
      }
      if (!tilesReleased) document.documentElement.classList.add('intro-nav');
      intro = requestAnimationFrame(() => {
        document.documentElement.classList.add('go');
        if (!tilesReleased) {
          navTimer = setTimeout(() => {
            document.documentElement.classList.remove('intro-nav');
          }, 450);
          const rest = hero.offsetHeight;
          const opening = Math.max(rest, innerHeight * 0.76 - 100);
          const shift = Math.round(opening - rest);
          if (shift > 2) {
            const heroShift = Math.round(shift / 2);
            const timing = { delay: 2050, duration: 1100, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'backwards' };
            introAnims = [
              hero.animate([{ transform: `translate3d(0, ${heroShift}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], timing),
              work?.animate([{ transform: `translate3d(0, ${shift}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], timing),
              about.animate([{ transform: `translate3d(0, ${shift}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], timing),
            ].filter(Boolean);
          }
          introTimer = setTimeout(settleHero, 3150);
        } else {
          document.documentElement.classList.remove('intro-lock', 'intro-nav');
        }
        measureMetrics();
        schedule();
      });
    }

    if (!runIntro) {
      document.documentElement.classList.remove('intro-lock');
      beginIntro();
    } else if (document.fonts && typeof document.fonts.load === 'function') {
      fontFallback = setTimeout(beginIntro, 1800);
      Promise.all([
        document.fonts.load('500 100px "Bricolage Grotesque"'),
        document.fonts.load('400 18px "Instrument Sans"'),
      ]).then(() => {
        clearTimeout(fontFallback);
        beginIntro();
      }).catch(() => {
        clearTimeout(fontFallback);
        beginIntro();
      });
    } else {
      beginIntro();
    }

    const onResize = () => {
      measureMetrics();
      schedule();
    };
    const onSettleEvent = () => settleHero(true);
    const onSyncEvent = () => {
      measureMetrics();
      update();
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onResize) : null;
    ro?.observe(page);

    update();
    window.addEventListener('scroll', onScrollRelease, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('portfolio:settle-intro', onSettleEvent);
    window.addEventListener('portfolio:sync-motion', onSyncEvent);
    reduce.addEventListener('change', onResize);
    return () => {
      cancelled = true;
      clearTimeout(followTimer);
      settleHero();
      clearTimeout(fontFallback);
      ro?.disconnect();
      observer.disconnect();
      cancelAnimationFrame(intro);
      cancelAnimationFrame(pending);
      window.removeEventListener('scroll', onScrollRelease);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('portfolio:settle-intro', onSettleEvent);
      window.removeEventListener('portfolio:sync-motion', onSyncEvent);
      reduce.removeEventListener('change', onResize);
    };
  }, []);
  return active;
}
