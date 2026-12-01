import type { Spec } from '@json-render/core';
import { getDocumentById } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './sections.json' with { type: 'json' };

// The section titles are fixed once rendered, so the spec states them; their
// text is the document's own.
const document = getDocumentById('doc-sustainability-metrics');

export default {
  spec: spec as Spec,
  setup: { initialState: { sections: document?.sections ?? [] } } satisfies SpecSetup,
};
