import PDFDocument from 'pdfkit';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdfPath = path.resolve(__dirname, '../docs/how-simpletodo-was-built.pdf');

const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 54, bottom: 54, left: 54, right: 54 },
  info: {
    Title: 'How SimpleTodo Was Built',
    Author: 'SimpleTodo Guide',
    Subject: 'Engineering for Certainty walkthrough',
  },
});

doc.pipe(fs.createWriteStream(pdfPath));

const colors = {
  heading: '#af2f2f',
  body: '#1a1a1a',
  muted: '#666666',
  accent: '#af2f2f',
};

function title(text) {
  doc.font('Helvetica-Bold').fontSize(24).fillColor(colors.heading).text(text);
  doc.moveDown(0.3);
}

function subtitle(text) {
  doc.font('Helvetica-Oblique').fontSize(11).fillColor(colors.muted).text(text);
  doc.moveDown(1);
}

function h2(text) {
  doc.moveDown(0.6);
  doc.font('Helvetica-Bold').fontSize(14).fillColor(colors.heading).text(text);
  doc.moveDown(0.15);
  doc
    .strokeColor('#e6e6e6')
    .lineWidth(1)
    .moveTo(doc.page.margins.left, doc.y)
    .lineTo(doc.page.width - doc.page.margins.right, doc.y)
    .stroke();
  doc.moveDown(0.4);
}

function h3(text) {
  doc.moveDown(0.3);
  doc.font('Helvetica-Bold').fontSize(11.5).fillColor(colors.body).text(text);
  doc.moveDown(0.25);
}

function body(text) {
  doc.font('Helvetica').fontSize(10.5).fillColor(colors.body).text(text, { lineGap: 3 });
  doc.moveDown(0.35);
}

function bullet(items) {
  doc.font('Helvetica').fontSize(10.5).fillColor(colors.body);
  for (const item of items) {
    doc.text(`•  ${item}`, { indent: 12, lineGap: 2 });
  }
  doc.moveDown(0.35);
}

function numbered(items) {
  doc.font('Helvetica').fontSize(10.5).fillColor(colors.body);
  items.forEach((item, i) => {
    doc.text(`${i + 1}.  ${item}`, { indent: 12, lineGap: 2 });
  });
  doc.moveDown(0.35);
}

function code(text) {
  doc
    .font('Courier')
    .fontSize(8.5)
    .fillColor('#333333')
    .text(text, { lineGap: 2 });
  doc.moveDown(0.4);
}

function callout(text) {
  const x = doc.page.margins.left;
  const y = doc.y;
  doc
    .rect(x, y, doc.page.width - x * 2, 0)
    .fillAndStroke('#fff8f0', '#fff8f0');
  doc
    .rect(x, y, 3, 0)
    .fill(colors.accent);
  doc.font('Helvetica-Bold').fontSize(10).fillColor(colors.accent).text('Skill reference: ', {
    continued: true,
    indent: 10,
  });
  doc.font('Helvetica').fillColor(colors.body).text(text);
  doc.moveDown(0.5);
}

function table(headers, rows, colWidths) {
  const startX = doc.page.margins.left;
  const rowHeight = 18;
  let y = doc.y;

  doc.font('Helvetica-Bold').fontSize(9).fillColor(colors.body);
  headers.forEach((header, i) => {
    const x = startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
    doc.rect(x, y, colWidths[i], rowHeight).stroke('#dddddd');
    doc.text(header, x + 4, y + 5, { width: colWidths[i] - 8 });
  });
  y += rowHeight;

  doc.font('Helvetica').fontSize(8.5);
  for (const row of rows) {
    if (y > doc.page.height - doc.page.margins.bottom - rowHeight) {
      doc.addPage();
      y = doc.page.margins.top;
    }
    row.forEach((cell, i) => {
      const x = startX + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
      doc.rect(x, y, colWidths[i], rowHeight).stroke('#dddddd');
      doc.text(cell, x + 4, y + 5, { width: colWidths[i] - 8 });
    });
    y += rowHeight;
  }
  doc.y = y + 8;
}

function diagram(text) {
  doc
    .font('Courier')
    .fontSize(7.5)
    .fillColor('#333333')
    .text(text, { lineGap: 1 });
  doc.moveDown(0.5);
}

function ensureSpace(height = 80) {
  if (doc.y > doc.page.height - doc.page.margins.bottom - height) {
    doc.addPage();
  }
}

// ── Cover ──────────────────────────────────────────────────────────────────
title('How SimpleTodo Was Built');
subtitle(
  'A certainty-first walkthrough of the TodoMVC app, mapped to the Engineering for Certainty skill',
);

