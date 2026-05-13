"use client";

import { useEffect } from "react";
import Link from "next/link";

interface Props {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-8 text-center space-y-4">
      <h2 className="text-red-700 font-semibold text-lg">Something went wrong</h2>
      <p className="text-red-500 text-sm">{error.message ?? "An unexpected error occurred."}</p>
      <div className="flex gap-3 justify-center">
        <button
          onClick={reset}
          className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Try again
        </button>
        <Link
          href="/users"
          className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-sm hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500"
        >
          Back to list
        </Link>
      </div>
    </div>
  );
}
