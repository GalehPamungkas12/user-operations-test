import { Suspense } from "react";
import type { Metadata } from "next";
import UserDetails from "@/components/UserDetails";
import { SkeletonDetailCard } from "@/components/Skeleton";
import { ENDPOINTS } from "@/lib/api";
import { User } from "@/types";

interface Props {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { id } = await params;
    const res = await fetch(ENDPOINTS.user(id), {
      next: { revalidate: 60 },
    });
    if (!res.ok) throw new Error("Not found");
    const user: User = await res.json();
    return {
      title: `${user.name} | User Operations`,
      description: `Profile of ${user.name} — ${user.company.name}. ${user.company.catchPhrase}`,
    };
  } catch {
    return {
      title: "User Not Found | User Operations",
      description: "This user does not exist.",
    };
  }
}

export default async function UserDetailPage({ params }: Props) {
  const { id } = await params;

  return (
    <Suspense fallback={<SkeletonDetailCard />}>
      <UserDetails userId={id} />
    </Suspense>
  );
}
