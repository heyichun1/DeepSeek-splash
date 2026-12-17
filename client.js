window.__ModuleLoader__.load({
  id: '@local/dsh-splash',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const WINDOW_FLAG = '__dshSplashPlayed';
    const TOTAL = 4000;
    const FADE = 600;
    const REDUCED_TOTAL = 900;
    const REDUCED_FADE = 200;

    function prefersReduced() {
      try { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
    }

    function isPageReload() {
      try {
        const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
        return !!(nav && nav.type === 'reload');
      } catch (e) { return false; }
    }

    const CSS = [
      '.dsh-splash{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;overflow:hidden;pointer-events:auto;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);transition:opacity .6s ease;font-family:inherit;user-select:none;cursor:pointer;outline:none}',
      '.dsh-splash.is-closing{opacity:0}',
      '.dsh-splash-glow{position:absolute;inset:-20%;background:radial-gradient(circle at 50% 44%, color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent) 0%, transparent 56%);animation:dsh-splash-breathe 4s ease-in-out both}',
      '.dsh-splash-core{position:relative;display:flex;flex-direction:column;align-items:center;gap:24px}',
      '.dsh-splash-mark{width:88px;height:88px;color:var(--dsw-alias-brand-primary);animation:dsh-splash-mark-in .9s cubic-bezier(.2,.7,.2,1) both}',
      '.dsh-splash-ring{transform-origin:48px 48px;animation:dsh-splash-spin 4s linear both}',
      '.dsh-splash-name{font-size:21px;font-weight:600;letter-spacing:.3em;margin-right:-.3em;white-space:nowrap;animation:dsh-splash-name-in 1.1s cubic-bezier(.2,.7,.2,1) .25s both}',
      '.dsh-splash-bar{width:200px;height:2px;border-radius:2px;background:color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);overflow:hidden}',
      '.dsh-splash-bar i{display:block;width:100%;height:100%;background:var(--dsw-alias-brand-primary);transform-origin:left center;animation:dsh-splash-bar 3.2s cubic-bezier(.35,.05,.25,1) .35s both}',
      '@keyframes dsh-splash-mark-in{0%{opacity:0;transform:scale(.7)}100%{opacity:1;transform:scale(1)}}',
      '@keyframes dsh-splash-spin{to{transform:rotate(360deg)}}',
      '@keyframes dsh-splash-name-in{0%{opacity:0;letter-spacing:.55em}100%{opacity:1;letter-spacing:.3em}}',
      '@keyframes dsh-splash-bar{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}',
      '@keyframes dsh-splash-breathe{0%,100%{opacity:.5}50%{opacity:1}}',
      '@media (prefers-reduced-motion: reduce){.dsh-splash{transition:none}.dsh-splash-glow,.dsh-splash-mark,.dsh-splash-ring,.dsh-splash-name,.dsh-splash-bar i{animation:none}}',
    ].join('\n');

    function Splash() {
      const [phase, setPhase] = React.useState(function () {
        try {
          if (window[WINDOW_FLAG]) return 'done';
          if (isPageReload()) return 'done';
        } catch (e) { /* fall through and play */ }
        return 'show';
      });
      const rootRef = React.useRef(null);
      const reduce = prefersReduced();
      const total = reduce ? REDUCED_TOTAL : TOTAL;
      const fade = reduce ? REDUCED_FADE : FADE;

      React.useEffect(function () {
        if (phase !== 'show') return undefined;
        try { window[WINDOW_FLAG] = true; } catch (e) { /* ignore */ }
        if (rootRef.current) {
          try { rootRef.current.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
        }
        const fadeTimer = setTimeout(function () { setPhase('closing'); }, total - fade);
        const endTimer = setTimeout(function () { setPhase('done'); }, total);
        return function () {
          clearTimeout(fadeTimer);
          clearTimeout(endTimer);
        };
        // The splash runs once per mount; duration is read at mount time.
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      React.useEffect(function () {
        if (phase !== 'closing') return undefined;
        // Fallback for when transitionend never fires (reduced motion, background throttling).
        const timer = setTimeout(function () { setPhase('done'); }, fade + 250);
        return function () { clearTimeout(timer); };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [phase]);

      function handleKeyDown(event) {
        if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
          event.preventDefault();
          event.stopPropagation();
          setPhase('closing');
        } else if (event.key === 'Tab') {
          event.preventDefault();
        }
      }

      function handleTransitionEnd(event) {
        if (event.target === event.currentTarget && event.propertyName === 'opacity' && phase === 'closing') {
          setPhase('done');
        }
      }

      if (phase === 'done') return null;

      return h('div', {
        ref: rootRef,
        className: 'dsh-splash' + (phase === 'closing' ? ' is-closing' : ''),
        tabIndex: 0,
        role: 'dialog',
        'aria-modal': 'true',
        'aria-label': 'DeepSeek Harness',
        onClick: function () { setPhase('closing'); },
        onKeyDown: handleKeyDown,
        onTransitionEnd: handleTransitionEnd,
      },
        h('style', null, CSS),
        h('div', { className: 'dsh-splash-glow', 'aria-hidden': true }),
        h('div', { className: 'dsh-splash-core' },
          h('svg', { className: 'dsh-splash-mark', viewBox: '0 0 96 96', 'aria-hidden': true },
            h('circle', {
              className: 'dsh-splash-ring',
              cx: 48, cy: 48, r: 30, fill: 'none',
              stroke: 'currentColor', strokeWidth: 3, strokeLinecap: 'round',
              strokeDasharray: '36 152',
            }),
            h('path', {
              d: 'M48 26 L53.2 42.8 L70 48 L53.2 53.2 L48 70 L42.8 53.2 L26 48 L42.8 42.8 Z',
              fill: 'currentColor',
            })
          ),
          h('div', { className: 'dsh-splash-name' }, 'DeepSeek Harness'),
          h('div', { className: 'dsh-splash-bar', 'aria-hidden': true }, h('i', null))
        )
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () => ctx.slots.register(
          { name: 'shell.overlay', id: 'dsh-splash', order: -100 },
          Splash
        ));
      },
    };
  },
});
