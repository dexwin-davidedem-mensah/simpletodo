type TodoInputProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  validationMessage?: string;
};

export function TodoInput({
  value,
  onChange,
  onSubmit,
  validationMessage,
}: TodoInputProps) {
  return (
    <header className="header">
      <h1>todos</h1>
      <input
        className="new-todo"
        placeholder="What needs to be done?"
        autoFocus
        value={value}
        name="newTodo"
        aria-label="What needs to be done?"
        aria-invalid={validationMessage ? true : undefined}
        aria-describedby={validationMessage ? 'new-todo-error' : undefined}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onSubmit();
          }
        }}
      />
      {validationMessage ? (
        <span id="new-todo-error" className="visually-hidden">
          {validationMessage}
        </span>
      ) : null}
    </header>
  );
}
