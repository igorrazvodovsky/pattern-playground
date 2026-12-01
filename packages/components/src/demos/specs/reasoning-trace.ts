import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { episodes, request, type Query, type Reading } from './shared/research-run';
import spec from './reasoning-trace.json' with { type: 'json' };

// The request, what the run did for it, and the step still under way are one
// timeline, so they are one list.

interface Entry {
  id: string;
  title: string;
  from: 'actor' | null;
  pending: boolean;
  expandable: boolean;
  open: boolean;
  queries: Query[];
  readings: Reading[];
}

const plain = {
  from: null,
  pending: false,
  expandable: false,
  open: false,
  queries: [],
  readings: [],
};

const entries: Entry[] = [
  { ...plain, id: 'request', title: request, from: 'actor' },
  ...episodes.map(({ id, intent, queries, readings }, index) => ({
    ...plain,
    id,
    title: intent,
    expandable: true,
    open: index === episodes.length - 1,
    queries,
    readings,
  })),
  { ...plain, id: 'writing', title: 'Writing report…', pending: true },
];

export default {
  spec: spec as Spec,
  setup: { initialState: { entries } } satisfies SpecSetup,
};
