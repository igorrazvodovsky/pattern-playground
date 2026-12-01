// A spec cannot fold over a list, so counting, ticking and clearing every row
// happen here.

export interface SelectableRow {
  id: string;
  name: string;
  selected: boolean;
}

export const toRows = (items: { id: string; name: string }[]): SelectableRow[] =>
  items.map(({ id, name }) => ({ id, name, selected: false }));

export const rowsArg = (args: Record<string, unknown>) =>
  (args.items as SelectableRow[] | undefined) ?? [];
export const selectedCount = (args: Record<string, unknown>) =>
  rowsArg(args).filter((row) => row.selected).length;
export const withAll = (selected: boolean) => (args: Record<string, unknown>) =>
  rowsArg(args).map((row) => ({ ...row, selected }));
