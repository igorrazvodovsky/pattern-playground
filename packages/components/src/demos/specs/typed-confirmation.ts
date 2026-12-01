import type { Spec } from '@json-render/core';
import { documents, projects, tasks, workspace } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './typed-confirmation.json' with { type: 'json' };

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      workspace: workspace.name,
      removes: [
        `${projects.length} projects and the ${tasks.length} tasks in them`,
        `${documents.length} documents and files`,
        `Access for ${workspace.memberIds.length} members`,
        'The activity log',
      ],
      exists: true,
      confirming: false,
      confirmation: { typed: '', attempted: false },
    },
  } satisfies SpecSetup,
};
