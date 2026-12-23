# Bangladesh Bank Circular Archive: Design & Art Direction

## Phase 0: Brief

- **Subject:** Bangladesh Bank Circular Archive, an English-first research index of central bank circulars across all issuing departments and years.
- **Audience:** Bank compliance desks, Authorized Dealers (ADs), IT/ITES and goods exporters, legal researchers, and analysts working across English and Bangla regulatory filings.
- **Job:** Let a visitor locate any circular in under 3 seconds, verify whether it is active, amended, superseded, or repealed, read the literal Bangla-to-English translation beside the original Bangla text, and trace its full backward and forward citation chain.
- **Stack:** **Astro 5** (`output: 'static'`, `ClientRouter` transitions) + `@astrojs/sitemap` + **Pagefind** + **GSAP** (SplitText, ScrollTrigger) + **Lenis**. Static HTML keeps JS well under the 300 KB gzipped budget, preserves instant first paint, and lets the page-swap curtain overlap with route fetching.
- **Language:** English UI with literal English translations and preserved authoritative Bangla (`lang="bn"`) original text.
- **Explicit assumptions / placeholders:**
  - The 9 indexed circulars (`data/circulars/*.json`) are clearly badged **sample fixture records** demonstrating the real `FEPD-1 Circular No. 44 (2026) -> FE Circular No. 03 (2018) -> FE Circular No. 09 (2017) -> FE Circular No. 14 (2002)` chain and multi-department taxonomy until official PDFs are placed in `inbox/` and processed with `GEMINI_API_KEY`.
  - Production URL `https://bb-circulars.archive.bd` is a placeholder configured in `astro.config.mjs`, `src/data/site.ts`, and `public/robots.txt`. Replace before final deploy.

---

## Phase 1: Concept Exploration

| Territory | Concept | Anchor | Signature Moment | O / F / Fe / P |
|---|---|---|---|---|
| **Material** (chosen) | **The Sutra Thread.** Every Bangladesh Bank circular carries a *Sutra* (সূত্র, thread) that stitches it to earlier directives; the site turns that regulatory thread into its living layout axis, index, and citation lineage. | Real central-bank Bangla circular headers begin with সূত্র (Sutra / reference thread). | Scroll- and pointer-driven Sutra Meridian SVG diagram tracing `44 -> 03 -> 09 -> 14`, paired with a sticky narrative stage and Swiss index registry. | 5 / 5 / 5 / 1 |
| **Place** | **Motijheel Ledger Desk.** Inspired by Dhaka banking halls and physical bound register books with stamped date slips. | Motijheel commercial district banking ledgers. | Heavy embossed desk-stamp transition with horizontal ledger scrolling. | 3 / 4 / 3 / 3 |
| **Formal** | **50/50 Bilingual Split.** Every viewport on the entire site is split vertically down the middle between English on the left and Bangla on the right. | Dual-language Bangla/English directives. | Continuous synchronized vertical split pane everywhere. | 4 / 3 / 4 / 2 |

**Selection:** **The Sutra Thread** wins (`5/5/5/1`). Swap test: put a fashion brand or portfolio into *"Every circular carries a Sutra (thread) that stitches it to earlier directives"* and it collapses. It derives layout (one continuous meridian axis), motion (*stitch and lock*), typography (tabular ledger codes next to Switzer display type), interaction (sutra hairline draw on index rows), and the 404 page (a severed sutra line).

### Concept Card

```
Idea:        Every Bangladesh Bank circular carries a Sutra (সূত্র, thread) that stitches it to earlier directives; the archive turns that thread into its living layout axis, registry, and citation lineage.
Metaphor:    An archival central-bank folio ledger bound by a taut vertical sutra meridian.
Signature:   The live scroll- and pointer-driven Sutra Meridian + Sticky Narrative Stage tracing FEPD-1 Circular No. 44 (2026) through FE Circular No. 03 (2018), FE Circular No. 09 (2017), and FE Circular No. 14 (2002), paired with an interactive Swiss circular registry.
Emotion:     Authoritative, calm, razor-sharp legal clarity within 3 seconds.
Motion verb: Stitch and lock (taut hairline draws, disciplined expo.out / expo.inOut settles, zero bounce).
Screenshot:  The poster hero with optically aligned Switzer display type, the live vertical Sutra Meridian schematic, and the tabular facts bar underneath.
```

---

## Phase 2: Art Direction System

### Palette (named roles, AA verified)

| Role | Light (`:root`) | Dark (`[data-theme="dark"]`) | Purpose |
|---|---|---|---|
| `--c-bg` | `#F4F5F1` | `#0C1411` | Cool archival rag paper ground |
| `--c-surface` | `#E9EDE6` | `#131F1A` | Recessed folio sheet / sticky stage |
| `--c-fg` | `#0E1A15` | `#EDF2EE` | Deep charcoal-forest ink |
| `--c-muted` | `#46574F` | `#9EB1A7` | Secondary text (AA > 6.5:1 on ground) |
| `--c-line` | `rgb(14 26 21 / 0.14)` | `rgb(237 242 238 / 0.14)` | Hairline registration rules |
| `--c-accent` | `#0B5D41` | `#38B586` | Central-bank reserve emerald |
| `--c-accent-ink` | `#F4F5F1` | `#0C1411` | Ink over filled accent buttons |
| `--c-signal` | `#B42318` | `#F26B63` | Superseded / repealed archival stamp |
| `--c-amber` | `#8A5200` | `#E8B14A` | Amended status ochre |
| `--c-curtain` | `#0E1A15` | `#080E0C` | Folio curtain transition |

