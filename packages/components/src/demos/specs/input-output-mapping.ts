import type { Spec } from '@json-render/core';
import { getDocumentContentText } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './input-output-mapping.json' with { type: 'json' };

const text = getDocumentContentText('doc-5').split('. ')[1];

// Each marked run of the document ties to the run of the summary that rests on it.
const marks = [
  { text: 'measurement protocols, reduction targets, and best practices', link: 'contents' },
  { text: 'manufacturing and office environments', link: 'places' },
];

const runs = (source: string) => {
  const parts: (string | { text: string; note: null; link: string })[] = [];
  let rest = source;
  for (const mark of marks) {
    const at = rest.indexOf(mark.text);
    if (at < 0) continue;
    parts.push(rest.slice(0, at), { ...mark, note: null });
    rest = rest.slice(at + mark.text.length);
  }
  return [...parts, rest];
};

const passage = ['Summarise this text: “', ...runs(text), '”'];
const summary = [
  'The guidelines say ',
  { text: 'what to measure, what to aim for and how', note: null, link: 'contents' },
  ', in ',
  { text: 'factories and offices', note: null, link: 'places' },
  '.',
];

export default {
  spec: spec as Spec,
  setup: { initialState: { passage, summary } } satisfies SpecSetup,
};
