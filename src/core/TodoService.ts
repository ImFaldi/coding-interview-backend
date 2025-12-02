import { Todo } from "../domain/Todo";
import { ITodoRepository } from "./ITodoRepository";
import { IUserRepository } from "./IUserRepository";

export class TodoService {
  constructor(
    private todoRepo: ITodoRepository,
    private userRepo: IUserRepository
  ) {}

  async createTodo(data: any): Promise<Todo> {
    if (!data.userId) throw new Error("userId is required");

    if (!data.title || data.title.trim().length === 0) {
      throw new Error("Title cannot be empty");
    }

    const user = await this.userRepo.findById(data.userId);
    if (!user) throw new Error("User not found");

    return this.todoRepo.create({
      userId: data.userId,
      title: data.title.trim(),
      description: data.description,
      status: "PENDING",
      remindAt: data.remindAt ? new Date(data.remindAt) : undefined,
    });
  }

  async completeTodo(todoId: string): Promise<Todo> {
    const todo = await this.todoRepo.findById(todoId);
    if (!todo) throw new Error("Not found");

    if (todo.status === "REMINDER_DUE") {
      throw new Error("Cannot complete a reminder-due todo");
    }

    if (todo.status === "DONE") return todo;

    let updatedAt = new Date();
    if (updatedAt.getTime() <= todo.updatedAt.getTime()) {
      updatedAt = new Date(todo.updatedAt.getTime() + 1);
    }

    const updated = await this.todoRepo.update(todoId, {
      status: "DONE",
      updatedAt,
    });

    if (!updated) throw new Error("Failed to update todo status");

    return updated;
  }

  async getTodosByUser(userId: string): Promise<Todo[]> {
    return this.todoRepo.findByUserId(userId);
  }

  async processReminders(): Promise<void> {
    const now = new Date();
    const dueTodos = await this.todoRepo.findDueReminders(now);

    for (const todo of dueTodos) {
      if (todo.status !== "PENDING") continue;

      await this.todoRepo.update(todo.id, {
        status: "REMINDER_DUE",
        updatedAt: new Date(),
      });
    }
  }
}
