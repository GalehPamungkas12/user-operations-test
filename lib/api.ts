const BASE_URL = "https://jsonplaceholder.typicode.com";

export const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
    return res.json();
  });

export const ENDPOINTS = {
  users: `${BASE_URL}/users`,
  user: (id: string | number) => `${BASE_URL}/users/${id}`,
  posts: `${BASE_URL}/posts`,
  todos: `${BASE_URL}/todos`,
  userPosts: (id: string | number) => `${BASE_URL}/posts?userId=${id}`,
  userTodos: (id: string | number) => `${BASE_URL}/todos?userId=${id}`,
};
