// The take-back work in the fixture world, as the agent demos speak of it.
// Every count, name and date in their copy is read from here, so it follows
// the log. The workspace strand of the log ends on its last day, which is
// "today" in these conversations.

import { actions, getProjectById, getUserById, tasks } from '@shared/data';
import { formatDate, isoDate } from '@shared/format';

export type WorldTask = (typeof tasks)[number];

const PILOT = 'PRJ-8';
const LABEL = 'label-take-back';
const FROM = 'user-3';
const TO = 'user-8';
const TODAY = '2024-01-17';
const MONDAY = '2024-01-15';
const FRIDAY = '2024-01-19';

const given = (id: string) => getUserById(id)?.name.split(' ')[0] ?? id;
const isOpen = (task: WorldTask) => task.status.id !== 'status-done';
const due = (task: WorldTask) => (task.dueDate ? isoDate(task.dueDate) : '');

/** The day and month of an ISO date, as the demos write a date in a sentence. */
export const dayMonth = (date: string) =>
  formatDate(date.slice(0, 10), { day: 'numeric', month: 'long' });

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

/** Names in a sentence: "a, b and c". */
export const listed = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

export const quoted = (list: WorldTask[]) => listed(list.map((task) => `“${task.title}”`));

const project = getProjectById(PILOT);
const creator = actions.find((action) => action.output?.projectId === PILOT)?.actor ?? '';

export const pilot = {
  name: project?.name ?? PILOT,
  /** Who started the project, and answers for it. */
  lead: given(creator),
  starts: dayMonth(project?.metadata.startsOn ?? ''),
};

export const friday = dayMonth(FRIDAY);
export const from = given(FROM);
export const to = given(TO);

const isTakeBack = (task: WorldTask) => task.labels?.some((label) => label.id === LABEL) ?? false;

export const takeBack = tasks.filter(isTakeBack);
export const takeBackDone = takeBack.filter((task) => !isOpen(task));
export const projectCount = new Set(takeBack.map((task) => task.project?.id)).size;

const openOf = (userId: string) =>
  takeBack.filter((task) => isOpen(task) && task.assignee?.id === userId);

/** The open take-back tasks that change hands. */
export const handedOver = openOf(FROM);

export const dueByFriday = takeBack.filter(
  (task) => isOpen(task) && due(task) !== '' && due(task) <= FRIDAY,
);
export const toDueByFriday = dueByFriday.filter((task) => task.assignee?.id === TO);
export const waitingOn = (id: string) => tasks.filter((task) => task.waitsOn.includes(id));

export const overdue = tasks.filter(
  (task) => isOpen(task) && due(task) !== '' && due(task) < TODAY,
);
export const dueOn = (task: WorldTask) => dayMonth(due(task));

const thisWeek = actions.filter(
  (action) => action.timestamp >= MONDAY && action.timestamp.slice(0, 10) <= TODAY,
);

export const doneThisWeek = thisWeek
  .filter((action) => action.name === 'completeTask')
  .flatMap((action) => tasks.find((task) => task.id === action.input.taskId) ?? []);

/** Tasks sent back from review to work this week. */
export const reopened = thisWeek
  .filter(
    (action) =>
      action.name === 'changeStatus' &&
      action.input.status === 'status-in-progress' &&
      action.removes?.some((fact) => fact.object === 'status-in-review'),
  )
  .flatMap((action) => tasks.find((task) => task.id === action.input.taskId) ?? []);

/** Who owns each of these tasks, as a sentence. */
export const owners = (list: WorldTask[]) => {
  const names = [...new Set(list.map((task) => task.assignee?.name ?? 'No one'))];
  const sentence = listed(
    names.map(
      (name) =>
        `${name} owns ${quoted(list.filter((task) => (task.assignee?.name ?? 'No one') === name))}`,
    ),
  );
  return `${sentence}.`;
};

/** The request that moves the take-back work into the pilot project. */
export const moveRequest = `Move every task tagged Take-back into the new ${pilot.name} project, and give ${from}’s open ones to ${to}.`;

export const moveSteps = [
  `Find the ${takeBack.length} tasks tagged Take-back`,
  `Move them to the ${pilot.name} project`,
  `Give ${from}’s ${handedOver.length} open tasks to ${to}`,
  `Tell ${from} which tasks moved`,
];
