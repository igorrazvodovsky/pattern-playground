import { useState } from 'react';
import '../jsx-types';
import { getDocumentById } from '@shared/data';

type Version = {
  id: string;
  label: string;
  body: string[];
};

const guide = getDocumentById('doc-circular-economy');
const section = (id: string) => guide?.sections?.find((each) => each.id === id);

/* The original is a section of a workspace document, and two versions are
   generated from it. The generated versions reorder and re-word but add no
   facts the original lacks. */
const VERSIONS: Version[] = [
  {
    id: 'original',
    label: 'Original',
    body: [section('design-stage')?.text ?? ''],
  },
  {
    id: 'newcomer',
    label: 'New to the subject',
    body: [
      'When you design a product, think about its whole life, from making it to the day nobody uses it any more.',
      'Make it last, make it easy to repair, and build it from separate parts. Then its parts can be taken apart and used again or recycled.',
    ],
  },
  {
    id: 'experienced',
    label: 'Works in design',
    body: ['Design for the full lifecycle: durable, repairable, modular, separable.'],
  },
];

/** A section of a guide with an audience switch: the actor picks who they are,
    the body swaps to the version written for them. The switch itself says
    which version is showing, and the original stays one of its options. */
export function AudienceLensDemo() {
  const [currentId, setCurrentId] = useState('original');
  const current = VERSIONS.find((version) => version.id === currentId) ?? VERSIONS[0];

  return (
    <article className="measure flow">
      <div className="button-group" role="group" aria-label="Written for">
        {VERSIONS.map((version) => (
          <button
            key={version.id}
            type="button"
            className="button"
            aria-pressed={version.id === currentId}
            onClick={() => setCurrentId(version.id)}
          >
            {version.label}
          </button>
        ))}
      </div>
      <h3>{section('design-stage')?.title}</h3>
      <div className="flow" aria-live="polite">
        {current.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
