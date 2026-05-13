import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import useSWR from "swr";
import UsersTable from "@/components/UsersTable";
import { mockUsers, mockPosts, mockTodos } from "./mockData";

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock("next/link", () => {
  return function MockLink({ children, href }: { children: React.ReactNode; href: string }) {
    return <a href={href}>{children}</a>;
  };
});

jest.mock("swr");
const mockUseSWR = useSWR as jest.MockedFunction<typeof useSWR>;

function setupSWR(opts: {
  usersLoading?: boolean;
  usersError?: Error | null;
  postsLoading?: boolean;
  todosLoading?: boolean;
}) {
  const { usersLoading = false, usersError = null, postsLoading = false, todosLoading = false } = opts;

  mockUseSWR.mockImplementation((key: unknown) => {
    const url = key as string;
    if (url?.includes("jsonplaceholder") && url?.endsWith("/users")) {
      return {
        data: usersError ? undefined : usersLoading ? undefined : mockUsers,
        error: usersError,
        isLoading: usersLoading,
      } as ReturnType<typeof useSWR>;
    }
    if (url?.includes("/posts")) {
      return { data: postsLoading ? undefined : mockPosts, error: null, isLoading: postsLoading } as ReturnType<typeof useSWR>;
    }
    if (url?.includes("/todos")) {
      return { data: todosLoading ? undefined : mockTodos, error: null, isLoading: todosLoading } as ReturnType<typeof useSWR>;
    }
    return { data: undefined, error: null, isLoading: false } as ReturnType<typeof useSWR>;
  });
}

describe("UsersTable", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("Rendering", () => {
    it("renders user names with activity signals", async () => {
      setupSWR({});
      render(<UsersTable />);
      // Name appears in both table and mobile card, use getAllBy
      await waitFor(() => {
        expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0);
        expect(screen.getAllByText("Ervin Howell").length).toBeGreaterThan(0);
      });
    });

    it("shows correct activity badge values", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => {
        // user 1 has 2 posts (shown as "2" in multiple places)
        const twos = screen.getAllByText("2");
        expect(twos.length).toBeGreaterThan(0);
      });
    });

    it("renders links to user detail pages", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => {
        // Links appear in both table (aria-label) and mobile cards (href)
        const links = screen.getAllByRole("link").filter(
          (l) => l.getAttribute("href") === "/users/1"
        );
        expect(links.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Loading state", () => {
    it("shows skeleton loaders when loading", () => {
      setupSWR({ usersLoading: true });
      render(<UsersTable />);
      const pulseElements = document.querySelectorAll(".animate-pulse");
      expect(pulseElements.length).toBeGreaterThan(0);
    });
  });

  describe("Error state", () => {
    it("shows error message when fetch fails", async () => {
      setupSWR({ usersError: new Error("Network error") });
      render(<UsersTable />);
      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByText(/Failed to load users/i)).toBeInTheDocument();
      });
    });
  });

  describe("Search filter", () => {
    it("filters users by name", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const input = screen.getByPlaceholderText(/Search by name or email/i);
      fireEvent.change(input, { target: { value: "Leanne" } });

      await waitFor(() => {
        expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0);
        expect(screen.queryByText("Ervin Howell")).not.toBeInTheDocument();
      });
    });

    it("filters users by email", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const input = screen.getByPlaceholderText(/Search by name or email/i);
      fireEvent.change(input, { target: { value: "shanna" } });

      await waitFor(() => {
        expect(screen.queryByText("Leanne Graham")).not.toBeInTheDocument();
        expect(screen.getAllByText("Ervin Howell").length).toBeGreaterThan(0);
      });
    });

    it("shows empty state when no results found", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const input = screen.getByPlaceholderText(/Search by name or email/i);
      fireEvent.change(input, { target: { value: "zzznomatch" } });

      await waitFor(() => {
        expect(screen.getByText(/No users match your filters/i)).toBeInTheDocument();
      });
    });

    it("clears filters when clicking clear button", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const input = screen.getByPlaceholderText(/Search by name or email/i);
      fireEvent.change(input, { target: { value: "zzz" } });
      await waitFor(() => screen.getByText(/No users match/i));

      fireEvent.click(screen.getByText(/Clear filters/i));
      await waitFor(() => {
        expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0);
      });
    });
  });

  describe("Additional filter (pending todos)", () => {
    it("filters users with pending todos", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const select = screen.getByRole("combobox", { name: /Filter users/i });
      fireEvent.change(select, { target: { value: "hasPending" } });

      await waitFor(() => {
        // user 1 has 2 pending, user 2 has 0 pending → only user 1 shows
        expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0);
        expect(screen.queryByText("Ervin Howell")).not.toBeInTheDocument();
      });
    });

    it("filters users with no completed todos shows empty state", async () => {
      // user 1 has 1 completed, user 2 has 2 completed → neither qualifies → empty
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      const select = screen.getByRole("combobox", { name: /Filter users/i });
      fireEvent.change(select, { target: { value: "noCompleted" } });

      await waitFor(() => {
        expect(screen.getByText(/No users match/i)).toBeInTheDocument();
      });
    });
  });

  describe("Sort", () => {
    it("sorts by name alphabetically by default (asc)", async () => {
      setupSWR({});
      render(<UsersTable />);
      await waitFor(() => expect(screen.getAllByText("Leanne Graham").length).toBeGreaterThan(0));

      // Default sort is by name asc — "Ervin" before "Leanne"
      // Check table row links (not mobile cards which are also links)
      const tableLinks = screen.getAllByRole("link").filter(
        (l) => l.getAttribute("href")?.startsWith("/users/")
      );
      // First user link in table order should be Ervin Howell (E < L)
      const userIds = tableLinks.map((l) => l.getAttribute("href"));
      expect(userIds[0]).toBe("/users/2"); // Ervin is id 2
    });
  });
});
