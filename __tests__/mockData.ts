import { User, Post, Todo } from "@/types";

export const mockUsers: User[] = [
  {
    id: 1,
    name: "Leanne Graham",
    username: "Bret",
    email: "sincere@april.biz",
    address: {
      street: "Kulas Light",
      suite: "Apt. 556",
      city: "Gwenborough",
      zipcode: "92998-3874",
      geo: { lat: "-37.3159", lng: "81.1496" },
    },
    phone: "1-770-736-8031",
    website: "hildegard.org",
    company: {
      name: "Romaguera-Crona",
      catchPhrase: "Multi-layered client-server neural-net",
      bs: "harness real-time e-markets",
    },
  },
  {
    id: 2,
    name: "Ervin Howell",
    username: "Antonette",
    email: "shanna@melissa.tv",
    address: {
      street: "Victor Plains",
      suite: "Suite 879",
      city: "Wisokyburgh",
      zipcode: "90566-7771",
      geo: { lat: "-43.9509", lng: "-34.4618" },
    },
    phone: "010-692-6593",
    website: "anastasia.net",
    company: {
      name: "Deckow-Crist",
      catchPhrase: "Proactive didactic contingency",
      bs: "synergize scalable supply-chains",
    },
  },
];

export const mockPosts: Post[] = [
  { userId: 1, id: 1, title: "Post One", body: "Body one" },
  { userId: 1, id: 2, title: "Post Two", body: "Body two" },
  { userId: 2, id: 3, title: "Post Three", body: "Body three" },
];

export const mockTodos: Todo[] = [
  { userId: 1, id: 1, title: "Todo A", completed: true },
  { userId: 1, id: 2, title: "Todo B", completed: false },
  { userId: 1, id: 3, title: "Todo C", completed: false },
  { userId: 2, id: 4, title: "Todo D", completed: true },
  { userId: 2, id: 5, title: "Todo E", completed: true },
];