callout(
  'This guide follows the engineering-for-certainty doctrine: TypeScript, pnpm, React + Vite + TanStack Router + Tailwind, TanStack Form, TanStack Query, Zod validation, neverthrow results, domain modules, thin routes, reducer-based flows, and test-first critical paths.',
);

h2('Table of Contents');
numbered([
  'What the app does',
  'Skill requirements → stack choices',
  'Architecture at a glance',
  'Project structure',
  'Frontend build sequence (skill order)',
  'Layer-by-layer breakdown',
  'End-to-end data flow',
  'Testing strategy',
  'Tooling and scripts',
  'Skill compliance checklist',
  'How to extend the app',
]);

// ── Section 1 ──────────────────────────────────────────────────────────────
doc.addPage();
h2('1. What the app does');
body(
  'SimpleTodo is a client-only TodoMVC clone. Users can add todos, mark them complete, edit inline, delete items, toggle all, clear completed, and filter by All / Active / Completed. State persists in localStorage and survives page reloads.',
);
body(
  'There is no backend in this project — persistence is a browser adapter. The same certainty rules (validation at boundaries, explicit errors, discriminated unions) still apply because localStorage is an untrusted external input, just like an HTTP response.',
);

// ── Section 2 ──────────────────────────────────────────────────────────────
h2('2. Skill requirements → stack choices');
body('The Engineering for Certainty skill defines preferred defaults for new projects. SimpleTodo uses them as follows:');

ensureSpace(200);
table(
  ['Skill default', 'Used?', 'Where / why'],
  [
    ['TypeScript', 'Yes', 'Entire src/ codebase'],
    ['pnpm', 'Yes', 'Package manager (pnpm-lock.yaml)'],
    ['React + Vite', 'Yes', 'vite.config.ts, main.tsx'],
    ['TanStack Router', 'Yes', 'File routes; filters map to URLs'],
    ['Tailwind CSS', 'Yes', 'index.css + todomvc.css'],
    ['TanStack Form', 'Yes', 'New-todo + inline edit in TodosFlow'],
    ['TanStack Query', 'Wired', 'QueryClientProvider in main.tsx'],
    ['Zod', 'Yes', 'Contracts, forms, storage reads'],
    ['neverthrow', 'Yes', 'Result<T,E> for storage load/save'],
    ['@ path alias', 'Yes', '@/modules/todos/... imports'],
    ['ESLint + Prettier', 'Yes', 'Flat ESLint + skill defaults'],
    ['Fastify + Drizzle', 'No', 'No backend yet; use when adding API'],
  ],
  [110, 40, 305],
);

// ── Section 3 ──────────────────────────────────────────────────────────────
ensureSpace(200);
h2('3. Architecture at a glance');
body('The skill says: routes stay thin, flows own orchestration, views are presentational, adapters handle I/O.');

diagram(`Routes (thin)          __root.tsx, index.tsx, active.tsx
  → read pathname, pass visibility into flow
        │
Flow (orchestration)       TodosFlow.tsx
  → useTodos hook, TanStack Form, dispatch reducer actions
  → exhaustive status matching (error | loaded)
        │
Views                    Domain + adapters
TodoAppView              todos.contracts.ts (Zod)
TodoInputView            todos.reducer.ts (pure logic)
TodoListView             todos.storage.ts (Result)
TodoFooterView           todos.errors.ts`);

h3('Key architectural rules applied');
bullet([
  'Trust boundaries: localStorage JSON validated with TodoModelSchema.safeParse() before entering domain state.',
  'No throws for expected failures: storage returns Result<TodoModel, TodosStorageError>.',
  'Discriminated unions: TodosAction, TodosStorageError, TodosStatus use exhaustive switch handling.',
  'Reducer over scattered useState: all todo transitions live in todosReducer.',
  'Forms validated with Zod: newTodoTitleSchema on submit; user-facing messages, not raw Zod errors.',
]);

// ── Section 4 ──────────────────────────────────────────────────────────────
doc.addPage();
h2('4. Project structure');
code(`simpletodo/
├── src/
│   ├── main.tsx                 # App bootstrap (Router + QueryClient)
│   ├── routes/                  # TanStack Router file routes (thin)
│   ├── modules/todos/           # Domain module
│   │   ├── todos.contracts.ts   # Zod schemas + pure helpers
│   │   ├── todos.errors.ts      # Discriminated error variants
│   │   ├── todos.reducer.ts     # Pure state transitions
│   │   ├── todos.storage.ts     # localStorage adapter (Result)
│   │   ├── use-todos.ts         # Hook: load, persist, status union
│   │   ├── TodosFlow.tsx        # Orchestration + forms
│   │   ├── views/               # Presentational components
│   │   └── *.test.ts(x)         # Tests mirror module files
├── e2e/todos.spec.ts            # Playwright E2E
├── eslint.config.js
└── vite.config.ts`);

