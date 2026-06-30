import type { ReactNode } from 'react';

type TodoAppProps = {
  input: ReactNode;
  list: ReactNode;
  footer: ReactNode;
};

export function TodoAppView({ input, list, footer }: TodoAppProps) {
  return (
    <div className="todomvc-wrapper">
      <section className="todoapp">
        {input}
        {list}
        {footer}
      </section>
      <footer className="info">
        <p>Double-click to edit a todo</p>
      </footer>
    </div>
  );
}
