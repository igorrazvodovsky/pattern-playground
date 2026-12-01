import type { Spec } from '@json-render/core';
import { projects } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { rowsArg, selectedCount, toRows, withAll } from './shared/selection';
import spec from './mode-based-reveal.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: {
    initialState: { items: toRows(projects), editing: false },
    functions: {
      clearAll: withAll(false),
      modeSummary: (args) =>
        args.editing ? `${selectedCount(args)} selected` : `${rowsArg(args).length} projects`,
    },
  } satisfies SpecSetup,
};
