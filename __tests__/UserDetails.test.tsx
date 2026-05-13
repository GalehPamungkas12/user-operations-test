import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import useSWR from "swr";
import UserDetails from "@/components/UserDetails";
import { mockUsers, mockPosts, mockTodos } from "./mockData";

jest.mock("next/navigation", () => ({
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
  userLoading?: boolean;
  userError?: Error | null;
  user?: (typeof mockUsers)[0] | null;
}) {
  const { userLoading = false, userError = null, user = mockUsers[0] } = opts;
  const userPosts = mockPosts.filter((p) => p.userId === (user?.id ?? 1));
  const userTodos = mockTodos.filter((t) => t.userId === (user?.id ?? 1));

  mockUseSWR.mockImplementation((key: unknown) => {
    const url = key as string;
    if (url?.match(/\/users\/\d+$/) && !url?.includes("posts") && !url?.includes("todos")) {
      return {
        data: userError ? undefined : userLoading ? undefined : user ?? undefined,
        error: userError,
        isLoading: userLoading,
      } as ReturnType<typeof useSWR>;
    }
    if (url?.includes("posts")) {
      return { data: userPosts, error: null, isLoading: false } as ReturnType<typeof useSWR>;
    }
    if (url?.includes("todos")) {
      return { data: userTodos, error: null, isLoading: false } as ReturnType<typeof useSWR>;
    }
    return { data: undefined, error: null, isLoading: false } as ReturnType<typeof useSWR>;
  });
}

describe("UserDetails", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("Rendering user info", () => {
    it("renders user name, username, email, phone, website", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        expect(screen.getByText("Leanne Graham")).toBeInTheDocument();
        expect(screen.getByText("@Bret")).toBeInTheDocument();
        expect(screen.getByText("sincere@april.biz")).toBeInTheDocument();
        expect(screen.getByText("1-770-736-8031")).toBeInTheDocument();
        expect(screen.getByText("hildegard.org")).toBeInTheDocument();
      });
    });

    it("renders company name and catchphrase", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        expect(screen.getByText("Romaguera-Crona")).toBeInTheDocument();
        expect(
          screen.getByText(/Multi-layered client-server neural-net/i)
        ).toBeInTheDocument();
      });
    });

    it("renders address", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        expect(screen.getByText(/Kulas Light/i)).toBeInTheDocument();
        expect(screen.getByText(/Gwenborough/i)).toBeInTheDocument();
      });
    });
  });

  describe("Posts section", () => {
    it("renders user posts", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        expect(screen.getByText("Post One")).toBeInTheDocument();
        expect(screen.getByText("Post Two")).toBeInTheDocument();
      });
    });
  });

  describe("Todos section", () => {
    it("renders user todos", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        expect(screen.getByText("Todo A")).toBeInTheDocument();
        expect(screen.getByText("Todo B")).toBeInTheDocument();
        expect(screen.getByText("Todo C")).toBeInTheDocument();
      });
    });

    it("filters todos by completed", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => screen.getByText("Todo A"));

      fireEvent.click(screen.getByRole("button", { name: /^completed$/i }));

      await waitFor(() => {
        expect(screen.getByText("Todo A")).toBeInTheDocument(); // completed
        expect(screen.queryByText("Todo B")).not.toBeInTheDocument(); // pending
      });
    });

    it("filters todos by pending", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => screen.getByText("Todo A"));

      fireEvent.click(screen.getByRole("button", { name: /^pending$/i }));

      await waitFor(() => {
        expect(screen.queryByText("Todo A")).not.toBeInTheDocument(); // completed
        expect(screen.getByText("Todo B")).toBeInTheDocument(); // pending
        expect(screen.getByText("Todo C")).toBeInTheDocument(); // pending
      });
    });
  });

  describe("Loading state", () => {
    it("shows skeleton while loading", () => {
      setupSWR({ userLoading: true });
      render(<UserDetails userId="1" />);
      const pulseEls = document.querySelectorAll(".animate-pulse");
      expect(pulseEls.length).toBeGreaterThan(0);
    });
  });

  describe("Error states", () => {
    it("shows error message when fetch fails", async () => {
      setupSWR({ userError: new Error("Not Found") });
      render(<UserDetails userId="999" />);

      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(screen.getByText(/User not found/i)).toBeInTheDocument();
      });
    });

    it("shows error for missing/null user", async () => {
      setupSWR({ user: null });
      render(<UserDetails userId="999" />);

      await waitFor(() => {
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });
    });

    it("shows back to list link in error state", async () => {
      setupSWR({ userError: new Error("Not Found") });
      render(<UserDetails userId="999" />);

      await waitFor(() => {
        expect(screen.getByRole("link", { name: /Back to list/i })).toBeInTheDocument();
      });
    });
  });

  describe("Navigation", () => {
    it("has a back to list link", async () => {
      setupSWR({});
      render(<UserDetails userId="1" />);

      await waitFor(() => {
        const backLink = screen.getByRole("link", { name: /Back to list/i });
        expect(backLink).toBeInTheDocument();
        expect(backLink).toHaveAttribute("href", "/users");
      });
    });
  });
});
