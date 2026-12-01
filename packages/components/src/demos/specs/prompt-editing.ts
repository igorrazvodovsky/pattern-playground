import type { Spec, StateStore } from '@json-render/core';
import { z } from 'zod';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import { keyedTimers } from './shared/timers';
import { pilot } from './shared/take-back';
import spec from './prompt-editing.json' with { type: 'json' };

// A sent prompt edited in place and run again. Sending the edit starts a new
// version of the conversation from that message: the reply is drawn from the
// edited prompt, and the turns that followed the old one stay with the old
// version, a step back on the message's switcher. A spec cannot carry time,
// so the reply's wait is kept here.

interface Version {
  prompt: string;
  reply: string;
  // Whether the turns after this one belong to this version: only the first
  // went on past its reply.
  later: boolean;
}

const first: Version = {
  prompt: `Write a two-line description of the ${pilot.name} project for the team page.`,
  reply: `The ${pilot.name} starts on ${pilot.starts}: customers in two cities return used products for refurbishment or recycling. Ask ${pilot.lead} about anything that touches your team’s work.`,
  later: true,
};

// What the edited prompts draw, in turn.
const redraws = [
  `From ${pilot.starts}, customers in two cities can hand back used products, and the project tracks what happens to each one.`,
  `The ${pilot.name} takes used products back from customers in two cities, starting on ${pilot.starts}.`,
];

const WRITE = 900;

const shown = (versions: Version[], index: number) => ({
  prompt: versions[index].prompt,
  reply: versions[index].reply,
  hasLater: versions[index].later,
  position: String(index + 1),
  count: String(versions.length),
  first: index === 0,
  last: index === versions.length - 1,
});

const initialState = {
  versions: [first],
  index: 0,
  editing: false,
  writing: false,
  draft: '',
  laterPrompt: 'Shorter, please, and leave out who to ask.',
  laterReply: `Customers in two cities return used products for refurbishment or recycling from ${pilot.starts}.`,
  ...shown([first], 0),
};

const actions: Record<string, ActionDefinition> = {
  edit: {
    params: z.object({}),
    description:
      'Open the shown prompt for editing: copy it to `/draft` and set `/editing`. Does nothing while a reply is being written.',
  },
  cancel: {
    params: z.object({}),
    description: 'Close the editor and leave the conversation as it was.',
  },
  send: {
    params: z.object({ text: z.unknown() }),
    description:
      'Save the edited prompt `text` as a new version of the message and send it: drop the later turns from view, write a reply for a moment, then show it. An empty or unchanged prompt only closes the editor.',
  },
  step: {
    params: z.object({ by: z.number() }),
    description: 'Show the version `by` places before (negative) or after the one shown.',
  },
};

const handlers = (store: StateStore, connected: () => boolean) => {
  const schedule = keyedTimers(connected);
  const versionsOf = () => (store.get('/versions') ?? [first]) as Version[];
  const show = (versions: Version[], index: number) => {
    store.set('/versions', versions);
    store.set('/index', index);
    for (const [key, value] of Object.entries(shown(versions, index))) store.set(`/${key}`, value);
  };
  return {
    edit: () => {
      if (store.get('/writing')) return;
      store.set('/draft', store.get('/prompt'));
      store.set('/editing', true);
    },
    cancel: () => store.set('/editing', false),
    send: ({ text }: Record<string, unknown>) => {
      const prompt = typeof text === 'string' ? text.trim() : '';
      store.set('/editing', false);
      // One edit at a time: a reply still being written belongs to the last.
      if (store.get('/writing') || !prompt || prompt === store.get('/prompt')) return;
      const versions = versionsOf();
      const reply = redraws[(versions.length - 1) % redraws.length];
      const next = [...versions, { prompt, reply, later: false }];
      store.set('/prompt', prompt);
      store.set('/hasLater', false);
      store.set('/writing', true);
      schedule('write', WRITE, () => {
        store.set('/writing', false);
        show(next, next.length - 1);
      });
    },
    step: ({ by }: Record<string, unknown>) => {
      if (store.get('/writing')) return;
      const versions = versionsOf();
      const index = Number(store.get('/index')) + Number(by);
      if (index >= 0 && index < versions.length) show(versions, index);
    },
  };
};

export default {
  spec: spec as Spec,
  setup: {
    initialState,
    actions,
    handlers,
    functions: {
      // Save stays unavailable until the prompt says something new.
      unchanged: ({ draft, prompt }) =>
        typeof draft !== 'string' || !draft.trim() || draft.trim() === prompt,
    },
  } satisfies SpecSetup,
};
