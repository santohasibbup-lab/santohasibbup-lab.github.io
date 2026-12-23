import { gsap } from 'gsap';
import { setTransition, ease } from '../engine';
import { startIdle } from './idle';
import { registerButtonFill } from './interactions';
import { startSutraDriver } from './sutra';

let pendingLabel = '';

export function setupMotion() {
  startIdle();
  registerButtonFill();
  startSutraDriver();

  document.addEventListener(
    'click',
    (e) => {
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>('a[href]');
      if (!a) return;
      const text = (a.dataset.transitionLabel || a.textContent || '').trim().replace(/\s+/g, ' ');
      pendingLabel = text.slice(0, 36);
    },
    true
  );

  // Folio Curtain transition: deep ink panel wipes upward with destination label
  setTransition({
    leave: (c) => {
      const panel = c.querySelector<HTMLElement>('.curtain__panel');
      const label = c.querySelector<HTMLElement>('[data-curtain-label]');
      if (label) label.textContent = pendingLabel;
      if (!panel) return gsap.timeline();
      return gsap
        .timeline()
        .set(c, { autoAlpha: 1 })
        .fromTo(panel, { yPercent: 100 }, { yPercent: 0, duration: 0.42, ease: ease.inOut });
    },
    enter: (c) => {
      const panel = c.querySelector<HTMLElement>('.curtain__panel');
      if (!panel) return gsap.timeline();
      return gsap
        .timeline()
        .to(panel, { yPercent: -100, duration: 0.52, ease: ease.inOut })
        .set(c, { autoAlpha: 0 });
    },
  });
}
