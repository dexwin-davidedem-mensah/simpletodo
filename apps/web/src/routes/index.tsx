import { createFileRoute } from '@tanstack/react-router';
import { TodosFlow } from '@/modules/todos/flows/TodosFlow';

export const Route = createFileRoute('/')({
  component: () => <TodosFlow />,
});
