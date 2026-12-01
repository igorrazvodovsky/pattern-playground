import type { Spec } from '@json-render/core';
import { products, tasks } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { pilot } from './shared/take-back';
import spec from './item-view-transitions.json' with { type: 'json' };

// `/preferred` is the rung pressing the reference opens. The summary is never
// preferred, since pointing at the reference already shows it.

const [product] = products;
const mapping = tasks.find((task) => task.id === 'task-16');

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      product,
      before: `${mapping?.assignee?.name} is mapping the return routes for the`,
      after: ` before the ${pilot.name} starts on ${pilot.starts}.`,
      preview: false,
      detailOpen: false,
      fullOpen: false,
      preferred: 'mid',
    },
  } satisfies SpecSetup,
};
