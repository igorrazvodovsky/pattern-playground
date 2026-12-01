import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { pilot } from './shared/take-back';
import spec from './empty-state-educational.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      title: `See what the ${pilot.name} achieves by connecting your collection data`,
    },
  } satisfies SpecSetup,
};
