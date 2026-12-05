# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Marketing website for **NitroX Consulting** (nitroxconsulting.com) — an **AI & IT consulting** firm
(repositioned in 2026 from its financial-consulting origins). The site is built with **Astro + Tailwind CSS v4**
and deployed to **GitHub Pages** via the `.github/workflows/deploy-pages.yml` Actions workflow (build → upload
`dist/` → deploy). The design mirrors the sibling product site **nitroxbrain.com** (Astro/Tailwind), with a
**charcoal** base (from the dark trading-terminal hero image) + the **NitroX red** accent (from the logo).

## Build & Run

```bash
npm install
npm run dev      # local dev server
npm run build    # static build → dist/
npm run preview  # preview the production build
```

## Architecture

- **`src/pages/`** — routes. English at the root (`index`, `services`, `finance`, `formations`, `accompagnement`,
  `expertise`, `about`, `contact`, `privacy`), French mirrors under `src/pages/fr/`. `/finance` is the second
  front door, for financial institutions (plan: `.agents/plans/finance-ai.plan.md`). Astro `build.format: 'file'` emits clean `foo.html` URLs for GitHub Pages.
- **`src/content/perspective/<lang>/*.md`** — the editorial section behind `/perspective` (EN) and
  `/fr/perspective` (FR), typed by `src/content.config.ts`. One Markdown file per article per locale.
  Both locales are required (see Conventions); each carries its own `slug` plus the counterpart's
  `altSlug`, which `Layout.astro` turns into the hreflang alternate and the header's language switch
  (`altPath`). Article body styling is `.prose-nx` in `src/styles/global.css` — hand-rolled, no
  `@tailwindcss/typography` dependency.
- **`src/layouts/Layout.astro`** — HTML shell, SEO/OG head, dark-mode flash guard, Header + Footer.
- **`src/components/`** — `Header`, `Footer`, `Hero`, `Section`, `Features`, `CTA`, `ContactForm`.
  `ContactForm.astro` POSTs JSON to `https://ls.nitroxconsulting.com/contact` (the same NitroxBrain dispatcher /
  AWS SES EU endpoint used by nitroxbrain.com) — no third-party form processor.
- **`src/i18n/ui.ts`** — nav, footer strings and site constants per locale (`en` / `fr`).
- **`src/styles/global.css`** — Tailwind v4 `@theme` tokens (NitroX red `brand-*` + charcoal) and semantic light/dark variables.
- **`public/`** — static assets served as-is: `CNAME`, `favicon.ico`, `robots.txt`, `images/hero-terminal.png`.

## Legacy

The previous jQuery 1.7.1 single-page site is preserved under **`legacy/`** for reference. It is not built or deployed.

## Conventions

- **PR-first.** All changes go through a pull request. Astro build must be green (`npm run build`) before merge.
- Keep EN and FR pages in sync when editing copy. This includes `/perspective` articles: every post
  ships in both locales, with `slug`/`altSlug` pointing at each other.
- The header nav is at its width limit at 7 entries (`text-base`/`lg:gap-6`, desktop row only from
  `lg`). Adding an eighth means shortening labels or moving something to the footer. **AI Adoption**
  (`/accompagnement`) moved to the footer (`footer.links` in `src/i18n/ui.ts`) on 2026-12-05 to make room
  for **Finance**; it is still linked from Services. On the same day **Training** (`/formations`) left the
  nav for the footer, replaced by **Library** (`/finance/open-source`); it is still linked from the
  homepage and Services.
- **External links** opening in a new tab must carry `rel="noopener noreferrer"`.
- **Library docs are English only and never committed here.** `/finance/open-source/docs/*` renders
  `src/content/library-docs/*.md` (gitignored), which the deploy workflow fills at build time by
  checking out the PUBLIC library repo named in `library-docs.config.json` and running
  `scripts/sync-library-docs.mjs`. The library (`NitroX-Consulting/nitrox`, BSD-3) went public on
  2026-12-05; the deploy fetches `ref` (`main` until the first release tag, then the tag), so docs
  change on the site only when the site redeploys. To preview locally, run the script against a
  checkout (`node scripts/sync-library-docs.mjs ../nitrox --ref origin/main`). Fix docs in
  the library's `docs/user/`, never here. The EN/FR rule does not apply to
  them; the French open-source page links to the English docs. Both the docs and
  `/finance/open-source` are gated by `live` in `src/data/open-source.ts` (now `true`).

## Voice — write for a company owner, not an AI engineer

The audience is the **owner of a small or mid-sized business** (TPE/PME), who has usually never
said the word "RAG". The site was rewritten in 2026-08 because it argued to AI professionals
instead: 86 occurrences of expert vocabulary across the two locales, and two of three homepage
cards *titled* in jargon.

**The rule: a term earns its place only if a company owner with no AI background can restate
it.** Say what the visitor gets, not which technology delivers it.

| Don't write | Write instead |
|---|---|
| agentique / agent IA / agentic | un assistant qui fait le travail, pas seulement qui répond |
| RAG / base de connaissances | retrouver l'information dans vos propres documents |
| multi-étapes / multi-step | plusieurs tâches à la suite |
| en production / in production | utilisé tous les jours, pour de vrai |
| isolation par utilisateur | chacun ne voit que ce à quoi il a droit |
| scale-to-zero, conteneurisé | dimensionné pour ne coûter que ce que vous utilisez |

**This applies to the finance vocabulary too.** "Pricing de produits exotiques et optionnels"
is no more legible to a business owner than "RAG" is — and since the founder's markets
background is now a headline credential, it has to be readable. Translate to *consequence*,
not instrument: "calculer le prix et le risque de produits financiers complexes, sur de
l'argent réel, où une erreur se voit le jour même".

**Exception — `/finance` and everything under it.** Those pages are written for banks, insurers and
investment funds, who speak the finance vocabulary: swaps, DV01, SABR, XVA, model validation, ISDA may
be used as is. The AI half of the rule still holds there — no "RAG", "agentic", "in production"; say
what the assistant does. Clients are never named on these pages ("banks, insurers and investment
funds"), and nothing about the NitroX library may claim more than its roadmap has delivered (see the
plan).

**Do not trade specificity for simplicity** — they are different axes. Keep the concrete facts
(École Polytechnique X 88, Paribas and Commerzbank, EDHEC and SKEMA); simplify the *words*
around them, never the substance.

Check before opening a PR:

```bash
grep -rniE 'agentiqu|agentic|multi-étapes|multi-step|en production|in production|isolation par utilisateur|per-user isolation' src/
grep -rnE '\bRAG\b' src/   # case-sensitive: case-insensitive also matches "cadrage"
```

## Page structure — problem first

The homepage runs **problème → gains → bons usages → nos offres → qui vous accompagne →
sécurité → CTA**. It used to open on the technology we sell, which asked the visitor to have
already diagnosed themselves. Keep new sections in that order.

- **Formations + Accompagnement lead the offers**; custom builds come third.
- **Every CTA converges on the free 30-minute call.** No price is published — the honest-scoping
  promise ("si l'IA n'est pas la bonne réponse, nous vous le dirons") does the work a price
  anchor otherwise would.
- **The founder credentials stay on the homepage.** With no client case studies and no price,
  they are the only proof the site carries.
- **EN is the default at the root**; FR lives under `/fr/` and is reached via the language
  switcher. (A FR-first root was considered and deliberately rejected, 2026-08-26.)
