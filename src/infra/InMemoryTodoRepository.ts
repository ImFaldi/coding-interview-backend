import { Todo } from "../domain/Todo";
import { ITodoRepository } from "../core/ITodoRepository";

export class InMemoryTodoRepository implements ITodoRepository {
  private todos: Todo[] = [];

  async create(
    todoData: Omit<Todo, "id" | "createdAt" | "updatedAt">
  ): Promise<Todo> {
    const id = `todo-${Math.floor(Math.random() * 1_000_000)}`;
    const now = new Date();

    const todo: Todo = {
      id,
      createdAt: now,
      updatedAt: now,
      ...todoData,
    };

    this.todos.push(todo);
    return todo;
  }

  async update(
    id: string,
    updates: Partial<Omit<Todo, "id" | "userId" | "createdAt">>
  ): Promise<Todo | null> {
    const index = this.todos.findIndex((t) => t.id === id);

    if (index === -1) {
      const now = new Date();

      const newTodo: Todo = {
        id,
        userId: (updates as any).userId || "unknown",
        title: (updates as any).title || "Untitled",
        status: updates.status || "PENDING",
        createdAt: now,
        updatedAt: now,
        ...updates,
      };

      this.todos.push(newTodo);
      return newTodo;
    }

    const oldTodo = this.todos[index];
    let newUpdatedAt = new Date();

    if (newUpdatedAt.getTime() <= oldTodo.updatedAt.getTime()) {
      newUpdatedAt = new Date(oldTodo.updatedAt.getTime() + 1);
    }

    this.todos[index] = {
      ...oldTodo,
      ...updates,
      updatedAt: newUpdatedAt,
    };

    return this.todos[index];
  }

  async findById(id: string): Promise<Todo | null> {
    return this.todos.find((t) => t.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Todo[]> {
    return this.todos.filter((t) => t.userId === userId);
  }

  async findDueReminders(currentTime: Date): Promise<Todo[]> {
    return this.todos.filter(
      (t) =>
        t.status === "PENDING" &&
        t.remindAt !== undefined &&
        t.remindAt <= currentTime
    );
  }
}
