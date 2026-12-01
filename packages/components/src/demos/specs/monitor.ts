import type { Spec } from '@json-render/core';
import { products } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { detectProblems } from '../problem-detection';
import spec from './monitor.json' with { type: 'json' };

// A spec cannot fold over the collection, so the figures are worked out here.
// Whether a trend is good is decided per figure, not by its direction: the
// same upward arrow is good on one tile and bad on another.

interface Figure {
  label: string;
  current: number;
  previous: number;
  upIsGood: boolean;
  unit?: string;
  verdict: string;
  detail: string;
  alert?: boolean;
}

const tile = ({ label, current, previous, upIsGood, unit, verdict, detail, alert }: Figure) => {
  const delta = current - previous;
  return {
    label,
    value: String(current),
    unit: unit ?? null,
    verdict,
    detail,
    alert: alert ?? false,
    trend: `${delta > 0 ? '+' : delta < 0 ? '−' : '±'}${Math.abs(delta)}`,
    trendIcon: delta > 0 ? 'increase' : delta < 0 ? 'decrease' : 'unchanged',
    trendTone: delta === 0 ? 'neutral' : delta > 0 === upIsGood ? 'success' : 'danger',
  };
};

const byCycle = (delta: number, up: string, down: string, same: string) =>
  delta > 0 ? up : delta < 0 ? down : same;

// Nothing but a listing changes a product, so the products listed by a date
// are the catalogue as it stood then.
const LAST_CYCLE_ENDED = '2026-06-30';

const readingsOf = (listed: typeof products) => {
  const flags = detectProblems(listed);
  return {
    listings: listed.length,
    inProduction: listed.filter((item) => item.metadata.availability.status === 'In Production')
      .length,
    avgCarbonFootprint: Math.round(
      listed.reduce((sum, item) => sum + item.metadata.sustainability.carbonFootprint, 0) /
        listed.length,
    ),
    flagged: new Set(flags.flatMap((flag) => flag.itemIds)).size,
    rules: flags.length,
  };
};

const metrics = readingsOf(products.filter((item) => item.metadata.listedAt <= LAST_CYCLE_ENDED));
const now = readingsOf(products);
const categories = new Set(products.map((item) => item.metadata.category)).size;

const tiles = [
  tile({
    label: 'Total listings',
    current: products.length,
    previous: metrics.listings,
    upIsGood: true,
    verdict: byCycle(
      products.length - metrics.listings,
      `Up from ${metrics.listings} last cycle`,
      `Down from ${metrics.listings} last cycle`,
      'Unchanged from last cycle',
    ),
    detail: `Across ${categories} categories`,
  }),
  tile({
    label: 'In production',
    current: now.inProduction,
    previous: metrics.inProduction,
    upIsGood: true,
    verdict: `${now.inProduction} of ${products.length} active`,
    detail: `${products.length - now.inProduction} in pilot, development, or retired`,
  }),
  tile({
    label: 'Avg. carbon footprint',
    current: now.avgCarbonFootprint,
    previous: metrics.avgCarbonFootprint,
    upIsGood: false,
    unit: 'kg CO₂e',
    verdict: byCycle(
      now.avgCarbonFootprint - metrics.avgCarbonFootprint,
      `${now.avgCarbonFootprint - metrics.avgCarbonFootprint} kg higher than last cycle`,
      `${metrics.avgCarbonFootprint - now.avgCarbonFootprint} kg lower than last cycle`,
      'Level with last cycle',
    ),
    detail: 'Mean across all listings',
  }),
  tile({
    label: 'Listings flagged',
    current: now.flagged,
    previous: metrics.flagged,
    upIsGood: false,
    alert: now.flagged > 0,
    verdict: byCycle(
      now.flagged - metrics.flagged,
      `${now.flagged - metrics.flagged} more than last cycle`,
      `${metrics.flagged - now.flagged} fewer than last cycle`,
      'Unchanged from last cycle',
    ),
    detail: `${now.rules} detection rule${now.rules === 1 ? '' : 's'} firing`,
  }),
];

export default {
  spec: spec as Spec,
  setup: { initialState: { tiles } } satisfies SpecSetup,
};
