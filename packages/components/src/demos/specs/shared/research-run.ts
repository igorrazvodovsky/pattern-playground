// The run the world's log holds: an agent looking into biodiversity indicators
// for the Life Cycle Assessment, at the request of the member who wrote it.

import { getDocumentById, getSourceById, runOf } from '@shared/data';

export interface Query {
  id: string;
  label: string;
}

export interface Reading {
  id: string;
  label: string;
  /** Where it was published; a workspace document has no page of its own here. */
  href: string | null;
  from: string;
}

export interface Episode {
  id: string;
  topic: string;
  intent: string;
  queries: Query[];
  readings: Reading[];
}

const run = runOf('bio-request');

const reading = (id: string, subjectId: string): Reading => {
  const source = getSourceById(subjectId);
  if (source)
    return {
      id,
      label: source.name,
      href: source.url,
      from: `${source.publisher}, ${source.year}`,
    };
  const name = getDocumentById(subjectId)?.name ?? subjectId;
  return { id, label: name, href: null, from: name };
};

export const request = String(run[0].input.text);

// A stated intent opens an episode; the searches and readings after it are its own.
export const episodes = run.slice(1).reduce<Episode[]>((list, { id, name, input }) => {
  if (name === 'stateIntent')
    return [
      ...list,
      { id, topic: String(input.topic), intent: String(input.text), queries: [], readings: [] },
    ];
  const current = list.at(-1);
  if (name === 'search') current?.queries.push({ id, label: String(input.query) });
  if (name === 'read') current?.readings.push(reading(id, String(input.subjectId)));
  return list;
}, []);
