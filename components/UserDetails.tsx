"use client";

import useSWR from "swr";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { fetcher, ENDPOINTS } from "@/lib/api";
import { User, Post, Todo } from "@/types";
import { SkeletonDetailCard } from "@/components/Skeleton";
import { useState } from "react";

interface Props {
  userId: string;
}

export default function UserDetails({ userId }: Props) {
  const searchParams = useSearchParams();
  const backHref = `/users${searchParams.toString() ? `?${searchParams.toString()}` : ""}`;

  const [showAllPosts, setShowAllPosts] = useState(false);
  const [showAllTodos, setShowAllTodos] = useState(false);
  const [todoFilter, setTodoFilter] = useState<"all" | "completed" | "pending">("all");

  const { data: user, error: userError, isLoading: userLoading } = useSWR<User>(
    ENDPOINTS.user(userId),
    fetcher
  );
  const { data: posts, isLoading: postsLoading } = useSWR<Post[]>(
    ENDPOINTS.userPosts(userId),
    fetcher
  );
  const { data: todos, isLoading: todosLoading } = useSWR<Todo[]>(
    ENDPOINTS.userTodos(userId),
    fetcher
  );

  if (userLoading) return <SkeletonDetailCard />;

  if (userError || !user) {
    return (
      <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-8 text-center">
        <p className="text-red-700 font-semibold text-lg">User not found</p>
        <p className="text-red-500 text-sm mt-1">
          The user you&apos;re looking for doesn&apos;t exist or failed to load.
        </p>
        <Link
          href="/users"
          className="mt-4 inline-block text-blue-600 hover:underline text-sm font-medium"
        >
          ← Back to list
        </Link>
      </div>
    );
  }

  const filteredTodos = (todos ?? []).filter((t) => {
    if (todoFilter === "completed") return t.completed;
    if (todoFilter === "pending") return !t.completed;
    return true;
  });
  const visiblePosts = showAllPosts ? (posts ?? []) : (posts ?? []).slice(0, 3);
  const visibleTodos = showAllTodos ? filteredTodos : filteredTodos.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 hover:underline focus:outline-none focus:underline"
        aria-label="Back to users list"
      >
        ← Back to list
      </Link>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-5">
          <h1 className="text-xl font-bold text-white">{user.name}</h1>
          <p className="text-blue-100 text-sm">@{user.username}</p>
        </div>
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Contact */}
          <section aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Contact
            </h2>
            <dl className="space-y-2">
              <div className="flex gap-2">
                <dt className="text-sm text-gray-500 w-16 shrink-0">Email</dt>
                <dd className="text-sm text-gray-900 font-medium truncate">
                  <a href={`mailto:${user.email}`} className="hover:text-blue-600">
                    {user.email}
                  </a>
                </dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-sm text-gray-500 w-16 shrink-0">Phone</dt>
                <dd className="text-sm text-gray-900">{user.phone}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-sm text-gray-500 w-16 shrink-0">Website</dt>
                <dd className="text-sm">
                  <a
                    href={`https://${user.website}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {user.website}
                  </a>
                </dd>
              </div>
            </dl>
          </section>

          {/* Company */}
          <section aria-labelledby="company-heading">
            <h2 id="company-heading" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Company
            </h2>
            <dl className="space-y-2">
              <div className="flex gap-2">
                <dt className="text-sm text-gray-500 w-16 shrink-0">Name</dt>
                <dd className="text-sm text-gray-900 font-medium">{user.company.name}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-sm text-gray-500 w-16 shrink-0">Motto</dt>
                <dd className="text-sm text-gray-600 italic">&ldquo;{user.company.catchPhrase}&rdquo;</dd>
              </div>
            </dl>
          </section>

          {/* Address */}
          <section aria-labelledby="address-heading" className="md:col-span-2">
            <h2 id="address-heading" className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              Address
            </h2>
            <p className="text-sm text-gray-900">
              {user.address.suite}, {user.address.street}, {user.address.city}{" "}
              {user.address.zipcode}
            </p>
          </section>
        </div>
      </div>

      {/* Posts */}
      <section aria-labelledby="posts-heading">
        <div className="flex items-center justify-between mb-3">
          <h2 id="posts-heading" className="text-lg font-semibold text-gray-800">
            Posts
            {posts && (
              <span className="ml-2 text-sm font-normal text-gray-400">({posts.length})</span>
            )}
          </h2>
        </div>
        {postsLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse bg-white rounded-xl border border-gray-200 p-4 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {visiblePosts.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-200 transition-colors"
              >
                <h3 className="text-sm font-semibold text-gray-800 capitalize leading-snug">
                  {post.title}
                </h3>
                <p className="text-sm text-gray-500 mt-1 leading-relaxed line-clamp-2">
                  {post.body}
                </p>
              </article>
            ))}
            {posts && posts.length > 3 && (
              <button
                onClick={() => setShowAllPosts((v) => !v)}
                className="w-full text-sm text-blue-600 hover:text-blue-700 py-2 rounded-lg border border-dashed border-blue-200 hover:border-blue-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {showAllPosts ? "Show less" : `Show all ${posts.length} posts`}
              </button>
            )}
          </div>
        )}
      </section>

      {/* Todos */}
      <section aria-labelledby="todos-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <h2 id="todos-heading" className="text-lg font-semibold text-gray-800">
            Todos
            {todos && (
              <span className="ml-2 text-sm font-normal text-gray-400">({todos.length})</span>
            )}
          </h2>
          <div className="flex gap-1" role="group" aria-label="Filter todos">
            {(["all", "completed", "pending"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setTodoFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  todoFilter === f
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {todosLoading ? (
          <div className="animate-pulse space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-lg" />
            ))}
          </div>
        ) : filteredTodos.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8 bg-white rounded-xl border border-dashed border-gray-200">
            No {todoFilter !== "all" ? todoFilter : ""} todos.
          </p>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
            {visibleTodos.map((todo) => (
              <div key={todo.id} className="flex items-start gap-3 px-4 py-3">
                <span
                  className={`mt-0.5 shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    todo.completed
                      ? "bg-green-500 border-green-500"
                      : "border-gray-300"
                  }`}
                  aria-label={todo.completed ? "Completed" : "Pending"}
                >
                  {todo.completed && (
                    <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 10 10">
                      <path d="M2 5l2.5 2.5L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <p className={`text-sm leading-snug ${todo.completed ? "text-gray-400 line-through" : "text-gray-700"}`}>
                  {todo.title}
                </p>
              </div>
            ))}
            {filteredTodos.length > 5 && (
              <button
                onClick={() => setShowAllTodos((v) => !v)}
                className="w-full text-sm text-blue-600 hover:text-blue-700 py-3 text-center hover:bg-blue-50 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {showAllTodos ? "Show less" : `Show all ${filteredTodos.length} todos`}
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
