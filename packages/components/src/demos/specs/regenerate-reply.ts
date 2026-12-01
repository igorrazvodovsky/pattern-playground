import type { Spec, StateStore } from '@json-render/core';
import { z } from 'zod';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import { keyedTimers } from './shared/timers';
import { pilot } from './shared/take-back';
import spec from './regenerate-reply.json' with { type: 'json' };

// A reply kept as one draw among several. Asking again adds a version and
// shows it; the earlier ones stay a step back, so a better first draw is not
// lost to a worse second. A spec cannot carry time, so the draw's wait and the
// copy notice's timeout are kept here.

const draws = [
  `The ${pilot.name} starts on ${pilot.starts}: customers in two cities return used products for refurbishment or recycling. Ask ${pilot.lead} about anything that touches your team’s work.`,
  `From ${pilot.starts}, customers in two cities can hand back used products. The ${pilot.name} project holds what each team still owes.`,
  `Everything a returned product goes through, from the collection point to repair or recycling, is planned and tracked here. Questions go to ${pilot.lead}.`,
  `${pilot.name}: used products back from customers in two cities, from ${pilot.starts}. Owners and open work are listed in the project; talk to ${pilot.lead}.`,
];

const DRAW = 900;
const NOTICE = 2000;

const shown = (versions: number, index: number) => ({
  current: draws[index],
  position: String(index + 1),
  count: String(versions),
  first: index === 0,
  last: index === versions - 1,
  exhausted: versions === draws.length,
});

const initialState = {
  request: `Write a two-line description of the ${pilot.name} project for the team page.`,
  versions: 1,
  index: 0,
  drawing: false,
  copied: '',
  ...shown(1, 0),
};

const actions: Record<string, ActionDefinition> = {
  regenerate: {
    params: z.object({}),
    description:
      'Write another version of the reply: set `/drawing` for a moment, then add the version and show it, keeping the earlier ones.',
  },
  step: {
    params: z.object({ by: z.number() }),
    description: 'Show the version `by` places before (negative) or after the one shown.',
  },
  copy: {
    params: z.object({}),
    description:
      'Copy the version shown to the clipboard, and say in `/copied` for a moment whether it worked.',
  },
};

const handlers = (store: StateStore, connected: () => boolean) => {
  const schedule = keyedTimers(connected);
  const show = (versions: number, index: number) => {
    store.set('/versions', versions);
    store.set('/index', index);
    for (const [key, value] of Object.entries(shown(versions, index))) store.set(`/${key}`, value);
  };
  return {
    regenerate: () => {
      const versions = Number(store.get('/versions'));
      if (versions >= draws.length) return;
      store.set('/drawing', true);
      schedule('draw', DRAW, () => {
        store.set('/drawing', false);
        show(versions + 1, versions);
      });
    },
    step: ({ by }: Record<string, unknown>) => {
      const versions = Number(store.get('/versions'));
      const index = Number(store.get('/index')) + Number(by);
      if (index >= 0 && index < versions) show(versions, index);
    },
    copy: () => {
      const notice = (text: string) => {
        store.set('/copied', text);
        schedule('copied', NOTICE, () => store.set('/copied', ''));
      };
      // Say what happened: the clipboard can be missing or refuse the write.
      if (!navigator.clipboard) return notice('Could not copy');
      navigator.clipboard.writeText(String(store.get('/current'))).then(
        () => notice('Copied'),
        () => notice('Could not copy'),
      );
    },
  };
};

export default {
  spec: spec as Spec,
  setup: { initialState, actions, handlers } satisfies SpecSetup,
};
