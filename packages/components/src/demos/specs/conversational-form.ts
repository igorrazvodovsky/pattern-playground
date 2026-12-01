import type { Spec } from '@json-render/core';
import { nameOf, products } from '@shared/data';
import { formatDate } from '@shared/format';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './conversational-form.json' with { type: 'json' };

// Products the catalogue says can be taken back.
const returned = products
  .filter((product) => product.metadata.circular.takeBackProgram)
  .slice(0, 3)
  .map(({ id, name }) => ({ value: id, label: name }));

export default {
  spec: spec as Spec,
  setup: {
    // A getter, so that each mount reads the date afresh.
    get initialState() {
      return {
        name: nameOf('user-1'),
        products: returned,
        answers: { plans: [returned[2].value], amount: 50 },
        draft: '',
        dateReading: formatDate(new Date(new Date().getFullYear() - 2, 11, 16), {
          dateStyle: 'full',
        }),
      };
    },
  } satisfies SpecSetup,
};
