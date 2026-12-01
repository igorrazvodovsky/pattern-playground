// One answer about reuse, and the sources the workspace cites for it. Each claim
// rests on the source at the same place in `cited`.

import { getSourceById } from '@shared/data';

export const question =
  'Is it always better for the climate to reuse a product than to replace it?';

export const claims = [
  'Not always. A review of reuse across product types found that reusing a product does not guarantee an environmental benefit.',
  'For clothes, the customer transport that reuse brings can outweigh the production it avoids, unless the garment stays in use long enough.',
  ' For phones there is an estimate of the gain: keeping every smartphone in the EU in use for one more year would save 2.1 million tonnes of CO₂ a year by 2030.',
];

export const cited = ['src-reuse-review', 'src-textile-review', 'src-coolproducts'].flatMap(
  (id) => {
    const source = getSourceById(id);
    return source ? [{ ...source, site: new URL(source.url).hostname }] : [];
  },
);
