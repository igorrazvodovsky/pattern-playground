import type { Spec } from '@json-render/core';
import { nameOf, workspace } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './empty-state-informational.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      description: `Make sure the content exists. If it does, ask ${nameOf(workspace.ownerId)}, who owns the ${workspace.name} workspace, for permission to see it.`,
    },
  } satisfies SpecSetup,
};
