import type { Spec } from '@json-render/core';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import { startingSend, startingSendHandler } from './shared/conversation';
import { pilot } from './shared/take-back';
import spec from './prompt-completions.json' with { type: 'json' };

// Starting points that work in the field itself. Beneath the empty field, a
// row of verbs; pressing one writes it into the field, and the field offers
// ways to continue it, with the verb set apart from what each adds. The actor
// can pick one, keep typing past them, or clear the field and start again.

const verbs = [
  { id: 'summarise', label: 'Summarise', icon: 'summary', start: 'Summarise ' },
  { id: 'explain', label: 'Explain', icon: 'guide', start: 'Explain ' },
  { id: 'draft', label: 'Draft', icon: 'edit', start: 'Draft ' },
  { id: 'plan', label: 'Plan', icon: 'plan', start: 'Plan ' },
];

const copy = 'the returns page copy';

const requests = [
  'Summarise this week’s changes across the project',
  `Summarise the discussion of ${copy}`,
  'Summarise my open tasks and when each is due',
  `Explain why ${copy} is late`,
  `Explain why the pilot moved to ${pilot.starts}`,
  'Explain what the pilot is still waiting on',
  'Draft a status update on the pilot',
  'Draft an announcement for customers',
  'Draft a handover note for my open tasks',
  'Plan next week from what is open and due',
  'Plan what to move if the returns page slips',
  'Plan a review round for the pilot plan',
];

// The requests that continue what is written, a few at a time. Nothing is
// offered for an empty field, once the conversation has begun, or once the
// field holds a whole request.
const continuations = (args: Record<string, unknown>) => {
  const draft = typeof args.draft === 'string' ? args.draft.toLowerCase() : '';
  if (args.started || !draft.trim()) return [];
  return requests
    .filter((request) => {
      const lower = request.toLowerCase();
      return lower.startsWith(draft) && lower !== draft;
    })
    .slice(0, 4);
};

const initialState = { verbs, draft: '', turns: [], started: false };

const actions: Record<string, ActionDefinition> = { send: startingSend };

export default {
  spec: spec as Spec,
  setup: {
    initialState,
    actions,
    handlers: startingSendHandler,
    functions: { continuations },
    replay: true,
  } satisfies SpecSetup,
};
