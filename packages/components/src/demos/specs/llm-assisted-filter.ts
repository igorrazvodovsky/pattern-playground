import type { Spec } from '@json-render/core';
import { products } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './llm-assisted-filter.json' with { type: 'json' };

// What the actor asked for, as the model read it: the products the catalogue
// rates highly repairable.
const matching = products.filter(
  (product) => product.metadata.lifecycle.repairability === 'High',
).length;

export default {
  spec: spec as Spec,
  setup: {
    initialState: { applied: true, label: `Easy to repair (${matching} products)` },
    replay: true,
  } satisfies SpecSetup,
};
