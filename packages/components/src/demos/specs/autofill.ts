import type { Spec, StateStore } from '@json-render/core';
import { z } from 'zod';
import { savedAddressesOf } from '@shared/data';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import spec from './autofill.json' with { type: 'json' };

// A collection form filled from the actor's saved addresses. Choosing one fills
// the fields, which stay ordinary fields to check and change; their
// `autocomplete` hints let the browser fill them from its own records as well.

type Address = Record<'street' | 'postcode' | 'city', string>;

const saved: Record<string, { label: string; address: Address }> = Object.fromEntries(
  savedAddressesOf('user-1').map(({ label, ...address }) => [
    label,
    { label: `${label}, ${address.street}`, address },
  ]),
);
const [first] = Object.keys(saved);

const OTHER = 'other';
const empty: Address = { street: '', postcode: '', city: '' };

// The saved address the fields hold unchanged, if any.
const matching = (store: StateStore) => {
  const collection = store.get('/collection') as Address;
  return Object.entries(saved).find(([, { address }]) =>
    Object.entries(address).every(([field, value]) => collection[field as keyof Address] === value),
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
    if (chosen) store.set('/collection', { ...chosen.address });
    // Unchanged filled values go; once the actor has changed one, all stay.
    else if (matching(store)) store.set('/collection', { ...empty });
  },
  matchSaved: () => store.set('/saved', matching(store) ?? OTHER),
});

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      saved: first,
      options: [
        ...Object.entries(saved).map(([value, { label }]) => ({ value, label })),
        { value: OTHER, label: 'Another address' },
      ],
      collection: { ...saved[first].address },
    },
    actions,
    handlers,
    replay: true,
  } satisfies SpecSetup,
};
