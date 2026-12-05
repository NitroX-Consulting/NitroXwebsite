// Olivier Moreau's classes on LearnFormula, shown on /finance/training (EN + FR).
// One list so both locales link to the same URLs. Verified public, with the
// instructor's name on each page, 2026-12-05.
// Deliberately no ratings or learner counts: too few reviews to be a signal
// (plan: .agents/plans/finance-ai.plan.md §8).

import type { Lang } from '~/i18n/ui';

export interface FinanceCourse {
  /** Exact title as published on LearnFormula. */
  title: string;
  url: string;
  /** Length in hours, as given by the course page. */
  hours: number;
  icon: string;
  outcome: Record<Lang, string>;
}

export const financeCourses: FinanceCourse[] = [
  {
    title: 'Financial Markets Fundamentals: Players, Products and Risk',
    url: 'https://learnformula.com/course/financial-markets-fundamentals-players-products-and-risk',
    hours: 6.5,
    icon: 'tabler:building-bank',
    outcome: {
      en: 'How markets actually work, told through the foreign-exchange market: who the players are — central banks, investment banks, hedge funds — how a trade is executed and settled, where the bid-offer spread comes from, and where operational risk hides.',
      fr: 'Comment fonctionnent vraiment les marchés, à travers le marché des changes : qui sont les acteurs — banques centrales, banques d’investissement, hedge funds —, comment une opération est exécutée et réglée, d’où vient la fourchette achat-vente, et où se cache le risque opérationnel.',
    },
  },
  {
    title: 'Modern Yield Curve Stripping & Interest Rate Risk Management',
    url: 'https://learnformula.com/course/modern-yield-curve-stripping-and-interest-rate-risk-management',
    hours: 3.5,
    icon: 'tabler:chart-line',
    outcome: {
      en: 'Build a spreadsheet risk system for interest-rate swaps: strip a zero-coupon curve from market rates, compute DV01 by bumping the curve, reconcile hedge notionals, and see what your choice of interpolation does to your risk.',
      fr: 'Construire un système de risque sur tableur pour des swaps de taux : extraire une courbe zéro-coupon des taux de marché, calculer la DV01 par choc de courbe, réconcilier les nominaux de couverture, et mesurer ce que le choix d’interpolation change à votre risque.',
    },
  },
  {
    title: 'Option Pricing and Risk Management',
    url: 'https://learnformula.com/course/option-pricing-and-risk-management',
    hours: 4.5,
    icon: 'tabler:math-function',
    outcome: {
      en: 'Options from payoff to portfolio, on WTI crude-oil futures: Black-Scholes, managing Delta, Gamma, Vega and Vanna, calibrating the volatility smile with SABR, and the operational realities of running a large options book.',
      fr: 'Les options, du profil de gain au portefeuille, sur les futures de pétrole WTI : Black-Scholes, gestion du Delta, du Gamma, du Vega et du Vanna, calibration du smile de volatilité avec SABR, et les réalités opérationnelles d’un gros book d’options.',
    },
  },
];
