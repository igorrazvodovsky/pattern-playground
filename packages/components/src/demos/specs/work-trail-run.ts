import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { episodes, request } from './shared/research-run';
import { plural } from './shared/take-back';
import spec from './work-trail-run.json' with { type: 'json' };

// A research run in a view of its own, part way through: the trail stays in
// view, grouped by what the agent set out to find, each group holding its
// stated thinking and the searches and reading it did.

const lines = episodes.map(({ id, topic, intent, queries, readings }, index) => {
  const latest = index === episodes.length - 1;
  return {
    id,
    title: topic,
    status: 'done',
    calls: plural(queries.length + readings.length, 'tool call'),
    expandable: true,
    open: latest,
    intent,
    queries,
    queryCount: plural(queries.length, 'query', 'queries'),
    readings,
    readTitle: `Read ${plural(readings.length, 'source')}`,
    readOpen: latest,
  };
});

const writing = {
  id: 'writing',
  title: 'Writing the report',
  status: 'running',
  calls: null,
  expandable: false,
  open: false,
  intent: '',
  queries: [],
  queryCount: null,
  readings: [],
  readTitle: '',
  readOpen: false,
};

export default {
  spec: spec as Spec,
  setup: { initialState: { request, lines: [...lines, writing] } } satisfies SpecSetup,
};
