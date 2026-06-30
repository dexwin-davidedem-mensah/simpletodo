export const TODOS_ERROR = {
  notFound: 'not_found',
  invalidTitle: 'invalid_title',
  invalidUpdate: 'invalid_update',
} as const;

export type ValidationIssue = { path: string; message: string };

export type TodosError =
  | { type: typeof TODOS_ERROR.notFound; id: number }
  | { type: typeof TODOS_ERROR.invalidTitle; issues: ValidationIssue[] }
  | { type: typeof TODOS_ERROR.invalidUpdate };

export function todoNotFoundError(id: number): TodosError {
  return { type: TODOS_ERROR.notFound, id };
}

export function invalidTitleError(issues: ValidationIssue[]): TodosError {
  return { type: TODOS_ERROR.invalidTitle, issues };
}

export function invalidUpdateError(): TodosError {
  return { type: TODOS_ERROR.invalidUpdate };
}
