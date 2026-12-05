# Plan — Finance + AI: a second front door on nitroxconsulting.com

**Repo:** `NitroXwebsite` (Astro 5 + Tailwind v4, bilingual EN/FR, GitHub Pages)
**Goal:** Sell finance work, not just cite it. Business owners keep the current AI funnel;
banks, funds, insurers and finance teams get their own section, written in their vocabulary.
**Decisions (operator, 2026-12-05):** ① Option 2: two front doors on one site. ② Three finance
offers: **AI for finance**, **quant & risk consulting**, **finance training**. ③ Training refers
to the operator's classes on **LearnFormula** (learnformula.com).

---

## 1. Information architecture

New section `/finance` (same slug in both locales, per the `/formations` convention):

| Route (EN + `/fr/…`) | Purpose | Status |
|---|---|---|
| `/finance` | Hub: who it is for, the three offers, proof, CTA | build |
| `/finance/ai` | AI for finance | build |
| `/finance/quant-risk` | Quant & risk consulting | build |
| `/finance/training` | Finance training, LearnFormula classes | build |
| `/finance/open-source` | NitroX library + link to its docs site | **draft only**, gated on library Phase 5: not built into nav, sitemap or links until the repo is public |

That is 8 new pages (4 × EN/FR). They reuse `Layout` + `Hero` + `Section` + `Features` + `CTA`,
so no new components except possibly a `CourseCard` for LearnFormula links (see §4).

## 2. Homepage: two doors

- The hero keeps the business-owner message. Under it, a **two-card split**:
  "For businesses → /services" and "For financial institutions → /finance".
- The existing founder paragraph (Paribas, Commerzbank, X 88) links to `/finance`.
- No other homepage copy changes, so the August 2026 rewrite stays intact.

## 3. Navigation (the 7-entry limit)

The header is full. Add **Finance** and remove one entry:

- **Recommended:** fold **AI Adoption** into Services. The Services page already cross-links
  it, and the page itself stays live. The nav becomes Home · Services · Finance · Training ·
  Expertise · Perspective · About.
- Alternative: move **Perspective** to the footer.
- Footer: add Finance, plus AI Adoption if it leaves the header.

## 4. Page content (outline, so no copy is invented ahead of facts)

House rules from `CLAUDE.md` carry over: each page opens on **the reader's problem** before
the offer, every CTA leads to the **free 30-minute call**, and no prices are published.

**`/finance` hub:** a hero for finance leaders ("Markets expertise and AI, from the same
hands"), the three offers as cards, a proof band (ten years trading options at Paribas and
Commerzbank, CRO/CTO roles, the C++ pricing library with 160 Excel functions, teaching at
EDHEC and SKEMA, three LearnFormula classes) and a CTA to `/contact`. Clients are described as
"banks, insurers and investment funds", never by name.

**`/finance/ai`, AI for finance:** document intelligence (term sheets, prospectuses, ISDA,
regulatory texts), risk and regulatory reporting assistants, research and monitoring, automating
spreadsheet-heavy workflows, and governance (data stays in the EU, auditability, model risk).
Each item carries one concrete example.

**`/finance/quant-risk`, quant & risk:** pricing and model validation, independent risk
audit, regulatory implementation, rates and credit library work. Proof: the NitroX library
(see §6 for what may be claimed today).

**`/finance/training`, finance training:** the operator's LearnFormula classes as cards
(title, format, one-line outcome, a link to the class with `rel="noopener noreferrer"`), plus
in-house and bespoke training → Contact. The class data goes in one typed list (e.g.
`src/data/finance-courses.ts`) so EN and FR share the URLs.

## 5. Voice rule: a scoped exception

Add to `CLAUDE.md`: under `/finance/**`, finance vocabulary (swaps, SABR, XVA, model
validation) is allowed because that reader speaks it. AI jargon is still translated (no
"RAG", "agentic"). Everywhere else the business-owner rule is unchanged.

## 6. Claims guardrails (inherited from `ai-it-rebrand.plan.md`)

- Excel add-in: safe today: "C++ interest-rate/credit pricing library, 160 Excel
  functions". Not safe until library Phase 3 ships: "maintained", "64-bit", "modern toolchain".
- No "open source" claim, repo URL or docs link before Phase 5.
- No client names, figures or production dates without operator sign-off (possible NDA).
- No invented numbers (learners, ratings): only what LearnFormula shows publicly.

## 7. Delivery (PR-first, `npm run build` green each time)

1. ✅ **PR 1 — Skeleton** (#25, merged 2026-12-05): `/finance` hub (EN+FR), nav change, footer, `CLAUDE.md` voice exception.
2. ✅ **PR 2 — The three offer pages** (#26, merged 2026-12-05) (EN+FR), with the LearnFormula class list.
3. ✅ **PR 3 — Homepage two-door split** (#27, merged 2026-12-05) + founder-paragraph link + Expertise/About cross-links.
4. ✅ **PR 4 — `/finance/open-source`** (#28, merged 2026-12-05), built ahead of launch and **gated**:
   `src/data/open-source.ts` → `live: false` keeps it out of production builds, the sitemap
   and every link; `npm run dev` still serves it for preview. **Launch** = set `live: true`,
   fill `repoUrl` (and `docsUrl`), re-check each claim against the public repo.

### Open-source scope (operator, 2026-12-05)

The website presents the first public release as **the IRS curve stripper, swaps (IRS and
OIS) and inflation** — "only these for now". Options/vol, credit, Hull-White exotics and the
Excel add-in are explicitly not in it. ⚠ This is narrower than the library roadmap's
2026-11-29 addendum ("everything, Track B"): `nitrox_xll/docs/plans/roadmap-to-open-source.md`
and RFC 002 should be brought in line before Phase 5, or this page will describe a different
release from the one the repo ships.

Each PR is previewed locally (`npm run dev`) before merge.

## 8. Operator inputs (answered 2026-12-05)

- [x] **LearnFormula classes:** three, all online video courses by Olivier MOREAU, public URLs
      verified (HTTP 200, instructor name on page):

      | Class | Length | URL |
      |---|---|---|
      | Modern Yield Curve Stripping & Interest Rate Risk Management | 3.5 h | https://learnformula.com/course/modern-yield-curve-stripping-and-interest-rate-risk-management |
      | Financial Markets Fundamentals: Players, Products and Risk | 6.5 h | https://learnformula.com/course/financial-markets-fundamentals-players-products-and-risk |
      | Option Pricing and Risk Management | 4.5 h | https://learnformula.com/course/option-pricing-and-risk-management |

      Show title, length and a one-line outcome. **No ratings** (too few reviews to be a
      credible signal) and never the revenue from the dashboard. The yield-curve class pairs
      naturally with the library's curve-construction docs once those are public.
- [x] Nav: no answer given, so the recommended option applies: fold AI Adoption into Services.
      Easy to swap before PR 1 merges.
- [x] Clients: **generic only**: "banks, insurers and investment funds". No names.
- [x] First Finance: **not listed** on `/finance/training`. Existing bio mentions on About
      and Home are left alone unless the operator says otherwise.
