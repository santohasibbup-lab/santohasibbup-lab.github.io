import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPage, prefersReducedMotion } from '../engine';
import { idle } from './idle';

gsap.registerPlugin(ScrollTrigger);

// Single concept driver: moves the Sutra Meridian needle and ticks using
// scroll position + pointer lag + gentle idle breathing while on screen.
// Also coordinates the sticky lineage narrative chapters on the home page.
export function startSutraDriver() {
  onPage(() => {
    const heroDiagram = document.querySelector<HTMLElement>('[data-sutra-hero]');
    const bead = document.querySelector<SVGCircleElement>('[data-sutra-bead]');
    const pulse = document.querySelector<SVGCircleElement>('[data-sutra-pulse]');
    const progressLine = document.querySelector<SVGLineElement>('[data-sutra-progress]');

    const cleanups: Array<() => void> = [];

    if (heroDiagram && bead && progressLine && !prefersReducedMotion()) {
      const yMin = 54;
      const yMax = 354;
      let scrollFrac = 0;

      const tick = () => {
        const breath = Math.sin(idle.t * 1.15) * 0.04;
        const ptr = idle.y * 0.08;
        const p = gsap.utils.clamp(0, 1, 0.22 + scrollFrac * 0.68 + breath + ptr);
        const y = yMin + (yMax - yMin) * p;
        bead.setAttribute('cy', y.toFixed(2));
        if (pulse) {
          pulse.setAttribute('cy', y.toFixed(2));
          const r = 10 + Math.sin(idle.t * 2.2) * 3;
          pulse.setAttribute('r', r.toFixed(2));
          pulse.setAttribute('opacity', (0.28 + Math.sin(idle.t * 2.2) * 0.14).toFixed(2));
        }
        progressLine.setAttribute('y2', y.toFixed(2));
      };

      let active = false;
      const startTick = () => {
        if (!active) {
          active = true;
          gsap.ticker.add(tick);
        }
      };
      const stopTick = () => {
        if (active) {
          active = false;
          gsap.ticker.remove(tick);
        }
      };
      const st = ScrollTrigger.create({
        trigger: heroDiagram,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollFrac = self.progress;
        },
        onToggle: (self) => {
          if (self.isActive) startTick();
          else stopTick();
        },
      });
      startTick();
      cleanups.push(() => {
        stopTick();
        st.kill();
      });
    }

    // Sticky Sutra narrative chapter switcher on `/`
    const chapters = gsap.utils.toArray<HTMLElement>('[data-sutra-chapter]');
    const stageNodes = gsap.utils.toArray<HTMLElement>('[data-stage-node]');
    const stageLabel = document.querySelector<HTMLElement>('[data-stage-label]');
    const stageRelation = document.querySelector<HTMLElement>('[data-stage-relation]');
    const stageQuote = document.querySelector<HTMLElement>('[data-stage-quote]');
    const stageLink = document.querySelector<HTMLAnchorElement>('[data-stage-link]');

    if (chapters.length && stageNodes.length) {
      const setActive = (idx: number) => {
        const ch = chapters[idx];
        if (!ch) return;
        chapters.forEach((el, i) => el.classList.toggle('is-active', i === idx));
        stageNodes.forEach((el, i) => el.classList.toggle('is-active', i === idx));
        if (stageLabel) stageLabel.textContent = ch.dataset.nodeLabel || '';
        if (stageRelation) stageRelation.textContent = ch.dataset.nodeRelation || '';
        if (stageQuote) stageQuote.textContent = ch.dataset.nodeQuote || '';
        if (stageLink && ch.dataset.nodeHref) stageLink.href = ch.dataset.nodeHref;
      };

      setActive(0);

      chapters.forEach((ch, idx) => {
        const st = ScrollTrigger.create({
          trigger: ch,
          start: 'top 58%',
          end: 'bottom 42%',
          onToggle: (self) => {
            if (self.isActive) setActive(idx);
          },
        });
        cleanups.push(() => st.kill());
      });
    }

    return () => cleanups.forEach((fn) => fn());
  });
}
