import type { Spec } from '@json-render/core';
import { nameOf, projects, workspace, workspaceRoleOf } from '@shared/data';
import { formatDate, formatNumber } from '@shared/format';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { arm, armHandler } from './shared/arm';
import spec from './consequence-ladder.json' with { type: 'json' };

const closed = projects.find((project) => project.id === 'PRJ-4')?.metadata;
const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

// Megan, who owns the workspace, is the actor here.
export default {
  spec: spec as Spec,
  setup: {
    replay: true,
    initialState: {
      project: nameOf('PRJ-4'),
      projectText: `Closed on ${formatDate(closed?.completedAt?.slice(0, 10) ?? '', { day: 'numeric', month: 'long' })} with ${formatNumber(closed?.recycled_kg ?? 0)} kg recycled. Archiving clears it from the workspace; you can restore it whenever.`,
      member: {
        name: nameOf('user-11'),
        role: capitalise(workspaceRoleOf('user-11')),
        armed: false,
      },
      draft: nameOf('doc-3'),
      workspace: workspace.name,
      workspaceSize: workspace.memberIds.length,
      newOwner: nameOf('user-19'),
      archived: false,
      removed: false,
      published: false,
      transferred: false,
      publishing: false,
      transferring: false,
      confirmation: { typed: '', attempted: false },
      toasts: [],
      pressed: null,
    },
    actions: { arm },
    handlers: armHandler,
  } satisfies SpecSetup,
};
