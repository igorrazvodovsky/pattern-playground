import type { Spec, StateStore } from '@json-render/core';
import { z } from 'zod';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import { getProductById, getUserById, nameOf } from '@shared/data';
import { listed } from './shared/take-back';
import spec from './inquiry-questionnaire.json' with { type: 'json' };

// The agent stops a booking to ask the two things it cannot settle: which of
// the candidate sites, and who to tell. The second can be skipped, and its
// description says what skipping leaves in place. The answers come back as the
// actor's turn, and the agent's next message confirms what it did with them.

type Answers = Record<string, string | string[] | null>;

// Sites the catalogue already places products at.
const sites = ['PRD-EBK-002', 'PRD-EBK-001', 'PRD-TRK-001'].flatMap((id) => {
  const product = getProductById(id);
  return product ? [{ id, site: product.metadata.location.site, product: product.name }] : [];
});

const couriers = 'user-8';
const invitees: Record<string, string> = {
  logistics: nameOf(couriers),
  both: listed([nameOf(couriers), nameOf('user-3')]),
};

const items = [
  {
    name: 'site',
    prompt: 'Which site should they go to?',
    description: 'All three can take them on Thursday.',
    required: true,
    multiple: null,
    choices: sites.map(({ id, site, product }) => ({
      value: id,
      label: site,
      description: `Handles the ${product}`,
    })),
    input: { label: 'Another site', placeholder: 'Name another site' },
  },
  {
    name: 'invite',
    prompt: 'Who should be told?',
    description: `If you skip this, I'll tell ${invitees.logistics}, who is mapping the return routes.`,
    required: false,
    multiple: null,
    choices: [
      {
        value: 'logistics',
        label: invitees.logistics,
        description: getUserById(couriers)?.metadata.role ?? null,
      },
      { value: 'both', label: invitees.both, description: null },
    ],
    input: null,
  },
];

const noParams = z.object({});

const actions: Record<string, ActionDefinition> = {
  book: {
    params: noParams,
    description:
      'Read `/answers`, write the actor’s reply to `/answerText` and the agent’s confirmation to `/confirmation`, and set `/answered`.',
  },
  reset: {
    params: noParams,
    description: 'Ask the questions again, with the earlier answers filled in.',
  },
};

const handlers = (store: StateStore) => ({
  book: () => {
    const answers = (store.get('/answers') ?? {}) as Answers;
    const site = String(answers.site ?? '');
    const siteName = sites.find(({ id }) => id === site)?.site ?? `“${site}”`;
    const invite = typeof answers.invite === 'string' ? answers.invite : null;
    store.set(
      '/answerText',
      invite ? `${siteName}, and tell ${invitees[invite]}.` : `${siteName}. Skipped who to tell.`,
    );
    store.set(
      '/confirmation',
      `Booked the collection to ${siteName} on Thursday, and told ${invitees[invite ?? 'logistics']}.`,
    );
    store.set('/answered', true);
  },
  // `/answers` stays, so the form comes back with the earlier answers in it.
  reset: () => {
    store.set('/answered', false);
  },
});

export default {
  spec: spec as Spec,
  setup: {
    initialState: { items, answers: null, answerText: '', confirmation: '', answered: false },
    actions,
    handlers,
  } satisfies SpecSetup,
};
