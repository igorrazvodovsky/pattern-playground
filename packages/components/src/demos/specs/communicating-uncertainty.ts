import type { Spec } from '@json-render/core';
import { getSourceById, materials, tasks } from '@shared/data';
import { formatCurrency } from '@shared/format';
import type { SpecSetup } from '../../catalog/SpecDemo';
import spec from './communicating-uncertainty.json' with { type: 'json' };

const agreeing = tasks.find((task) => task.id === 'task-9');
const monitor = getSourceById('src-ewaste-monitor');
const aluminium = materials.find((material) => material.id === 'MAT-ALU-001');

const price = aluminium?.metadata.cost ?? 0;
const around = (ratio: number) => formatCurrency(price * ratio, 'USD');

export default {
  spec: spec as Spec,
  setup: {
    initialState: {
      collection: `I'm not sure. To the best of my knowledge they haven't: the task is still ${agreeing?.status.label.toLowerCase()}, but nothing in it records what the couriers said.`,
      ewaste: ` in 2022, according to ${monitor?.publisher}. How much of it is recycled is less certain: 22.3% was documented as formally collected and recycled, and the rest is not tracked.`,
      askPrice: `what will ${aluminium?.name.toLowerCase()} cost in 10 years?`,
      range: `${around(0.8)}–${around(1.6)}`,
      why: ` per kilogram, against ${formatCurrency(price, 'USD')} today. Ten years is a long time: lots can happen in markets and geopolitics that disrupt past trends.`,
    },
  } satisfies SpecSetup,
};
