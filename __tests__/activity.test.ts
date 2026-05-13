import { computeActivity } from "@/lib/activity";
import { mockUsers, mockPosts, mockTodos } from "./mockData";

describe("computeActivity", () => {
  it("computes total posts per user", () => {
    const result = computeActivity(mockUsers, mockPosts, mockTodos);
    expect(result[0].activity.totalPosts).toBe(2); // user 1 has 2 posts
    expect(result[1].activity.totalPosts).toBe(1); // user 2 has 1 post
  });

  it("computes completed todos per user", () => {
    const result = computeActivity(mockUsers, mockPosts, mockTodos);
    expect(result[0].activity.completedTodos).toBe(1);
    expect(result[1].activity.completedTodos).toBe(2);
  });

  it("computes pending todos per user", () => {
    const result = computeActivity(mockUsers, mockPosts, mockTodos);
    expect(result[0].activity.pendingTodos).toBe(2);
    expect(result[1].activity.pendingTodos).toBe(0);
  });

  it("preserves user data", () => {
    const result = computeActivity(mockUsers, mockPosts, mockTodos);
    expect(result[0].name).toBe("Leanne Graham");
    expect(result[0].email).toBe("sincere@april.biz");
  });

  it("handles empty posts and todos", () => {
    const result = computeActivity(mockUsers, [], []);
    expect(result[0].activity.totalPosts).toBe(0);
    expect(result[0].activity.completedTodos).toBe(0);
    expect(result[0].activity.pendingTodos).toBe(0);
  });
});
