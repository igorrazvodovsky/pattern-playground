import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { pilot } from './shared/take-back';
import spec from './callout-notification.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: {
    initialState: { text: `The start of the ${pilot.name} moved to ${pilot.starts}.` },
  } satisfies SpecSetup,
};
