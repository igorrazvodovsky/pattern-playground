import type { Spec } from '@json-render/core';
import { comments, tasks } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { overdue } from './shared/take-back';
import spec from './status-feedback.json' with { type: 'json' };

const byId = (id: string) => tasks.find((task) => task.id === id);
const shown = ['task-3', 'task-1', 'task-4', 'task-5'].flatMap((id) => byId(id) ?? []);
const on = (id: string) => comments.filter((comment) => comment.entityId === id).length;

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      open: String(tasks.filter((task) => task.status.id !== 'status-done').length),
      overdue: String(overdue.length),
      tasks: shown.map(({ id, title }) => ({ id, title })),
      unread: String(on('task-4')),
    },
  } satisfies SpecSetup,
};
