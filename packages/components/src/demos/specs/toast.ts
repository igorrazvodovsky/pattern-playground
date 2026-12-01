import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { doneThisWeek } from './shared/take-back';
import spec from './toast.json' with { type: 'json' };

const [task] = doneThisWeek;

export default {
  spec: spec as Spec,
  setup: {
    initialState: { message: `“${task.title}” completed`, toasts: [] },
  } satisfies SpecSetup,
};
