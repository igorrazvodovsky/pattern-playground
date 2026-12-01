import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { getDocumentById, getProjectById, getSourceById, individuals, runOf } from '@shared/data';
import sections from './sections.json' with { type: 'json' };
import { cited, claims } from './shared/reuse-answer';
import { dueByFriday, overdue, reopened, toDueByFriday, waitingOn } from './shared/take-back';

// A demo names an entity of the fixture world by its id, and an id nothing is
// registered under fails silently: the lookup finds nothing and the copy falls
// back. So every id a demo's source names is checked against the registry.

const root = new URL('../', import.meta.url);
const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter(
  (file) => /\.(tsx?|json)$/.test(file) && !file.endsWith('.test.ts'),
);
const registered = new Set(individuals.map(({ id }) => id));
const id =
  '(?:user|task|doc|quote|comment|src|agent|listing|plant|ws)-[\\w-]+|(?:PRJ|PRD|MAT|CMP|SVC)-[\\w-]+';
const quotedId = new RegExp(`'(${id})'`, 'g');
const wholeId = new RegExp(`^(?:${id})$`);

// A spec's elements have ids of their own ("task-drawer"), as the keys of
// `elements` and in these fields, so the strings there name no entity.
const elementRefs = new Set(['root', 'children', 'slots']);
const stringsIn = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, inner]) =>
    elementRefs.has(key) ? [] : stringsIn(inner),
  );
};

const idsIn = (file: string, source: string) =>
  file.endsWith('.json')
    ? stringsIn(JSON.parse(source)).filter((string) => wholeId.test(string))
    : [...source.matchAll(quotedId)].map(([, match]) => match);

test('ids are found in a spec’s props but not among its element names', () => {
  const spec = {
    root: 'task-drawer',
    elements: {
      'task-drawer': {
        props: { task: 'task-999', product: 'PRD-XXX-001' },
        children: ['task-list'],
        slots: { attributes: ['task-attributes'] },
      },
    },
  };
  expect(idsIn('spec.json', JSON.stringify(spec))).toEqual(['task-999', 'PRD-XXX-001']);
});

test.each(files)('%s names only registered individuals', (file) => {
  const source = readFileSync(new URL(file, root), 'utf8');
  const unknown = idsIn(file, source).filter((name) => !registered.has(name));
  expect(unknown).toEqual([]);
});

// Some sentences state a figure in words, in the log or in a demo. These are
// the facts each one rests on.

test('the risk report agrees with the tasks', () => {
  const report = String(runOf('risk-request').at(-1)?.input.text);
  const search = runOf('risk-request').find((action) => action.name === 'search');
  expect(search?.output?.found).toBe(dueByFriday.length);
  expect(report).toContain('two of Sam’s tasks');
  expect(toDueByFriday.filter((task) => waitingOn(task.id).length > 0)).toHaveLength(2);
  expect(report).toContain('Sam has three tasks due by Friday');
  expect(toDueByFriday).toHaveLength(3);
  expect(report).toContain('the other two wait on the review');
  expect(waitingOn('task-12')).toHaveLength(2);
});

test('the conversations about the pilot agree with the tasks', () => {
  expect(overdue.map(({ id }) => id).toSorted()).toEqual(reopened.map(({ id }) => id).toSorted());
  expect(dueByFriday.every((task) => task.assignee)).toBe(true);
  expect(getProjectById('PRJ-8')?.description).toContain('two cities');
});

test('figures quoted from a source are in its finding', () => {
  const finding = (id: string) => getSourceById(id)?.finding ?? '';
  for (const figure of ['62 million tonnes', '22.3%'])
    expect(finding('src-ewaste-monitor')).toContain(figure);
  expect(finding('src-coolproducts')).toContain('2.1 million tonnes');
  expect(claims).toHaveLength(cited.length);
});

test('section titles the spec states are the document’s own', () => {
  const titles = getDocumentById('doc-sustainability-metrics')?.sections?.map(({ title }) => title);
  const stated = Object.values(sections.elements as Record<string, { type: string; props: object }>)
    .filter(({ type }) => type === 'Section')
    .map(({ props }) => (props as { title: string }).title);
  expect(stated).toEqual(titles);
});
