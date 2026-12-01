import type { Spec, StateStore } from '@json-render/core';
import type { ActionDefinition, SpecSetup } from '../../catalog/SpecDemo';
import { send, sendHandler } from './shared/conversation';
import {
  doneThisWeek,
  dueOn,
  friday,
  listed,
  overdue,
  owners,
  pilot,
  plural,
  quoted,
  reopened,
  to,
} from './shared/take-back';
import spec from './prompt-suggestions.json' with { type: 'json' };

// Suggested prompts above the message field. After each reply they offer what
// could come next from it. Sending one is the same as typing it, and the field
// stays open for anything else.

interface Answer {
  reply: string;
  next: string[];
}

const WEEK = 'Summarise this week’s changes';
const OVERDUE = 'Which tasks are overdue?';
const UPDATE = 'Draft a status update for the pilot';
const REOPENED = 'Which ones were reopened?';
const OWNERS = 'Who owns them?';
const MOVE = 'Move their due dates to Friday';
const SHORTER = 'Make it shorter';
const RISKS = 'Add the open risks';

const firstPrompt = WEEK;

const opening = [WEEK, OVERDUE, UPDATE];

const was = (count: number) => (count === 1 ? 'was' : 'were');
const late = overdue.map((task) => `“${task.title}”, due ${dueOn(task)}`);

const answers: Record<string, Answer> = {
  [WEEK]: {
    reply: `${plural(doneThisWeek.length, 'task')} ${was(doneThisWeek.length)} done this week and ${reopened.length} ${was(reopened.length)} reopened. The start of the ${pilot.name} moved to ${pilot.starts}.`,
    next: [REOPENED, UPDATE],
  },
  [OVERDUE]: {
    reply: `${plural(overdue.length, 'task is', 'tasks are')} overdue: ${listed(late)}.`,
    next: [OWNERS, MOVE],
  },
  [UPDATE]: {
    reply: `Here is a draft: “The ${pilot.name} starts on ${pilot.starts}. ${plural(overdue.length, 'task is', 'tasks are')} overdue, and the review of the pilot plan waits on two of ${to}’s tasks.”`,
    next: [SHORTER, RISKS],
  },
  [REOPENED]: {
    reply: `${quoted(reopened)}. ${reopened.length === 1 ? 'It' : 'They'} came back from review with notes.`,
    next: [OWNERS, UPDATE],
  },
  [OWNERS]: { reply: owners(overdue), next: [MOVE, WEEK] },
  [MOVE]: {
    reply: `Moved the ${plural(overdue.length, 'due date')} to Friday ${friday} and told their owners.`,
    next: [WEEK, UPDATE],
  },
  [SHORTER]: {
    reply: `Shorter: “The ${pilot.name} starts on ${pilot.starts}; ${plural(overdue.length, 'task is', 'tasks are')} overdue.”`,
    next: [RISKS, OVERDUE],
  },
  [RISKS]: {
    reply: `Added: “Open risks: the announcement and the repair partners’ brief both wait on the review of the pilot plan.”`,
    next: [SHORTER, OVERDUE],
  },
};

const fallback: Answer = {
  reply: 'This demo only answers its suggestions. Pick one of them to see what comes next.',
  next: opening,
};

const asSuggestions = (labels: string[]) =>
  labels.map((label, index) => ({ id: `${label}-${index}`, label }));

const initialState = {
  turns: [{ id: '0', prompt: firstPrompt, reply: answers[firstPrompt].reply }],
  suggestions: asSuggestions(answers[firstPrompt].next),
  draft: '',
};

const actions: Record<string, ActionDefinition> = {
  send: send(', and replace `/suggestions` with the prompts that follow from the reply'),
};

const answerTo = (prompt: string) => answers[prompt] ?? fallback;

const handlers = (store: StateStore) =>
  sendHandler(
    store,
    (prompt) => answerTo(prompt).reply,
    (prompt) => store.set('/suggestions', asSuggestions(answerTo(prompt).next)),
  );

export default {
  spec: spec as Spec,
  setup: { initialState, actions, handlers } satisfies SpecSetup,
};
