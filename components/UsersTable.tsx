"use client";

import { useState, useMemo, useEffect } from "react";
import useSWR from "swr";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fetcher, ENDPOINTS } from "@/lib/api";
import { computeActivity } from "@/lib/activity";
import { User, Post, Todo, UserWithActivity, SortField, FilterOption } from "@/types";
import { SkeletonRow, SkeletonCard } from "@/components/Skeleton";
import { Badge } from "@/components/Badge";

export default function UsersTable() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [sortField, setSortField] = useState<SortField>(
    (searchParams.get("sort") as SortField) ?? "name"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(
    (searchParams.get("order") as "asc" | "desc") ?? "asc"
  );
  const [filter, setFilter] = useState<FilterOption>(
    (searchParams.get("filter") as FilterOption) ?? "all"
  );

  // Persist state in URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (sortField !== "name") params.set("sort", sortField);
    if (sortOrder !== "asc") params.set("order", sortOrder);
    if (filter !== "all") params.set("filter", filter);
    const qs = params.toString();
    router.replace(qs ? `/users?${qs}` : "/users", { scroll: false });
  }, [search, sortField, sortOrder, filter, router]);

  const { data: users, error: usersError, isLoading: usersLoading } = useSWR<User[]>(ENDPOINTS.users, fetcher);
  const { data: posts, isLoading: postsLoading } = useSWR<Post[]>(ENDPOINTS.posts, fetcher);
  const { data: todos, isLoading: todosLoading } = useSWR<Todo[]>(ENDPOINTS.todos, fetcher);

  const isLoading = usersLoading || postsLoading || todosLoading;

  const enrichedUsers = useMemo<UserWithActivity[]>(() => {
    if (!users || !posts || !todos) return [];
    return computeActivity(users, posts, todos);
  }, [users, posts, todos]);

  const processed = useMemo(() => {
    let list = [...enrichedUsers];

    // Search
    const q = search.toLowerCase();
    if (q) {
      list = list.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    // Filter
    if (filter === "hasPending") {
      list = list.filter((u) => u.activity.pendingTodos > 0);
    } else if (filter === "noCompleted") {
      list = list.filter((u) => u.activity.completedTodos === 0);
    }

    // Sort
    list.sort((a, b) => {
      let aVal: string | number;
      let bVal: string | number;
      if (sortField === "name") {
        aVal = a.name.toLowerCase();
        bVal = b.name.toLowerCase();
      } else {
        aVal = a.activity[sortField];
        bVal = b.activity[sortField];
      }
      if (aVal < bVal) return sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [enrichedUsers, search, filter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-blue-600 ml-1">{sortOrder === "asc" ? "↑" : "↓"}</span>;
  };

  if (usersError) {
    return (
      <div
        role="alert"
        className="rounded-xl bg-red-50 border border-red-200 p-6 text-center"
      >
        <p className="text-red-700 font-medium">Failed to load users.</p>
        <p className="text-red-500 text-sm mt-1">Please check your connection and try again.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          aria-label="Search users by name or email"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <select
          aria-label="Filter users"
          value={filter}
          onChange={(e) => setFilter(e.target.value as FilterOption)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="all">All Users</option>
          <option value="hasPending">Has Pending Todos</option>
          <option value="noCompleted">No Completed Todos</option>
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
        <table className="w-full text-sm" aria-label="Users list">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-600">
                <button
                  onClick={() => handleSort("name")}
                  className="flex items-center hover:text-blue-600 transition-colors focus:outline-none focus:underline"
                  aria-label={`Sort by name ${sortField === "name" ? (sortOrder === "asc" ? "descending" : "ascending") : "ascending"}`}
                >
                  Name <SortIcon field="name" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-600">Email</th>
              <th scope="col" className="px-4 py-3 text-left font-semibold text-gray-600">Website</th>
              <th scope="col" className="px-4 py-3 text-center font-semibold text-gray-600">
                <button
                  onClick={() => handleSort("totalPosts")}
                  className="flex items-center mx-auto hover:text-blue-600 transition-colors focus:outline-none focus:underline"
                  aria-label="Sort by posts"
                >
                  Posts <SortIcon field="totalPosts" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold text-gray-600">
                <button
                  onClick={() => handleSort("completedTodos")}
                  className="flex items-center mx-auto hover:text-blue-600 transition-colors focus:outline-none focus:underline"
                  aria-label="Sort by completed todos"
                >
                  Done <SortIcon field="completedTodos" />
                </button>
              </th>
              <th scope="col" className="px-4 py-3 text-center font-semibold text-gray-600">
                <button
                  onClick={() => handleSort("pendingTodos")}
                  className="flex items-center mx-auto hover:text-blue-600 transition-colors focus:outline-none focus:underline"
                  aria-label="Sort by pending todos"
                >
                  Pending <SortIcon field="pendingTodos" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
              : processed.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-blue-50 transition-colors group"
                  >
                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Link
                        href={`/users/${user.id}`}
                        className="hover:text-blue-600 focus:outline-none focus:underline block py-1"
                        aria-label={`View details for ${user.name}`}
                      >
                        {user.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-600 truncate max-w-[180px]">
                      <a href={`mailto:${user.email}`} className="hover:text-blue-600">
                        {user.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      <a
                        href={`https://${user.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 hover:underline"
                      >
                        {user.website}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold">
                        {user.activity.totalPosts}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-green-50 text-green-700 text-xs font-bold">
                        {user.activity.completedTodos}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-xs font-bold ${user.activity.pendingTodos > 0 ? "bg-amber-50 text-amber-700" : "bg-gray-50 text-gray-400"}`}>
                        {user.activity.pendingTodos}
                      </span>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : processed.map((user) => (
              <Link
                key={user.id}
                href={`/users/${user.id}`}
                className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label={`View details for ${user.name}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                    <p className="text-xs text-gray-400 mt-0.5">{user.website}</p>
                  </div>
                  <span className="text-gray-300 text-lg shrink-0">›</span>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  <Badge label="posts" value={user.activity.totalPosts} color="blue" />
                  <Badge label="done" value={user.activity.completedTodos} color="green" />
                  <Badge label="pending" value={user.activity.pendingTodos} color="amber" />
                </div>
              </Link>
            ))}
      </div>

      {/* Empty state */}
      {!isLoading && processed.length === 0 && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl bg-gray-50 border border-dashed border-gray-300 p-12 text-center"
        >
          <p className="text-gray-500 font-medium">No users match your filters.</p>
          <button
            onClick={() => { setSearch(""); setFilter("all"); }}
            className="mt-3 text-sm text-blue-600 hover:underline focus:outline-none focus:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Result count */}
      {!isLoading && processed.length > 0 && (
        <p className="text-xs text-gray-400 text-right" aria-live="polite">
          Showing {processed.length} of {enrichedUsers.length} users
        </p>
      )}
    </div>
  );
}
