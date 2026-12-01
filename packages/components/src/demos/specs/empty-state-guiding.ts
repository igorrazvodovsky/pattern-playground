import type { Spec } from '@json-render/core';
import { projects } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { listed, pilot } from './shared/take-back';
import spec from './empty-state-guiding.json' with { type: 'json' };

// Projects with a phase are under way, so their set-up is worth copying.
const others = projects
  .filter(({ name, metadata }) => name !== pilot.name && metadata.phase)
  .slice(0, 3);

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      title: `Pick a project to start the ${pilot.name} from`,
      description: `Its phases and labels come with it. You could start from ${listed(others.map(({ name }) => name))}.`,
    },
  } satisfies SpecSetup,
};
