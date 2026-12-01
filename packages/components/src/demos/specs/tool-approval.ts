import type { Spec } from '@json-render/core';
import { documents } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { listed } from './shared/take-back';
import spec from './tool-approval.json' with { type: 'json' };

// The agent stops before an action that reaches past the request and asks
// for that one action, scoped to the files it names. The answer turns the
// question into a line of the agent's work, run or refused.

// A revision leaves a date on the file; these have none.
const files = documents.filter((each) => each.metadata.path && !each.metadata.lastUpdated);

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      answer: 'asked',
      thoughtOpen: false,
      found: `I found ${files.length} uploaded files that nobody has revised: ${listed(files.map((file) => file.name))}.`,
      ask: `Archive ${files.length} files?`,
      ran: `Archived ${files.length} files`,
      refused: `Denied: archive ${files.length} files`,
    },
    replay: true,
  } satisfies SpecSetup,
};
