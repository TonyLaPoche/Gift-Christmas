import type { Metadata } from "next";
import { Suspense } from "react";
import { RequestsPanel } from "@/components/requests-panel";
import { LoadingScreen } from "@/components/ui";

export const metadata: Metadata = { title: "Demandes" };

export default function RequestsPage() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <RequestsPanel />
    </Suspense>
  );
}
