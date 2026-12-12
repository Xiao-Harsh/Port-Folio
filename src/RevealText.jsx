import React, { useEffect, useRef } from 'react';

const rootObservers = new WeakMap();

function observeReveal(root, el, onIntersect) {
  const key = root || document;
  let entry = rootObservers.get(key);
  if (!entry) {
    const callbacks = new Map();
    const observer = new IntersectionObserver(entries => {
      for (const item of entries) {
        if (!item.isIntersecting) continue;
        const cb = callbacks.get(item.target);
        if (cb) {
          callbacks.delete(item.target);
          observer.unobserve(item.target);
          cb();
        }
      }
    }, { root: root || null, rootMargin: '0px 0px -5% 0px' });
    entry = { observer, callbacks };
    rootObservers.set(key, entry);
  }
  entry.callbacks.set(el, onIntersect);
  entry.observer.observe(el);
  return () => {
    entry.callbacks.delete(el);
    entry.observer.unobserve(el);
  };
}

// Keep words intact when the heading wraps; share one observer per scroll root.
export function RevealText({ children, offset = 0 }) {
  const text = useRef(null);
  useEffect(() => {
    const el = text.current;
    if (!el) return;
    return observeReveal(el.closest('.sheet'), el, () => {
      el.classList.add('entered');
    });
  }, []);
  return (
    <span className="reveal-words" ref={text}>
      {children.trim().split(/\s+/).map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && ' '}<span style={{ '--order': offset + i }}>{word}</span>
        </React.Fragment>
      ))}
    </span>
  );
}
