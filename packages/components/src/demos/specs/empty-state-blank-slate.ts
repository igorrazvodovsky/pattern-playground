import type { Spec } from '@json-render/core';
import { comments, projects } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './empty-state-blank-slate.json' with { type: 'json' };

const quiet = projects.find(
  ({ id, metadata }) => metadata.startsOn && !comments.some((comment) => comment.entityId === id),
);

export default {
  spec: spec as Spec,
  setup: { initialState: { title: `No comments on ${quiet?.name} yet` } } satisfies SpecSetup,
};
