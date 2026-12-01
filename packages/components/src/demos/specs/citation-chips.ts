import type { Spec } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { cited, claims, question } from './shared/reuse-answer';
import spec from './citation-chips.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: { initialState: { question, claims, cited } } satisfies SpecSetup,
};
