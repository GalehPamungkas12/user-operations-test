import { Suspense } from "react";
import UsersTable from "@/components/UsersTable";
import { SkeletonCard } from "@/components/Skeleton";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengguna | Operasi Pengguna",
  description: "Telusuri dan kelola semua pengguna dengan wawasan aktivitas",
};

export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pengguna</h1>
        <p className="text-sm text-gray-500 mt-1">
          Telusuri pengguna dengan aktivitas post dan todo mereka.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        }
      >
        <UsersTable />
      </Suspense>
    </div>
  );
}