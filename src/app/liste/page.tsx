import type { Metadata } from "next";
import { Suspense } from "react";
import { ListDashboard } from "@/components/list-dashboard";
import { LoadingScreen } from "@/components/ui";

export const metadata: Metadata = { title: "Liste" };

export default function ListPage() {
  return (
    <Suspense fallback={<LoadingScreen label="On ouvre la liste…" />}>
      <ListDashboard />
    </Suspense>
  );
}
