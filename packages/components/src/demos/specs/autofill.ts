import type { Spec, StateStore } from '@json-render/core';
import { z } from 'zod';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import spec from './autofill.json' with { type: 'json' };

// A delivery form filled from the actor's saved addresses. Choosing one fills
// the fields, which stay ordinary fields to check and change; their
// `autocomplete` hints let the browser fill them from its own records as well.

type Address = Record<'street' | 'postcode' | 'city', string>;

const saved: Record<string, { label: string; address: Address }> = {
  home: {
    label: 'Home, 14 Canal Street',
    address: {
      street: '14 Canal Street',
      postcode: '1042',
      city: 'Millbrook',
    },
  },
  work: {
    label: 'Work, 230 Station Road',
    address: {
      street: '230 Station Road',
      postcode: '1088',
      city: 'Millbrook',
    },
  },
};

const OTHER = 'other';
const empty: Address = { street: '', postcode: '', city: '' };

// The saved address the fields hold unchanged, if any.
const matching = (store: StateStore) => {
  const delivery = store.get('/delivery') as Address;
  return Object.entries(saved).find(([, { address }]) =>
    Object.entries(address).every(([field, value]) => delivery[field as keyof Address] === value),
  )?.[0];
};

const noParams = z.object({});

const actions: Record<string, ActionDefinition> = {
  fillSaved: {
    params: noParams,
    description:
      'Fill the fields from the address chosen in `/saved`; for another address, empty them unless the actor has changed them.',
  },
  matchSaved: {
    params: noParams,
    description:
      'Set `/saved` to the address the fields hold, or to another address once the actor changes one.',
  },
};

const handlers = (store: StateStore) => ({
  fillSaved: () => {
    const chosen = saved[store.get('/saved') as string];
    if (chosen) store.set('/delivery', { ...chosen.address });
    // Unchanged filled values go; once the actor has changed one, all stay.
    else if (matching(store)) store.set('/delivery', { ...empty });
  },
  matchSaved: () => store.set('/saved', matching(store) ?? OTHER),
});

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      saved: 'home',
      options: [
        ...Object.entries(saved).map(([value, { label }]) => ({ value, label })),
        { value: OTHER, label: 'Another address' },
      ],
      delivery: { ...saved.home.address },
    },
    actions,
    handlers,
    replay: true,
  } satisfies SpecSetup,
};
