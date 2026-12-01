import type { Spec, StateStore } from '@json-render/core';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { keyedTimers } from './shared/timers';
import { runOf, tasks } from '@shared/data';
import { dueByFriday, friday, to, toDueByFriday, waitingOn } from './shared/take-back';
import spec from './work-trail-in-chat.json' with { type: 'json' };

// A run from the world's log: an agent's turn in a chat, with its trail above the reply: what it said it
// was thinking, as muted narration, between the tool calls it made, each
// titled by what it ran and, behind the line, what it returned. The trail is open while the agent works,
// its steps arriving one by one, and folds to a summary once the reply
// arrives; the actor can open it, and any tool call in it, again. A spec
// cannot carry time, so the turn is advanced here, starting when the demo is
// first in view; the frame's replay starts it again.

interface Step {
  id: string;
  title: string;
  detail: string | null;
  icon: string;
  status: 'running' | 'done';
  expandable: boolean;
  open: boolean;
  narration: string | null;
  result: string | null;
}

// A tool call's title says what it is doing while it runs and what it did
// once it returns; what it returned shows behind the line only then.
interface Scripted {
  id: string;
  running: string;
  ran: string;
  detail: string | null;
  icon: string;
  narration: string | null;
  result: string | null;
}

const STEP = 2000;

const run = runOf('risk-request');
const textOf = (name: string) => String(run.find((action) => action.name === name)?.input.text);

const review = tasks.find((task) => task.id === 'task-12');

// What each call returned is worked out from the same tasks the log describes.
const toolCalls: Record<
  string,
  () => Pick<Scripted, 'running' | 'ran' | 'detail' | 'icon'> & { result: unknown }
> = {
  'risk-2': () => ({
    running: `Searching for open take-back tasks due by ${friday}`,
    ran: `Searched for open take-back tasks due by ${friday}`,
    detail: `${dueByFriday.length} tasks`,
    icon: 'search',
    result: {
      count: dueByFriday.length,
      by_assignee: {
        [to]: toDueByFriday.length,
        others: dueByFriday.length - toDueByFriday.length,
      },
    },
  }),
  'risk-3': () => ({
    running: `Reading ${to}’s tasks due this week`,
    ran: `Read ${to}’s tasks due this week`,
    detail: `${toDueByFriday.length} tasks`,
    icon: 'person',
    result: {
      count: toDueByFriday.length,
      blocking: toDueByFriday.flatMap((task) =>
        waitingOn(task.id).map((blocked) => ({ task: task.title, blocks: blocked.title })),
      ),
    },
  }),
  'risk-5': () => {
    const dependents = waitingOn('task-12').map((task) => task.title);
    return {
      running: `Reading what waits on “${review?.title}”`,
      ran: `Read what waits on “${review?.title}”`,
      detail: `${dependents.length} tasks`,
      icon: 'project',
      result: { dependents },
    };
  },
};

const script: Scripted[] = run
  .filter((action) => action.name === 'stateIntent' || action.id in toolCalls)
  .map((action) => {
    const call = toolCalls[action.id]?.();
    if (call)
      return {
        id: action.id,
        narration: null,
        ...call,
        result: JSON.stringify(call.result, null, 2),
      };
    return {
      id: action.id,
      running: 'Thinking',
      ran: 'Thought',
      detail: null,
      icon: 'reasoning',
      narration: String(action.input.text),
      result: null,
    };
  });

const begin = (step: Scripted): Step => ({
  id: step.id,
  title: step.running,
  detail: step.result ? null : step.detail,
  icon: step.icon,
  status: 'running',
  expandable: false,
  open: false,
  narration: step.narration,
  result: null,
});

const finish = (step: Step): Step => {
  const scripted = script.find((entry) => entry.id === step.id);
  if (!scripted) return step;
  return {
    ...step,
    title: scripted.ran,
    detail: scripted.detail,
    status: 'done',
    expandable: Boolean(scripted.result),
    result: scripted.result,
  };
};

const toolCount = script.filter((step) => step.result).length;

const initialState = {
  request: textOf('request'),
  answer: textOf('reportComplete'),
  phase: 'working',
  open: true,
  seconds: 0,
  toolCount,
  steps: [begin(script[0])],
};

const start = (store: StateStore, connected: () => boolean) => {
  const schedule = keyedTimers(connected);
  const began = Date.now();

  const advance = () => {
    const steps = ((store.get('/steps') ?? []) as Step[]).map(finish);
    const next = script[steps.length];
    if (!next) {
      store.set('/steps', steps);
      store.set('/seconds', Math.round((Date.now() - began) / 1000));
      store.set('/open', false);
      store.set('/phase', 'done');
      return;
    }
    store.set('/steps', [...steps, begin(next)]);
    schedule('step', STEP, advance);
  };

  schedule('step', STEP, advance);
};

export default {
  spec: spec as Spec,
  setup: { initialState, start } satisfies SpecSetup,
};
