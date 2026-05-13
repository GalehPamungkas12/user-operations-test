import { Post, Todo, User, UserActivity, UserWithActivity } from "@/types";

export function computeActivity(
  users: User[],
  posts: Post[],
  todos: Todo[]
): UserWithActivity[] {
  return users.map((user) => {
    const userPosts = posts.filter((p) => p.userId === user.id);
    const userTodos = todos.filter((t) => t.userId === user.id);
    const completed = userTodos.filter((t) => t.completed).length;
    const pending = userTodos.filter((t) => !t.completed).length;

    const activity: UserActivity = {
      userId: user.id,
      totalPosts: userPosts.length,
      completedTodos: completed,
      pendingTodos: pending,
    };

    return { ...user, activity };
  });
}
