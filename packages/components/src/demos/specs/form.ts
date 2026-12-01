import type { Spec } from '@json-render/core';
import { users } from '@shared/data';
import type { SpecSetup } from '../../catalog/SpecDemo';
import { notify, notifyHandler } from './shared/notify';
import spec from './form.json' with { type: 'json' };

// The jobs people hold in the workspace.
const roles = [...new Set(users.map((user) => user.metadata.role))]
  .sort((a, b) => a.localeCompare(b))
  .map((role) => ({ value: role, label: role }));

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      roles,
      profile: {
        firstName: '',
        lastName: '',
        email: '',
        role: '',
        experience: 'junior',
        bio: '',
        newsletter: false,
      },
      validation: { valid: false, errors: {} },
      notice: '',
    },
    actions: { notify },
    handlers: notifyHandler,
  } satisfies SpecSetup,
};
