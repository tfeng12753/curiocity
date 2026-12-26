import { gsap } from 'gsap';

// Animate content inside the scene transitions. The canvases
// and the hand tracker's hit rectangles don't inherit an extra transform.
export function enablePlayMotion() {
  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    let pressed: HTMLElement | null = null;
    const press = (event: PointerEvent) => {
      pressed = (event.target as Element).closest('button:enabled');
      if (pressed) gsap.to(pressed, { scaleX: 1.025, scaleY: 0.93, duration: 0.09, overwrite: 'auto' });
    };
    const release = () => {
      if (pressed)
        gsap.to(pressed, {
          scaleX: 1,
          scaleY: 1,
          ease: 'elastic.out(1,.55)',
          duration: 0.42,
          overwrite: 'auto',
          clearProps: 'transform',
        });
      pressed = null;
    };
    const enter = (el: Element) => {
      if (el.matches('.welcome')) {
        gsap.from(el.querySelectorAll('i'), {
          y: -28,
          opacity: 0,
          stagger: 0.037,
          duration: 0.52,
          ease: 'back.out(1.8)',
        });
        gsap.from(el.querySelectorAll('p, .role-options'), {
          y: 14,
          opacity: 0,
          duration: 0.4,
          delay: 0.33,
          stagger: 0.08,
        });
      }
      if (
        el.matches(
          '.play-dialog, .player-sheet, .teacher__inner, .lesson__scene .task__stage, .world-heading, .entrance__art, .city__hud',
        )
      )
        gsap.from(el, {
          y: 16,
          opacity: 0,
          duration: 0.38,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        });
      if (el.matches('.gleam, .city-art, .entrance__art .landmark, .park-spark'))
        gsap.to(el, {
          y: -7,
          rotation: 2.5,
          duration: 2 + Math.random(),
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      if (el.matches('.curio--cheer,.curio--happy,.complete__badge-icon,.is-correct,.task__success-label'))
        gsap.from(el, { scale: 0.78, rotation: -8, duration: 0.56, ease: 'back.out(2.6)' });
      if (el.matches('button.is-nudge,.curio--think'))
        gsap.fromTo(el, { x: -4 }, { x: 4, repeat: 3, yoyo: true, duration: 0.09, clearProps: 'transform' });
      if (el.matches('.task__success,.complete__hero,.option.is-correct')) {
        for (let i = 0; i < 7; i++) {
          const star = document.createElement('span');
          star.className = 'reward-star';
          star.setAttribute('aria-hidden', 'true');
          el.appendChild(star);
          const angle = ((i + 1) * Math.PI) / 8;
          gsap.fromTo(
            star,
            { scale: 0 },
            {
              x: Math.cos(angle) * 144,
              y: -Math.sin(angle) * 136,
              rotation: i * 68,
              scale: 1,
              duration: 0.85,
              delay: i * 0.035,
              ease: 'power2.out',
              onComplete: () => star.remove(),
            },
          );
        }
      }
    };
    const selectors =
      '.welcome,.play-dialog,.player-sheet,.teacher__inner,.task__stage,.world-heading,.entrance__art,.city__hud,.gleam,.city-art,.entrance__art .landmark,.park-spark,.curio--cheer,.curio--happy,.complete__badge-icon,.is-correct,.task__success-label,button.is-nudge,.curio--think,.task__success,.complete__hero';
    const scan = (el: Element) => {
      if (el.matches(selectors)) enter(el);
      el.querySelectorAll(selectors).forEach(enter);
    };
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'attributes') {
          const node = record.target as Element;
          if (node.matches('.curio,button.is-nudge,.option.is-correct')) enter(node);
          continue;
        }
        record.removedNodes.forEach((n) => {
          if (n instanceof Element) {
            gsap.killTweensOf(n);
            gsap.killTweensOf(n.querySelectorAll(selectors));
          }
        });
        record.addedNodes.forEach((n) => {
          if (n instanceof Element) scan(n);
        });
      }
    });
    scan(document.body);
    observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['class'] });
    document.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  });
  if (import.meta.hot) import.meta.hot.dispose(() => media.revert());
}