// ── Section 5 ──────────────────────────────────────────────────────────────
h2('5. Frontend build sequence (skill order)');
body('The skill prescribes this order for web features. SimpleTodo follows it:');
numbered([
  'Plan / gap review — TodoMVC feature set: CRUD, filters, persistence, inline edit.',
  'Shared contracts — todos.contracts.ts defines TodoEntry, TodoModel, visibility enum.',
  'Adapter tests — todos.storage.test.ts covers load/save, invalid JSON, empty storage.',
  'Reducer / flow tests — todos.reducer.test.ts and TodosFlow.test.tsx.',
  'View / component tests — covered via flow integration tests (render + user events).',
  'Implementation inward — contracts → errors → reducer → storage → hook → flow → views → routes.',
  'E2E — e2e/todos.spec.ts exercises add, complete, and filter in a real browser.',
]);

// ── Section 6 ──────────────────────────────────────────────────────────────
doc.addPage();
h2('6. Layer-by-layer breakdown');

h3('6.1 Contracts — todos.contracts.ts');
body('Single source of truth for shapes and validation:');
code(`export const TodoEntrySchema = z.object({
  id: z.number().int().nonnegative(),
  description: z.string(),
  completed: z.boolean(),
  editing: z.boolean(),
});

export const newTodoTitleSchema = z
  .string().trim().min(1, 'What needs to be done?');`);
body('Also includes pure helpers: filterEntries, countActive, visibilityFromPath, pathFromVisibility.');

h3('6.2 Errors — todos.errors.ts');
body('Module-owned, discriminated error variants (skill: one error file per domain):');
code(`export type TodosStorageError =
  | { type: 'invalid_stored_state' }
  | { type: 'storage_unavailable' };`);

h3('6.3 Reducer — todos.reducer.ts');
body('Pure function; no side effects, no I/O. Actions are a discriminated union with exhaustive default branch using const _exhaustive: never = action.');

h3('6.4 Storage adapter — todos.storage.ts');
body('Boundary between browser storage and domain. Uses neverthrow Result. Storage is injected as a parameter so tests use an in-memory fake.');

h3('6.5 Hook — use-todos.ts');
body('Bridges adapter + reducer + React lifecycle. Exposes a status union (skill requirement):');
code(`export type TodosStatus =
  | { status: 'error'; message: string }
  | { status: 'loaded'; model: TodoModel; dispatch: ... };`);
body('Two useEffect hooks, each with a comment explaining why it exists: persist to localStorage after changes, and sync visibility from the active route.');

h3('6.6 Flow — TodosFlow.tsx');
bullet([
  'Call useTodos(visibility) and exhaustively match status.',
  'Wire TanStack Form for new todo + inline edit with Zod validation on submit.',
  'Compute derived values (itemsLeft, visibleEntries) and pass props to views.',
  'Dispatch reducer actions from event handlers — views never mutate state directly.',
]);

h3('6.7 Views — views/*.tsx');
body('Presentational only: props in, callbacks out. No reducer, no storage, no routing logic.');

h3('6.8 Routes — routes/');
body('Intentionally thin. __root.tsx reads the pathname, derives visibility, and renders <TodosFlow />. Child route files exist for URL matching but render nothing.');

// ── Section 7 ──────────────────────────────────────────────────────────────
doc.addPage();
h2('7. End-to-end data flow');

h3('Adding a todo');
numbered([
  'User types in TodoInputView → onChange updates TanStack Form + dispatches update_field.',
  'User presses Enter → form onSubmit runs newTodoTitleSchema.safeParse.',
  'On success → dispatch { type: "add", title } → reducer appends entry, clears field.',
  'useEffect sees model change → saveTodoModel(localStorage, model).',
]);

h3('Filtering todos');
numbered([
  'User clicks "Active" link → TanStack Router navigates to /active.',
  'Root reads pathname → visibilityFromPath("/active") → TODO_VISIBILITY.active.',
  'useTodos effect dispatches set_visibility.',
  'filterEntries(model.entries, visibility) in flow → list re-renders with filtered items.',
]);

h3('Loading on refresh');
numbered([
  'useTodos calls loadTodoModel(localStorage) once on mount.',
  'Valid JSON + schema → hydrate reducer with saved model.',
  'Invalid JSON → invalid_stored_state → silently start fresh.',
  'Storage blocked → error status with user-facing message.',
]);

// ── Section 8 ──────────────────────────────────────────────────────────────
h2('8. Testing strategy');
body('The skill mandates TDD for critical paths. SimpleTodo test layers:');

