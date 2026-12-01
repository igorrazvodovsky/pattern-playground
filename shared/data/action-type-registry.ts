// The world's action vocabulary: every action type, by name. A module of its
// own, so reading the vocabulary does not load the log and the entity views.
import actionTypesData from '../world/action-types.json' with { type: 'json' };
import type { ActionType } from './action-types';

export const actionTypes: Record<string, ActionType> = actionTypesData;