### Typography (self-hosted in `public/fonts/`, zero external font requests)

- **Display & Body:** `Switzer` (Fontshare, weights 400, 500, 600, 700). Neutral Swiss precision with commanding tight display cuts.
- **Data / Circular Numbers / Memo Codes:** `JetBrains Mono` (Google OFL, weights 400, 500), used strictly for identifiers, numbers, and dates (`font-variant-numeric: tabular-nums`).
- **Bangla Authoritative Text:** `Noto Sans Bengali` (Google OFL, weights 400, 600).
- **Fluid Scale:** `--t-mega: clamp(2.85rem, 1.35rem + 5.6vw, 6.2rem)` (line-height `0.94`, tracking `-0.042em`), `--t-xl: clamp(2.1rem, 1.25rem + 3.2vw, 4rem)`, `--t-l: clamp(1.5rem, 1.1rem + 1.5vw, 2.5rem)`, `--t-m: clamp(1.15rem, 1.02rem + 0.5vw, 1.45rem)`, `--t-body: clamp(1rem, 0.96rem + 0.18vw, 1.0625rem)` (measure `62ch`, line-height `1.58`), `--t-s: 0.875rem`, `--t-xs: 0.75rem`.

### Grid, Shape & Motion

- **Grid:** 12 columns on desktop with fluid gutter `--gutter: clamp(1rem, 0.65rem + 1.6vw, 2.5rem)`, max container `1440px`; 4 columns on 390px mobile.
- **Shape:** Sharp archival ledger corner rule `--radius: 2px` site-wide.
- **Scale of theatre:** No blocking first-load splash loader (an archival reference tool must open instantly for compliance teams; LCP target < 1.5 s). Continuous `0.65s` Folio Curtain transition via Astro `ClientRouter` displaying the destination route title, plus `data-intro` SplitText hero entrance.
- **Motion treatments (3 total, one per role):**
  1. **Nav links:** vertical label roll (`.nav-roll`), active route keeps a taut bottom rule.
  2. **Primary CTAs & action buttons:** pointer-entry ink flood (`[data-fill]`, `.btn-ink`).
  3. **Registry index rows:** sutra hairline draw (`scaleX`) + title glide (`translateX(8px)`).
  4. **Idle state:** slow GSAP-ticker drift on the Hero Sutra Meridian registration bead and coordinate ticks (paused off screen, completely still under `prefers-reduced-motion`).

### Genericness Test & Changes Made

- Would a generic AI land on `#F4F1EA` cream + Playfair/Instrument Serif + centered hero over a gradient blob + 3 equal rounded SaaS feature cards? **Yes.**
- **Replaced with:** Cool archival rag paper `#F4F5F1` + reserve emerald `#0B5D41` + Swiss `Switzer` display sans + asymmetric split poster hero featuring a real SVG Sutra Meridian diagram + full-width Swiss registry index rows + sticky lineage narrative stage + sharp `2px` architectural corners.
- **Copy rule:** Zero em or en dashes in visible text, zero banned filler verbs, sentence case everywhere.

### Section Composition Plan (`/`)

```
1. POSTER SPLIT HERO (100svh budget, asymmetric 8/4)
   [Col 1..8: Display H1 "Bangladesh Bank Circular Archive"   ] [Col 9..12: Live Sutra Meridian SVG]
   [Subcopy (18 words) + [Search archive] [Trace lineage]   ] [44 -> 03 -> 09 -> 14 ticking axis]

2. TABULAR FACTS BAR (4 equal hairline cells, horizontal datum)
   [09 Indexed Circulars | 05 Departments | 09 Citation Links | 02 Unfiled Stubs]

3. STICKY NARRATIVE STAGE: "Follow the sutra" (5/7 split on desktop, stacked on mobile)
   [Sticky left SVG/ledger card highlighting active node] [Chapter 1: FEPD-1 No. 44 (2026)]
                                                          [Chapter 2: FE No. 03 (2018)    ]
                                                          [Chapter 3: FE No. 09 (2017)    ]
                                                          [Chapter 4: FE No. 14 (2002)    ]

4. SWISS CIRCULAR REGISTRY INDEX (full-width rows + inline filter pills)
   [Filter: All | FEPD | BRPD | DOS | SMESPD | PSD | Amended | Superseded]
   [Code | Title EN + Bangla subtitle | Dept / Year | Status stamp       ]

5. ASYMMETRIC DEPARTMENTS & TOPICS MATRIX (4/8 split)
   [Left: concise scope statement + Missing queue link] [Right: 2-col crisp hairline index]

6. FINALE FOOTER (monumental type lockup + real sitemap columns + disclaimer + colophon)
```