ensureSpace(120);
table(
  ['File', 'What it proves'],
  [
    ['todos.reducer.test.ts', 'Add, check, check_all, delete_completed, set_visibility'],
    ['todos.storage.test.ts', 'Load empty, load valid, load invalid, save round-trip'],
    ['TodosFlow.test.tsx', 'Add todo, filter active, saved state + route selection'],
    ['e2e/todos.spec.ts', 'Full browser: add, complete, filter links'],
  ],
  [150, 345],
);

body('Test naming follows given/when/then. Run: pnpm test:unit (Vitest) and pnpm test:e2e (Playwright).');

// ── Section 9 ──────────────────────────────────────────────────────────────
h2('9. Tooling and scripts');
table(
  ['Script', 'Purpose'],
  [
    ['pnpm dev', 'Vite dev server with HMR'],
    ['pnpm build', 'Typecheck + production bundle'],
    ['pnpm lint / lint:fix', 'ESLint (typescript-eslint, exhaustiveness)'],
    ['pnpm format / format:check', 'Prettier (printWidth 100, singleQuote)'],
    ['pnpm test:unit', 'Vitest in jsdom'],
    ['pnpm test:e2e', 'Playwright against preview server'],
  ],
  [130, 365],
);

body('Styling note: TodoMVC CSS assumes box-sizing: content-box on the footer. Tailwind preflight sets global border-box, which caused footer text clipping. Fix: add box-sizing: content-box to .footer in todomvc.css.');

// ── Section 10 ─────────────────────────────────────────────────────────────
doc.addPage();
h2('10. Skill compliance checklist');
body('Use this table to verify you understand how each skill rule maps to the codebase:');

ensureSpace(300);
table(
  ['Skill requirement', 'How SimpleTodo satisfies it'],
  [
    ['Validate external input at boundary', 'TodoModelSchema.safeParse on storage; newTodoTitleSchema on submit'],
    ['User-facing validation messages', '"What needs to be done?" — not raw Zod issues'],
    ['Result for expected failures', 'loadTodoModel / saveTodoModel return Result'],
    ['Discriminated unions + exhaustiveness', 'Actions, errors, hook status — exhaustive switches'],
    ['Routes/screens stay thin', 'Routes only derive visibility; no business logic'],
    ['Flows own orchestration', 'TodosFlow.tsx coordinates hook, forms, views, dispatch'],
    ['Views are presentational', 'views/* — props in, callbacks out'],
    ['Reducer over multiple useState', 'Single todosReducer for all transitions'],
    ['TanStack Form + Zod', 'New todo and inline edit forms'],
    ['Hook status unions', 'TodosStatus: error | loaded'],
    ['Domain module structure', 'src/modules/todos/ with contracts, errors, reducer, storage'],
    ['@ path alias', 'Configured in vite.config.ts and tsconfig'],
    ['Tests for critical paths', 'Reducer, storage, flow, E2E'],
    ['ESLint + Prettier separation', 'ESLint for correctness; Prettier for formatting only'],
    ['useEffect comments', 'Each effect in use-todos.ts and TodosFlow.tsx has a why-comment'],
  ],
  [170, 325],
);

// ── Section 11 ─────────────────────────────────────────────────────────────
h2('11. How to extend the app');

h3('Add a backend (Fastify + Drizzle — skill defaults)');
numbered([
  'Create apps/api/src/modules/todos/ with route, service, repository files.',
  'Move shared schemas to a contracts package; validate at route boundary.',
  'Replace todos.storage.ts with an API adapter; wire TanStack Query in a hook.',
  'Keep views presentational regardless of data source.',
]);

h3('Add a new todo action (e.g. "archive")');
numbered([
  'Add variant to TodosAction union in todos.reducer.ts.',
  'Handle it in reducer switch (compiler will error until you do).',
  'Write reducer test first (TDD).',
  'Wire dispatch from flow/view.',
  'Update TodoModelSchema if persisted shape changes.',
]);

h3('Add a new filter route');
numbered([
  'Add value to TODO_VISIBILITY and TodoVisibilitySchema.',
  'Update visibilityFromPath and pathFromVisibility (exhaustive switch).',
  'Create route file under src/routes/.',
  'Add filter link in TodoFooterView via flow props.',
]);

h2('Quick reference — commands');
code(`cd simpletodo
pnpm install
pnpm dev          # http://localhost:5173
pnpm test:unit    # run unit tests
pnpm test:e2e     # run E2E tests`);

doc
  .font('Helvetica')
  .fontSize(8)
  .fillColor(colors.muted)
  .text('Generated for the SimpleTodo project — Engineering for Certainty skill walkthrough.', {
    align: 'center',
  });

doc.end();

await new Promise((resolve, reject) => {
  doc.on('end', resolve);
  doc.on('error', reject);
});

console.log(`PDF written to ${pdfPath}`);
